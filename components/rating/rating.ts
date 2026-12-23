import { getColorSchemes } from "@dreamy-ui/panda-preset";
import { defineSlotRecipe } from "@pandacss/dev";

export const rating = defineSlotRecipe({
    className: "rating",
    description:
        "A row of interactive or read-only stars for picking or displaying a score, supporting whole and fractional values, hover previews, keyboard arrow navigation, deselecting, and custom icons. Uses a dual-layer empty and clipped-fill icon stack driven by --rating-fill so partial and half stars render crisply for any icon.",
    jsx: ["Rating.Root", "Rating.Item", "Rating.Icon"],
    slots: ["root", "item", "icon"],
    base: {
        root: {
            display: "inline-flex",
            alignItems: "center",
            width: "fit-content",
            gap: "var(--rating-gap)",
            lineHeight: 0,
            verticalAlign: "middle",
            "--rating-empty-color": {
                _light: "{colors.alpha.300}",
                _dark: "{colors.alpha.200}"
            },
            "&[data-disabled]": {
                cursor: "not-allowed"
            },
            "&[data-readonly]": {
                cursor: "default"
            }
        },
        item: {
            position: "relative",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            borderRadius: "l1",
            color: "var(--rating-empty-color)",
            lineHeight: 0,
            WebkitTapHighlightColor: "transparent",
            transitionProperty: "color, transform, opacity",
            transitionDuration: "fast",
            transitionTimingFunction: "default",
            "&[data-filled], &[data-highlighted]": {
                color: "var(--rating-color)"
            },
            "&[data-disabled]": {
                opacity: 0.4,
                cursor: "not-allowed"
            },
            "&[data-readonly]": {
                cursor: "default"
            },
            "&:has([data-slot='rating-radio']:focus-visible)": {
                boxShadow: "0 0 0 2px {colors.primary}"
            },
            "&:not([data-disabled]):not([data-readonly]):active": {
                transform: "scale(0.92)"
            },
            "& [data-slot='rating-radio']": {
                cursor: "pointer",
                outline: "none",
                zIndex: 2
            },
            "&[data-disabled] [data-slot='rating-radio']": {
                cursor: "not-allowed"
            },
            "&[data-readonly] [data-slot='rating-radio']": {
                cursor: "default"
            },
            "& > svg": {
                width: "var(--rating-icon-size)",
                height: "var(--rating-icon-size)",
                flexShrink: 0,
                pointerEvents: "none"
            }
        },
        icon: {
            position: "relative",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: "var(--rating-icon-size)",
            height: "var(--rating-icon-size)",
            lineHeight: 0,
            pointerEvents: "none",
            "& [data-part='icon-empty'], & [data-part='icon-filled']": {
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: "100%",
                height: "100%",
                pointerEvents: "none",
                "& > svg": {
                    width: "100%",
                    height: "100%",
                    flexShrink: 0,
                    fill: "currentColor"
                }
            },
            "& [data-part='icon-empty']": {
                color: "var(--rating-empty-color)"
            },
            "& [data-part='icon-filled']": {
                position: "absolute",
                inset: 0,
                color: "var(--rating-color)",
                clipPath: "inset(0 calc((1 - var(--rating-fill, 0)) * 100%) 0 0)",
                transitionProperty: "clip-path, color",
                transitionDuration: "fast",
                transitionTimingFunction: "default",
                "&:dir(rtl)": {
                    clipPath: "inset(0 0 0 calc((1 - var(--rating-fill, 0)) * 100%))"
                },
                "[dir='rtl'] &": {
                    clipPath: "inset(0 0 0 calc((1 - var(--rating-fill, 0)) * 100%))"
                }
            }
        }
    },
    variants: {
        size: {
            sm: {
                root: {
                    "--rating-icon-size": "1rem",
                    "--rating-gap": "0.125rem"
                }
            },
            md: {
                root: {
                    "--rating-icon-size": "1.25rem",
                    "--rating-gap": "0.25rem"
                }
            },
            lg: {
                root: {
                    "--rating-icon-size": "1.625rem",
                    "--rating-gap": "0.375rem"
                }
            }
        },
        scheme: getColorSchemes("--rating-color", undefined, "root")
    },
    defaultVariants: {
        size: "md",
        scheme: "warning"
    }
});
