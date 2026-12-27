import { describe, expect, test } from "bun:test";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import Color from "colorjs.io";
import { defineParts } from "../src/define-parts";
import { removeGeneratedRecipeContextFiles, removeJsxElements } from "../src/plugin/remove-jsx-elements";
import { extractInterfaceKeys, updateIsValidProp } from "../src/plugin/update-is-valid-prop";
import { updateStyleContextTypes, writeDreamyStyleContext } from "../src/plugin/update-style-context";
import { getColorSchemes } from "../src/recipes/color-scheme";
import {
    createRuntimeThemeCss,
    getContrastRatio,
    resolveRuntimeThemeTokens,
    sanitizeCssFontFamily
} from "../src/runtime";
import { genForegroundTokens } from "../src/theme/colors";
import { globalCss } from "../src/theme/global-css";
import createDreamyPreset from "../src/theme/preset";
import { staticCss } from "../src/theme/staticCss";
import { typographyUtilities } from "../src/theme/utils/typography";

describe("PRESET-09 font sanitization", () => {
    test("rejects CSS injection vectors while allowing valid stacks", () => {
        expect(sanitizeCssFontFamily("Inter; } body { background: red !important; } :root { --x: 1")).toBeNull();
        expect(sanitizeCssFontFamily("Inter */ } body { color: red } /*")).toBeNull();
        expect(sanitizeCssFontFamily("url(https://evil.test/font.woff2)")).toBeNull();
        expect(sanitizeCssFontFamily("Inter\n} body{}")).toBeNull();
        expect(sanitizeCssFontFamily('Inter "unclosed')).toBeNull();
        expect(sanitizeCssFontFamily("Inter, @import url(x)")).toBeNull();

        expect(sanitizeCssFontFamily("Inter")).toBe("Inter");
        expect(sanitizeCssFontFamily('var(--font-geist), "Geist Sans", sans-serif')).toBe(
            'var(--font-geist), "Geist Sans", sans-serif'
        );
        expect(sanitizeCssFontFamily("'JetBrains Mono', ui-monospace, monospace")).toBe(
            "'JetBrains Mono', ui-monospace, monospace"
        );

        const css = createRuntimeThemeCss({
            fonts: {
                body: "Inter; } body { background: red !important; } :root { --x: 1",
                heading: 'var(--font-manrope), "Manrope", sans-serif'
            }
        });
        expect(css).not.toContain("background: red");
        expect(css).not.toContain("--fonts-body:");
        expect(css).toContain('--fonts-heading: var(--font-manrope), "Manrope", sans-serif;');
    });
});

describe("PRESET-14 preset immutability and config cleanup", () => {
    test("does not mutate frozen optionsArg and drops dead colorPalette config", () => {
        const frozen = Object.freeze({ fonts: Object.freeze({ body: "Inter" }) });
        const preset = createDreamyPreset(frozen);
        expect(frozen.fonts).toEqual({ body: "Inter" });
        expect((preset.theme?.extend as Record<string, unknown>)?.colorPalette).toBeUndefined();
        expect(preset.theme?.extend?.tokens?.fonts?.body?.value).toEqual(["Inter", "sans-serif"]);
        expect(preset.theme?.extend?.tokens?.fonts?.heading?.value).toEqual([
            "Inter",
            "Inter",
            "sans-serif"
        ]);
    });
});

describe("PRESET-16 genForegroundTokens", () => {
    test("chooses higher-contrast polarity on mid-lightness backgrounds", () => {
        const bg = "oklch(50% 0 none)";
        const fg = genForegroundTokens(bg);
        expect(getContrastRatio(fg.max, bg)).toBeGreaterThanOrEqual(4.5);
        expect(getContrastRatio(fg.normal, bg)).toBeGreaterThanOrEqual(4.5);
    });

    test("aligns medium/disabled chroma caps and uses powerless hue none when chromaScale is 0", () => {
        const highChroma = genForegroundTokens("#1a1a2e", 10);
        const maxC = Number(new Color(highChroma.max).to("oklch").oklch.c);
        const mediumC = Number(new Color(highChroma.medium).to("oklch").oklch.c);
        const disabledC = Number(new Color(highChroma.disabled).to("oklch").oklch.c);
        expect(mediumC).toBeGreaterThanOrEqual(maxC);
        expect(disabledC).toBeGreaterThanOrEqual(maxC);

        const neutral = genForegroundTokens("#0f172a", 0);
        expect(neutral.max).toContain(" 0 none)");
        expect(neutral.normal).toContain(" 0 none)");
        expect(neutral.medium).toContain(" 0 none)");
        expect(neutral.disabled).toContain(" 0 none)");
    });
});

describe("PRESET-17 runtime color validation", () => {
    test("ignores invalid backgrounds and falls back invalid primary/secondary colors", () => {
        const css = createRuntimeThemeCss({ backgrounds: { light: "not-a-color" } });
        expect(css).not.toContain("--colors-bg:");
        expect(css).not.toContain("--colors-border:");

        const resolved = resolveRuntimeThemeTokens({
            primaryColor: { light: "not-a-color", dark: "#3b82f6" },
            secondaryColor: "also-invalid"
        });
        expect(resolved.light.primary).toBe("oklch(0% 0 none)");
        expect(resolved.dark.primary).toBe("#3b82f6");
        expect(resolved.light.secondary).toBe("oklch(0% 0 none)");
        expect(resolved.light.primarySubtle).not.toContain("not-a-color");
    });

    test("keeps border tokens synced when only colorTuning.fg is provided", () => {
        const css = createRuntimeThemeCss({ colorTuning: { fg: { chroma: 0.5 } } });
        expect(css).toContain("--colors-fg:");
        expect(css).toContain("--colors-border:");
    });
});

describe("PRESET-08/11/19 theme/recipe fixes", () => {
    test("medium utility uses fontWeights.medium with no normal shorthand", () => {
        const medium = typographyUtilities.medium;
        expect(medium.shorthand).toBeUndefined();
        const result = medium.transform?.(true, {
            token: (key: string) => `var(--${key.replace(".", "-")})`
        } as never);
        expect(result).toEqual({ fontWeight: "var(--fontWeights-medium)" });
    });

    test("leading/tracking fall back to raw CSS value", () => {
        const token = () => "";
        expect(typographyUtilities.leading.transform?.("1.2", { token } as never)).toEqual({
            lineHeight: "1.2"
        });
        expect(typographyUtilities.tracking.transform?.("0.05em", { token } as never)).toEqual({
            letterSpacing: "0.05em"
        });
    });

    test("staticCss uses border token and globalCss drops invalid fontSmoothing", () => {
        expect(staticCss?.extend?.css?.[0]?.properties?.color).toContain("border");
        expect(staticCss?.extend?.css?.[0]?.properties?.color).not.toContain("colors.border");
        expect((globalCss.html as Record<string, unknown>)?.fontSmoothing).toBeUndefined();
    });

    test("color-scheme allows schemeProps to override generated fg/subtle vars", () => {
        const schemes = getColorSchemes(
            "--test",
            (scheme) => (scheme === "primary" ? { "--test-fg": "red", "--test-subtle-fg": "blue" } : {}),
            undefined,
            { generateFg: true, generateSubtle: true }
        );
        expect(schemes.primary["--test-fg"]).toBe("red");
        expect(schemes.primary["--test-subtle-fg"]).toBe("blue");
    });

    test("defineParts throws descriptive error for unknown part", () => {
        const parts = defineParts({ root: { selector: "& .root" } });
        expect(() => parts({ typo: { color: "red" } } as never)).toThrow(/Unknown part "typo"/);
    });
});

describe("Plugin fixes (PRESET-01, 18, 19.4, VCORE-02, VCORE-04)", () => {
    test("extractInterfaceKeys parses LocalSystemProperties and handles missing brace", () => {
        const src = `
interface LocalSystemProperties {
  display?: string
  nested?: {
    inner?: string
  }
  color?: string
}
export interface BrokenWithoutBrace extends Foo
`;
        expect(extractInterfaceKeys(src, "LocalSystemProperties")).toEqual(["display", "nested", "color"]);
        expect(extractInterfaceKeys(src, "BrokenWithoutBrace")).toEqual([]);
        expect(
            extractInterfaceKeys("interface SingleLine { a?: string; b?: { c?: number }; d?: boolean }", "SingleLine")
        ).toEqual(["a", "b", "d"]);
    });

    test("updateIsValidProp supports .mjs and throws on missing marker", async () => {
        const dir = await fs.mkdtemp(path.join(os.tmpdir(), "dreamy-valid-prop-"));
        try {
            const typesDir = path.join(dir, "types");
            const jsxDir = path.join(dir, "jsx");
            await fs.mkdir(typesDir);
            await fs.mkdir(jsxDir);
            await fs.writeFile(
                path.join(typesDir, "system.d.ts"),
                "interface LocalSystemProperties {\n  customUtility?: string\n}\n"
            );
            await fs.writeFile(path.join(jsxDir, "index.mjs"), "");
            await fs.writeFile(
                path.join(jsxDir, "is-valid-prop.mjs"),
                `const cssPropertySet = new Set([])\nconst cssPropertySelectorRe = /&|@/\nexport function isCssProperty(value) {\n  return cssPropertySet.has(value) || value.startsWith("--") || cssPropertySelectorRe.test(value)\n}\n`
            );

            await updateIsValidProp(typesDir, jsxDir);
            const updated = await fs.readFile(path.join(jsxDir, "is-valid-prop.mjs"), "utf8");
            expect(updated).toContain('"customUtility"');
            expect(updated).toContain("dreamyUiExtraProps.has(value)");

            await fs.writeFile(path.join(jsxDir, "is-valid-prop.mjs"), "export function isCssProperty() {}");
            await expect(updateIsValidProp(typesDir, jsxDir)).rejects.toThrow("cssPropertySelectorRe");
        } finally {
            await fs.rm(dir, { recursive: true, force: true });
        }
    });

    test("updateStyleContextTypes patches Panda v2.8 4-arg SlotRecipeRuntimeFn", async () => {
        const dir = await fs.mkdtemp(path.join(os.tmpdir(), "dreamy-style-ctx-"));
        try {
            const dts = `import type { RecipeSelection, SlotRecipeDefinition, SlotRecipeRuntimeFn, SlotRecipeVariantRecord } from '../types/recipe';
export type StyleContextInput = SlotRecipeRuntimeFn<string, any, any, any> | RuntimeSlotRecipeFn | AnySlotRecipeDefinition;
export type SlotRecipePropsOf<R extends StyleContextInput> = R extends RuntimeSlotRecipeFn ? R['__type'] : R extends SlotRecipeRuntimeFn<any, infer P, any, any> ? P : R extends SlotRecipeDefinition<any, infer T> ? RecipeSelection<T> : never;
export interface StyleContext<R extends StyleContextInput> {}
export declare function createStyleContext<R extends StyleContextInput>(recipeInput: R): StyleContext<R>;
`;
            await fs.writeFile(path.join(dir, "create-style-context.d.ts"), dts);
            await updateStyleContextTypes(dir);
            const updated = await fs.readFile(path.join(dir, "create-style-context.d.ts"), "utf8");
            expect(updated).toContain("import type { RecipeRuntimeFn, RecipeSelection");
            expect(updated).toContain("| RecipeRuntimeFn<any, any>");
            expect(updated).toContain(": R extends RecipeRuntimeFn<infer P, any> ? P");
            expect(updated).toContain("options?: StyleContextOptions | undefined");

            await fs.writeFile(path.join(dir, "index.mjs"), "");
            await writeDreamyStyleContext(dir);
            const mjs = await fs.readFile(path.join(dir, "create-style-context.mjs"), "utf8");
            expect(mjs).toContain('from "../css/index.mjs"');
            expect(mjs).toContain('from "./factory.mjs"');
            expect(mjs).toContain('from "./helper.mjs"');
            expect(mjs).toContain("isConfigSingleRecipe");
        } finally {
            await fs.rm(dir, { recursive: true, force: true });
        }
    });

    test("removeJsxElements emits .mjs imports and removes stale .mjs recipe context files", async () => {
        const dir = await fs.mkdtemp(path.join(os.tmpdir(), "dreamy-remove-jsx-"));
        try {
            await fs.writeFile(path.join(dir, "index.mjs"), "");
            await fs.writeFile(path.join(dir, "create-slot-recipe-context.mjs"), "");
            await fs.writeFile(path.join(dir, "create-recipe-context.mjs"), "");
            await removeJsxElements(dir);
            await removeGeneratedRecipeContextFiles(dir);
            const idx = await fs.readFile(path.join(dir, "index.mjs"), "utf8");
            expect(idx).toContain("./factory.mjs");
            expect(idx).not.toContain("./factory.js");
            const remaining = await fs.readdir(dir);
            expect(remaining).not.toContain("create-slot-recipe-context.mjs");
            expect(remaining).not.toContain("create-recipe-context.mjs");
        } finally {
            await fs.rm(dir, { recursive: true, force: true });
        }
    });
});
