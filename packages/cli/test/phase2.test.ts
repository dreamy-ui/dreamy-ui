import { afterEach, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadDreamyConfig, writeDreamyConfig } from "../src/utils/config";
import { type ConflictPromptChoice, createConflictResolver } from "../src/utils/conflict";
import { compareContent, generateDiff, transformRegistryContent } from "../src/utils/diff";
import {
    createCustomFrameworkConfig,
    createFrameworkConfigForType,
    detectFramework
} from "../src/utils/init/framework";
import {
    buildPandaConfigContent,
    ensurePlaceholderBarrels,
    updateViteConfig
} from "../src/utils/init/panda";
import {
    PANDA_ESLINT_PLUGIN,
    PANDA_OXLINT_PLUGIN,
    buildEslintConfigContent,
    detectLinter,
    patchEslintFlatConfigContent,
    patchOxlintConfigContent,
    setupPandaLint
} from "../src/utils/init/lint";
import { patchTsConfigContent } from "../src/utils/init/tsconfig";
import { detectExistingMcpClients } from "../src/utils/mcp-clients";
import { parseMcpClients } from "../src/commands/add-mcp";
import {
    ALL_SKILL_GROUPS,
    ALL_SKILLS,
    DEFAULT_SKILL_GROUPS,
    DEFAULT_SKILLS,
    OPTIONAL_SKILL_GROUPS,
    OPTIONAL_SKILLS,
    buildSkillsAddArgs
} from "../src/commands/add-skill";

const tempDirs: string[] = [];

function createTempDir() {
    const dir = mkdtempSync(join(tmpdir(), "dreamy-cli-p2-"));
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

describe("patchTsConfigContent (comment-preserving)", () => {
    test("preserves comments while adding include and custom path aliases", () => {
        const input = `{
  // Keep this top comment
  "include": ["src/**/*"],
  "compilerOptions": {
    /* Inline block comment */
    "strict": true,
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
`;
        const first = patchTsConfigContent(input, {
            componentsPath: "src/design-system/ui",
            uiAlias: "~/ui",
            styledSystemAlias: "@/styled-system",
            componentsBarrel: true
        });

        expect(first.changed).toBe(true);
        expect(first.content).toContain("// Keep this top comment");
        expect(first.content).toContain("/* Inline block comment */");
        expect(first.content).toContain('"styled-system/**/*"');
        expect(first.content).toContain('"~/ui"');
        expect(first.content).toContain('"./src/design-system/ui/index"');
        expect(first.content).toContain('"@/styled-system/*"');
        expect(first.content).toContain('"./styled-system/*"');

        // Running a second time is a no-op
        const second = patchTsConfigContent(first.content, {
            componentsPath: "src/design-system/ui",
            uiAlias: "~/ui",
            styledSystemAlias: "@/styled-system",
            componentsBarrel: true
        });
        expect(second.changed).toBe(false);
    });

    test("points ui alias directly to components directory when barrel is disabled", () => {
        const input = `{ "compilerOptions": {} }`;
        const result = patchTsConfigContent(input, {
            componentsPath: "src/ui",
            uiAlias: "@/ui",
            styledSystemAlias: "styled-system",
            componentsBarrel: false
        });
        expect(result.content).toContain('"./src/ui"');
        expect(result.content).not.toContain('"./src/ui/index"');
    });
});

describe("buildPandaConfigContent", () => {
    test("uses configured recipe/pattern paths, includes components glob, and emits importMap for custom alias", async () => {
        const root = createTempDir();
        await writeDreamyConfig(root, {
            tsx: true,
            paths: {
                components: "design-system/ui",
                recipes: "design-system/recipes",
                patterns: "design-system/patterns"
            },
            aliases: {
                ui: "~/ui",
                styledSystem: "@/styled-system"
            }
        });

        const config = await loadDreamyConfig({ cwd: root });
        const content = buildPandaConfigContent(config, "./app/**/*.{js,jsx,ts,tsx}");

        expect(content).toContain('import { patterns } from "./design-system/patterns";');
        expect(content).toContain(
            'import { recipes as recipeDefinitions } from "./design-system/recipes";'
        );
        expect(content).toContain('"./app/**/*.{js,jsx,ts,tsx}"');
        expect(content).toContain('"./design-system/ui/**/*.{js,jsx,ts,tsx}"');
        expect(content).toContain('css: ["@/styled-system/css"]');
        expect(content).toContain('jsx: ["@/styled-system/jsx", "~/ui"]');
    });

    test("always emits importMap with ui alias and avoids duplicate include globs", async () => {
        const root = createTempDir();
        await writeDreamyConfig(root, {
            tsx: true,
            paths: {
                components: "src/components/ui",
                recipes: "src/components/recipes",
                patterns: "src/components/patterns"
            }
        });

        const config = await loadDreamyConfig({ cwd: root });
        const content = buildPandaConfigContent(config, "./src/**/*.{js,jsx,ts,tsx}");

        expect(content).toContain('"./src/**/*.{js,jsx,ts,tsx}"');
        expect(content).not.toContain('"./src/components/ui/**/*.{js,jsx,ts,tsx}"');
        expect(content).toContain("importMap:");
        expect(content).toContain('jsx: ["styled-system/jsx", "@/ui"]');
        expect(content).not.toContain('outExtension: "js"');
    });
});

describe("detectFramework", () => {
    test("detects Next.js with src directory", () => {
        const root = createTempDir();
        mkdirSync(join(root, "src"));
        writeFileSync(join(root, "next.config.ts"), "export default {};", "utf-8");

        const fw = detectFramework(root, true);
        expect(fw?.type).toBe("nextjs");
        expect(fw?.defaultComponentsDir).toBe("src/components/ui");
        expect(fw?.cssPath).toBe("src/app/globals.css");
    });

    test("detects React Router v7", () => {
        const root = createTempDir();
        writeFileSync(join(root, "react-router.config.ts"), "export default {};", "utf-8");

        const fw = detectFramework(root, true);
        expect(fw?.type).toBe("react-router");
        expect(fw?.cssPath).toBe("app/app.css");
    });

    test("creates custom framework fallback when no known framework matches", () => {
        const root = createTempDir();
        expect(detectFramework(root, true)).toBeNull();

        const custom = createCustomFrameworkConfig(root, false);
        expect(custom.type).toBe("custom");
        expect(custom.defaultProviderPath).toBe("components/dreamy-provider.jsx");
    });
});

describe("unified diff and alias/JSX-aware comparison", () => {
    test("reports no changes when local file matches transformed custom-alias registry output", () => {
        const root = createTempDir();
        const registryTsx = `import { dreamy } from "styled-system/jsx";\nexport function Box(props: { label: string }) { return <dreamy.div>{props.label}</dreamy.div>; }\n`;
        const localFile = join(root, "box.jsx");

        const expectedJsx = transformRegistryContent(registryTsx, {
            type: "component",
            jsx: true,
            styledSystemAlias: "@/styled-system"
        });
        writeFileSync(localFile, expectedJsx, "utf-8");

        expect(
            compareContent(localFile, registryTsx, {
                type: "component",
                jsx: true,
                styledSystemAlias: "@/styled-system"
            })
        ).toBe(false);
    });

    test("generates standard unified diff patch with hunk headers", () => {
        const oldContent = "line 1\nconst a = 1;\nline 3\n";
        const newContent = "line 1\nconst a = 2;\nline 3\n";
        const patch = generateDiff(oldContent, newContent, "button.tsx");

        expect(patch).toContain("--- button.tsx\tlocal");
        expect(patch).toContain("+++ button.tsx\tregistry");
        expect(patch).toContain("@@");
        expect(patch).toContain("-const a = 1;");
        expect(patch).toContain("+const a = 2;");
    });
});

describe("createConflictResolver", () => {
    test("returns unchanged for identical content (ignoring CRLF vs LF) and write for new files", async () => {
        const root = createTempDir();
        const existingPath = join(root, "button.tsx");
        writeFileSync(existingPath, "export const a = 1;\r\n", "utf-8");

        const resolver = createConflictResolver({ interactive: false });

        expect(
            await resolver.resolve({
                filePath: join(root, "missing.tsx"),
                label: "missing.tsx",
                incomingContent: "export const b = 2;\n"
            })
        ).toBe("write");

        expect(
            await resolver.resolve({
                filePath: existingPath,
                label: "button.tsx",
                incomingContent: "export const a = 1;\n"
            })
        ).toBe("unchanged");
    });

    test("shows diff then overwrites, and honors sticky overwrite-all and skip-all", async () => {
        const root = createTempDir();
        const f1 = join(root, "a.tsx");
        const f2 = join(root, "b.tsx");
        const f3 = join(root, "c.tsx");
        writeFileSync(f1, "old 1\n", "utf-8");
        writeFileSync(f2, "old 2\n", "utf-8");
        writeFileSync(f3, "old 3\n", "utf-8");

        const responses: ConflictPromptChoice[] = ["diff", "overwrite", "overwrite-all"];
        const diffsShown: string[] = [];
        let promptCalls = 0;

        const resolver = createConflictResolver({
            interactive: true,
            promptFn: async () => {
                promptCalls++;
                return responses.shift() ?? "skip";
            },
            showDiffFn: (_label, diffText) => {
                diffsShown.push(diffText);
            }
        });

        expect(
            await resolver.resolve({ filePath: f1, label: "a.tsx", incomingContent: "new 1\n" })
        ).toBe("write");
        expect(diffsShown.length).toBe(1);
        expect(diffsShown[0]).toContain("-old 1");
        expect(diffsShown[0]).toContain("+new 1");

        expect(
            await resolver.resolve({ filePath: f2, label: "b.tsx", incomingContent: "new 2\n" })
        ).toBe("write");
        // f3 should auto-overwrite without prompting because of overwrite-all
        expect(
            await resolver.resolve({ filePath: f3, label: "c.tsx", incomingContent: "new 3\n" })
        ).toBe("write");
        expect(promptCalls).toBe(3);
    });
});

describe("Panda v2 vite config, barrels, and AI helpers", () => {
    test("updateViteConfig replaces tailwindcss with @pandacss/vite", async () => {
        const root = createTempDir();
        writeFileSync(
            join(root, "vite.config.ts"),
            `import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
    plugins: [tailwindcss(), react()]
});
`,
            "utf-8"
        );

        const fw = createFrameworkConfigForType(root, "vite", true);
        const ok = await updateViteConfig(root, fw, { skipConfirm: true, silent: true });
        expect(ok).toBe(true);

        const updated = await Bun.file(join(root, "vite.config.ts")).text();
        expect(updated).toContain('import pandacss from "@pandacss/vite";');
        expect(updated).toContain("pandacss({ transform: true })");
        expect(updated).not.toContain("@tailwindcss/vite");
        expect(updated).not.toContain("tailwindcss()");
    });

    test("ensurePlaceholderBarrels creates valid empty barrels when components are skipped", async () => {
        const root = createTempDir();
        await writeDreamyConfig(root, {
            tsx: true,
            paths: {
                components: "src/components/ui",
                recipes: "src/components/recipes",
                patterns: "src/components/patterns"
            }
        });
        const config = await loadDreamyConfig({ cwd: root });
        await ensurePlaceholderBarrels(config);

        expect(await Bun.file(join(root, "src/components/recipes/index.ts")).text()).toBe(
            "export const recipes = {};\n"
        );
        expect(await Bun.file(join(root, "src/components/patterns/index.ts")).text()).toBe(
            "export const patterns = {};\n"
        );
        expect(await Bun.file(join(root, "src/components/ui/index.ts")).text()).toBe(
            "export {};\n"
        );
    });

    test("detectExistingMcpClients and parseMcpClients support non-interactive setup", () => {
        const root = createTempDir();
        mkdirSync(join(root, ".cursor"));
        mkdirSync(join(root, ".vscode"));
        expect(detectExistingMcpClients(root)).toEqual(["cursor", "vscode"]);

        const emptyRoot = createTempDir();
        expect(detectExistingMcpClients(emptyRoot)).toEqual(["claude", "cursor"]);

        expect(parseMcpClients("all")).toEqual(["claude", "cursor", "vscode", "windsurf", "codex"]);
        expect(parseMcpClients("cursor,claude")).toEqual(["cursor", "claude"]);
    });

    test("default and optional skill packs and buildSkillsAddArgs include all skills and flags", () => {
        expect(DEFAULT_SKILL_GROUPS.map((group) => group.source)).toEqual([
            "dreamy-ui/dreamy-ui",
            "chakra-ui/panda",
            "vercel-labs/ui"
        ]);
        expect(DEFAULT_SKILLS).toEqual([
            "dreamy-ui",
            "dreamy-ui-frontend",
            "dreamy-ui-theming",
            "tailwind-to-dreamy",
            "dreamy-ui-motion",
            "panda-css",
            "panda-css-theming",
            "ui-sdk"
        ]);

        expect(OPTIONAL_SKILL_GROUPS.map((group) => group.source)).toEqual([
            "anthropics/skills",
            "emilkowalski/skills",
            "jakubkrehel/skills"
        ]);
        expect(OPTIONAL_SKILLS).toEqual([
            "frontend-design",
            "emil-design-eng",
            "break-ui",
            "better-ui"
        ]);

        expect(ALL_SKILL_GROUPS).toHaveLength(6);
        expect(ALL_SKILLS).toEqual([...DEFAULT_SKILLS, ...OPTIONAL_SKILLS]);

        const emilGroup = OPTIONAL_SKILL_GROUPS.find(
            (group) => group.source === "emilkowalski/skills"
        );
        expect(emilGroup).toBeDefined();
        expect(
            buildSkillsAddArgs(
                emilGroup!,
                { yes: true, agents: ["claude-code", "cursor"], global: true },
                true
            )
        ).toEqual([
            "-y",
            "skills",
            "add",
            "emilkowalski/skills",
            "--skill",
            "emil-design-eng",
            "--skill",
            "break-ui",
            "--agent",
            "claude-code",
            "--agent",
            "cursor",
            "--global",
            "--yes"
        ]);
    });
});

describe("Panda CSS lint setup (@pandacss/eslint-plugin)", () => {
    test("detectLinter detects oxlint, eslint flat, legacy eslintrc, and null", () => {
        const empty = createTempDir();
        expect(detectLinter(empty)).toBeNull();

        const oxlintDir = createTempDir();
        writeFileSync(join(oxlintDir, ".oxlintrc.json"), "{}\n", "utf-8");
        expect(detectLinter(oxlintDir)).toEqual({
            type: "oxlint",
            configFile: ".oxlintrc.json"
        });

        const flatDir = createTempDir();
        writeFileSync(join(flatDir, "eslint.config.mjs"), "export default [];\n", "utf-8");
        expect(detectLinter(flatDir)).toEqual({
            type: "eslint",
            configFile: "eslint.config.mjs",
            isCommonJsConfig: false
        });

        const cjsDir = createTempDir();
        writeFileSync(join(cjsDir, "eslint.config.cjs"), "module.exports = [];\n", "utf-8");
        expect(detectLinter(cjsDir)).toEqual({
            type: "eslint",
            configFile: "eslint.config.cjs",
            isCommonJsConfig: true
        });

        const legacyDir = createTempDir();
        writeFileSync(join(legacyDir, ".eslintrc.json"), "{}\n", "utf-8");
        expect(detectLinter(legacyDir)).toEqual({
            type: "eslint",
            configFile: ".eslintrc.json",
            isLegacyConfig: true
        });
    });

    test("patchOxlintConfigContent preserves comments and user overrides and is idempotent", () => {
        const input = `{
  // existing comment
  "jsPlugins": ["some-other-plugin"],
  "rules": {
    "@pandacss/no-debug": "error"
  }
}
`;
        const first = patchOxlintConfigContent(input);
        expect(first.changed).toBe(true);
        expect(first.content).toContain("// existing comment");
        expect(first.content).toContain('"some-other-plugin"');
        expect(first.content).toContain(`"${PANDA_OXLINT_PLUGIN}"`);
        expect(first.content).toContain('"@pandacss/no-invalid-token-paths": "error"');
        expect(first.content).toContain('"@pandacss/no-debug": "error"');

        const second = patchOxlintConfigContent(first.content);
        expect(second.changed).toBe(false);
    });

    test("patchEslintFlatConfigContent handles array, defineConfig, and unknown shapes safely", () => {
        const arrayInput = `import js from "@eslint/js";\n\nexport default [\n    js.configs.recommended\n];\n`;
        const patchedArray = patchEslintFlatConfigContent(arrayInput, "./panda.config.ts");
        expect(patchedArray.supported).toBe(true);
        expect(patchedArray.changed).toBe(true);
        expect(patchedArray.content).toContain(`import panda from "${PANDA_ESLINT_PLUGIN}";`);
        expect(patchedArray.content).toContain(
            'await panda.configs.recommended({ configPath: "./panda.config.ts" }),'
        );

        const repeat = patchEslintFlatConfigContent(patchedArray.content, "./panda.config.ts");
        expect(repeat.changed).toBe(false);

        const defineCfgInput = `import { defineConfig } from "eslint/config";\nexport default defineConfig([]);\n`;
        const patchedDefine = patchEslintFlatConfigContent(defineCfgInput, "./panda.config.ts");
        expect(patchedDefine.supported).toBe(true);
        expect(patchedDefine.changed).toBe(true);
        expect(patchedDefine.content).toContain(
            'await panda.configs.recommended({ configPath: "./panda.config.ts" })'
        );

        const nextDefineInput = `import { defineConfig } from "eslint/config";\nconst eslintConfig = defineConfig([\n  ...nextVitals,\n]);\nexport default eslintConfig;\n`;
        const patchedNextDefine = patchEslintFlatConfigContent(nextDefineInput, "./panda.config.ts");
        expect(patchedNextDefine.supported).toBe(true);
        expect(patchedNextDefine.changed).toBe(true);
        expect(patchedNextDefine.content).toContain(
            'await panda.configs.recommended({ configPath: "./panda.config.ts" }),'
        );

        const customInput = `const config = [];\nexport default config;\n`;
        const unsupported = patchEslintFlatConfigContent(customInput, "./panda.config.ts");
        expect(unsupported.supported).toBe(false);
        expect(unsupported.changed).toBe(false);
        expect(unsupported.content).toBe(customInput);
    });

    test("setupPandaLint configures oxlint, creates eslint.config.mjs, and skips legacy .eslintrc", async () => {
        const oxlintDir = createTempDir();
        await writeDreamyConfig(oxlintDir, { tsx: true });
        writeFileSync(join(oxlintDir, ".oxlintrc.json"), "{}\n", "utf-8");
        const oxlintConfig = await loadDreamyConfig({ cwd: oxlintDir });

        const oxlintResult = await setupPandaLint(oxlintDir, oxlintConfig, {
            skipInstall: true,
            silent: true
        });
        expect(oxlintResult).toEqual({
            linter: "oxlint",
            configUpdated: true,
            pluginInstalled: false
        });
        expect(await Bun.file(join(oxlintDir, ".oxlintrc.json")).text()).toContain(
            PANDA_OXLINT_PLUGIN
        );

        const eslintDir = createTempDir();
        await writeDreamyConfig(eslintDir, { tsx: true });
        writeFileSync(
            join(eslintDir, "package.json"),
            JSON.stringify({ devDependencies: { eslint: "^9.20.0" } }),
            "utf-8"
        );
        const eslintConfig = await loadDreamyConfig({ cwd: eslintDir });

        const eslintResult = await setupPandaLint(eslintDir, eslintConfig, {
            skipInstall: true,
            silent: true
        });
        expect(eslintResult).toEqual({
            linter: "eslint",
            configUpdated: true,
            pluginInstalled: false
        });
        expect(await Bun.file(join(eslintDir, "eslint.config.mjs")).text()).toBe(
            buildEslintConfigContent("./panda.config.ts")
        );

        const legacyDir = createTempDir();
        await writeDreamyConfig(legacyDir, { tsx: true });
        writeFileSync(join(legacyDir, ".eslintrc.json"), "{}\n", "utf-8");
        const legacyConfig = await loadDreamyConfig({ cwd: legacyDir });

        const legacyResult = await setupPandaLint(legacyDir, legacyConfig, {
            skipInstall: true,
            silent: true
        });
        expect(legacyResult).toEqual({
            linter: "eslint",
            configUpdated: false,
            pluginInstalled: false
        });
    });
});
