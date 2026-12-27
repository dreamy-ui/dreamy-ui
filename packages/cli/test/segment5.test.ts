import { afterEach, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { installDreamyMcp } from "../src/commands/add-mcp";
import { runDoctorChecks } from "../src/commands/doctor";
import { planComponentRemoval } from "../src/commands/remove";
import { checkPeerRequirements, loadDreamyConfig } from "../src/utils/config";
import { getProjectContext } from "../src/utils/context";
import { writeComponentsIndexFile, writeRecipesIndexFile } from "../src/utils/index-files";
import { createFrameworkConfigForType, detectTailwind } from "../src/utils/init/framework";
import { patchEslintFlatConfigContent, patchOxlintConfigContent } from "../src/utils/init/lint";
import { createCSSFile, setupPostCSS } from "../src/utils/init/panda";
import { patchTsConfigContent } from "../src/utils/init/tsconfig";

const tempDirs: string[] = [];

function createTempDir(prefix = "dreamy-cli-s5-") {
    const dir = mkdtempSync(join(tmpdir(), prefix));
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

describe("Segment 5 CLI regressions", () => {
    test("TOOL-05: planComponentRemoval tracks transitive modules, dependents, and cycles", () => {
        const plan = planComponentRemoval({
            requestedIds: ["comp-b"],
            installedFiles: [
                { id: "comp-a", filename: "comp-a.tsx" },
                { id: "comp-b", filename: "comp-b.tsx" },
                { id: "mod-1", filename: "mod-1.ts" },
                { id: "mod-2", filename: "mod-2.ts" }
            ],
            installedRecipeIds: ["shared-mod-recipe"],
            installedPatternIds: [],
            compositions: [
                {
                    type: "component",
                    id: "comp-a",
                    file: "comp-a.tsx",
                    component: "CompA",
                    npmDependencies: [],
                    fileDependencies: ["./mod-1"],
                    hasRecipe: false,
                    hasPattern: false
                },
                {
                    type: "component",
                    id: "comp-b",
                    file: "comp-b.tsx",
                    component: "CompB",
                    npmDependencies: [],
                    fileDependencies: ["./mod-2"],
                    hasRecipe: true,
                    hasPattern: false,
                    recipeIds: ["shared-mod-recipe"]
                },
                {
                    type: "module",
                    id: "mod-1",
                    file: "mod-1.ts",
                    component: "Mod1",
                    npmDependencies: [],
                    fileDependencies: ["./mod-2"],
                    hasRecipe: false,
                    hasPattern: false
                },
                {
                    type: "module",
                    id: "mod-2",
                    file: "mod-2.ts",
                    component: "Mod2",
                    npmDependencies: [],
                    fileDependencies: ["./mod-1"],
                    hasRecipe: true,
                    hasPattern: false,
                    recipeIds: ["shared-mod-recipe"]
                }
            ]
        });

        expect(plan.modulesToRemove).toEqual([]);
        expect(plan.recipesToRemove).toEqual([]);

        // Removing modal when command -> command-dialog -> modal flags reverse dependent
        const revPlan = planComponentRemoval({
            requestedIds: ["modal"],
            installedFiles: [
                { id: "command", filename: "command.tsx" },
                { id: "command-dialog", filename: "command-dialog.tsx" },
                { id: "modal", filename: "modal.tsx" }
            ],
            installedRecipeIds: [],
            installedPatternIds: [],
            compositions: [
                {
                    type: "component",
                    id: "command",
                    file: "command.tsx",
                    component: "Command",
                    npmDependencies: [],
                    fileDependencies: ["./command-dialog"],
                    hasRecipe: false,
                    hasPattern: false
                },
                {
                    type: "module",
                    id: "command-dialog",
                    file: "command-dialog.tsx",
                    component: "CommandDialog",
                    npmDependencies: [],
                    fileDependencies: ["./modal"],
                    hasRecipe: false,
                    hasPattern: false
                },
                {
                    type: "component",
                    id: "modal",
                    file: "modal.tsx",
                    component: "Modal",
                    npmDependencies: [],
                    fileDependencies: [],
                    hasRecipe: false,
                    hasPattern: false
                }
            ]
        });

        expect(revPlan.dependents).toEqual([
            { component: "modal", requiredBy: ["command"] }
        ]);
    });

    test("TOOL-06: createCSSFile prepends @layer and setupPostCSS preserves custom plugins", async () => {
        const root = createTempDir();
        mkdirSync(join(root, "app"), { recursive: true });
        writeFileSync(join(root, "app/globals.css"), ":root { --brand: #123456; }\n");
        const nextFw = createFrameworkConfigForType(root, "nextjs", true);

        const cssOk = await createCSSFile(root, "app/globals.css", nextFw, {
            skipConfirm: true,
            silent: true
        });
        expect(cssOk).toBe(true);
        const css = readFileSync(join(root, "app/globals.css"), "utf-8");
        expect(css).toContain("@layer reset, base, tokens, recipes, utilities;");
        expect(css).toContain("--brand: #123456;");

        const customPostcss = "export default { plugins: { autoprefixer: {} } };\n";
        writeFileSync(join(root, "postcss.config.mjs"), customPostcss);
        const postcssOk = await setupPostCSS(root, nextFw, { skipConfirm: true, silent: true });
        expect(postcssOk).toBe(false);
        expect(readFileSync(join(root, "postcss.config.mjs"), "utf-8")).toBe(customPostcss);
    });

    test("TOOL-09: getProjectContext joins cwd and handles vite.config.cts", async () => {
        const viteDir = createTempDir();
        writeFileSync(
            join(viteDir, "vite.config.ts"),
            'import { tanstackStart } from "@tanstack/react-start/plugin/vite";\nexport default {};'
        );
        const ctx = await getProjectContext({ cwd: viteDir });
        expect(ctx.scope.framework).toBe("tanstack");

        const ctsDir = createTempDir();
        writeFileSync(join(ctsDir, "vite.config.cts"), "module.exports = {};");
        const ctsCtx = await getProjectContext({ cwd: ctsDir });
        expect(ctsCtx.scope.framework).toBe("vite");
    });

    test("TOOL-10: installDreamyMcp supports JSONC and refuses to wipe malformed JSON", async () => {
        const root = createTempDir();
        mkdirSync(join(root, ".cursor"), { recursive: true });
        const jsonc = `{
  // existing comment
  "mcpServers": {
    "existing": { "command": "node", "args": ["server.js"], },
  }
}
`;
        writeFileSync(join(root, ".cursor/mcp.json"), jsonc);
        const ok = await installDreamyMcp(root, {
            clients: ["cursor"],
            includePanda: false,
            useDefaults: true,
            silent: true
        });
        expect(ok).toBe(true);
        const merged = JSON.parse(readFileSync(join(root, ".cursor/mcp.json"), "utf-8"));
        expect(merged.mcpServers.existing).toEqual({ command: "node", args: ["server.js"] });
        expect(merged.mcpServers["dreamy-ui"]).toBeDefined();

        const brokenRoot = createTempDir();
        mkdirSync(join(brokenRoot, ".cursor"), { recursive: true });
        const broken = '{ "mcpServers": { "keep": { ';
        writeFileSync(join(brokenRoot, ".cursor/mcp.json"), broken);
        await installDreamyMcp(brokenRoot, {
            clients: ["cursor"],
            includePanda: false,
            useDefaults: true,
            silent: true
        });
        expect(readFileSync(join(brokenRoot, ".cursor/mcp.json"), "utf-8")).toBe(broken);
    });

    test("TOOL-12: index-files skips .d.ts, preserves casing, handles no-semi and multiline exports", async () => {
        const rdir = createTempDir();
        writeFileSync(join(rdir, "button.ts"), "export const button = {};\n");
        writeFileSync(join(rdir, "custom.ts"), "export function myCustom() {}\n");
        writeFileSync(join(rdir, "types.d.ts"), "export type Foo = string;\n");
        writeFileSync(
            join(rdir, "index.ts"),
            `import { button } from "./button";\nimport { myCustom } from "./custom";\n\nexport const recipes = {\n    button,\n    myCustom\n}\n`
        );
        await writeRecipesIndexFile(rdir, false, (() => {}) as never);
        const rIndex = readFileSync(join(rdir, "index.ts"), "utf-8");
        expect(rIndex).toContain("myCustom");
        expect(rIndex).not.toContain("types.d");

        const cdir = createTempDir();
        writeFileSync(join(cdir, "types.d.ts"), "export type Foo = string;\n");
        writeFileSync(join(cdir, "myButton.tsx"), "export { Internal as Root };\n");
        writeFileSync(join(cdir, "custom.tsx"), "export const A = 1;\nexport const B = 2;\n");
        writeFileSync(join(cdir, "index.ts"), 'export {\n  A,\n  B\n} from "./custom";\n');
        await writeComponentsIndexFile(cdir, false, (() => {}) as never);
        const cIndex = readFileSync(join(cdir, "index.ts"), "utf-8");
        expect(cIndex).toContain('export * as MyButton from "./myButton";');
        expect(cIndex).not.toContain("types.d");
        expect(cIndex).toContain('export {\n  A,\n  B\n} from "./custom";');
    });

    test("TOOL-18: doctor/tsconfig/oxlint detect malformed JSONC syntax errors", async () => {
        const root = createTempDir();
        writeFileSync(join(root, "dreamy.json"), JSON.stringify({ tsx: true }));
        writeFileSync(join(root, "tsconfig.json"), '{ "compilerOptions": { "paths": ');
        const report = await runDoctorChecks({ cwd: root });
        const tsCheck = report.checks.find((c) => c.id === "tsconfig");
        expect(tsCheck?.status).toBe("fail");
        expect(tsCheck?.detail).toContain("Failed to parse tsconfig.json");

        expect(() =>
            patchTsConfigContent('{ "include": [', {
                componentsPath: "components/ui",
                uiAlias: "@/ui",
                styledSystemAlias: "styled-system",
                componentsBarrel: true
            })
        ).toThrow(/Invalid JSON\/JSONC/);

        expect(() => patchOxlintConfigContent('{ "rules": {')).toThrow(/Invalid JSON\/JSONC/);
    });

    test("TOOL-19 & TOOL-20: JS provider fallback, semver ranges, comment-safe tailwind, shebang", async () => {
        const jsDir = createTempDir();
        writeFileSync(join(jsDir, "dreamy.json"), JSON.stringify({ tsx: false }));
        const cfg = await loadDreamyConfig({ cwd: jsDir });
        expect(cfg.paths.provider).toBe("components/dreamy-provider.jsx");

        writeFileSync(
            join(jsDir, "package.json"),
            JSON.stringify({
                dependencies: {
                    react: "^18.0.0 || ^19.0.0",
                    motion: "15.0.0"
                }
            })
        );
        const warnings = checkPeerRequirements(jsDir, {
            schemaVersion: 1,
            version: "2.1.5",
            peerRequirements: {
                react: ">=19.0.0",
                motion: "15.0.3"
            },
            dependencies: {}
        });
        expect(warnings.some((w) => w.pkg === "react")).toBe(false);
        expect(warnings.some((w) => w.pkg === "motion" && w.reason === "mismatch")).toBe(true);

        const twDir = createTempDir();
        writeFileSync(
            join(twDir, "vite.config.ts"),
            "// Previously used tailwindcss\nexport default { plugins: [] };\n"
        );
        writeFileSync(join(twDir, "src.css"), "/* removed tailwindcss */\nbody { color: red; }\n");
        expect(detectTailwind(twDir, "src.css")).toBe(false);

        const shebangCfg = "#!/usr/bin/env node\nexport default [\n];\n";
        const patched = patchEslintFlatConfigContent(shebangCfg, "./panda.config.ts");
        expect(patched.changed).toBe(true);
        expect(patched.content.startsWith("#!/usr/bin/env node\nimport panda from ")).toBe(true);
    });
});
