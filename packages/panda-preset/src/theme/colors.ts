import Color from "colorjs.io";

// Simple WCAG contrast check (luminance ratio)
function contrastRatio(c1: Color, c2: Color): number {
    const L1 = c1.luminance + 0.05;
    const L2 = c2.luminance + 0.05;
    return L1 > L2 ? L1 / L2 : L2 / L1;
}

function adjustContrastIfNeeded(color: Color, bg: Color, contrast: number, isDark: boolean) {
    while (
        contrastRatio(bg, color) < contrast &&
        (isDark ? color.oklch.l < 0.99 : color.oklch.l > 0.01)
    ) {
        color.oklch.l += isDark ? 0.02 : -0.02;
    }
}

interface ForegroundTokens {
    max: string;
    normal: string;
    medium: string;
    disabled: string;
}

interface BorderTokens {
    default: string;
    muted: string;
    hover: string;
}

export interface ResolvedFgOffsets {
    max: number;
    normal: number;
    medium: number;
    disabled: number;
}

export interface ResolvedBorderOffsets {
    default: number;
    muted: number;
    hover: number;
}

const DEFAULT_FG_OFFSETS: ResolvedFgOffsets = { max: 0, normal: 0, medium: 0, disabled: 0 };
const DEFAULT_BORDER_OFFSETS: ResolvedBorderOffsets = { default: 0, muted: 0, hover: 0 };

function clampL(l: number, offset = 0): number {
    return Math.max(0, Math.min(1, l + offset));
}

function getFgChroma(bg: Color, chromaScale = 1) {
    const isVeryLowSaturation = bg.oklch.c < 0.01; // Nearly grayscale
    const isLowSaturation = bg.oklch.c < 0.04; // Subtle color
    const isModerateSaturation = bg.oklch.c < 0.12; // Moderate color

    const isVeryDark = bg.oklch.l < 0.15; // Nearly black
    const isVeryLight = bg.oklch.l > 0.85; // Nearly white
    const isExtremeLightness = isVeryDark || isVeryLight;

    // console.table({
    // 	lightness: bg.oklch.l,
    // 	chroma: bg.oklch.c,
    // 	hue: bg.oklch.h,
    // 	isDark: bg.oklch.l < 0.5,
    // 	saturationCategory: isVeryLowSaturation
    // 		? "very-low"
    // 		: isLowSaturation
    // 			? "low"
    // 			: isModerateSaturation
    // 				? "moderate"
    // 				: "high",
    // 	isExtremeLightness
    // });

    let fgHue: number;
    let fgChroma: number;

    if (isVeryLowSaturation) {
        // For grayscale or near-grayscale backgrounds, use a neutral blue-gray
        fgHue = 245; // Cool neutral
        fgChroma = 0.005; // Barely perceptible tint
    } else if (isExtremeLightness && isLowSaturation) {
        // Very dark/light + low saturation: use subtle blue
        fgHue = 245;
        fgChroma = 0.008; // Slightly more noticeable than grayscale
    } else {
        // Use the background's hue for foreground
        fgHue = bg.oklch.h || 0;

        // Calculate chroma percentage based on background saturation
        // Higher background saturation = lower foreground chroma percentage
        // Increased percentages to add more visible chroma
        let chromaPercentage: number;

        if (isLowSaturation) {
            // Low saturation (0.01-0.04): use 60-40% of background chroma (increased from 40-25%)
            chromaPercentage = 0.6 - ((bg.oklch.c - 0.01) / 0.03) * 0.2;
        } else if (isModerateSaturation) {
            // Moderate saturation (0.04-0.12): use 40-20% of background chroma (increased from 25-12%)
            chromaPercentage = 0.4 - ((bg.oklch.c - 0.04) / 0.08) * 0.2;
        } else {
            // High saturation (>0.12): use 20-10% of background chroma (increased from 12-6%)
            chromaPercentage = Math.max(0.1, 0.2 - ((bg.oklch.c - 0.12) / 0.2) * 0.1);
        }

        fgChroma = bg.oklch.c * chromaPercentage;

        // Apply minimum and maximum bounds for readability
        // Increased max from 0.03 to 0.05 for more visible chroma
        fgChroma = Math.max(0.005, Math.min(fgChroma, 0.05));
    }

    // Apply user-supplied scale, then re-clamp to safe bounds
    fgChroma = Math.max(0, Math.min(fgChroma * chromaScale, 0.4));

    return { fgChroma, fgHue };
}

function getBorderChroma(bg: Color, chromaScale = 1) {
    const isVeryLowSaturation = bg.oklch.c < 0.01; // Nearly grayscale
    const isLowSaturation = bg.oklch.c < 0.04; // Subtle color
    const isModerateSaturation = bg.oklch.c < 0.12; // Moderate color

    const isVeryDark = bg.oklch.l < 0.15; // Nearly black
    const isVeryLight = bg.oklch.l > 0.85; // Nearly white
    const isExtremeLightness = isVeryDark || isVeryLight;

    let borderHue: number;
    let borderChroma: number;

    if (isVeryLowSaturation) {
        // For grayscale or near-grayscale backgrounds, use a neutral blue-gray
        borderHue = 245; // Cool neutral
        borderChroma = 0.006; // Slightly more than foreground
    } else if (isExtremeLightness && isLowSaturation) {
        // Very dark/light + low saturation: use subtle blue
        borderHue = 245;
        borderChroma = 0.01; // More noticeable than foreground
    } else {
        // Use the background's hue for border
        borderHue = bg.oklch.h || 0;

        // Calculate chroma percentage based on background saturation
        // Higher background saturation = lower border chroma percentage
        // Slightly higher percentages than foreground for more visible borders
        let chromaPercentage: number;

        if (isLowSaturation) {
            // Low saturation (0.01-0.04): use 70-50% of background chroma (vs 60-40% for foreground)
            chromaPercentage = 0.7 - ((bg.oklch.c - 0.01) / 0.03) * 0.2;
        } else if (isModerateSaturation) {
            // Moderate saturation (0.04-0.12): use 50-30% of background chroma (vs 40-20% for foreground)
            chromaPercentage = 0.5 - ((bg.oklch.c - 0.04) / 0.08) * 0.2;
        } else {
            // High saturation (>0.12): use 30-15% of background chroma (vs 20-10% for foreground)
            chromaPercentage = Math.max(0.15, 0.3 - ((bg.oklch.c - 0.12) / 0.2) * 0.15);
        }

        borderChroma = bg.oklch.c * chromaPercentage;

        // Apply minimum and maximum bounds for readability
        // Slightly higher max than foreground (0.06 vs 0.05) for more visible borders
        borderChroma = Math.max(0.006, Math.min(borderChroma, 0.06));
    }

    // Apply user-supplied scale, then re-clamp to safe bounds
    borderChroma = Math.max(0, Math.min(borderChroma * chromaScale, 0.4));

    return { borderChroma, borderHue };
}

export function genForegroundTokens(
    bgHex: string,
    chromaScale = 1,
    offsets: ResolvedFgOffsets = DEFAULT_FG_OFFSETS
): ForegroundTokens {
    const bg = new Color(bgHex).to("oklch");
    const { fgChroma, fgHue } = getFgChroma(bg, chromaScale);
    const white = new Color("oklch", [1, 0, Number.NaN]);
    const black = new Color("oklch", [0, 0, Number.NaN]);
    const isDark = contrastRatio(bg, white) >= contrastRatio(bg, black);

    // Medium and disabled need more chroma since lower lightness = less color perception
    // Apply progressive multipliers to maintain visible color at lower lightness,
    // without capping below fgChroma when chromaScale > 1.
    const mediumChromaCap = Math.min(0.4, Math.max(0.05, fgChroma));
    const disabledChromaCap = Math.min(0.4, Math.max(0.045, fgChroma));
    const mediumChroma = Math.min(fgChroma * 1.5, mediumChromaCap);
    const disabledChroma = Math.min(fgChroma * 1.3, disabledChromaCap);

    const max = makeOklch(clampL(isDark ? 1 : 0, offsets.max), fgChroma, fgHue);
    const normal = makeOklch(clampL(isDark ? 0.95 : 0.2, offsets.normal), fgChroma, fgHue);
    const medium = makeOklch(clampL(isDark ? 0.7 : 0.35, offsets.medium), mediumChroma, fgHue);
    const disabled = makeOklch(clampL(isDark ? 0.6 : 0.4, offsets.disabled), disabledChroma, fgHue);

    adjustContrastIfNeeded(max, bg, 7, isDark);
    adjustContrastIfNeeded(normal, bg, 4.5, isDark);
    adjustContrastIfNeeded(medium, bg, 3, isDark);
    adjustContrastIfNeeded(disabled, bg, 2, isDark);

    return {
        max: max.toString({ format: "oklch" }),
        normal: normal.toString({ format: "oklch" }),
        medium: medium.toString({ format: "oklch" }),
        disabled: disabled.toString({ format: "oklch" })
    };
}

/**
 * Relative OKLCH lightness deltas applied from the background base lightness
 * (`bg.oklch.l` in light mode, `max(bg.oklch.l, DARK_SURFACE_MIN_L)` in dark mode).
 * Keeps borders consistently visible above `bg`, `bg.surface`, and `bg.muted`
 * across arbitrary themes (including `#000000` and mid-dark palettes like `#0f172a`).
 */
const LIGHT_BORDER_DELTAS = {
    default: -0.095,
    muted: -0.035,
    hover: -0.14
} as const;

const DARK_BORDER_DELTAS = {
    default: 0.115,
    muted: 0.045,
    hover: 0.165
} as const;

function makeOklch(l: number, c: number, h: number): Color {
    return new Color("oklch", [l, c, c <= 0 ? Number.NaN : h]);
}

export function genBorderTokens(
    bgHex: string,
    chromaScale = 1,
    offsets: ResolvedBorderOffsets = DEFAULT_BORDER_OFFSETS
): BorderTokens {
    const bg = new Color(bgHex).to("oklch");
    const { borderChroma, borderHue } = getBorderChroma(bg, chromaScale);
    const isDark = bg.oklch.l < 0.5;
    const baseL = isDark ? Math.max(bg.oklch.l, DARK_SURFACE_MIN_L) : bg.oklch.l;
    const deltas = isDark ? DARK_BORDER_DELTAS : LIGHT_BORDER_DELTAS;

    const mutedChroma = Math.min(borderChroma * 1.2, 0.05);
    const hoverChroma = borderChroma;

    const defaultBorder = makeOklch(
        clampL(baseL + deltas.default, offsets.default),
        borderChroma,
        borderHue
    );
    const mutedBorder = makeOklch(
        clampL(baseL + deltas.muted, offsets.muted),
        mutedChroma,
        borderHue
    );
    const hoverBorder = makeOklch(
        clampL(baseL + deltas.hover, offsets.hover),
        hoverChroma,
        borderHue
    );

    return {
        default: defaultBorder.toString({ format: "oklch" }),
        muted: mutedBorder.toString({ format: "oklch" }),
        hover: hoverBorder.toString({ format: "oklch" })
    };
}

export function alpha(color: string, amount: number): string {
    const normal = new Color(color).to("oklch");

    normal.alpha = amount;

    return normal.toString({ format: "oklch" });
}

function mixColors(base: string, target: string, targetRatio: number): string {
    return Color.mix(new Color(base), target, targetRatio, { space: "oklch" }).toString({
        format: "oklch"
    });
}

export function mixWhite(color: string, whitePercent: number): string {
    return mixColors(color, "white", whitePercent / 100);
}

export function mixBlack(color: string, blackPercent: number): string {
    return mixColors(color, "black", blackPercent / 100);
}

interface BackgroundSurfaceTokens {
    panel: string;
    surface: string;
    subtle: string;
    muted: string;
}

interface GeneratedBackgroundSurfaces {
    light: BackgroundSurfaceTokens;
    dark: BackgroundSurfaceTokens;
}

/** Opacity for floating overlay surfaces (popover, modal, drawer, select, autocomplete, hover-card, action-bar, toast). Never use bg.panel for cards or inline surfaces — use bg.surface instead. */
const PANEL_ALPHA = 0.9;

/** How much white to mix into the dark base before applying panel alpha. */
const PANEL_DARK_LIFT = 8;

/**
 * Minimum OKLCH lightness used as the mixing base for dark surfaces.
 * Pure black (`#000`, L=0) sits in sRGB's dark toe where a 2–4% OKLCH mix
 * still rounds back to `#000`. Lifting the derivation base to `0.105`
 * ensures visible `bg.surface`, `bg.subtle`, `bg.muted`, and `bg.panel`
 * elevation on `#000000` while leaving `#050505`+ backgrounds untouched.
 */
const DARK_SURFACE_MIN_L = 0.105;

function resolveDarkSurfaceBase(darkBg: string): string {
    const color = new Color(darkBg).to("oklch");
    if (color.oklch.l < DARK_SURFACE_MIN_L) {
        color.oklch.l = DARK_SURFACE_MIN_L;
        return color.toString({ format: "oklch" });
    }
    return darkBg;
}

export function genBackgroundSurfaceTokens(
    lightBg: string,
    darkBg: string
): GeneratedBackgroundSurfaces {
    const darkBase = resolveDarkSurfaceBase(darkBg);
    const darkPanelBase = mixWhite(darkBase, PANEL_DARK_LIFT);

    return {
        light: {
            panel: alpha("oklch(100% 0 none)", PANEL_ALPHA),
            surface: lightBg,
            subtle: mixBlack(lightBg, 1.5),
            muted: mixBlack(lightBg, 3)
        },
        dark: {
            panel: alpha(darkPanelBase, PANEL_ALPHA),
            surface: mixWhite(darkBase, 4),
            subtle: mixWhite(darkBase, 2),
            muted: mixWhite(darkBase, 8)
        }
    };
}

const ALPHA_OPACITIES = {
    50: 0.04,
    100: 0.08,
    200: 0.12,
    300: 0.16,
    400: 0.24,
    500: 0.32,
    600: 0.4,
    700: 0.48,
    800: 0.56,
    900: 0.64,
    950: 0.72
} as const;

const ALPHA_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;

export type AlphaStep = (typeof ALPHA_STEPS)[number];

export function resolveModeNumber(
    val: number | { light?: number; dark?: number } | undefined,
    mode: "light" | "dark",
    fallback: number
): number {
    if (val === undefined) return fallback;
    if (typeof val === "number") return val;
    return val[mode] ?? fallback;
}

function genNeutralAlpha(variant: "black" | "white", opacity: number): string {
    return variant === "black"
        ? `oklch(0% 0 none / ${opacity})`
        : `oklch(100% 0 none / ${opacity})`;
}

/**
 * Pure black (L=0) and white (L=1) cannot express hue/chroma in OKLCH — sRGB
 * collapses them to #000 / #fff. When tinting, lift/drop lightness just enough
 * for the overlay color to carry a visible tint while staying near-black/near-white.
 */
const TINTED_BLACK_ALPHA_L = 0.2;
const TINTED_WHITE_ALPHA_L = 0.9;

export function genAlphaTokens(
    variant: "black" | "white",
    chroma: number,
    hue: number
): Record<AlphaStep, { value: string }> {
    const clampedChroma = Math.max(0, Math.min(chroma, 0.4));
    const lightness =
        clampedChroma <= 0
            ? variant === "black"
                ? 0
                : 1
            : variant === "black"
              ? TINTED_BLACK_ALPHA_L
              : TINTED_WHITE_ALPHA_L;
    const tokens = {} as Record<AlphaStep, { value: string }>;

    for (const step of ALPHA_STEPS) {
        const opacity = ALPHA_OPACITIES[step];

        if (clampedChroma <= 0) {
            tokens[step] = { value: genNeutralAlpha(variant, opacity) };
            continue;
        }

        const color = new Color("oklch", [lightness, clampedChroma, hue]);
        color.alpha = opacity;
        tokens[step] = { value: color.toString({ format: "oklch" }) };
    }

    return tokens;
}
