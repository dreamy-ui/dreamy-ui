import type { BorderRadius } from "@dreamy-ui/panda-preset";
import {
    type ColorTuning,
    type RuntimeThemeOptions,
    createRuntimeThemeCss,
    getColorHue,
    getContrastColor,
    isValidCssColor,
    resolveRuntimeThemeTokens
} from "@dreamy-ui/panda-preset/runtime";

export interface ModePair<T> {
    light: T;
    dark: T;
}

export interface ButtonTextColorState {
    mode: "auto" | "custom";
    light: string;
    dark: string;
}

export interface ThemeFontsState {
    /** Preset ID from `FONT_PRESETS` or a custom font family name. */
    body: string;
    /** Preset ID from `FONT_PRESETS` or a custom font family name. */
    heading: string;
    /** Preset ID from `MONO_FONT_PRESETS` or a custom font family name. */
    mono: string;
    /** When true, heading font mirrors body font (omitted in generated preset). */
    matchBodyForHeading: boolean;
}

export interface FgLightnessTuningState {
    max: ModePair<number>;
    normal: ModePair<number>;
    medium: ModePair<number>;
    disabled: ModePair<number>;
}

export interface ThemeColorTuningState {
    fg: {
        chroma: ModePair<number>;
        lightness: FgLightnessTuningState;
    };
    alpha: {
        hue: ModePair<number>;
        chroma: ModePair<number>;
    };
}

export interface ThemeCustomizerState {
    backgrounds: ModePair<string>;
    fonts: ThemeFontsState;
    primaryColor: ModePair<string>;
    secondaryColor: ModePair<string>;
    buttonPrimaryTextColor: ButtonTextColorState;
    buttonSecondaryTextColor: ButtonTextColorState;
    radius: BorderRadius;
    colorTuning: ThemeColorTuningState;
}

export interface FontPreset {
    id: string;
    label: string;
    /** Exact font name used in `createDreamyPreset({ fonts: ... })` export. */
    presetName: string;
    /** CSS value for runtime `--fonts-*` override. Empty string = keep site default. */
    cssValue: string;
    previewFontFamily?: string;
    /** Optional Fontsource package name for export instructions. */
    fontsourcePkg?: string;
}

export interface ColorPreset {
    id: string;
    label: string;
    light: string;
    dark: string;
}

export interface BackgroundPreset {
    id: string;
    label: string;
    value: string;
}

export interface CuratedThemePreset {
    id: string;
    name: string;
    tagline: string;
    patch: DeepPartialTheme;
}

export type DeepPartialTheme = {
    backgrounds?: Partial<ModePair<string>>;
    fonts?: Partial<ThemeFontsState>;
    primaryColor?: Partial<ModePair<string>>;
    secondaryColor?: Partial<ModePair<string>>;
    buttonPrimaryTextColor?: Partial<ButtonTextColorState>;
    buttonSecondaryTextColor?: Partial<ButtonTextColorState>;
    radius?: BorderRadius;
    colorTuning?: {
        fg?: {
            chroma?: Partial<ModePair<number>>;
            lightness?: {
                max?: Partial<ModePair<number>>;
                normal?: Partial<ModePair<number>>;
                medium?: Partial<ModePair<number>>;
                disabled?: Partial<ModePair<number>>;
            };
        };
        alpha?: {
            hue?: Partial<ModePair<number>>;
            chroma?: Partial<ModePair<number>>;
        };
    };
};

export const RADIUS_STEPS = ["none", "xs", "sm", "md", "lg", "xl", "2xl"] as const;

export const WEBSITE_DEFAULT_BACKGROUNDS: ModePair<string> = {
    light: "#FFFFFF",
    dark: "#080808"
};

export const DEFAULT_THEME_CUSTOMIZER: ThemeCustomizerState = {
    backgrounds: { ...WEBSITE_DEFAULT_BACKGROUNDS },
    fonts: {
        body: "default",
        heading: "default",
        mono: "default",
        matchBodyForHeading: false
    },
    primaryColor: {
        light: "#3B82F6",
        dark: "#74a6f8"
    },
    secondaryColor: {
        light: "#fd8ebc",
        dark: "#fd8ebc"
    },
    buttonPrimaryTextColor: {
        mode: "auto",
        light: "#000000",
        dark: "#000000"
    },
    buttonSecondaryTextColor: {
        mode: "auto",
        light: "#000000",
        dark: "#000000"
    },
    radius: "lg",
    colorTuning: {
        fg: {
            chroma: { light: 1, dark: 1 },
            lightness: {
                max: { light: 0, dark: 0 },
                normal: { light: 0, dark: 0 },
                medium: { light: 0, dark: 0 },
                disabled: { light: 0, dark: 0 }
            }
        },
        alpha: {
            hue: { light: 245, dark: 245 },
            chroma: { light: 0, dark: 0 }
        }
    }
};

export const FONT_PRESETS: readonly FontPreset[] = [
    {
        id: "default",
        label: "Default (Geist / Manrope)",
        presetName: "Geist",
        cssValue: ""
    },
    {
        id: "inter",
        label: "Inter",
        presetName: "Inter Variable",
        cssValue: "'Inter Variable', var(--fonts-sans)",
        previewFontFamily: "'Inter Variable', sans-serif",
        fontsourcePkg: "@fontsource-variable/inter"
    },
    {
        id: "space-grotesk",
        label: "Space Grotesk",
        presetName: "Space Grotesk Variable",
        cssValue: "'Space Grotesk Variable', var(--fonts-sans)",
        previewFontFamily: "'Space Grotesk Variable', sans-serif",
        fontsourcePkg: "@fontsource-variable/space-grotesk"
    },
    {
        id: "plus-jakarta-sans",
        label: "Plus Jakarta Sans",
        presetName: "Plus Jakarta Sans Variable",
        cssValue: "'Plus Jakarta Sans Variable', var(--fonts-sans)",
        previewFontFamily: "'Plus Jakarta Sans Variable', sans-serif",
        fontsourcePkg: "@fontsource-variable/plus-jakarta-sans"
    },
    {
        id: "dm-sans",
        label: "DM Sans",
        presetName: "DM Sans Variable",
        cssValue: "'DM Sans Variable', var(--fonts-sans)",
        previewFontFamily: "'DM Sans Variable', sans-serif",
        fontsourcePkg: "@fontsource-variable/dm-sans"
    },
    {
        id: "outfit",
        label: "Outfit",
        presetName: "Outfit Variable",
        cssValue: "'Outfit Variable', var(--fonts-sans)",
        previewFontFamily: "'Outfit Variable', sans-serif",
        fontsourcePkg: "@fontsource-variable/outfit"
    },
    {
        id: "sora",
        label: "Sora",
        presetName: "Sora Variable",
        cssValue: "'Sora Variable', var(--fonts-sans)",
        previewFontFamily: "'Sora Variable', sans-serif",
        fontsourcePkg: "@fontsource-variable/sora"
    },
    {
        id: "bricolage-grotesque",
        label: "Bricolage Grotesque",
        presetName: "Bricolage Grotesque Variable",
        cssValue: "'Bricolage Grotesque Variable', var(--fonts-sans)",
        previewFontFamily: "'Bricolage Grotesque Variable', sans-serif",
        fontsourcePkg: "@fontsource-variable/bricolage-grotesque"
    },
    {
        id: "figtree",
        label: "Figtree",
        presetName: "Figtree Variable",
        cssValue: "'Figtree Variable', var(--fonts-sans)",
        previewFontFamily: "'Figtree Variable', sans-serif",
        fontsourcePkg: "@fontsource-variable/figtree"
    },
    {
        id: "fraunces",
        label: "Fraunces",
        presetName: "Fraunces Variable",
        cssValue: "'Fraunces Variable', Georgia, serif",
        previewFontFamily: "'Fraunces Variable', Georgia, serif",
        fontsourcePkg: "@fontsource-variable/fraunces"
    },
    {
        id: "newsreader",
        label: "Newsreader",
        presetName: "Newsreader Variable",
        cssValue: "'Newsreader Variable', Georgia, serif",
        previewFontFamily: "'Newsreader Variable', Georgia, serif",
        fontsourcePkg: "@fontsource-variable/newsreader"
    },
    {
        id: "playfair-display",
        label: "Playfair Display",
        presetName: "Playfair Display Variable",
        cssValue: "'Playfair Display Variable', Georgia, serif",
        previewFontFamily: "'Playfair Display Variable', Georgia, serif",
        fontsourcePkg: "@fontsource-variable/playfair-display"
    },
    {
        id: "jetbrains-mono",
        label: "JetBrains Mono",
        presetName: "JetBrains Mono Variable",
        cssValue: "'JetBrains Mono Variable', var(--fonts-mono)",
        previewFontFamily: "'JetBrains Mono Variable', monospace",
        fontsourcePkg: "@fontsource-variable/jetbrains-mono"
    }
];

export const MONO_FONT_PRESETS: readonly FontPreset[] = [
    {
        id: "default",
        label: "System Mono",
        presetName: "monospace",
        cssValue: ""
    },
    {
        id: "jetbrains-mono",
        label: "JetBrains Mono",
        presetName: "JetBrains Mono Variable",
        cssValue: "'JetBrains Mono Variable', ui-monospace, SFMono-Regular, Menlo, monospace",
        previewFontFamily: "'JetBrains Mono Variable', monospace",
        fontsourcePkg: "@fontsource-variable/jetbrains-mono"
    },
    {
        id: "ui-monospace",
        label: "SF Mono / Menlo",
        presetName: "SFMono-Regular",
        cssValue: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
        previewFontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace"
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

export const LIGHT_BG_PRESETS: readonly BackgroundPreset[] = [
    { id: "pure", label: "Pure", value: "#FFFFFF" },
    { id: "snow", label: "Snow", value: "#FAFAFB" },
    { id: "paper", label: "Paper", value: "#FAF8F5" },
    { id: "slate", label: "Slate", value: "#F8FAFC" },
    { id: "sage", label: "Sage", value: "#F6FAF7" },
    { id: "lavender", label: "Lilac", value: "#FAF8FF" }
];

export const DARK_BG_PRESETS: readonly BackgroundPreset[] = [
    { id: "obsidian", label: "Obsidian", value: "#080808" },
    { id: "zinc", label: "Zinc", value: "#0D0D0E" },
    { id: "midnight", label: "Midnight", value: "#0B0F19" },
    { id: "espresso", label: "Espresso", value: "#12100E" },
    { id: "forest", label: "Forest", value: "#0A120E" },
    { id: "plum", label: "Plum", value: "#0E0A16" }
];

export const CURATED_THEMES: readonly CuratedThemePreset[] = [
    {
        id: "dreamy",
        name: "Dreamy",
        tagline: "Default blue & pink",
        patch: {}
    },
    {
        id: "monochrome",
        name: "Monochrome",
        tagline: "Crisp neutral studio",
        patch: {
            backgrounds: { light: "#FFFFFF", dark: "#09090B" },
            fonts: { body: "inter", heading: "inter", mono: "jetbrains-mono", matchBodyForHeading: true },
            primaryColor: { light: "#171717", dark: "#FFFFFF" },
            secondaryColor: { light: "#525252", dark: "#D4D4D4" },
            radius: "none",
            colorTuning: {
                fg: { chroma: { light: 0, dark: 0 } },
                alpha: { hue: { light: 245, dark: 245 }, chroma: { light: 0, dark: 0 } }
            }
        }
    },
    {
        id: "forest-sage",
        name: "Forest Sage",
        tagline: "Organic emerald & teal",
        patch: {
            backgrounds: { light: "#F6FAF7", dark: "#0A120E" },
            fonts: { body: "figtree", heading: "outfit", mono: "default", matchBodyForHeading: false },
            primaryColor: { light: "#059669", dark: "#34D399" },
            secondaryColor: { light: "#0D9488", dark: "#2DD4BF" },
            radius: "xl",
            colorTuning: {
                fg: { chroma: { light: 1.04, dark: 1.04 } },
                alpha: { hue: { light: 155, dark: 155 }, chroma: { light: 0.008, dark: 0.006 } }
            }
        }
    },
    {
        id: "editorial",
        name: "Editorial",
        tagline: "Off-white, black, red & beige",
        patch: {
            backgrounds: { light: "#FAF7F2", dark: "#141210" },
            fonts: {
                body: "newsreader",
                heading: "playfair-display",
                mono: "jetbrains-mono",
                matchBodyForHeading: false
            },
            primaryColor: { light: "#B91C1C", dark: "#EF4444" },
            secondaryColor: { light: "#D4C3AA", dark: "#D8C8B0" },
            buttonPrimaryTextColor: {
                mode: "custom",
                light: "#FFFFFF",
                dark: "#141210"
            },
            radius: "none",
            colorTuning: {
                fg: {
                    chroma: { light: 1.04, dark: 1.04 },
                    lightness: {
                        medium: { light: -0.02, dark: 0.02 }
                    }
                },
                alpha: { hue: { light: 68, dark: 68 }, chroma: { light: 0.009, dark: 0.007 } }
            }
        }
    },
    {
        id: "beauty",
        name: "Beauty",
        tagline: "Blush pink, rose, cream & white",
        patch: {
            backgrounds: { light: "#FFFBF8", dark: "#110F10" },
            fonts: {
                body: "dm-sans",
                heading: "fraunces",
                mono: "default",
                matchBodyForHeading: false
            },
            primaryColor: { light: "#C23B66", dark: "#F4A7B9" },
            secondaryColor: { light: "#F6CDD6", dark: "#E8B4C4" },
            radius: "xl",
            colorTuning: {
                fg: { chroma: { light: 1.03, dark: 1 } },
                alpha: { hue: { light: 12, dark: 355 }, chroma: { light: 0.006, dark: 0.003 } }
            }
        }
    },
    {
        id: "fintech",
        name: "Fintech",
        tagline: "Deep green, emerald, mint & gold",
        patch: {
            backgrounds: { light: "#F8F9F8", dark: "#0B0D0C" },
            fonts: {
                body: "plus-jakarta-sans",
                heading: "plus-jakarta-sans",
                mono: "jetbrains-mono",
                matchBodyForHeading: true
            },
            primaryColor: { light: "#065F46", dark: "#34D399" },
            secondaryColor: { light: "#D4AF37", dark: "#E5C158" },
            radius: "md",
            colorTuning: {
                fg: { chroma: { light: 1, dark: 1 } },
                alpha: { hue: { light: 162, dark: 162 }, chroma: { light: 0.004, dark: 0.003 } }
            }
        }
    },
    {
        id: "dark-developer",
        name: "Dark Developer",
        tagline: "Black, charcoal, violet & cyan",
        patch: {
            backgrounds: { light: "#F8F8FB", dark: "#0A0A0F" },
            fonts: {
                body: "inter",
                heading: "space-grotesk",
                mono: "jetbrains-mono",
                matchBodyForHeading: false
            },
            primaryColor: { light: "#6D28D9", dark: "#A78BFA" },
            secondaryColor: { light: "#0E7490", dark: "#22D3EE" },
            buttonPrimaryTextColor: {
                mode: "custom",
                light: "#FFFFFF",
                dark: "#0A0A0F"
            },
            radius: "sm",
            colorTuning: {
                fg: { chroma: { light: 1.06, dark: 1.06 } },
                alpha: { hue: { light: 270, dark: 270 }, chroma: { light: 0.007, dark: 0.008 } }
            }
        }
    }
];

export const THEME_CUSTOMIZER_COOKIE = "dreamy-custom-theme";

const FONT_BY_ID = new Map(FONT_PRESETS.map((preset) => [preset.id, preset]));
const MONO_FONT_BY_ID = new Map(MONO_FONT_PRESETS.map((preset) => [preset.id, preset]));
const PRIMARY_BY_ID = new Map(PRIMARY_COLOR_PRESETS.map((preset) => [preset.id, preset]));
const SECONDARY_BY_ID = new Map(SECONDARY_COLOR_PRESETS.map((preset) => [preset.id, preset]));
const VALID_RADII = new Set<string>(RADIUS_STEPS);

function normalizeHex(color: string): string {
    return color.trim().toLowerCase();
}

export function findMatchingColorPresetId(
    pair: ModePair<string>,
    presets: readonly ColorPreset[]
): string | null {
    const l = normalizeHex(pair.light);
    const d = normalizeHex(pair.dark);
    const found = presets.find(
        (preset) => normalizeHex(preset.light) === l && normalizeHex(preset.dark) === d
    );
    return found?.id ?? null;
}

export function getFontPresetById(id: string): FontPreset | undefined {
    return FONT_BY_ID.get(id);
}

export function getMonoFontPresetById(id: string): FontPreset | undefined {
    return MONO_FONT_BY_ID.get(id);
}

export function resolveFontCssValue(idOrName: string, kind: "body" | "heading" | "mono"): string | undefined {
    if (!idOrName || idOrName === "default") return undefined;
    if (kind === "mono") {
        const preset = MONO_FONT_BY_ID.get(idOrName);
        if (preset) return preset.cssValue || undefined;
        return `'${idOrName}', var(--fonts-mono)`;
    }
    const preset = FONT_BY_ID.get(idOrName);
    if (preset) return preset.cssValue || undefined;
    return `'${idOrName}', var(--fonts-sans)`;
}

export function resolveFontPresetName(idOrName: string, kind: "body" | "heading" | "mono"): string {
    if (!idOrName || idOrName === "default") {
        if (kind === "heading") return "Manrope";
        if (kind === "mono") return "monospace";
        return "Geist";
    }
    if (kind === "mono") {
        return MONO_FONT_BY_ID.get(idOrName)?.presetName ?? idOrName;
    }
    return FONT_BY_ID.get(idOrName)?.presetName ?? idOrName;
}

export function mergeThemeState(
    base: ThemeCustomizerState,
    patch: DeepPartialTheme
): ThemeCustomizerState {
    return {
        backgrounds: {
            light: patch.backgrounds?.light ?? base.backgrounds.light,
            dark: patch.backgrounds?.dark ?? base.backgrounds.dark
        },
        fonts: {
            body: patch.fonts?.body ?? base.fonts.body,
            heading: patch.fonts?.heading ?? base.fonts.heading,
            mono: patch.fonts?.mono ?? base.fonts.mono,
            matchBodyForHeading:
                patch.fonts?.matchBodyForHeading ?? base.fonts.matchBodyForHeading
        },
        primaryColor: {
            light: patch.primaryColor?.light ?? base.primaryColor.light,
            dark: patch.primaryColor?.dark ?? base.primaryColor.dark
        },
        secondaryColor: {
            light: patch.secondaryColor?.light ?? base.secondaryColor.light,
            dark: patch.secondaryColor?.dark ?? base.secondaryColor.dark
        },
        buttonPrimaryTextColor: {
            mode: patch.buttonPrimaryTextColor?.mode ?? base.buttonPrimaryTextColor.mode,
            light: patch.buttonPrimaryTextColor?.light ?? base.buttonPrimaryTextColor.light,
            dark: patch.buttonPrimaryTextColor?.dark ?? base.buttonPrimaryTextColor.dark
        },
        buttonSecondaryTextColor: {
            mode: patch.buttonSecondaryTextColor?.mode ?? base.buttonSecondaryTextColor.mode,
            light: patch.buttonSecondaryTextColor?.light ?? base.buttonSecondaryTextColor.light,
            dark: patch.buttonSecondaryTextColor?.dark ?? base.buttonSecondaryTextColor.dark
        },
        radius: patch.radius ?? base.radius,
        colorTuning: {
            fg: {
                chroma: {
                    light:
                        patch.colorTuning?.fg?.chroma?.light ?? base.colorTuning.fg.chroma.light,
                    dark: patch.colorTuning?.fg?.chroma?.dark ?? base.colorTuning.fg.chroma.dark
                },
                lightness: {
                    max: {
                        light:
                            patch.colorTuning?.fg?.lightness?.max?.light ??
                            base.colorTuning.fg.lightness.max.light,
                        dark:
                            patch.colorTuning?.fg?.lightness?.max?.dark ??
                            base.colorTuning.fg.lightness.max.dark
                    },
                    normal: {
                        light:
                            patch.colorTuning?.fg?.lightness?.normal?.light ??
                            base.colorTuning.fg.lightness.normal.light,
                        dark:
                            patch.colorTuning?.fg?.lightness?.normal?.dark ??
                            base.colorTuning.fg.lightness.normal.dark
                    },
                    medium: {
                        light:
                            patch.colorTuning?.fg?.lightness?.medium?.light ??
                            base.colorTuning.fg.lightness.medium.light,
                        dark:
                            patch.colorTuning?.fg?.lightness?.medium?.dark ??
                            base.colorTuning.fg.lightness.medium.dark
                    },
                    disabled: {
                        light:
                            patch.colorTuning?.fg?.lightness?.disabled?.light ??
                            base.colorTuning.fg.lightness.disabled.light,
                        dark:
                            patch.colorTuning?.fg?.lightness?.disabled?.dark ??
                            base.colorTuning.fg.lightness.disabled.dark
                    }
                }
            },
            alpha: {
                hue: {
                    light: patch.colorTuning?.alpha?.hue?.light ?? base.colorTuning.alpha.hue.light,
                    dark: patch.colorTuning?.alpha?.hue?.dark ?? base.colorTuning.alpha.hue.dark
                },
                chroma: {
                    light:
                        patch.colorTuning?.alpha?.chroma?.light ??
                        base.colorTuning.alpha.chroma.light,
                    dark:
                        patch.colorTuning?.alpha?.chroma?.dark ??
                        base.colorTuning.alpha.chroma.dark
                }
            }
        }
    };
}

export function createThemeFromCuratedPreset(preset: CuratedThemePreset): ThemeCustomizerState {
    return mergeThemeState(DEFAULT_THEME_CUSTOMIZER, preset.patch);
}

function clampNum(value: unknown, min: number, max: number, fallback: number): number {
    if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
    return Math.max(min, Math.min(max, value));
}

function safeColor(value: unknown, fallback: string): string {
    if (typeof value === "string" && isValidCssColor(value)) {
        return value.trim();
    }
    return fallback;
}

function safeFontString(value: unknown, fallback: string): string {
    if (typeof value !== "string") return fallback;
    const trimmed = value.trim().slice(0, 64);
    if (!trimmed || /[;{}<>]/.test(trimmed)) return fallback;
    return trimmed;
}

function parseModePairNumber(
    raw: unknown,
    min: number,
    max: number,
    fallback: ModePair<number>
): ModePair<number> {
    if (typeof raw === "number") {
        const clamped = clampNum(raw, min, max, fallback.light);
        return { light: clamped, dark: clamped };
    }
    if (raw && typeof raw === "object") {
        const obj = raw as Record<string, unknown>;
        return {
            light: clampNum(obj.light, min, max, fallback.light),
            dark: clampNum(obj.dark, min, max, fallback.dark)
        };
    }
    return { ...fallback };
}

function parseModePairColor(raw: unknown, fallback: ModePair<string>): ModePair<string> {
    if (typeof raw === "string" && isValidCssColor(raw)) {
        const c = raw.trim();
        return { light: c, dark: c };
    }
    if (raw && typeof raw === "object") {
        const obj = raw as Record<string, unknown>;
        return {
            light: safeColor(obj.light, fallback.light),
            dark: safeColor(obj.dark, fallback.dark)
        };
    }
    return { ...fallback };
}

export function parseThemeCustomizerCookie(raw: string | undefined): ThemeCustomizerState {
    if (!raw) return DEFAULT_THEME_CUSTOMIZER;

    try {
        const parsed = JSON.parse(raw) as Record<string, unknown>;
        if (!parsed || typeof parsed !== "object") return DEFAULT_THEME_CUSTOMIZER;

        // Legacy v1 cookie shape: { font, primary, secondary, radius }
        if (
            typeof parsed.font === "string" ||
            typeof parsed.primary === "string" ||
            typeof parsed.secondary === "string"
        ) {
            const fontId =
                typeof parsed.font === "string" && FONT_BY_ID.has(parsed.font)
                    ? parsed.font
                    : "default";
            const primaryPreset =
                typeof parsed.primary === "string" ? PRIMARY_BY_ID.get(parsed.primary) : undefined;
            const secondaryPreset =
                typeof parsed.secondary === "string"
                    ? SECONDARY_BY_ID.get(parsed.secondary)
                    : undefined;
            const radius =
                typeof parsed.radius === "string" && VALID_RADII.has(parsed.radius)
                    ? (parsed.radius as BorderRadius)
                    : DEFAULT_THEME_CUSTOMIZER.radius;

            return mergeThemeState(DEFAULT_THEME_CUSTOMIZER, {
                fonts: {
                    body: fontId,
                    heading: fontId,
                    matchBodyForHeading: fontId !== "default"
                },
                primaryColor: primaryPreset
                    ? { light: primaryPreset.light, dark: primaryPreset.dark }
                    : undefined,
                secondaryColor: secondaryPreset
                    ? { light: secondaryPreset.light, dark: secondaryPreset.dark }
                    : undefined,
                radius
            });
        }

        const d = DEFAULT_THEME_CUSTOMIZER;
        const rawFonts = (parsed.fonts ?? {}) as Record<string, unknown>;
        const rawBtnPrimary = (parsed.buttonPrimaryTextColor ?? {}) as Record<string, unknown>;
        const rawBtnSecondary = (parsed.buttonSecondaryTextColor ?? {}) as Record<string, unknown>;
        const rawTuning = (parsed.colorTuning ?? {}) as Record<string, unknown>;
        const rawFg = (rawTuning.fg ?? {}) as Record<string, unknown>;
        const rawFgL = (rawFg.lightness ?? {}) as Record<string, unknown>;
        const rawAlpha = (rawTuning.alpha ?? {}) as Record<string, unknown>;

        const radius =
            typeof parsed.radius === "string" && VALID_RADII.has(parsed.radius)
                ? (parsed.radius as BorderRadius)
                : d.radius;

        return {
            backgrounds: parseModePairColor(parsed.backgrounds, d.backgrounds),
            fonts: {
                body: safeFontString(rawFonts.body, d.fonts.body),
                heading: safeFontString(rawFonts.heading, d.fonts.heading),
                mono: safeFontString(rawFonts.mono, d.fonts.mono),
                matchBodyForHeading:
                    typeof rawFonts.matchBodyForHeading === "boolean"
                        ? rawFonts.matchBodyForHeading
                        : d.fonts.matchBodyForHeading
            },
            primaryColor: parseModePairColor(parsed.primaryColor, d.primaryColor),
            secondaryColor: parseModePairColor(parsed.secondaryColor, d.secondaryColor),
            buttonPrimaryTextColor: {
                mode: rawBtnPrimary.mode === "custom" ? "custom" : "auto",
                light: safeColor(rawBtnPrimary.light, d.buttonPrimaryTextColor.light),
                dark: safeColor(rawBtnPrimary.dark, d.buttonPrimaryTextColor.dark)
            },
            buttonSecondaryTextColor: {
                mode: rawBtnSecondary.mode === "custom" ? "custom" : "auto",
                light: safeColor(rawBtnSecondary.light, d.buttonSecondaryTextColor.light),
                dark: safeColor(rawBtnSecondary.dark, d.buttonSecondaryTextColor.dark)
            },
            radius,
            colorTuning: {
                fg: {
                    chroma: parseModePairNumber(rawFg.chroma, 0, 3, d.colorTuning.fg.chroma),
                    lightness: {
                        max: parseModePairNumber(
                            rawFgL.max,
                            -0.3,
                            0.3,
                            d.colorTuning.fg.lightness.max
                        ),
                        normal: parseModePairNumber(
                            rawFgL.normal,
                            -0.3,
                            0.3,
                            d.colorTuning.fg.lightness.normal
                        ),
                        medium: parseModePairNumber(
                            rawFgL.medium,
                            -0.3,
                            0.3,
                            d.colorTuning.fg.lightness.medium
                        ),
                        disabled: parseModePairNumber(
                            rawFgL.disabled,
                            -0.3,
                            0.3,
                            d.colorTuning.fg.lightness.disabled
                        )
                    }
                },
                alpha: {
                    hue: parseModePairNumber(rawAlpha.hue, 0, 360, d.colorTuning.alpha.hue),
                    chroma: parseModePairNumber(rawAlpha.chroma, 0, 0.1, d.colorTuning.alpha.chroma)
                }
            }
        };
    } catch {
        return DEFAULT_THEME_CUSTOMIZER;
    }
}

function pairColorEquals(a: ModePair<string>, b: ModePair<string>): boolean {
    return normalizeHex(a.light) === normalizeHex(b.light) && normalizeHex(a.dark) === normalizeHex(b.dark);
}

function pairNumEquals(a: ModePair<number>, b: ModePair<number>): boolean {
    return Math.abs(a.light - b.light) < 1e-6 && Math.abs(a.dark - b.dark) < 1e-6;
}

export function isDefaultThemeState(state: ThemeCustomizerState): boolean {
    const d = DEFAULT_THEME_CUSTOMIZER;
    return (
        pairColorEquals(state.backgrounds, d.backgrounds) &&
        state.fonts.body === d.fonts.body &&
        state.fonts.heading === d.fonts.heading &&
        state.fonts.mono === d.fonts.mono &&
        state.fonts.matchBodyForHeading === d.fonts.matchBodyForHeading &&
        pairColorEquals(state.primaryColor, d.primaryColor) &&
        pairColorEquals(state.secondaryColor, d.secondaryColor) &&
        state.buttonPrimaryTextColor.mode === "auto" &&
        state.buttonSecondaryTextColor.mode === "auto" &&
        state.radius === d.radius &&
        pairNumEquals(state.colorTuning.fg.chroma, d.colorTuning.fg.chroma) &&
        pairNumEquals(state.colorTuning.fg.lightness.max, d.colorTuning.fg.lightness.max) &&
        pairNumEquals(state.colorTuning.fg.lightness.normal, d.colorTuning.fg.lightness.normal) &&
        pairNumEquals(state.colorTuning.fg.lightness.medium, d.colorTuning.fg.lightness.medium) &&
        pairNumEquals(
            state.colorTuning.fg.lightness.disabled,
            d.colorTuning.fg.lightness.disabled
        ) &&
        pairNumEquals(state.colorTuning.alpha.hue, d.colorTuning.alpha.hue) &&
        pairNumEquals(state.colorTuning.alpha.chroma, d.colorTuning.alpha.chroma)
    );
}

/**
 * Serializes only non-default fields so the cookie stays compact (< 500 bytes).
 */
export function serializeThemeCustomizerCookie(state: ThemeCustomizerState): string {
    const d = DEFAULT_THEME_CUSTOMIZER;
    const out: Record<string, unknown> = {};

    if (!pairColorEquals(state.backgrounds, d.backgrounds)) {
        out.backgrounds = state.backgrounds;
    }

    const fontsOut: Record<string, unknown> = {};
    if (state.fonts.body !== d.fonts.body) fontsOut.body = state.fonts.body;
    if (state.fonts.heading !== d.fonts.heading) fontsOut.heading = state.fonts.heading;
    if (state.fonts.mono !== d.fonts.mono) fontsOut.mono = state.fonts.mono;
    if (state.fonts.matchBodyForHeading !== d.fonts.matchBodyForHeading) {
        fontsOut.matchBodyForHeading = state.fonts.matchBodyForHeading;
    }
    if (Object.keys(fontsOut).length > 0) out.fonts = fontsOut;

    if (!pairColorEquals(state.primaryColor, d.primaryColor)) {
        out.primaryColor = state.primaryColor;
    }
    if (!pairColorEquals(state.secondaryColor, d.secondaryColor)) {
        out.secondaryColor = state.secondaryColor;
    }
    if (state.buttonPrimaryTextColor.mode === "custom") {
        out.buttonPrimaryTextColor = state.buttonPrimaryTextColor;
    }
    if (state.buttonSecondaryTextColor.mode === "custom") {
        out.buttonSecondaryTextColor = state.buttonSecondaryTextColor;
    }
    if (state.radius !== d.radius) {
        out.radius = state.radius;
    }

    const fgOut: Record<string, unknown> = {};
    if (!pairNumEquals(state.colorTuning.fg.chroma, d.colorTuning.fg.chroma)) {
        fgOut.chroma = state.colorTuning.fg.chroma;
    }
    const fgLOut: Record<string, unknown> = {};
    for (const key of ["max", "normal", "medium", "disabled"] as const) {
        if (!pairNumEquals(state.colorTuning.fg.lightness[key], d.colorTuning.fg.lightness[key])) {
            fgLOut[key] = state.colorTuning.fg.lightness[key];
        }
    }
    if (Object.keys(fgLOut).length > 0) fgOut.lightness = fgLOut;

    const alphaOut: Record<string, unknown> = {};
    if (!pairNumEquals(state.colorTuning.alpha.hue, d.colorTuning.alpha.hue)) {
        alphaOut.hue = state.colorTuning.alpha.hue;
    }
    if (!pairNumEquals(state.colorTuning.alpha.chroma, d.colorTuning.alpha.chroma)) {
        alphaOut.chroma = state.colorTuning.alpha.chroma;
    }

    const tuningOut: Record<string, unknown> = {};
    if (Object.keys(fgOut).length > 0) tuningOut.fg = fgOut;
    if (Object.keys(alphaOut).length > 0) tuningOut.alpha = alphaOut;
    if (Object.keys(tuningOut).length > 0) out.colorTuning = tuningOut;

    return JSON.stringify(out);
}

/**
 * Encodes a theme into a compact URL-safe base64 string for `?theme=` sharing.
 */
export function encodeThemeToUrlParam(state: ThemeCustomizerState): string {
    const json = serializeThemeCustomizerCookie(state);
    if (typeof window === "undefined") return "";
    const bytes = new TextEncoder().encode(json);
    let binary = "";
    for (const b of bytes) binary += String.fromCharCode(b);
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeThemeFromUrlParam(param: string): ThemeCustomizerState | null {
    if (!param || typeof window === "undefined") return null;
    try {
        const padded = param.replace(/-/g, "+").replace(/_/g, "/");
        const binary = atob(padded);
        const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
        const json = new TextDecoder().decode(bytes);
        return parseThemeCustomizerCookie(json);
    } catch {
        return null;
    }
}

export function toRuntimeThemeOptions(state: ThemeCustomizerState): RuntimeThemeOptions {
    const d = DEFAULT_THEME_CUSTOMIZER;
    const options: RuntimeThemeOptions = {
        defaultBackgrounds: WEBSITE_DEFAULT_BACKGROUNDS
    };

    if (!pairColorEquals(state.backgrounds, d.backgrounds)) {
        options.backgrounds = { ...state.backgrounds };
    }

    const bodyCss = resolveFontCssValue(state.fonts.body, "body");
    const headingCss = state.fonts.matchBodyForHeading
        ? bodyCss
        : resolveFontCssValue(state.fonts.heading, "heading");
    const monoCss = resolveFontCssValue(state.fonts.mono, "mono");

    if (bodyCss || headingCss || monoCss) {
        options.fonts = {
            ...(bodyCss ? { body: bodyCss } : {}),
            ...(headingCss ? { heading: headingCss } : {}),
            ...(monoCss ? { mono: monoCss } : {})
        };
    }

    if (!pairColorEquals(state.primaryColor, d.primaryColor)) {
        options.primaryColor = { ...state.primaryColor };
    }
    if (!pairColorEquals(state.secondaryColor, d.secondaryColor)) {
        options.secondaryColor = { ...state.secondaryColor };
    }

    if (state.buttonPrimaryTextColor.mode === "custom") {
        options.buttonPrimaryTextColor = {
            light: state.buttonPrimaryTextColor.light,
            dark: state.buttonPrimaryTextColor.dark
        };
    }
    if (state.buttonSecondaryTextColor.mode === "custom") {
        options.buttonSecondaryTextColor = {
            light: state.buttonSecondaryTextColor.light,
            dark: state.buttonSecondaryTextColor.dark
        };
    }

    if (state.radius !== d.radius) {
        options.rounded = state.radius;
    }

    const colorTuning: ColorTuning = {};
    const fgChanged =
        !pairNumEquals(state.colorTuning.fg.chroma, d.colorTuning.fg.chroma) ||
        !pairNumEquals(state.colorTuning.fg.lightness.max, d.colorTuning.fg.lightness.max) ||
        !pairNumEquals(state.colorTuning.fg.lightness.normal, d.colorTuning.fg.lightness.normal) ||
        !pairNumEquals(state.colorTuning.fg.lightness.medium, d.colorTuning.fg.lightness.medium) ||
        !pairNumEquals(
            state.colorTuning.fg.lightness.disabled,
            d.colorTuning.fg.lightness.disabled
        );

    if (fgChanged) {
        colorTuning.fg = {
            chroma: { ...state.colorTuning.fg.chroma },
            lightness: {
                max: { ...state.colorTuning.fg.lightness.max },
                normal: { ...state.colorTuning.fg.lightness.normal },
                medium: { ...state.colorTuning.fg.lightness.medium },
                disabled: { ...state.colorTuning.fg.lightness.disabled }
            }
        };
    }

    const alphaChanged =
        !pairNumEquals(state.colorTuning.alpha.hue, d.colorTuning.alpha.hue) ||
        !pairNumEquals(state.colorTuning.alpha.chroma, d.colorTuning.alpha.chroma);

    if (alphaChanged) {
        colorTuning.alpha = {
            hue: { ...state.colorTuning.alpha.hue },
            chroma: { ...state.colorTuning.alpha.chroma }
        };
    }

    if (colorTuning.fg || colorTuning.alpha) {
        options.colorTuning = colorTuning;
    }

    return options;
}

export function buildRuntimeThemeCss(state: ThemeCustomizerState): string {
    return createRuntimeThemeCss(toRuntimeThemeOptions(state));
}

export function resolveCurrentThemeTokens(state: ThemeCustomizerState) {
    return resolveRuntimeThemeTokens({
        backgrounds: state.backgrounds,
        defaultBackgrounds: WEBSITE_DEFAULT_BACKGROUNDS,
        primaryColor: state.primaryColor,
        secondaryColor: state.secondaryColor,
        buttonPrimaryTextColor:
            state.buttonPrimaryTextColor.mode === "custom"
                ? {
                      light: state.buttonPrimaryTextColor.light,
                      dark: state.buttonPrimaryTextColor.dark
                  }
                : undefined,
        buttonSecondaryTextColor:
            state.buttonSecondaryTextColor.mode === "custom"
                ? {
                      light: state.buttonSecondaryTextColor.light,
                      dark: state.buttonSecondaryTextColor.dark
                  }
                : undefined,
        rounded: state.radius,
        colorTuning: {
            fg: {
                chroma: state.colorTuning.fg.chroma,
                lightness: state.colorTuning.fg.lightness
            },
            alpha: {
                hue: state.colorTuning.alpha.hue,
                chroma: state.colorTuning.alpha.chroma
            }
        }
    });
}

export function generateHarmoniousRandomTheme(): ThemeCustomizerState {
    const primary =
        PRIMARY_COLOR_PRESETS[Math.floor(Math.random() * PRIMARY_COLOR_PRESETS.length)] ??
        PRIMARY_COLOR_PRESETS[0];
    const secondary =
        SECONDARY_COLOR_PRESETS[Math.floor(Math.random() * SECONDARY_COLOR_PRESETS.length)] ??
        SECONDARY_COLOR_PRESETS[0];
    const lightBg =
        LIGHT_BG_PRESETS[Math.floor(Math.random() * LIGHT_BG_PRESETS.length)] ?? LIGHT_BG_PRESETS[0];
    const darkBg =
        DARK_BG_PRESETS[Math.floor(Math.random() * DARK_BG_PRESETS.length)] ?? DARK_BG_PRESETS[0];
    const font =
        FONT_PRESETS[Math.floor(Math.random() * (FONT_PRESETS.length - 1))] ?? FONT_PRESETS[0];
    const radius =
        RADIUS_STEPS[Math.floor(Math.random() * RADIUS_STEPS.length)] ?? "lg";

    const primaryHueLight = getColorHue(primary.light);
    const primaryHueDark = getColorHue(primary.dark);
    const useTint = Math.random() > 0.35;

    return mergeThemeState(DEFAULT_THEME_CUSTOMIZER, {
        backgrounds: { light: lightBg.value, dark: darkBg.value },
        fonts: {
            body: font.id,
            heading: font.id,
            mono: Math.random() > 0.4 ? "jetbrains-mono" : "default",
            matchBodyForHeading: true
        },
        primaryColor: { light: primary.light, dark: primary.dark },
        secondaryColor: { light: secondary.light, dark: secondary.dark },
        buttonPrimaryTextColor: {
            mode: "auto",
            light: getContrastColor(primary.light),
            dark: getContrastColor(primary.dark)
        },
        buttonSecondaryTextColor: {
            mode: "auto",
            light: getContrastColor(secondary.light),
            dark: getContrastColor(secondary.dark)
        },
        radius,
        colorTuning: {
            fg: {
                chroma: { light: useTint ? 1.04 : 1, dark: useTint ? 1.04 : 1 }
            },
            alpha: {
                hue: { light: primaryHueLight, dark: primaryHueDark },
                chroma: { light: useTint ? 0.008 : 0, dark: useTint ? 0.007 : 0 }
            }
        }
    });
}
