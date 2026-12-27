import { getPresetOptions } from "@/theme/preset";
import { defineSemanticTokens } from "@pandacss/dev";
import {
    type ResolvedBorderOffsets,
    type ResolvedFgOffsets,
    genBackgroundSurfaceTokens,
    genBorderTokens,
    genForegroundTokens,
    resolveModeNumber
} from "../colors";

export function createColorTokens() {
    const {
        backgrounds: { light: lightBackground, dark: darkBackground },
        primaryColor,
        secondaryColor,
        buttonPrimaryTextColor,
        buttonSecondaryTextColor,
        colorTuning
    } = getPresetOptions();

    // ── Chroma scales ──────────────────────────────────────────────────────────
    const fgChromaScaleLight = resolveModeNumber(colorTuning?.fg?.chroma, "light", 1);
    const fgChromaScaleDark = resolveModeNumber(colorTuning?.fg?.chroma, "dark", 1);

    const borderChromaScaleLight = resolveModeNumber(
        colorTuning?.border?.chroma,
        "light",
        fgChromaScaleLight
    );
    const borderChromaScaleDark = resolveModeNumber(
        colorTuning?.border?.chroma,
        "dark",
        fgChromaScaleDark
    );

    // ── Fg lightness offsets (per token, per mode) ─────────────────────────────
    const fgOffsets = (mode: "light" | "dark"): ResolvedFgOffsets => ({
        max: resolveModeNumber(colorTuning?.fg?.lightness?.max, mode, 0),
        normal: resolveModeNumber(colorTuning?.fg?.lightness?.normal, mode, 0),
        medium: resolveModeNumber(colorTuning?.fg?.lightness?.medium, mode, 0),
        disabled: resolveModeNumber(colorTuning?.fg?.lightness?.disabled, mode, 0)
    });

    // ── Border lightness offsets (per token, per mode) ─────────────────────────
    // When border.lightness is entirely absent, fall back to corresponding fg offsets:
    //   border.default → fg.normal  |  border.muted → fg.disabled  |  border.hover → fg.normal
    const borderOffsets = (mode: "light" | "dark"): ResolvedBorderOffsets => {
        const fg = fgOffsets(mode);
        const borderLightness = colorTuning?.border?.lightness;
        const isBorderDefined = borderLightness !== undefined;
        return {
            default: resolveModeNumber(borderLightness?.default, mode, isBorderDefined ? 0 : fg.normal),
            muted: resolveModeNumber(borderLightness?.muted, mode, isBorderDefined ? 0 : fg.disabled),
            hover: resolveModeNumber(borderLightness?.hover, mode, isBorderDefined ? 0 : fg.normal)
        };
    };

    const fgLight = genForegroundTokens(lightBackground, fgChromaScaleLight, fgOffsets("light"));
    const fgDark = genForegroundTokens(darkBackground, fgChromaScaleDark, fgOffsets("dark"));
    const bgSurfaces = genBackgroundSurfaceTokens(lightBackground, darkBackground);

    const borderLight = genBorderTokens(
        lightBackground,
        borderChromaScaleLight,
        borderOffsets("light")
    );
    const borderDark = genBorderTokens(
        darkBackground,
        borderChromaScaleDark,
        borderOffsets("dark")
    );

    return defineSemanticTokens.colors({
        primary: {
            DEFAULT: {
                value:
                    typeof primaryColor === "string"
                        ? primaryColor
                        : {
                              base: primaryColor.light,
                              _light: primaryColor.light,
                              _dark: primaryColor.dark
                          }
            },
            fg: {
                value:
                    typeof buttonPrimaryTextColor === "string"
                        ? buttonPrimaryTextColor
                        : {
                              base: buttonPrimaryTextColor.light,
                              _light: buttonPrimaryTextColor.light,
                              _dark: buttonPrimaryTextColor.dark
                          }
            },
            hover: {
                value:
                    typeof primaryColor === "string"
                        ? `color-mix(in oklch, ${primaryColor}, currentColor 10%)`
                        : {
                              base: `color-mix(in oklch, ${primaryColor.light}, currentColor 10%)`,
                              _light: `color-mix(in oklch, ${primaryColor.light}, currentColor 10%)`,
                              _dark: `color-mix(in oklch, ${primaryColor.dark}, currentColor 10%)`
                          }
            },
            active: {
                value:
                    typeof primaryColor === "string"
                        ? `color-mix(in oklch, ${primaryColor}, currentColor 20%)`
                        : {
                              base: `color-mix(in oklch, ${primaryColor.light}, currentColor 20%)`,
                              _light: `color-mix(in oklch, ${primaryColor.light}, currentColor 20%)`,
                              _dark: `color-mix(in oklch, ${primaryColor.dark}, currentColor 20%)`
                          }
            },
            subtle: {
                value:
                    typeof primaryColor === "string"
                        ? {
                              base: `color-mix(in oklch, ${primaryColor} 12%, transparent)`,
                              _light: `color-mix(in oklch, ${primaryColor} 12%, transparent)`,
                              _dark: `color-mix(in oklch, ${primaryColor} 16%, transparent)`
                          }
                        : {
                              base: `color-mix(in oklch, ${primaryColor.light} 12%, transparent)`,
                              _light: `color-mix(in oklch, ${primaryColor.light} 12%, transparent)`,
                              _dark: `color-mix(in oklch, ${primaryColor.dark} 16%, transparent)`
                          }
            },
            subtleFg: {
                value:
                    typeof primaryColor === "string"
                        ? {
                              base: `color-mix(in oklch, ${primaryColor}, oklch(0% 0 none) 45%)`,
                              _light: `color-mix(in oklch, ${primaryColor}, oklch(0% 0 none) 45%)`,
                              _dark: `color-mix(in oklch, ${primaryColor}, oklch(100% 0 none) 25%)`
                          }
                        : {
                              base: `color-mix(in oklch, ${primaryColor.light}, oklch(0% 0 none) 45%)`,
                              _light: `color-mix(in oklch, ${primaryColor.light}, oklch(0% 0 none) 45%)`,
                              _dark: `color-mix(in oklch, ${primaryColor.dark}, oklch(100% 0 none) 25%)`
                          }
            }
        },
        secondary: {
            DEFAULT: {
                value:
                    typeof secondaryColor === "string"
                        ? secondaryColor
                        : {
                              base: secondaryColor.light,
                              _light: secondaryColor.light,
                              _dark: secondaryColor.dark
                          }
            },
            fg: {
                value:
                    typeof buttonSecondaryTextColor === "string"
                        ? buttonSecondaryTextColor
                        : {
                              base: buttonSecondaryTextColor.light,
                              _light: buttonSecondaryTextColor.light,
                              _dark: buttonSecondaryTextColor.dark
                          }
            },
            hover: {
                value:
                    typeof secondaryColor === "string"
                        ? `color-mix(in oklch, ${secondaryColor}, currentColor 10%)`
                        : {
                              base: `color-mix(in oklch, ${secondaryColor.light}, currentColor 10%)`,
                              _light: `color-mix(in oklch, ${secondaryColor.light}, currentColor 10%)`,
                              _dark: `color-mix(in oklch, ${secondaryColor.dark}, currentColor 10%)`
                          }
            },
            active: {
                value:
                    typeof secondaryColor === "string"
                        ? `color-mix(in oklch, ${secondaryColor}, currentColor 20%)`
                        : {
                              base: `color-mix(in oklch, ${secondaryColor.light}, currentColor 20%)`,
                              _light: `color-mix(in oklch, ${secondaryColor.light}, currentColor 20%)`,
                              _dark: `color-mix(in oklch, ${secondaryColor.dark}, currentColor 20%)`
                          }
            },
            subtle: {
                value:
                    typeof secondaryColor === "string"
                        ? {
                              base: `color-mix(in oklch, ${secondaryColor} 12%, transparent)`,
                              _light: `color-mix(in oklch, ${secondaryColor} 12%, transparent)`,
                              _dark: `color-mix(in oklch, ${secondaryColor} 16%, transparent)`
                          }
                        : {
                              base: `color-mix(in oklch, ${secondaryColor.light} 12%, transparent)`,
                              _light: `color-mix(in oklch, ${secondaryColor.light} 12%, transparent)`,
                              _dark: `color-mix(in oklch, ${secondaryColor.dark} 16%, transparent)`
                          }
            },
            subtleFg: {
                value:
                    typeof secondaryColor === "string"
                        ? {
                              base: `color-mix(in oklch, ${secondaryColor}, oklch(0% 0 none) 45%)`,
                              _light: `color-mix(in oklch, ${secondaryColor}, oklch(0% 0 none) 45%)`,
                              _dark: `color-mix(in oklch, ${secondaryColor}, oklch(100% 0 none) 25%)`
                          }
                        : {
                              base: `color-mix(in oklch, ${secondaryColor.light}, oklch(0% 0 none) 45%)`,
                              _light: `color-mix(in oklch, ${secondaryColor.light}, oklch(0% 0 none) 45%)`,
                              _dark: `color-mix(in oklch, ${secondaryColor.dark}, oklch(100% 0 none) 25%)`
                          }
            }
        },
        bg: {
            DEFAULT: {
                value: {
                    base: lightBackground,
                    _light: lightBackground,
                    _dark: darkBackground
                }
            },
            light: {
                value: lightBackground
            },
            dark: {
                value: darkBackground
            },
            panel: {
                value: {
                    base: bgSurfaces.light.panel,
                    _light: bgSurfaces.light.panel,
                    _dark: bgSurfaces.dark.panel
                }
            },
            surface: {
                value: {
                    base: bgSurfaces.light.surface,
                    _light: bgSurfaces.light.surface,
                    _dark: bgSurfaces.dark.surface
                }
            },
            subtle: {
                value: {
                    base: bgSurfaces.light.subtle,
                    _light: bgSurfaces.light.subtle,
                    _dark: bgSurfaces.dark.subtle
                }
            },
            muted: {
                value: {
                    base: bgSurfaces.light.muted,
                    _light: bgSurfaces.light.muted,
                    _dark: bgSurfaces.dark.muted
                }
            }
        },
        fg: {
            DEFAULT: {
                value: {
                    base: fgLight.normal,
                    _light: fgLight.normal,
                    _dark: fgDark.normal
                }
            },
            max: {
                value: {
                    base: fgLight.max,
                    _light: fgLight.max,
                    _dark: fgDark.max
                }
            },
            medium: {
                value: {
                    base: fgLight.medium,
                    _light: fgLight.medium,
                    _dark: fgDark.medium
                }
            },
            disabled: {
                value: {
                    base: fgLight.disabled,
                    _light: fgLight.disabled,
                    _dark: fgDark.disabled
                }
            }
        },
        success: {
            DEFAULT: {
                value: {
                    base: "{colors.green.600}",
                    _light: "{colors.green.600}",
                    _dark: "{colors.green.400}"
                }
            },
            fg: {
                value: {
                    base: "oklch(100% 0 none)",
                    _light: "oklch(100% 0 none)",
                    _dark: "oklch(0% 0 none / 0.87)"
                }
            },
            subtle: {
                value: {
                    base: "color-mix(in oklch, {colors.success} 12%, transparent)",
                    _light: "color-mix(in oklch, {colors.success} 12%, transparent)",
                    _dark: "color-mix(in oklch, {colors.success} 16%, transparent)"
                }
            },
            subtleFg: {
                value: {
                    base: "color-mix(in oklch, {colors.success}, oklch(0% 0 none) 45%)",
                    _light: "color-mix(in oklch, {colors.success}, oklch(0% 0 none) 45%)",
                    _dark: "color-mix(in oklch, {colors.success}, oklch(100% 0 none) 25%)"
                }
            }
        },
        warning: {
            DEFAULT: {
                value: {
                    base: "{colors.yellow.500}",
                    _light: "{colors.yellow.500}",
                    _dark: "{colors.yellow.400}"
                }
            },
            fg: {
                value: "oklch(0% 0 none / 0.87)"
            },
            subtle: {
                value: {
                    base: "color-mix(in oklch, {colors.warning} 12%, transparent)",
                    _light: "color-mix(in oklch, {colors.warning} 12%, transparent)",
                    _dark: "color-mix(in oklch, {colors.warning} 16%, transparent)"
                }
            },
            subtleFg: {
                value: {
                    base: "color-mix(in oklch, {colors.warning}, oklch(0% 0 none) 45%)",
                    _light: "color-mix(in oklch, {colors.warning}, oklch(0% 0 none) 45%)",
                    _dark: "color-mix(in oklch, {colors.warning}, oklch(100% 0 none) 25%)"
                }
            }
        },
        error: {
            DEFAULT: {
                value: {
                    base: "oklch(55.77% 0.2198 18.45)",
                    _light: "oklch(55.77% 0.2198 18.45)",
                    _dark: "oklch(65.01% 0.1506 15.09)"
                }
            },
            fg: {
                value: {
                    base: "oklch(100% 0 none)",
                    _light: "oklch(100% 0 none)",
                    _dark: "oklch(0% 0 none / 0.87)"
                }
            },
            subtle: {
                value: {
                    base: "color-mix(in oklch, {colors.error} 12%, transparent)",
                    _light: "color-mix(in oklch, {colors.error} 12%, transparent)",
                    _dark: "color-mix(in oklch, {colors.error} 16%, transparent)"
                }
            },
            subtleFg: {
                value: {
                    base: "color-mix(in oklch, {colors.error}, oklch(0% 0 none) 45%)",
                    _light: "color-mix(in oklch, {colors.error}, oklch(0% 0 none) 45%)",
                    _dark: "color-mix(in oklch, {colors.error}, oklch(100% 0 none) 25%)"
                }
            }
        },
        info: {
            DEFAULT: {
                value: {
                    base: "{colors.blue.500}",
                    _light: "{colors.blue.500}",
                    _dark: "{colors.blue.400}"
                }
            },
            fg: {
                value: "oklch(0% 0 none / 0.87)"
            },
            subtle: {
                value: {
                    base: "color-mix(in oklch, {colors.info} 12%, transparent)",
                    _light: "color-mix(in oklch, {colors.info} 12%, transparent)",
                    _dark: "color-mix(in oklch, {colors.info} 16%, transparent)"
                }
            },
            subtleFg: {
                value: {
                    base: "color-mix(in oklch, {colors.info}, oklch(0% 0 none) 45%)",
                    _light: "color-mix(in oklch, {colors.info}, oklch(0% 0 none) 45%)",
                    _dark: "color-mix(in oklch, {colors.info}, oklch(100% 0 none) 25%)"
                }
            }
        },
        border: {
            DEFAULT: {
                value: {
                    base: borderLight.default,
                    _light: borderLight.default,
                    _dark: borderDark.default
                }
            },
            muted: {
                value: {
                    base: borderLight.muted,
                    _light: borderLight.muted,
                    _dark: borderDark.muted
                }
            },
            hover: {
                value: {
                    base: borderLight.hover,
                    _light: borderLight.hover,
                    _dark: borderDark.hover
                }
            }
        },
        alpha: {
            50: {
                value: {
                    base: "{colors.blackAlpha.50}",
                    _light: "{colors.blackAlpha.50}",
                    _dark: "{colors.whiteAlpha.50}"
                }
            },
            100: {
                value: {
                    base: "{colors.blackAlpha.100}",
                    _light: "{colors.blackAlpha.100}",
                    _dark: "{colors.whiteAlpha.100}"
                }
            },
            200: {
                value: {
                    base: "{colors.blackAlpha.200}",
                    _light: "{colors.blackAlpha.200}",
                    _dark: "{colors.whiteAlpha.200}"
                }
            },
            300: {
                value: {
                    base: "{colors.blackAlpha.300}",
                    _light: "{colors.blackAlpha.300}",
                    _dark: "{colors.whiteAlpha.300}"
                }
            },
            400: {
                value: {
                    base: "{colors.blackAlpha.400}",
                    _light: "{colors.blackAlpha.400}",
                    _dark: "{colors.whiteAlpha.400}"
                }
            },
            500: {
                value: {
                    base: "{colors.blackAlpha.500}",
                    _light: "{colors.blackAlpha.500}",
                    _dark: "{colors.whiteAlpha.500}"
                }
            },
            600: {
                value: {
                    base: "{colors.blackAlpha.600}",
                    _light: "{colors.blackAlpha.600}",
                    _dark: "{colors.whiteAlpha.600}"
                }
            },
            700: {
                value: {
                    base: "{colors.blackAlpha.700}",
                    _light: "{colors.blackAlpha.700}",
                    _dark: "{colors.whiteAlpha.700}"
                }
            },
            800: {
                value: {
                    base: "{colors.blackAlpha.800}",
                    _light: "{colors.blackAlpha.800}",
                    _dark: "{colors.whiteAlpha.800}"
                }
            },
            900: {
                value: {
                    base: "{colors.blackAlpha.900}",
                    _light: "{colors.blackAlpha.900}",
                    _dark: "{colors.whiteAlpha.900}"
                }
            },
            950: {
                value: {
                    base: "{colors.blackAlpha.950}",
                    _light: "{colors.blackAlpha.950}",
                    _dark: "{colors.whiteAlpha.950}"
                }
            }
        },
        inverted: {
            value: {
                base: "{colors.bg.dark}",
                _light: "{colors.bg.dark}",
                _dark: "{colors.bg.light}"
            }
        }
    });
}
