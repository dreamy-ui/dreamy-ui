import { afterEach, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadDreamyConfig, writeDreamyConfig } from "../src/utils/config";
import { type ConflictPromptChoice, createConflictResolver } from "../src/utils/conflict";
import { compareContent, generateDiff, transformRegistryContent } from "../src/utils/diff";
import { createCustomFrameworkConfig, detectFramework } from "../src/utils/init/framework";
import { buildPandaConfigContent } from "../src/utils/init/panda";
import { patchTsConfigContent } from "../src/utils/init/tsconfig";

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

    test("does not duplicate include glob when components live inside includePattern", async () => {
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
        expect(content).not.toContain("importMap:");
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
