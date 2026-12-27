import { describe, expect, test } from "bun:test";
import Color from "colorjs.io";
import { createRuntimeThemeCss, resolveRuntimeThemeTokens } from "../src/runtime";
import { genBackgroundSurfaceTokens, genBorderTokens } from "../src/theme/colors";

describe("genBorderTokens", () => {
    test("emits solid oklch colors without alpha channel", () => {
        for (const bg of ["#ffffff", "#fafafa", "#0D0D0E", "#000000", "#0f172a"]) {
            const borders = genBorderTokens(bg);
            for (const value of [borders.muted, borders.default, borders.hover]) {
                expect(value.startsWith("oklch(")).toBe(true);
                expect(value.includes("/")).toBe(false);
                const parsed = new Color(value);
                expect(parsed.alpha).toBe(1);
            }
        }
    });

    test("derives light borders relative to background in order: bg > muted > default > hover", () => {
        for (const bg of ["#ffffff", "#fafafa", "#f3f4f6"]) {
            const borders = genBorderTokens(bg);
            const bgL = new Color(bg).to("oklch").oklch.l;
            const mutedL = new Color(borders.muted).to("oklch").oklch.l;
            const defaultL = new Color(borders.default).to("oklch").oklch.l;
            const hoverL = new Color(borders.hover).to("oklch").oklch.l;

            expect(bgL).toBeGreaterThan(mutedL);
            expect(mutedL).toBeGreaterThan(defaultL);
            expect(defaultL).toBeGreaterThan(hoverL);
        }
    });

    test("derives dark borders relative to background including #000000 and #0f172a", () => {
        for (const bg of ["#0D0D0E", "#080808", "#000000", "#0f172a", "#1a1625"]) {
            const borders = genBorderTokens(bg);
            const surfaces = genBackgroundSurfaceTokens("#ffffff", bg).dark;

            const bgL = new Color(bg).to("oklch").oklch.l;
            const mutedBgL = new Color(surfaces.muted).to("oklch").oklch.l;
            const mutedL = new Color(borders.muted).to("oklch").oklch.l;
            const defaultL = new Color(borders.default).to("oklch").oklch.l;
            const hoverL = new Color(borders.hover).to("oklch").oklch.l;

            expect(mutedL).toBeGreaterThan(bgL);
            expect(defaultL).toBeGreaterThan(mutedBgL);
            expect(defaultL).toBeGreaterThan(mutedL);
            expect(hoverL).toBeGreaterThan(defaultL);
        }
    });

    test("uses powerless hue none when border chroma scale is 0", () => {
        const borders = genBorderTokens("#ffffff", 0);
        expect(borders.default).toContain(" 0 none)");
        expect(borders.muted).toContain(" 0 none)");
        expect(borders.hover).toContain(" 0 none)");
    });

    test("exposes solid border tokens in runtime and emits --colors-border* CSS variables", () => {
        const resolved = resolveRuntimeThemeTokens({
            backgrounds: { light: "#ffffff", dark: "#0f172a" },
            colorTuning: {
                border: {
                    chroma: 1.5,
                    lightness: { default: 0.02, muted: 0.01, hover: -0.02 }
                }
            }
        });

        expect(resolved.light.border.startsWith("oklch(")).toBe(true);
        expect(resolved.dark.border.startsWith("oklch(")).toBe(true);
        expect(resolved.light.border.includes("/")).toBe(false);
        expect(resolved.dark.border.includes("/")).toBe(false);
        expect(resolved.light.border).not.toBe(resolved.light.alpha[200]);

        const css = createRuntimeThemeCss({
            backgrounds: { light: "#ffffff", dark: "#0f172a" },
            colorTuning: {
                border: {
                    chroma: 1.5,
                    lightness: { default: 0.02, muted: 0.01, hover: -0.02 }
                }
            }
        });

        expect(css).toContain(`--colors-border: ${resolved.light.border};`);
        expect(css).toContain(`--colors-border-muted: ${resolved.light.borderMuted};`);
        expect(css).toContain(`--colors-border-hover: ${resolved.light.borderHover};`);
        expect(css).toContain(`--colors-border: ${resolved.dark.border};`);
        expect(css).toContain(`--colors-border-muted: ${resolved.dark.borderMuted};`);
        expect(css).toContain(`--colors-border-hover: ${resolved.dark.borderHover};`);
    });
});
