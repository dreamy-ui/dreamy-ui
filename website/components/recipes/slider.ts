import { getColorSchemes } from "@dreamy-ui/panda-preset";
import { defineSlotRecipe } from "@pandacss/dev";

export const slider = defineSlotRecipe({
    className: "slider",
    description:
        "A single-thumb slider for selecting a numeric value along a track. Filled range and thumb use the scheme color; thumb has a contrasting inner circle (scheme fg) that shrinks when dragging - no variants beyond scheme.",
    jsx: [
        "Slider.Root",
        "Slider.Track",
        "Slider.FilledTrack",
        "Slider.Thumb",
        "Slider.Value",
        "Slider.Mark"
    ],
    slots: ["root", "control", "track", "trackFilled", "thumb", "marker"],
    staticCss: ["*"],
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
                height: "var(--slider-track-size)",
                borderXWidth: "calc(var(--slider-thumb-size) / 2)",
                borderInlineStartColor: "var(--slider-color)"
            },
            "[data-orientation=vertical] &": {
                width: "var(--slider-track-size)",
                height: "full",
                flex: 1,
                borderYWidth: "calc(var(--slider-thumb-size) / 2)",
                borderBottomColor: "var(--slider-color)"
            },
            "[data-hide-thumb] &": {
                borderWidth: "0",
                overflow: "hidden"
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
            bg: "var(--slider-color)",
            "[data-hide-thumb] &": {
                borderRadius: "full"
            },
            "[data-orientation=horizontal] &": {
                height: "full"
            },
            "[data-orientation=vertical] &": {
                width: "full"
            }
        },
        thumb: {
            position: "absolute",
            bg: "var(--slider-color)",
            width: "var(--slider-thumb-size)",
            height: "var(--slider-thumb-size)",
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
                bg: "var(--slider-color-fg)",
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
            },
            "[data-hide-thumb] &": {
                position: "absolute",
                width: "1px",
                height: "1px",
                padding: 0,
                margin: "-1px",
                overflow: "hidden",
                clipPath: "inset(50%)",
                whiteSpace: "nowrap",
                borderWidth: 0,
                opacity: 0,
                pointerEvents: "none"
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
        scheme: getColorSchemes("--slider-color", undefined, "root", true)
    }
});
