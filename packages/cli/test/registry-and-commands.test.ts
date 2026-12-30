import { describe, expect, test } from "bun:test";
import { resolve } from "node:path";
import { getPackageName, resolveDependency } from "../../../components/scripts/components";
import { transformComponentContent } from "../src/commands/add";
import {
    OPTIONAL_SKILL_GROUPS,
    buildSkillsAddArgs,
    isValidAgentName
} from "../src/commands/add-skill";
import { getInitDependencySpecs, pinSpec } from "../src/commands/init";
import {
    buildCodegenArgs,
    buildCodegenCommand,
    buildInstallArgs,
    buildInstallCommand,
    resolveExecTarget
} from "../src/utils/codegen-command";
import { createRegistryClient } from "../src/utils/fetch";
import { createFrameworkConfigForType } from "../src/utils/init/framework";
import { isValidRegistryId, normalizeCompositionId } from "../src/utils/normalize-composition-id";
import type { RegistryManifest } from "../src/utils/schema";

const LOCAL_REGISTRY_DIR = resolve(import.meta.dir, "../../../website/public");

describe("createRegistryClient (local filesystem)", () => {
    test("reads manifest.json, components, and recipes directly from disk", async () => {
        const client = createRegistryClient(LOCAL_REGISTRY_DIR);
        expect(client.isLocal).toBe(true);

        const manifest = await client.fetchManifest();
        expect(manifest).not.toBeNull();
        expect(manifest?.schemaVersion).toBe(1);
        expect(manifest?.peerRequirements["@pandacss/dev"]).toBeDefined();
        expect(manifest?.peerRequirements.motion).toBeDefined();
        expect(manifest?.dependencies["@ui-sdk/react"]).toBeDefined();

        const select = await client.fetchComposition("select");
        expect(select.id).toBe("select");
        expect(select.npmDependencies).toContain("@ui-sdk/react");
        expect(select.npmDependencies).toContain("@ui-sdk/core");
        expect(select.npmDependencies).not.toContain("@ui-sdk");

        const recipes = await client.getRecipesForComponent("select");
        expect(recipes.length).toBeGreaterThan(0);
        expect(recipes.some((r) => r.id === "select")).toBe(true);
    });

    test("resolves colocated metadata recipes for CLI installs", async () => {
        const client = createRegistryClient(LOCAL_REGISTRY_DIR);
        const expected: Record<string, string[]> = {
            link: ["link"],
            motion: ["motion"],
            span: ["span"],
            transitions: ["collapse", "scale"],
            "pin-input": ["input", "pin-input"],
            field: ["field", "field-jsx"],
            list: ["list", "list-jsx"]
        };

        for (const [componentId, requiredRecipes] of Object.entries(expected)) {
            const recipes = await client.getRecipesForComponent(componentId);
            const ids = recipes.map((r) => r.id);
            for (const recipeId of requiredRecipes) {
                expect(ids).toContain(recipeId);
            }
        }
    });
});

describe("buildInstallCommand & buildCodegenCommand", () => {
    test("formats install commands properly for all package managers", () => {
        expect(buildInstallCommand("npm", ["motion", "@dreamy-ui/react"])).toBe(
            "npm install motion @dreamy-ui/react"
        );
        expect(buildInstallCommand("npm", ["@pandacss/dev"], true)).toBe(
            "npm install -D @pandacss/dev"
        );
        expect(buildInstallCommand("pnpm", ["@pandacss/dev", "-D"])).toBe(
            "pnpm add -D @pandacss/dev"
        );
        expect(buildInstallCommand("yarn", ["@pandacss/dev"], true)).toBe(
            "yarn add -D @pandacss/dev"
        );
        expect(buildInstallCommand("bun", ["@pandacss/dev"], true)).toBe(
            "bun add -d @pandacss/dev"
        );
        expect(buildInstallCommand("bun", ["@ui-sdk/react@0.1.0-beta.26"])).toBe(
            "bun add @ui-sdk/react@0.1.0-beta.26"
        );
        expect(buildInstallCommand("bun", ["@dreamy-ui/react@workspace:*"])).toBe(
            'bun add "@dreamy-ui/react@workspace:*"'
        );
    });

    test("formats codegen commands for all package managers", () => {
        expect(buildCodegenCommand("npm")).toBe("npx panda codegen --log-level silent");
        expect(buildCodegenCommand("pnpm")).toBe("pnpm panda codegen --log-level silent");
        expect(buildCodegenCommand("yarn")).toBe("yarn panda codegen --log-level silent");
        expect(buildCodegenCommand("bun")).toBe("bun panda codegen --log-level silent");
    });
});

describe("transformComponentContent", () => {
    test("leaves styled-system imports untouched when using default alias", () => {
        const input = `import { css } from "styled-system/css";\nimport { X } from "compositions/ui/x";`;
        expect(transformComponentContent(input, "styled-system")).toBe(
            `import { css } from "styled-system/css";\nimport { X } from "./x";`
        );
    });

    test("rewrites styled-system imports when custom alias is configured", () => {
        const input = `import { css } from "styled-system/css";\nimport { button } from 'styled-system/recipes';`;
        expect(transformComponentContent(input, "@/styled-system")).toBe(
            `import { css } from "@/styled-system/css";\nimport { button } from '@/styled-system/recipes';`
        );
    });
});

describe("registry scoped npm dependency extraction", () => {
    test("extracts full scoped package names from deep imports", () => {
        expect(getPackageName("@ui-sdk/react/select")).toBe("@ui-sdk/react");
        expect(getPackageName("@ui-sdk/core")).toBe("@ui-sdk/core");
        expect(getPackageName("@tanstack/react-virtual")).toBe("@tanstack/react-virtual");
        expect(getPackageName("react-icons/lu")).toBe("react-icons");
        expect(getPackageName("dayjs/plugin/utc")).toBe("dayjs");
    });

    test("resolves only packages present in registry dependencies", () => {
        const deps = new Set(["@ui-sdk/react", "@ui-sdk/core", "react-icons"]);
        expect(resolveDependency("@ui-sdk/react/select", deps)).toBe("@ui-sdk/react");
        expect(resolveDependency("react-icons/lu", deps)).toBe("react-icons");
        expect(resolveDependency("styled-system/recipes", deps)).toBeUndefined();
    });
});

describe("getInitDependencySpecs (--dreamy-version)", () => {
    const manifest: RegistryManifest = {
        schemaVersion: 1,
        version: "2.1.5",
        peerRequirements: {
            "@pandacss/dev": "^2.8.0",
            "@pandacss/vite": "^2.8.0",
            "@pandacss/postcss": "^2.8.0",
            "@dreamy-ui/react": "^2.1.5",
            "@dreamy-ui/panda-preset": "^2.1.5",
            motion: "^15.0.3"
        },
        dependencies: {
            "@ui-sdk/react": "0.1.0-beta.26",
            "@ui-sdk/core": "0.1.0-beta.26"
        }
    };
    const viteFramework = createFrameworkConfigForType("/tmp/app", "vite", true);

    test("uses manifest ranges by default", () => {
        const specs = getInitDependencySpecs(viteFramework, manifest);
        expect(specs.devPkgs).toEqual([
            "@pandacss/dev@^2.8.0",
            "@pandacss/vite@^2.8.0",
            "@dreamy-ui/cli"
        ]);
        expect(specs.runtimePkgs).toEqual([
            "@dreamy-ui/react@^2.1.5",
            "@dreamy-ui/panda-preset@^2.1.5",
            "@ui-sdk/react@0.1.0-beta.26",
            "@ui-sdk/core@0.1.0-beta.26",
            "motion@^15.0.3"
        ]);
    });

    test("overrides only @dreamy-ui/* packages for workspace:*, dev, or explicit version", () => {
        const workspaceSpecs = getInitDependencySpecs(viteFramework, manifest, "workspace:*");
        expect(workspaceSpecs.devPkgs).toEqual([
            "@pandacss/dev@^2.8.0",
            "@pandacss/vite@^2.8.0",
            "@dreamy-ui/cli@workspace:*"
        ]);
        expect(workspaceSpecs.runtimePkgs).toEqual([
            "@dreamy-ui/react@workspace:*",
            "@dreamy-ui/panda-preset@workspace:*",
            "@ui-sdk/react@0.1.0-beta.26",
            "@ui-sdk/core@0.1.0-beta.26",
            "motion@^15.0.3"
        ]);

        const devSpecs = getInitDependencySpecs(viteFramework, manifest, " dev ");
        expect(devSpecs.devPkgs[2]).toBe("@dreamy-ui/cli@dev");
        expect(devSpecs.runtimePkgs[0]).toBe("@dreamy-ui/react@dev");
        expect(devSpecs.runtimePkgs[1]).toBe("@dreamy-ui/panda-preset@dev");

        expect(pinSpec("@dreamy-ui/react", manifest, "2.2.0-beta.1")).toBe(
            "@dreamy-ui/react@2.2.0-beta.1"
        );
    });
});

describe("security regression tests (TOOL-01, TOOL-02, TOOL-03)", () => {
    test("rejects unsafe agent names in add-skill", () => {
        expect(isValidAgentName("claude-code")).toBe(true);
        expect(isValidAgentName("cursor")).toBe(true);
        expect(isValidAgentName("agent_1.0")).toBe(true);
        expect(isValidAgentName("cursor; id")).toBe(false);
        expect(isValidAgentName("cursor && whoami")).toBe(false);
        expect(isValidAgentName("../evil")).toBe(false);

        const group = OPTIONAL_SKILL_GROUPS[0]!;
        expect(() => buildSkillsAddArgs(group, { agents: ["cursor; id"] })).toThrow(
            /Invalid agent name/
        );
    });

    test("builds explicit argv arrays without shell quotes and rejects null bytes", () => {
        expect(buildInstallArgs("bun", ["@dreamy-ui/react@workspace:*", "-d"])).toEqual({
            bin: "bun",
            args: ["add", "-d", "@dreamy-ui/react@workspace:*"]
        });
        expect(buildCodegenArgs("npm", { clean: true })).toEqual({
            bin: "npx",
            args: ["panda", "codegen", "--log-level", "silent", "--clean"]
        });
        expect(() => buildInstallArgs("npm", ["motion\0;id"])).toThrow(/null byte/);
    });

    test("resolves bun and package managers via cmd.exe on Windows without forcing .cmd", () => {
        const winBun = resolveExecTarget("bun", ["panda", "codegen", "--log-level", "silent"], "win32");
        expect(winBun.args).toEqual(["/d", "/s", "/c", "bun", "panda", "codegen", "--log-level", "silent"]);
        expect(winBun.windowsHide).toBe(true);
        expect(winBun.windowsVerbatimArguments).toBe(true);

        const winNpx = resolveExecTarget("npx", ["panda", "codegen", "--log-level", "silent"], "win32");
        expect(winNpx.args).toEqual(["/d", "/s", "/c", "npx", "panda", "codegen", "--log-level", "silent"]);

        const winQuoted = resolveExecTarget("bun", ["add", "pkg name"], "win32");
        expect(winQuoted.args).toEqual(["/d", "/s", "/c", "bun", "add", '"pkg name"']);

        const posixBun = resolveExecTarget("bun", ["panda", "codegen", "--log-level", "silent"], "linux");
        expect(posixBun).toEqual({
            file: "bun",
            args: ["panda", "codegen", "--log-level", "silent"]
        });
    });

    test("rejects path traversal in local registry reads and ID normalization", async () => {
        const { mkdirSync, mkdtempSync, rmSync, writeFileSync } = await import("node:fs");
        const { tmpdir } = await import("node:os");
        const { join } = await import("node:path");

        const tmpParent = mkdtempSync(join(tmpdir(), "dreamy-sec-"));
        try {
            const regDir = join(tmpParent, "registry");
            mkdirSync(join(regDir, "components"), { recursive: true });
            mkdirSync(join(regDir, "recipes"), { recursive: true });
            mkdirSync(join(regDir, "patterns"), { recursive: true });
            writeFileSync(
                join(tmpParent, "secret.json"),
                JSON.stringify({
                    type: "component",
                    id: "secret",
                    file: { name: "secret.tsx", content: "LEAKED" },
                    component: "Secret",
                    npmDependencies: [],
                    fileDependencies: [],
                    hasRecipe: false,
                    hasPattern: false
                })
            );

            expect(isValidRegistryId("date-picker")).toBe(true);
            expect(isValidRegistryId("../secret")).toBe(false);
            expect(isValidRegistryId("a/b")).toBe(false);
            expect(normalizeCompositionId("../../secret")).toBe("../../secret");

            const client = createRegistryClient(regDir);
            await expect(client.fetchComposition("../../sub/../secret")).rejects.toThrow();
            await expect(client.fetchComposition("../../secret")).rejects.toThrow();
            expect(await client.fetchRecipe("../../secret")).toBeNull();
            expect(await client.fetchPattern("../../secret")).toBeNull();
        } finally {
            rmSync(tmpParent, { recursive: true, force: true });
        }
    });
});
