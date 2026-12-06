import { afterEach, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import createDebug from "debug";
import { runDoctorChecks } from "../src/commands/doctor";
import { planComponentRemoval } from "../src/commands/remove";
import { writeDreamyConfig } from "../src/utils/config";
import {
    writeComponentsIndexFile,
    writePatternsIndexFile,
    writeRecipesIndexFile
} from "../src/utils/index-files";
import type { Compositions } from "../src/utils/schema";

const WEBSITE_DIR = resolve(import.meta.dir, "../../../website");
const LOCAL_REGISTRY_DIR = resolve(import.meta.dir, "../../../website/public");
const debug = createDebug("dreamy-ui:test");

const tempDirs: string[] = [];

function createTempDir() {
    const dir = mkdtempSync(join(tmpdir(), "dreamy-cli-p3-"));
    tempDirs.push(dir);
    return dir;
}

afterEach(() => {
    while (tempDirs.length > 0) {
        const dir = tempDirs.pop();
        if (dir) {
            rmSync(dir, { recursive: true, force: true });
        }
    }
});

describe("runDoctorChecks", () => {
    test("passes on the real website/ workspace configured via website/dreamy.json", async () => {
        const report = await runDoctorChecks({ cwd: WEBSITE_DIR });

        expect(report.failures).toBe(0);
        const ids = new Map(report.checks.map((c) => [c.id, c.status]));
        expect(ids.get("config")).toBe("pass");
        expect(ids.get("registry")).toBe("pass");
        expect(ids.get("peers")).toBe("pass");
        expect(ids.get("panda-config")).toBe("pass");
        expect(ids.get("tsconfig")).toBe("pass");
        expect(ids.get("css")).toBe("pass");
        expect(ids.get("directories")).toBe("pass");
    });

    test("reports actionable failures on an incomplete project", async () => {
        const root = createTempDir();
        await writeDreamyConfig(root, {
            tsx: true,
            framework: "nextjs",
            paths: {
                components: "src/components/ui",
                recipes: "src/components/recipes",
                patterns: "src/components/patterns",
                css: "src/app/globals.css",
                pandaConfig: "panda.config.ts"
            },
            registry: LOCAL_REGISTRY_DIR
        });
        writeFileSync(
            join(root, "package.json"),
            JSON.stringify({
                dependencies: {
                    react: "^19.0.0",
                    motion: "^11.0.0"
                }
            }),
            "utf-8"
        );
        mkdirSync(join(root, "src", "app"), { recursive: true });
        writeFileSync(join(root, "src", "app", "globals.css"), "body { margin: 0; }\n", "utf-8");

        const report = await runDoctorChecks({ cwd: root });
        const byId = new Map(report.checks.map((c) => [c.id, c]));

        expect(byId.get("config")?.status).toBe("pass");
        expect(byId.get("registry")?.status).toBe("pass");
        expect(byId.get("peers")?.status).toBe("fail");
        expect(byId.get("panda-config")?.status).toBe("fail");
        expect(byId.get("css")?.status).toBe("fail");
        expect(byId.get("styled-system")?.status).toBe("fail");
        expect(report.failures).toBeGreaterThanOrEqual(4);
    });
});

describe("planComponentRemoval", () => {
    const compositions: Compositions = [
        {
            type: "component",
            id: "select",
            file: "select.tsx",
            component: "Select",
            npmDependencies: [],
            fileDependencies: ["./motion", "./select-ui-context"],
            hasRecipe: true,
            hasPattern: false,
            recipeIds: ["select", "shared-field"]
        },
        {
            type: "module",
            id: "select-ui-context",
            file: "select-ui-context.ts",
            component: "SelectUiContext",
            npmDependencies: [],
            fileDependencies: [],
            hasRecipe: false,
            hasPattern: false
        },
        {
            type: "component",
            id: "button",
            file: "button.tsx",
            component: "Button",
            npmDependencies: [],
            fileDependencies: ["./motion"],
            hasRecipe: true,
            hasPattern: true,
            recipeIds: ["button", "shared-field"],
            patternIds: ["flex"]
        },
        {
            type: "component",
            id: "motion",
            file: "motion.tsx",
            component: "Motion",
            npmDependencies: [],
            fileDependencies: [],
            hasRecipe: false,
            hasPattern: false
        }
    ];

    test("detects reverse dependents when removing a shared component", () => {
        const plan = planComponentRemoval({
            requestedIds: ["motion"],
            installedFiles: [
                { id: "button", filename: "button.tsx" },
                { id: "select", filename: "select.tsx" },
                { id: "motion", filename: "motion.tsx" }
            ],
            installedRecipeIds: ["button", "select", "shared-field"],
            installedPatternIds: ["flex"],
            compositions
        });

        expect(plan.dependents).toEqual([
            { component: "motion", requiredBy: ["button", "select"] }
        ]);
    });

    test("removes orphaned helper modules and unshared recipes while keeping shared ones", () => {
        const plan = planComponentRemoval({
            requestedIds: ["select"],
            installedFiles: [
                { id: "button", filename: "button.tsx" },
                { id: "select", filename: "select.tsx" },
                { id: "select-ui-context", filename: "select-ui-context.ts" },
                { id: "motion", filename: "motion.tsx" }
            ],
            installedRecipeIds: ["button", "select", "shared-field"],
            installedPatternIds: ["flex"],
            compositions
        });

        expect(plan.dependents).toEqual([]);
        expect(plan.componentsToRemove).toEqual(["select"]);
        expect(plan.modulesToRemove).toEqual(["select-ui-context"]);
        // "select" recipe is unshared -> removed; "shared-field" is still used by button -> kept
        expect(plan.recipesToRemove).toEqual(["select"]);
        expect(plan.patternsToRemove).toEqual([]);
    });

    test("preserves recipes and patterns when keepRecipes is true", () => {
        const plan = planComponentRemoval({
            requestedIds: ["button"],
            installedFiles: [{ id: "button", filename: "button.tsx" }],
            installedRecipeIds: ["button", "shared-field"],
            installedPatternIds: ["flex"],
            compositions,
            keepRecipes: true
        });

        expect(plan.recipesToRemove).toEqual([]);
        expect(plan.patternsToRemove).toEqual([]);
    });
});

describe("index-files cleanup after removal", () => {
    test("prunes removed component exports and handles empty directories cleanly", async () => {
        const root = createTempDir();
        const uiDir = join(root, "ui");
        const recipesDir = join(root, "recipes");
        const patternsDir = join(root, "patterns");
        mkdirSync(uiDir, { recursive: true });
        mkdirSync(recipesDir, { recursive: true });
        mkdirSync(patternsDir, { recursive: true });

        writeFileSync(join(uiDir, "button.tsx"), "export function Button() { return null; }\n");
        writeFileSync(join(uiDir, "custom.tsx"), "export const Custom = () => null;\n");
        writeFileSync(join(recipesDir, "button.ts"), "export const button = {};\n");
        writeFileSync(join(patternsDir, "flex.ts"), "export const flex = {};\n");

        await writeComponentsIndexFile(uiDir, false, debug);
        await writeRecipesIndexFile(recipesDir, false, debug);
        await writePatternsIndexFile(patternsDir, false, debug);

        expect(readFileSync(join(uiDir, "index.ts"), "utf-8")).toContain(
            'export * from "./button";'
        );

        // Remove button.tsx, button.ts, flex.ts
        unlinkSync(join(uiDir, "button.tsx"));
        unlinkSync(join(recipesDir, "button.ts"));
        unlinkSync(join(patternsDir, "flex.ts"));

        await writeComponentsIndexFile(uiDir, false, debug);
        await writeRecipesIndexFile(recipesDir, false, debug);
        await writePatternsIndexFile(patternsDir, false, debug);

        const uiIndex = readFileSync(join(uiDir, "index.ts"), "utf-8");
        expect(uiIndex).not.toContain("./button");
        expect(uiIndex).toContain('export * from "./custom";');
        expect(readFileSync(join(recipesDir, "index.ts"), "utf-8")).toBe(
            "export const recipes = {};\n"
        );
        expect(readFileSync(join(patternsDir, "index.ts"), "utf-8")).toBe(
            "export const patterns = {};\n"
        );

        // Remove final component -> valid empty TS module
        unlinkSync(join(uiDir, "custom.tsx"));
        await writeComponentsIndexFile(uiDir, false, debug);
        expect(readFileSync(join(uiDir, "index.ts"), "utf-8")).toBe("export {};\n");
    });
});
