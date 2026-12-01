import type { BorderRadius } from "@dreamy-ui/panda-preset";
import { createRuntimeThemeCss, type RuntimeThemeOptions } from "@dreamy-ui/panda-preset/runtime";

export interface ThemeCustomizerState {
    font: string;
    primary: string;
    secondary: string;
    radius: BorderRadius;
}

export interface FontPreset {
    id: string;
    label: string;
    cssValue: string;
    previewFontFamily?: string;
}

export interface ColorPreset {
    id: string;
    label: string;
    light: string;
    dark: string;
}

export const RADIUS_STEPS = ["none", "xs", "sm", "md", "lg", "xl", "2xl"] as const;

export const DEFAULT_THEME_CUSTOMIZER: ThemeCustomizerState = {
    font: "default",
    primary: "blue",
    secondary: "pink",
    radius: "lg"
};

export const FONT_PRESETS: readonly FontPreset[] = [
    {
        id: "default",
        label: "Default (Geist & Manrope)",
        cssValue: ""
    },
    {
        id: "inter",
        label: "Inter",
        cssValue: "'Inter Variable', var(--fonts-sans)",
        previewFontFamily: "'Inter Variable', sans-serif"
    },
    {
        id: "space-grotesk",
        label: "Space Grotesk",
        cssValue: "'Space Grotesk Variable', var(--fonts-sans)",
        previewFontFamily: "'Space Grotesk Variable', sans-serif"
    },
    {
        id: "plus-jakarta-sans",
        label: "Plus Jakarta Sans",
        cssValue: "'Plus Jakarta Sans Variable', var(--fonts-sans)",
        previewFontFamily: "'Plus Jakarta Sans Variable', sans-serif"
    },
    {
        id: "dm-sans",
        label: "DM Sans",
        cssValue: "'DM Sans Variable', var(--fonts-sans)",
        previewFontFamily: "'DM Sans Variable', sans-serif"
    },
    {
        id: "outfit",
        label: "Outfit",
        cssValue: "'Outfit Variable', var(--fonts-sans)",
        previewFontFamily: "'Outfit Variable', sans-serif"
    },
    {
        id: "sora",
        label: "Sora",
        cssValue: "'Sora Variable', var(--fonts-sans)",
        previewFontFamily: "'Sora Variable', sans-serif"
    },
    {
        id: "bricolage-grotesque",
        label: "Bricolage Grotesque",
        cssValue: "'Bricolage Grotesque Variable', var(--fonts-sans)",
        previewFontFamily: "'Bricolage Grotesque Variable', sans-serif"
    },
    {
        id: "figtree",
        label: "Figtree",
        cssValue: "'Figtree Variable', var(--fonts-sans)",
        previewFontFamily: "'Figtree Variable', sans-serif"
    },
    {
        id: "jetbrains-mono",
        label: "JetBrains Mono",
        cssValue: "'JetBrains Mono Variable', var(--fonts-mono)",
        previewFontFamily: "'JetBrains Mono Variable', monospace"
    }
];

export const PRIMARY_COLOR_PRESETS: readonly ColorPreset[] = [
    { id: "blue", label: "Blue", light: "#3B82F6", dark: "#74a6f8" },
    { id: "neutral", label: "Neutral", light: "#171717", dark: "#ffffff" },
    { id: "red", label: "Red", light: "#ef4444", dark: "#f87171" },
    { id: "rose", label: "Rose", light: "#f43f5e", dark: "#fb7185" },
    { id: "pink", label: "Pink", light: "#ec4899", dark: "#f472b6" },
    { id: "fuchsia", label: "Fuchsia", light: "#d946ef", dark: "#e879f9" },
    { id: "purple", label: "Purple", light: "#a855f7", dark: "#c084fc" },
    { id: "violet", label: "Violet", light: "#8b5cf6", dark: "#a78bfa" },
    { id: "indigo", label: "Indigo", light: "#6366f1", dark: "#818cf8" },
    { id: "sky", label: "Sky", light: "#0ea5e9", dark: "#38bdf8" },
    { id: "cyan", label: "Cyan", light: "#06b6d4", dark: "#22d3ee" },
    { id: "teal", label: "Teal", light: "#14b8a6", dark: "#2dd4bf" },
    { id: "emerald", label: "Emerald", light: "#10b981", dark: "#34d399" },
    { id: "green", label: "Green", light: "#22c55e", dark: "#4ade80" },
    { id: "lime", label: "Lime", light: "#84cc16", dark: "#a3e635" },
    { id: "yellow", label: "Yellow", light: "#eab308", dark: "#facc15" },
    { id: "amber", label: "Amber", light: "#f59e0b", dark: "#fbbf24" },
    { id: "orange", label: "Orange", light: "#f97316", dark: "#fb923c" }
];

export const SECONDARY_COLOR_PRESETS: readonly ColorPreset[] = [
    { id: "pink", label: "Pink", light: "#fd8ebc", dark: "#fd8ebc" },
    { id: "neutral", label: "Neutral", light: "#525252", dark: "#d4d4d4" },
    { id: "rose", label: "Rose", light: "#fb7185", dark: "#fda4af" },
    { id: "fuchsia", label: "Fuchsia", light: "#d946ef", dark: "#e879f9" },
    { id: "purple", label: "Purple", light: "#a855f7", dark: "#c084fc" },
    { id: "violet", label: "Violet", light: "#8b5cf6", dark: "#a78bfa" },
    { id: "indigo", label: "Indigo", light: "#6366f1", dark: "#818cf8" },
    { id: "blue", label: "Blue", light: "#3b82f6", dark: "#60a5fa" },
    { id: "cyan", label: "Cyan", light: "#06b6d4", dark: "#22d3ee" },
    { id: "emerald", label: "Emerald", light: "#10b981", dark: "#34d399" },
    { id: "amber", label: "Amber", light: "#f59e0b", dark: "#fbbf24" },
    { id: "orange", label: "Orange", light: "#f97316", dark: "#fb923c" }
];

export const THEME_CUSTOMIZER_COOKIE = "dreamy-custom-theme";

const FONT_BY_ID = new Map(FONT_PRESETS.map((preset) => [preset.id, preset]));
const PRIMARY_BY_ID = new Map(PRIMARY_COLOR_PRESETS.map((preset) => [preset.id, preset]));
const SECONDARY_BY_ID = new Map(SECONDARY_COLOR_PRESETS.map((preset) => [preset.id, preset]));
const VALID_RADII = new Set<string>(RADIUS_STEPS);

export function parseThemeCustomizerCookie(raw: string | undefined): ThemeCustomizerState {
    if (!raw) return DEFAULT_THEME_CUSTOMIZER;

    try {
        const parsed = JSON.parse(raw) as Partial<Record<keyof ThemeCustomizerState, unknown>>;
        const font =
            typeof parsed.font === "string" && FONT_BY_ID.has(parsed.font)
                ? parsed.font
                : DEFAULT_THEME_CUSTOMIZER.font;
        const primary =
            typeof parsed.primary === "string" && PRIMARY_BY_ID.has(parsed.primary)
                ? parsed.primary
                : DEFAULT_THEME_CUSTOMIZER.primary;
        const secondary =
            typeof parsed.secondary === "string" && SECONDARY_BY_ID.has(parsed.secondary)
                ? parsed.secondary
                : DEFAULT_THEME_CUSTOMIZER.secondary;
        const radius =
            typeof parsed.radius === "string" && VALID_RADII.has(parsed.radius)
                ? (parsed.radius as BorderRadius)
                : DEFAULT_THEME_CUSTOMIZER.radius;

        return { font, primary, secondary, radius };
    } catch {
        return DEFAULT_THEME_CUSTOMIZER;
    }
}

export function serializeThemeCustomizerCookie(state: ThemeCustomizerState): string {
    return JSON.stringify(state);
}

export function isDefaultThemeState(state: ThemeCustomizerState): boolean {
    return (
        state.font === DEFAULT_THEME_CUSTOMIZER.font &&
        state.primary === DEFAULT_THEME_CUSTOMIZER.primary &&
        state.secondary === DEFAULT_THEME_CUSTOMIZER.secondary &&
        state.radius === DEFAULT_THEME_CUSTOMIZER.radius
    );
}

export function buildRuntimeThemeCss(state: ThemeCustomizerState): string {
    const options: RuntimeThemeOptions = {};

    if (state.font !== DEFAULT_THEME_CUSTOMIZER.font) {
        const fontPreset = FONT_BY_ID.get(state.font);
        if (fontPreset?.cssValue) {
            options.fonts = { body: fontPreset.cssValue };
        }
    }

    if (state.primary !== DEFAULT_THEME_CUSTOMIZER.primary) {
        const primaryPreset = PRIMARY_BY_ID.get(state.primary);
        if (primaryPreset) {
            options.primaryColor = {
                light: primaryPreset.light,
                dark: primaryPreset.dark
            };
        }
    }

    if (state.secondary !== DEFAULT_THEME_CUSTOMIZER.secondary) {
        const secondaryPreset = SECONDARY_BY_ID.get(state.secondary);
        if (secondaryPreset) {
            options.secondaryColor = {
                light: secondaryPreset.light,
                dark: secondaryPreset.dark
            };
        }
    }

    if (state.radius !== DEFAULT_THEME_CUSTOMIZER.radius) {
        options.rounded = state.radius;
    }

    return createRuntimeThemeCss(options);
}
