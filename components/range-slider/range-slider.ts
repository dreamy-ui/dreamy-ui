import { getColorSchemes } from "@dreamy-ui/panda-preset";
import { defineSlotRecipe } from "@pandacss/dev";

export const rangeSlider = defineSlotRecipe({
    className: "rangeSlider",
    description:
        "A dual-thumb range slider for selecting a min-max value interval. Filled track and thumbs use the scheme color with a contrasting inner dot (scheme fg) on each thumb that shrinks when dragging - no variants beyond scheme.",
    jsx: [
        "RangeSlider.Root",
        "RangeSlider.Track",
        "RangeSlider.FilledTrack",
        "RangeSlider.Thumb",
        "RangeSlider.Value",
        "RangeSlider.Mark"
    ],
    slots: ["root", "control", "track", "trackFilled", "thumb", "marker"],
    base: {
        root: {
            display: "flex",
            flexDirection: "column",
            gap: 2,
            position: "relative",
            width: "full",
            userSelect: "none",
            touchAction: "none",
            "&[data-orientation=vertical]": {
                width: "fit-content",
                alignItems: "center"
            },
            "& [data-slot=slider-value]": {
                textStyle: "sm",
                color: "fg.medium",
                fontVariantNumeric: "tabular-nums"
            },
            "&[data-disabled]": {
                cursor: "not-allowed",
                opacity: 0.5
            }
        },
        control: {
            position: "relative",
            width: "full",
            height: "full",
            cursor: "pointer",
            touchAction: "none",
            boxSizing: "border-box",
            bg: "alpha.100",
            borderRadius: "full",
            borderStyle: "solid",
            borderColor: "transparent",
            borderWidth: 0,
            "[data-orientation=horizontal] &": {
                width: "full",
                height: "var(--range-slider-track-size)",
                borderXWidth: "calc(var(--range-slider-thumb-size) / 2)"
            },
            "[data-orientation=vertical] &": {
                width: "var(--range-slider-track-size)",
                height: "full",
                flex: 1,
                borderYWidth: "calc(var(--range-slider-thumb-size) / 2)"
            },
            "[data-disabled] &": {
                cursor: "not-allowed"
            }
        },
        track: {
            position: "relative",
            width: "full",
            height: "full",
            bg: "transparent"
        },
        trackFilled: {
            position: "absolute",
            bg: "var(--range-slider-color)",
            "[data-orientation=horizontal] &": {
                height: "full"
            },
            "[data-orientation=vertical] &": {
                width: "full"
            }
        },
        thumb: {
            position: "absolute",
            bg: "var(--range-slider-color)",
            width: "var(--range-slider-thumb-size)",
            height: "var(--range-slider-thumb-size)",
            borderRadius: "full",
            cursor: "grab",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            _invalid: {
                boxShadow: "0 0 0 1.5px {colors.error}"
            },
            _after: {
                content: '""',
                width: "70%",
                height: "70%",
                display: "block",
                bg: "var(--range-slider-color-fg)",
                borderRadius: "full",
                transition: "scale 0.2s {easings.easeInOut}"
            },
            "&[data-dragging]": {
                cursor: "grabbing",
                _after: {
                    scale: 0.8
                }
            },
            "&:has(:focus-visible)": {
                outline: "2px solid {colors.primary}",
                outlineOffset: "2px"
            },
            "[data-disabled] &": {
                cursor: "not-allowed"
            }
        },
        marker: {
            "--slider-mark-x": "-50%",
            "[dir='rtl'] &, &:dir(rtl)": {
                "--slider-mark-x": "50%"
            }
        }
    },
    defaultVariants: {
        scheme: "primary"
    },
    variants: {
        scheme: getColorSchemes("--range-slider-color", undefined, "root", true)
    }
});
