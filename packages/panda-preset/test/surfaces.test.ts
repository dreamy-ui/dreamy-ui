import { describe, expect, test } from "bun:test";
import Color from "colorjs.io";
import { createRuntimeThemeCss, resolveRuntimeThemeTokens } from "../src/runtime";
import { genBackgroundSurfaceTokens } from "../src/theme/colors";

describe("genBackgroundSurfaceTokens", () => {
    test("matches canvas for light bg.surface and uses 98.5% / 97% for light subtle / muted", () => {
        const surfaces = genBackgroundSurfaceTokens("#ffffff", "#0D0D0E");

        expect(surfaces.light.surface).toBe("#ffffff");

        const subtle = new Color(surfaces.light.subtle).to("oklch");
        const muted = new Color(surfaces.light.muted).to("oklch");

        expect(subtle.oklch.l).toBeCloseTo(0.985, 3);
        expect(muted.oklch.l).toBeCloseTo(0.97, 3);
        expect(subtle.oklch.l).toBeGreaterThan(muted.oklch.l);
    });

    test("elevates dark surfaces cleanly in order: bg < bg.subtle < bg.surface < bg.muted", () => {
        const darkBg = "#0D0D0E";
        const surfaces = genBackgroundSurfaceTokens("#ffffff", darkBg);

        const bgL = new Color(darkBg).to("oklch").oklch.l;
        const subtleL = new Color(surfaces.dark.subtle).to("oklch").oklch.l;
        const surfaceL = new Color(surfaces.dark.surface).to("oklch").oklch.l;
        const mutedL = new Color(surfaces.dark.muted).to("oklch").oklch.l;

        expect(subtleL).toBeGreaterThan(bgL);
        expect(surfaceL).toBeGreaterThan(subtleL);
        expect(mutedL).toBeGreaterThan(surfaceL);
    });

    test("preserves visible elevation on pure black (#000000) dark background", () => {
        const surfaces = genBackgroundSurfaceTokens("#ffffff", "#000000");

        const subtleL = new Color(surfaces.dark.subtle).to("oklch").oklch.l;
        const surfaceL = new Color(surfaces.dark.surface).to("oklch").oklch.l;
        const mutedL = new Color(surfaces.dark.muted).to("oklch").oklch.l;

        expect(subtleL).toBeGreaterThan(0.105);
        expect(surfaceL).toBeGreaterThan(subtleL);
        expect(mutedL).toBeGreaterThan(surfaceL);
    });

    test("exposes bgSurface in runtime tokens and emits --colors-bg-surface CSS variable", () => {
        const resolved = resolveRuntimeThemeTokens({
            backgrounds: { light: "#fafafa", dark: "#09090b" }
        });

        expect(resolved.light.bgSurface).toBe("#fafafa");
        expect(resolved.dark.bgSurface).toBeTruthy();

        const css = createRuntimeThemeCss({
            backgrounds: { light: "#fafafa", dark: "#09090b" }
        });

        expect(css).toContain("--colors-bg-surface: #fafafa;");
        expect(css).toContain(`--colors-bg-surface: ${resolved.dark.bgSurface};`);
    });
});
