import Color from "colorjs.io";
import {
    type AlphaStep,
    type ResolvedBorderOffsets,
    type ResolvedFgOffsets,
    genAlphaTokens,
    genBackgroundSurfaceTokens,
    genBorderTokens,
    genForegroundTokens,
    resolveModeNumber
} from "./theme/colors";
import { getContrastColor, getContrastColorFromRgb } from "./theme/contrast";
import type { ColorTuning, LightDarkNumber } from "./theme/preset";
import { type RadiiScaleKey, getRadiiScale } from "./theme/radii-scale";
import type { BorderRadius } from "./types";

export interface RuntimeLightDarkColor {
    light: string;
    dark: string;
}

export interface RuntimeBackgrounds {
    light?: string;
    dark?: string;
}

export interface RuntimeThemeOptions {
    backgrounds?: RuntimeBackgrounds;
    /**
     * Fallback backgrounds used when `colorTuning.fg` is provided without explicit `backgrounds`.
     * Defaults to `{ light: "oklch(100% 0 none)", dark: "oklch(15.95% 0.0021 286.16)" }`.
     */
    defaultBackgrounds?: RuntimeLightDarkColor;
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
    colorTuning?: ColorTuning;
}

export interface ResolvedModeTokens {
    bg: string;
    bgSurface: string;
    bgSubtle: string;
    bgMuted: string;
    bgPanel: string;
    inverted: string;
    fgMax: string;
    fg: string;
    fgMedium: string;
    fgDisabled: string;
    primary: string;
    primaryFg: string;
    primarySubtle: string;
    primarySubtleFg: string;
    secondary: string;
    secondaryFg: string;
    secondarySubtle: string;
    secondarySubtleFg: string;
    alpha: Record<AlphaStep, string>;
    borderMuted: string;
    border: string;
    borderHover: string;
}

export interface ResolvedRuntimeThemeTokens {
    light: ResolvedModeTokens;
    dark: ResolvedModeTokens;
    radii: Record<RadiiScaleKey, string>;
}

export {
    getContrastColor,
    getRadiiScale,
    type AlphaStep,
    type ColorTuning,
    type LightDarkNumber,
    type RadiiScaleKey
};

const DEFAULT_LIGHT_BG = "oklch(100% 0 none)";
const DEFAULT_DARK_BG = "oklch(15.95% 0.0021 286.16)";
const DEFAULT_PRIMARY: RuntimeLightDarkColor = {
    light: "oklch(0% 0 none)",
    dark: "oklch(100% 0 none)"
};
const DEFAULT_SECONDARY: RuntimeLightDarkColor = {
    light: "oklch(0% 0 none)",
    dark: "oklch(100% 0 none)"
};

const ALPHA_STEPS: readonly AlphaStep[] = [
    50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950
];

function normalizeLightDark(
    value: string | RuntimeLightDarkColor
): RuntimeLightDarkColor {
    return typeof value === "string" ? { light: value, dark: value } : value;
}

function toCssRadiusValue(raw: string): string {
    const match = /^\{radii\.([^}]+)\}$/.exec(raw);
    return match ? `var(--radii-${match[1]})` : raw;
}

/**
 * Validates a CSS font-family stack to prevent CSS breakout/injection while allowing
 * normal stacks including quotes, spaces, commas, hyphens, and `var(--...)`.
 */
const UNSAFE_CSS_FONT_RE = /[;{}<>\\\r\n]|\/\*|\*\/|@import|url\s*\(/i;
const SAFE_CSS_FONT_RE = /^[a-zA-Z0-9\s,'"().\-_]+$/;

export function sanitizeCssFontFamily(value: string): string | null {
    const trimmed = value.trim();
    if (!trimmed) return null;
    if (UNSAFE_CSS_FONT_RE.test(trimmed)) return null;
    if (!SAFE_CSS_FONT_RE.test(trimmed)) return null;

    let singleOpen = false;
    let doubleOpen = false;
    let parenDepth = 0;
    for (const ch of trimmed) {
        if (ch === "'" && !doubleOpen) singleOpen = !singleOpen;
        else if (ch === '"' && !singleOpen) doubleOpen = !doubleOpen;
        else if (!singleOpen && !doubleOpen) {
            if (ch === "(") parenDepth++;
            else if (ch === ")") {
                parenDepth--;
                if (parenDepth < 0) return null;
            }
        }
    }
    if (singleOpen || doubleOpen || parenDepth !== 0) return null;
    return trimmed;
}

/**
 * Safely checks whether a CSS color string can be parsed by `colorjs.io`.
 */
export function isValidCssColor(value: string): boolean {
    if (!value || !value.trim()) return false;
    try {
        new Color(value.trim());
        return true;
    } catch {
        return false;
    }
}

function safeContrastColor(color: string, fallback: "#000000" | "#ffffff" = "#ffffff"): string {
    try {
        return getContrastColor(color);
    } catch {
        try {
            const c = new Color(color).to("srgb");
            const r = Math.max(0, Math.min(255, Math.round((c.coords[0] ?? 0) * 255)));
            const g = Math.max(0, Math.min(255, Math.round((c.coords[1] ?? 0) * 255)));
            const b = Math.max(0, Math.min(255, Math.round((c.coords[2] ?? 0) * 255)));
            return getContrastColorFromRgb(r, g, b);
        } catch {
            return fallback;
        }
    }
}

/**
 * Computes WCAG 2.1 luminance contrast ratio between two CSS colors (1–21).
 */
export function getContrastRatio(colorA: string, colorB: string): number {
    try {
        const c1 = new Color(colorA);
        const c2 = new Color(colorB);
        const l1 = c1.luminance + 0.05;
        const l2 = c2.luminance + 0.05;
        return l1 > l2 ? l1 / l2 : l2 / l1;
    } catch {
        return 1;
    }
}

/**
 * Returns the OKLCH hue (0–360) of a CSS color, or `245` if achromatic/invalid.
 */
export function getColorHue(color: string, fallback = 245): number {
    try {
        const oklch = new Color(color).to("oklch");
        const h = oklch.oklch.h;
        if (Number.isNaN(h) || h === undefined || oklch.oklch.c < 0.005) {
            return fallback;
        }
        return Math.round(((h % 360) + 360) % 360);
    } catch {
        return fallback;
    }
}

function buildSubtleColor(color: string, mode: "light" | "dark"): string {
    return `color-mix(in oklch, ${color} ${mode === "light" ? "12%" : "16%"}, transparent)`;
}

function buildSubtleFgColor(color: string, mode: "light" | "dark"): string {
    return mode === "light"
        ? `color-mix(in oklch, ${color}, oklch(0% 0 none) 45%)`
        : `color-mix(in oklch, ${color}, oklch(100% 0 none) 25%)`;
}

function buildBrandVars(
    prefix: "primary" | "secondary",
    color: string,
    mode: "light" | "dark",
    fgOverride?: string
): string[] {
    const fg = fgOverride && isValidCssColor(fgOverride) ? fgOverride : safeContrastColor(color);
    return [
        `--colors-${prefix}: ${color};`,
        `--colors-${prefix}-fg: ${fg};`,
        `--colors-${prefix}-hover: color-mix(in oklch, ${color}, currentColor 10%);`,
        `--colors-${prefix}-active: color-mix(in oklch, ${color}, currentColor 20%);`,
        `--colors-${prefix}-subtle: ${buildSubtleColor(color, mode)};`,
        `--colors-${prefix}-subtle-fg: ${buildSubtleFgColor(color, mode)};`
    ];
}

function resolveFgOffsets(
    colorTuning: ColorTuning | undefined,
    mode: "light" | "dark"
): ResolvedFgOffsets {
    return {
        max: resolveModeNumber(colorTuning?.fg?.lightness?.max, mode, 0),
        normal: resolveModeNumber(colorTuning?.fg?.lightness?.normal, mode, 0),
        medium: resolveModeNumber(colorTuning?.fg?.lightness?.medium, mode, 0),
        disabled: resolveModeNumber(colorTuning?.fg?.lightness?.disabled, mode, 0)
    };
}

function resolveBorderOffsets(
    colorTuning: ColorTuning | undefined,
    mode: "light" | "dark"
): ResolvedBorderOffsets {
    const fg = resolveFgOffsets(colorTuning, mode);
    const borderLightness = colorTuning?.border?.lightness;
    const isBorderDefined = borderLightness !== undefined;
    return {
        default: resolveModeNumber(
            borderLightness?.default,
            mode,
            isBorderDefined ? 0 : fg.normal
        ),
        muted: resolveModeNumber(borderLightness?.muted, mode, isBorderDefined ? 0 : fg.disabled),
        hover: resolveModeNumber(borderLightness?.hover, mode, isBorderDefined ? 0 : fg.normal)
    };
}

function hasFgTuning(colorTuning: ColorTuning | undefined): boolean {
    if (!colorTuning?.fg) return false;
    const { chroma, lightness } = colorTuning.fg;
    return (
        chroma !== undefined ||
        lightness?.max !== undefined ||
        lightness?.normal !== undefined ||
        lightness?.medium !== undefined ||
        lightness?.disabled !== undefined
    );
}

function hasBorderTuning(colorTuning: ColorTuning | undefined): boolean {
    if (!colorTuning?.border) return false;
    const { chroma, lightness } = colorTuning.border;
    return (
        chroma !== undefined ||
        lightness?.default !== undefined ||
        lightness?.muted !== undefined ||
        lightness?.hover !== undefined
    );
}

function hasAlphaTuning(colorTuning: ColorTuning | undefined): boolean {
    if (!colorTuning?.alpha) return false;
    return colorTuning.alpha.hue !== undefined || colorTuning.alpha.chroma !== undefined;
}

/**
 * Generates unlayered CSS overriding Panda CSS token variables (`--fonts-*`, `--radii-*`,
 * `--colors-primary*`, `--colors-secondary*`, `--colors-bg*`, `--colors-fg*`,
 * `--colors-border*`, `--colors-black-alpha-*`, `--colors-white-alpha-*`) at runtime without
 * needing `node:*` or `@pandacss/dev`.
 */
export function createRuntimeThemeCss(options: RuntimeThemeOptions): string {
    const rootVars: string[] = [];
    const lightVars: string[] = [];
    const darkVars: string[] = [];

    const safeBodyFont = options.fonts?.body ? sanitizeCssFontFamily(options.fonts.body) : null;
    const safeHeadingFont = options.fonts?.heading
        ? sanitizeCssFontFamily(options.fonts.heading)
        : null;
    const safeMonoFont = options.fonts?.mono ? sanitizeCssFontFamily(options.fonts.mono) : null;

    if (safeBodyFont) {
        rootVars.push(`--fonts-body: ${safeBodyFont};`);
        if (!options.fonts?.heading) {
            rootVars.push(`--fonts-heading: ${safeBodyFont};`);
        }
    }
    if (safeHeadingFont) {
        rootVars.push(`--fonts-heading: ${safeHeadingFont};`);
    }
    if (safeMonoFont) {
        rootVars.push(`--fonts-mono: ${safeMonoFont};`);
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
        if (isValidCssColor(primary.light)) {
            lightVars.push(...buildBrandVars("primary", primary.light, "light", primaryFg?.light));
        }
        if (isValidCssColor(primary.dark)) {
            darkVars.push(...buildBrandVars("primary", primary.dark, "dark", primaryFg?.dark));
        }
    } else if (options.buttonPrimaryTextColor) {
        const primaryFg = normalizeLightDark(options.buttonPrimaryTextColor);
        if (isValidCssColor(primaryFg.light)) {
            lightVars.push(`--colors-primary-fg: ${primaryFg.light};`);
        }
        if (isValidCssColor(primaryFg.dark)) {
            darkVars.push(`--colors-primary-fg: ${primaryFg.dark};`);
        }
    }

    if (options.secondaryColor) {
        const secondary = normalizeLightDark(options.secondaryColor);
        const secondaryFg = options.buttonSecondaryTextColor
            ? normalizeLightDark(options.buttonSecondaryTextColor)
            : undefined;
        if (isValidCssColor(secondary.light)) {
            lightVars.push(...buildBrandVars("secondary", secondary.light, "light", secondaryFg?.light));
        }
        if (isValidCssColor(secondary.dark)) {
            darkVars.push(...buildBrandVars("secondary", secondary.dark, "dark", secondaryFg?.dark));
        }
    } else if (options.buttonSecondaryTextColor) {
        const secondaryFg = normalizeLightDark(options.buttonSecondaryTextColor);
        if (isValidCssColor(secondaryFg.light)) {
            lightVars.push(`--colors-secondary-fg: ${secondaryFg.light};`);
        }
        if (isValidCssColor(secondaryFg.dark)) {
            darkVars.push(`--colors-secondary-fg: ${secondaryFg.dark};`);
        }
    }

    const fallbackLightBg = options.defaultBackgrounds?.light ?? DEFAULT_LIGHT_BG;
    const fallbackDarkBg = options.defaultBackgrounds?.dark ?? DEFAULT_DARK_BG;
    const hasValidLightBg = Boolean(
        options.backgrounds?.light && isValidCssColor(options.backgrounds.light)
    );
    const hasValidDarkBg = Boolean(
        options.backgrounds?.dark && isValidCssColor(options.backgrounds.dark)
    );
    const hasBgOverride = hasValidLightBg || hasValidDarkBg;
    const resolvedLightBg = hasValidLightBg ? options.backgrounds!.light! : fallbackLightBg;
    const resolvedDarkBg = hasValidDarkBg ? options.backgrounds!.dark! : fallbackDarkBg;

    if (hasBgOverride) {
        const surfaces = genBackgroundSurfaceTokens(resolvedLightBg, resolvedDarkBg);
        rootVars.push(`--colors-bg-light: ${resolvedLightBg};`);
        rootVars.push(`--colors-bg-dark: ${resolvedDarkBg};`);

        lightVars.push(
            `--colors-bg: ${resolvedLightBg};`,
            `--colors-bg-panel: ${surfaces.light.panel};`,
            `--colors-bg-surface: ${surfaces.light.surface};`,
            `--colors-bg-subtle: ${surfaces.light.subtle};`,
            `--colors-bg-muted: ${surfaces.light.muted};`,
            `--colors-inverted: ${resolvedDarkBg};`
        );
        darkVars.push(
            `--colors-bg: ${resolvedDarkBg};`,
            `--colors-bg-panel: ${surfaces.dark.panel};`,
            `--colors-bg-surface: ${surfaces.dark.surface};`,
            `--colors-bg-subtle: ${surfaces.dark.subtle};`,
            `--colors-bg-muted: ${surfaces.dark.muted};`,
            `--colors-inverted: ${resolvedLightBg};`
        );
    }

    if (hasBgOverride || hasFgTuning(options.colorTuning)) {
        const fgChromaLight = resolveModeNumber(options.colorTuning?.fg?.chroma, "light", 1);
        const fgChromaDark = resolveModeNumber(options.colorTuning?.fg?.chroma, "dark", 1);
        const fgLight = genForegroundTokens(
            resolvedLightBg,
            fgChromaLight,
            resolveFgOffsets(options.colorTuning, "light")
        );
        const fgDark = genForegroundTokens(
            resolvedDarkBg,
            fgChromaDark,
            resolveFgOffsets(options.colorTuning, "dark")
        );

        lightVars.push(
            `--colors-fg: ${fgLight.normal};`,
            `--colors-fg-max: ${fgLight.max};`,
            `--colors-fg-medium: ${fgLight.medium};`,
            `--colors-fg-disabled: ${fgLight.disabled};`
        );
        darkVars.push(
            `--colors-fg: ${fgDark.normal};`,
            `--colors-fg-max: ${fgDark.max};`,
            `--colors-fg-medium: ${fgDark.medium};`,
            `--colors-fg-disabled: ${fgDark.disabled};`
        );
    }

    if (hasBgOverride || hasFgTuning(options.colorTuning) || hasBorderTuning(options.colorTuning)) {
        const fgChromaLight = resolveModeNumber(options.colorTuning?.fg?.chroma, "light", 1);
        const fgChromaDark = resolveModeNumber(options.colorTuning?.fg?.chroma, "dark", 1);
        const borderChromaLight = resolveModeNumber(
            options.colorTuning?.border?.chroma,
            "light",
            fgChromaLight
        );
        const borderChromaDark = resolveModeNumber(
            options.colorTuning?.border?.chroma,
            "dark",
            fgChromaDark
        );
        const borderLight = genBorderTokens(
            resolvedLightBg,
            borderChromaLight,
            resolveBorderOffsets(options.colorTuning, "light")
        );
        const borderDark = genBorderTokens(
            resolvedDarkBg,
            borderChromaDark,
            resolveBorderOffsets(options.colorTuning, "dark")
        );

        lightVars.push(
            `--colors-border: ${borderLight.default};`,
            `--colors-border-muted: ${borderLight.muted};`,
            `--colors-border-hover: ${borderLight.hover};`
        );
        darkVars.push(
            `--colors-border: ${borderDark.default};`,
            `--colors-border-muted: ${borderDark.muted};`,
            `--colors-border-hover: ${borderDark.hover};`
        );
    }

    if (hasAlphaTuning(options.colorTuning)) {
        const alphaTuning = options.colorTuning?.alpha;
        const blackAlphaHue = resolveModeNumber(alphaTuning?.hue, "light", 245);
        const whiteAlphaHue = resolveModeNumber(alphaTuning?.hue, "dark", 245);
        const blackAlphaChroma = resolveModeNumber(alphaTuning?.chroma, "light", 0);
        const whiteAlphaChroma = resolveModeNumber(alphaTuning?.chroma, "dark", 0);

        const blackAlpha = genAlphaTokens("black", blackAlphaChroma, blackAlphaHue);
        const whiteAlpha = genAlphaTokens("white", whiteAlphaChroma, whiteAlphaHue);

        for (const step of ALPHA_STEPS) {
            rootVars.push(`--colors-black-alpha-${step}: ${blackAlpha[step].value};`);
            rootVars.push(`--colors-white-alpha-${step}: ${whiteAlpha[step].value};`);
        }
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

/**
 * Resolves the complete set of generated semantic token values for both light and dark modes.
 * Useful for live token inspectors and contrast audits.
 */
export function resolveRuntimeThemeTokens(
    options: RuntimeThemeOptions
): ResolvedRuntimeThemeTokens {
    const lightBg =
        options.backgrounds?.light && isValidCssColor(options.backgrounds.light)
            ? options.backgrounds.light
            : (options.defaultBackgrounds?.light ?? DEFAULT_LIGHT_BG);
    const darkBg =
        options.backgrounds?.dark && isValidCssColor(options.backgrounds.dark)
            ? options.backgrounds.dark
            : (options.defaultBackgrounds?.dark ?? DEFAULT_DARK_BG);

    const surfaces = genBackgroundSurfaceTokens(lightBg, darkBg);

    const fgChromaLight = resolveModeNumber(options.colorTuning?.fg?.chroma, "light", 1);
    const fgChromaDark = resolveModeNumber(options.colorTuning?.fg?.chroma, "dark", 1);
    const fgLight = genForegroundTokens(
        lightBg,
        fgChromaLight,
        resolveFgOffsets(options.colorTuning, "light")
    );
    const fgDark = genForegroundTokens(
        darkBg,
        fgChromaDark,
        resolveFgOffsets(options.colorTuning, "dark")
    );

    const borderChromaLight = resolveModeNumber(
        options.colorTuning?.border?.chroma,
        "light",
        fgChromaLight
    );
    const borderChromaDark = resolveModeNumber(
        options.colorTuning?.border?.chroma,
        "dark",
        fgChromaDark
    );
    const borderLight = genBorderTokens(
        lightBg,
        borderChromaLight,
        resolveBorderOffsets(options.colorTuning, "light")
    );
    const borderDark = genBorderTokens(
        darkBg,
        borderChromaDark,
        resolveBorderOffsets(options.colorTuning, "dark")
    );

    const alphaTuning = options.colorTuning?.alpha;
    const blackAlpha = genAlphaTokens(
        "black",
        resolveModeNumber(alphaTuning?.chroma, "light", 0),
        resolveModeNumber(alphaTuning?.hue, "light", 245)
    );
    const whiteAlpha = genAlphaTokens(
        "white",
        resolveModeNumber(alphaTuning?.chroma, "dark", 0),
        resolveModeNumber(alphaTuning?.hue, "dark", 245)
    );

    const rawPrimary = options.primaryColor
        ? normalizeLightDark(options.primaryColor)
        : DEFAULT_PRIMARY;
    const primary: RuntimeLightDarkColor = {
        light: isValidCssColor(rawPrimary.light) ? rawPrimary.light : DEFAULT_PRIMARY.light,
        dark: isValidCssColor(rawPrimary.dark) ? rawPrimary.dark : DEFAULT_PRIMARY.dark
    };
    const rawSecondary = options.secondaryColor
        ? normalizeLightDark(options.secondaryColor)
        : DEFAULT_SECONDARY;
    const secondary: RuntimeLightDarkColor = {
        light: isValidCssColor(rawSecondary.light) ? rawSecondary.light : DEFAULT_SECONDARY.light,
        dark: isValidCssColor(rawSecondary.dark) ? rawSecondary.dark : DEFAULT_SECONDARY.dark
    };
    const primaryFgOverride = options.buttonPrimaryTextColor
        ? normalizeLightDark(options.buttonPrimaryTextColor)
        : undefined;
    const secondaryFgOverride = options.buttonSecondaryTextColor
        ? normalizeLightDark(options.buttonSecondaryTextColor)
        : undefined;

    const mapAlpha = (
        raw: Record<AlphaStep, { value: string }>
    ): Record<AlphaStep, string> => {
        const out = {} as Record<AlphaStep, string>;
        for (const step of ALPHA_STEPS) {
            out[step] = raw[step].value;
        }
        return out;
    };

    const lightAlpha = mapAlpha(blackAlpha);
    const darkAlpha = mapAlpha(whiteAlpha);

    return {
        light: {
            bg: lightBg,
            bgSurface: surfaces.light.surface,
            bgSubtle: surfaces.light.subtle,
            bgMuted: surfaces.light.muted,
            bgPanel: surfaces.light.panel,
            inverted: darkBg,
            fgMax: fgLight.max,
            fg: fgLight.normal,
            fgMedium: fgLight.medium,
            fgDisabled: fgLight.disabled,
            primary: primary.light,
            primaryFg:
                primaryFgOverride?.light && isValidCssColor(primaryFgOverride.light)
                    ? primaryFgOverride.light
                    : safeContrastColor(primary.light),
            primarySubtle: buildSubtleColor(primary.light, "light"),
            primarySubtleFg: buildSubtleFgColor(primary.light, "light"),
            secondary: secondary.light,
            secondaryFg:
                secondaryFgOverride?.light && isValidCssColor(secondaryFgOverride.light)
                    ? secondaryFgOverride.light
                    : safeContrastColor(secondary.light),
            secondarySubtle: buildSubtleColor(secondary.light, "light"),
            secondarySubtleFg: buildSubtleFgColor(secondary.light, "light"),
            alpha: lightAlpha,
            borderMuted: borderLight.muted,
            border: borderLight.default,
            borderHover: borderLight.hover
        },
        dark: {
            bg: darkBg,
            bgSurface: surfaces.dark.surface,
            bgSubtle: surfaces.dark.subtle,
            bgMuted: surfaces.dark.muted,
            bgPanel: surfaces.dark.panel,
            inverted: lightBg,
            fgMax: fgDark.max,
            fg: fgDark.normal,
            fgMedium: fgDark.medium,
            fgDisabled: fgDark.disabled,
            primary: primary.dark,
            primaryFg:
                primaryFgOverride?.dark && isValidCssColor(primaryFgOverride.dark)
                    ? primaryFgOverride.dark
                    : safeContrastColor(primary.dark),
            primarySubtle: buildSubtleColor(primary.dark, "dark"),
            primarySubtleFg: buildSubtleFgColor(primary.dark, "dark"),
            secondary: secondary.dark,
            secondaryFg:
                secondaryFgOverride?.dark && isValidCssColor(secondaryFgOverride.dark)
                    ? secondaryFgOverride.dark
                    : safeContrastColor(secondary.dark),
            secondarySubtle: buildSubtleColor(secondary.dark, "dark"),
            secondarySubtleFg: buildSubtleFgColor(secondary.dark, "dark"),
            alpha: darkAlpha,
            borderMuted: borderDark.muted,
            border: borderDark.default,
            borderHover: borderDark.hover
        },
        radii: getRadiiScale(options.rounded ?? "md")
    };
}
