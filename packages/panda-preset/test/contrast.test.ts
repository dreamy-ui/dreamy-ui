import { describe, expect, test } from "bun:test";
import { getContrastColor, getContrastColorFromRgb, getRelativeLuminanceFromRgb } from "../src/theme/contrast";

describe("getContrastColor", () => {
    test("returns #ffffff for standard and saturated primaries (L <= 0.42)", () => {
        const whiteTextColors = [
            "#3B82F6",
            "#74a6f8",
            "#ef4444",
            "#f87171",
            "#8b5cf6",
            "#a78bfa",
            "#06b6d4",
            "#908efd",
            "#000000",
            "#000"
        ];

        for (const color of whiteTextColors) {
            expect(getContrastColor(color)).toBe("#ffffff");
        }
    });

    test("returns #000000 for genuinely bright and light colors (L > 0.42)", () => {
        const blackTextColors = [
            "#22d3ee",
            "#00ffff",
            "#0ff",
            "#eab308",
            "#facc15",
            "#4ade80",
            "#34d399",
            "#38bdf8",
            "#2dd4bf",
            "#fbbf24",
            "#a3e635",
            "#ffffff",
            "#fff"
        ];

        for (const color of blackTextColors) {
            expect(getContrastColor(color)).toBe("#000000");
        }
    });

    test("supports rgb(...), hsl(...), and oklch(...) inputs including 0-100% percentages", () => {
        expect(getContrastColor("rgb(59, 130, 246)")).toBe("#ffffff");
        expect(getContrastColor("rgb(250, 204, 21)")).toBe("#000000");
        expect(getContrastColor("hsl(217, 91%, 60%)")).toBe("#ffffff");
        expect(getContrastColor("hsl(180, 100%, 50%)")).toBe("#000000");
        expect(getContrastColor("hsl(0, 0%, 100%)")).toBe("#000000");
        expect(getContrastColor("hsl(0, 0%, 0%)")).toBe("#ffffff");
        expect(getContrastColor("oklch(62.31% 0.188 259.8)")).toBe("#ffffff");
        expect(getContrastColor("oklch(86.06% 0.1731 91.94)")).toBe("#000000");
        expect(getContrastColor("oklch(100% 0 none)")).toBe("#000000");
        expect(getContrastColor("oklch(0% 0 none)")).toBe("#ffffff");
    });

    test("supports 4/8-digit hex, named CSS colors, and angle units via colorjs.io", () => {
        expect(getContrastColor("#ffff")).toBe("#000000");
        expect(getContrastColor("#000f")).toBe("#ffffff");
        expect(getContrastColor("#ff000080")).toBe("#ffffff");
        expect(getContrastColor("white")).toBe("#000000");
        expect(getContrastColor("yellow")).toBe("#000000");
        expect(getContrastColor("rebeccapurple")).toBe("#ffffff");
        // 0.5turn = 180deg = cyan (#00ffff), bright -> black text
        expect(getContrastColor("hsl(0.5turn, 100%, 50%)")).toBe("#000000");
        expect(getContrastColor("hsl(180deg, 100%, 50%)")).toBe("#000000");
        expect(() => getContrastColor("")).toThrow();
        expect(() => getContrastColor("not-a-color")).toThrow();
    });

    test("exposes relative luminance and RGB helpers consistently", () => {
        expect(getRelativeLuminanceFromRgb(59, 130, 246)).toBeCloseTo(0.2355, 3);
        expect(getRelativeLuminanceFromRgb(116, 166, 248)).toBeCloseTo(0.3776, 3);
        expect(getRelativeLuminanceFromRgb(250, 204, 21)).toBeCloseTo(0.6356, 3);
        expect(getContrastColorFromRgb(59, 130, 246)).toBe("#ffffff");
        expect(getContrastColorFromRgb(250, 204, 21)).toBe("#000000");
    });
});
