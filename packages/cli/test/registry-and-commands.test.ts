import { describe, expect, test } from "bun:test";
import { resolve } from "node:path";
import { getPackageName, resolveDependency } from "../../../components/scripts/components";
import { transformComponentContent } from "../src/commands/add";
import { buildCodegenCommand, buildInstallCommand } from "../src/utils/codegen-command";
import { createRegistryClient } from "../src/utils/fetch";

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
        expect(buildInstallCommand("bun", ["@ui-sdk/react@0.1.0-beta.17"])).toBe(
            "bun add @ui-sdk/react@0.1.0-beta.17"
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
