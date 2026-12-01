import { getContrastColor } from "./theme/contrast";
import { type RadiiScaleKey, getRadiiScale } from "./theme/radii-scale";
import type { BorderRadius } from "./types";

export interface RuntimeLightDarkColor {
    light: string;
    dark: string;
}

export interface RuntimeThemeOptions {
    fonts?: {
        body?: string;
        heading?: string;
        mono?: string;
    };
    primaryColor?: string | RuntimeLightDarkColor;
    secondaryColor?: string | RuntimeLightDarkColor;
    buttonPrimaryTextColor?: string | RuntimeLightDarkColor;
    buttonSecondaryTextColor?: string | RuntimeLightDarkColor;
    rounded?: BorderRadius;
}

export { getContrastColor, getRadiiScale, type RadiiScaleKey };

function normalizeLightDark(
    value: string | RuntimeLightDarkColor
): RuntimeLightDarkColor {
    return typeof value === "string" ? { light: value, dark: value } : value;
}

function toCssRadiusValue(raw: string): string {
    const match = /^\{radii\.([^}]+)\}$/.exec(raw);
    return match ? `var(--radii-${match[1]})` : raw;
}

function buildBrandVars(
    prefix: "primary" | "secondary",
    color: string,
    fgOverride?: string
): string[] {
    const fg = fgOverride ?? getContrastColor(color);
    return [
        `--colors-${prefix}: ${color};`,
        `--colors-${prefix}-fg: ${fg};`,
        `--colors-${prefix}-hover: color-mix(in srgb, ${color}, currentColor 10%);`,
        `--colors-${prefix}-active: color-mix(in srgb, ${color}, currentColor 20%);`
    ];
}

/**
 * Generates unlayered CSS overriding Panda CSS token variables (`--fonts-*`, `--radii-*`,
 * `--colors-primary*`, `--colors-secondary*`) at runtime without needing `node:*` or `@pandacss/dev`.
 */
export function createRuntimeThemeCss(options: RuntimeThemeOptions): string {
    const rootVars: string[] = [];
    const lightVars: string[] = [];
    const darkVars: string[] = [];

    if (options.fonts?.body) {
        rootVars.push(`--fonts-body: ${options.fonts.body};`);
        if (!options.fonts.heading) {
            rootVars.push(`--fonts-heading: ${options.fonts.body};`);
        }
    }
    if (options.fonts?.heading) {
        rootVars.push(`--fonts-heading: ${options.fonts.heading};`);
    }
    if (options.fonts?.mono) {
        rootVars.push(`--fonts-mono: ${options.fonts.mono};`);
    }

    if (options.rounded) {
        const scale = getRadiiScale(options.rounded);
        for (const [key, rawValue] of Object.entries(scale) as [RadiiScaleKey, string][]) {
            rootVars.push(`--radii-${key}: ${toCssRadiusValue(rawValue)};`);
        }
    }

    if (options.primaryColor) {
        const primary = normalizeLightDark(options.primaryColor);
        const primaryFg = options.buttonPrimaryTextColor
            ? normalizeLightDark(options.buttonPrimaryTextColor)
            : undefined;
        lightVars.push(...buildBrandVars("primary", primary.light, primaryFg?.light));
        darkVars.push(...buildBrandVars("primary", primary.dark, primaryFg?.dark));
    }

    if (options.secondaryColor) {
        const secondary = normalizeLightDark(options.secondaryColor);
        const secondaryFg = options.buttonSecondaryTextColor
            ? normalizeLightDark(options.buttonSecondaryTextColor)
            : undefined;
        lightVars.push(...buildBrandVars("secondary", secondary.light, secondaryFg?.light));
        darkVars.push(...buildBrandVars("secondary", secondary.dark, secondaryFg?.dark));
    }

    const blocks: string[] = [];
    if (rootVars.length > 0) {
        blocks.push(`:root, :host { ${rootVars.join(" ")} }`);
    }
    if (lightVars.length > 0) {
        blocks.push(`:root, :host, [data-theme="light"] { ${lightVars.join(" ")} }`);
    }
    if (darkVars.length > 0) {
        blocks.push(`[data-theme="dark"] { ${darkVars.join(" ")} }`);
    }

    return blocks.join("\n");
}
