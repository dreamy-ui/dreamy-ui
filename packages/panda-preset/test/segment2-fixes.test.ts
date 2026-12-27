import { describe, expect, test } from "bun:test";
import { conditions } from "../src/theme/conditions";
import createDreamyPreset from "../src/theme/preset";
import { shadows } from "../src/theme/semantic-tokens/shadows";

describe("PRESET-19.6 dark shadows", () => {
    test("uses whiteAlpha.100 inset rim and stronger blackAlpha drop shadows in _dark while keeping base unchanged", () => {
        for (const key of ["xs", "sm", "md", "lg", "xl", "2xl"] as const) {
            const val = shadows[key].value as { base: string; _dark: string };
            expect(val.base).toContain("colors.blackAlpha.100");
            expect(val._dark).toContain("inset {colors.whiteAlpha.100}");
            expect(val._dark).not.toContain("inset {colors.blackAlpha.100}");
            expect(val._dark).toMatch(/colors\.blackAlpha\.(400|500|600)/);
        }
    });
});

describe("PRESET-19.11 rem breakpoint conditions", () => {
    test("aligns conditions.extend.md and lg with Panda rem breakpoints", () => {
        expect(conditions?.extend?.md).toBe("@media (min-width: 48rem)");
        expect(conditions?.extend?.lg).toBe("@media (min-width: 64rem)");
    });
});

describe("PRESET-10 semantic color base defaults", () => {
    test("defines base matching _light on all semantic color tokens", () => {
        const preset = createDreamyPreset({
            primaryColor: { light: "#2563eb", dark: "#60a5fa" },
            secondaryColor: { light: "#7c3aed", dark: "#a78bfa" }
        });
        const colors = preset.theme?.extend?.semanticTokens?.colors as Record<string, unknown>;

        const checkToken = (node: unknown, path: string) => {
            if (!node || typeof node !== "object") return;
            const record = node as Record<string, unknown>;
            if ("value" in record) {
                const value = record.value;
                if (value && typeof value === "object" && "_light" in value) {
                    const cond = value as { base?: unknown; _light?: unknown; _dark?: unknown };
                    expect(cond.base, `${path} should define base`).toBe(cond._light);
                }
                return;
            }
            for (const [k, v] of Object.entries(record)) {
                checkToken(v, `${path}.${k}`);
            }
        };

        checkToken(colors, "colors");
    });
});
