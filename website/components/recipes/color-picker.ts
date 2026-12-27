import { mapJsx } from "@dreamy-ui/panda-preset";
import { defineSlotRecipe } from "@pandacss/dev";

export const colorPicker = defineSlotRecipe({
    className: "color-picker",
    description:
        "A color picker supporting popup and standalone inline modes, with a 2D saturation/brightness area, vertical rainbow hue slider, interactive color wheel view toggle, swatch header with auto-contrasting checkmark and formatted value readout, optional alpha slider, format selector, channel inputs, eyedropper, and preset swatches.",
    slots: [
        "root",
        "trigger",
        "triggerSwatch",
        "triggerValue",
        "content",
        "panel",
        "header",
        "headerMeta",
        "swatchButton",
        "formatLabel",
        "valueText",
        "viewToggle",
        "body",
        "areaRow",
        "area",
        "areaCanvas",
        "areaThumb",
        "hueSlider",
        "slider",
        "sliderThumb",
        "wheelWrapper",
        "wheel",
        "wheelThumb",
        "controls",
        "input",
        "channelGroup",
        "channelField",
        "channelLabel",
        "channelInput",
        "formatSelect",
        "eyeDropper",
        "swatch",
        "swatches",
        "swatchItem"
    ],
    jsx: mapJsx("ColorPicker", [
        "Root",
        "Inline",
        "Trigger",
        "TriggerSwatch",
        "TriggerValue",
        "Content",
        "Panel",
        "Header",
        "SwatchButton",
        "FormatLabel",
        "ValueText",
        "ViewToggle",
        "Body",
        "Area",
        "AreaCanvas",
        "AreaThumb",
        "HueSlider",
        "AlphaSlider",
        "Slider",
        "SliderThumb",
        "Wheel",
        "Controls",
        "Input",
        "ChannelInput",
        "FormatSelect",
        "EyeDropper",
        "Swatch",
        "Swatches",
        "SwatchItem"
    ]),
    staticCss: ["*"],
    base: {
        root: {
            display: "inline-flex",
            flexDirection: "column",
            position: "relative",
            width: "fit-content",
            maxW: "full",
            "&[data-disabled]": {
                opacity: 0.6,
                pointerEvents: "none"
            }
        },
        trigger: {
            display: "inline-flex",
            alignItems: "center",
            gap: "2",
            px: "2.5",
            py: "1.5",
            minH: "9",
            borderRadius: "l2",
            borderWidth: "1px",
            borderStyle: "solid",
            borderColor: "border",
            bg: "bg.surface",
            color: "fg",
            cursor: "pointer",
            userSelect: "none",
            transition: "border-color {durations.normal} {easings.easeInOut}, background-color {durations.normal} {easings.easeInOut}",
            _hover: {
                borderColor: "border.hover",
                bg: "alpha.50"
            },
            _focusVisible: {
                outline: "2px solid {colors.primary}",
                outlineOffset: "2px"
            },
            "&[data-open]": {
                borderColor: "border.hover"
            },
            _disabled: {
                cursor: "not-allowed",
                opacity: 0.5
            }
        },
        triggerSwatch: {
            width: "5",
            height: "5",
            borderRadius: "full",
            borderWidth: "1px",
            borderStyle: "solid",
            borderColor: "alpha.200",
            flexShrink: 0,
            backgroundColor: "var(--color-picker-color)",
            boxShadow: "inset 0 0 0 1px rgba(0, 0, 0, 0.08)"
        },
        triggerValue: {
            fontFamily: "mono",
            fontSize: "sm",
            fontWeight: "medium",
            color: "fg",
            fontVariantNumeric: "tabular-nums"
        },
        content: {
            "--popper-z-index": "{zIndex.popover}",
            display: "flex",
            flexDirection: "column",
            gap: "var(--color-picker-gap)",
            width: "var(--color-picker-width)",
            maxW: "calc(100vw - 1.5rem)",
            padding: "var(--color-picker-padding)",
            borderRadius: "var(--color-picker-radius)",
            bg: "bg.panel",
            backdropFilter: "blur({blurs.base})",
            borderWidth: "1px",
            borderStyle: "solid",
            borderColor: "border",
            boxShadow: "md",
            outline: "none",
            transformOrigin: "var(--transform-origin, center)",
            "&[data-presentation='sheet']": {
                "--sheet-backdrop": "rgba(0, 0, 0, 0.4)",
                position: "relative",
                inset: "auto",
                margin: "0 !important",
                width: "100% !important",
                maxWidth: "100% !important",
                borderBottomLeftRadius: "0 !important",
                borderBottomRightRadius: "0 !important",
                maxHeight: "calc(100dvh - 2rem)",
                overflowY: "auto",
                paddingBottom: "env(safe-area-inset-bottom, 0px)"
            }
        },
        panel: {
            display: "flex",
            flexDirection: "column",
            gap: "var(--color-picker-gap)",
            width: "var(--color-picker-width)",
            maxW: "full",
            padding: "var(--color-picker-padding)",
            borderRadius: "var(--color-picker-radius)",
            bg: "bg.surface",
            borderWidth: "1px",
            borderStyle: "solid",
            borderColor: "border",
            boxShadow: "sm",
            boxSizing: "border-box"
        },
        header: {
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "3",
            width: "full",
            minW: "0"
        },
        headerMeta: {
            display: "flex",
            alignItems: "center",
            gap: "2.5",
            minW: "0",
            flex: "1"
        },
        swatchButton: {
            position: "relative",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: "var(--color-picker-swatch-size)",
            height: "var(--color-picker-swatch-size)",
            borderRadius: "full",
            flexShrink: 0,
            cursor: "pointer",
            backgroundColor: "var(--color-picker-color)",
            borderWidth: "1px",
            borderStyle: "solid",
            borderColor: "rgba(255, 255, 255, 0.14)",
            boxShadow: "0 1px 2px rgba(0, 0, 0, 0.25)",
            color: "white",
            transition: "transform {durations.fast} {easings.easeInOut}, box-shadow {durations.fast} {easings.easeInOut}",
            "&[data-contrast='dark']": {
                color: "rgba(15, 23, 42, 0.92)",
                borderColor: "rgba(0, 0, 0, 0.18)"
            },
            "&[data-contrast='light']": {
                color: "#ffffff"
            },
            "& svg": {
                width: "46%",
                height: "46%",
                strokeWidth: "2.6"
            },
            _hover: {
                transform: "scale(1.05)"
            },
            _active: {
                transform: "scale(0.96)"
            },
            _focusVisible: {
                outline: "2px solid {colors.primary}",
                outlineOffset: "2px"
            },
            _disabled: {
                cursor: "not-allowed",
                transform: "none"
            }
        },
        formatLabel: {
            fontSize: "xs",
            fontWeight: "semibold",
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            color: "fg.medium",
            userSelect: "none",
            flexShrink: 0
        },
        valueText: {
            fontFamily: "mono",
            fontSize: "sm",
            fontWeight: "semibold",
            color: "fg",
            fontVariantNumeric: "tabular-nums",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            minW: "0"
        },
        viewToggle: {
            position: "relative",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: "var(--color-picker-swatch-size)",
            height: "var(--color-picker-swatch-size)",
            padding: "3px",
            borderRadius: "full",
            flexShrink: 0,
            cursor: "pointer",
            bg: "transparent",
            borderWidth: "1px",
            borderStyle: "solid",
            borderColor: "border",
            boxShadow: "inset 0 0 0 1px rgba(0, 0, 0, 0.16)",
            transition:
                "transform {durations.fast} {easings.easeInOut}, border-color {durations.fast} {easings.easeInOut}, box-shadow {durations.fast} {easings.easeInOut}",
            _before: {
                content: '""',
                display: "block",
                width: "full",
                height: "full",
                borderRadius: "full",
                background:
                    "radial-gradient(circle, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0) 58%), conic-gradient(from 0deg, #ff2a2a, #ffae00, #d8ff00, #00e640, #00d4ff, #2648ff, #9b2cff, #ff2a9d, #ff2a2a)"
            },
            "&[data-view='wheel']": {
                borderColor: "primary",
                boxShadow: "0 0 0 2px color-mix(in srgb, {colors.primary} 28%, transparent)"
            },
            _hover: {
                transform: "scale(1.06)",
                borderColor: "border.hover"
            },
            _active: {
                transform: "scale(0.95)"
            },
            _focusVisible: {
                outline: "2px solid {colors.primary}",
                outlineOffset: "2px"
            },
            _disabled: {
                cursor: "not-allowed",
                transform: "none"
            }
        },
        body: {
            display: "flex",
            flexDirection: "column",
            gap: "var(--color-picker-gap)",
            width: "full"
        },
        areaRow: {
            display: "flex",
            alignItems: "stretch",
            gap: "3",
            width: "full"
        },
        area: {
            position: "relative",
            flex: "1",
            minW: "0",
            height: "var(--color-picker-area-height)",
            borderRadius: "l2",
            borderWidth: "1px",
            borderStyle: "solid",
            borderColor: "border",
            background: "var(--color-area-background)",
            overflow: "hidden",
            cursor: "crosshair",
            touchAction: "none",
            userSelect: "none",
            "&[data-disabled]": {
                cursor: "not-allowed"
            }
        },
        areaCanvas: {
            position: "absolute",
            inset: "0",
            width: "full",
            height: "full",
            display: "block",
            pointerEvents: "none"
        },
        areaThumb: {
            position: "absolute",
            width: "4",
            height: "4",
            borderRadius: "full",
            borderWidth: "2.5px",
            borderStyle: "solid",
            borderColor: "#ffffff",
            backgroundColor: "transparent",
            boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.55), inset 0 0 0 1px rgba(0, 0, 0, 0.3), 0 2px 4px rgba(0, 0, 0, 0.35)",
            transform: "translate(-50%, -50%)",
            cursor: "grab",
            outline: "none",
            transition: "transform {durations.fast} {easings.easeInOut}",
            _active: {
                cursor: "grabbing",
                transform: "translate(-50%, -50%) scale(1.12)"
            },
            _focusVisible: {
                boxShadow:
                    "0 0 0 2px rgba(0, 0, 0, 0.6), 0 0 0 4px {colors.primary}, inset 0 0 0 1px rgba(0, 0, 0, 0.3)"
            },
            "&[data-disabled]": {
                cursor: "not-allowed"
            }
        },
        hueSlider: {
            position: "relative",
            flexShrink: 0,
            width: "var(--color-picker-slider-thickness)",
            height: "var(--color-picker-area-height)",
            borderRadius: "full",
            background:
                "var(--color-slider-spectrum, var(--color-slider-background, linear-gradient(to top, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)))",
            boxShadow: "inset 0 0 0 1px rgba(0, 0, 0, 0.16)",
            cursor: "pointer",
            touchAction: "none",
            userSelect: "none",
            "&[data-orientation='horizontal']": {
                width: "full",
                height: "var(--color-picker-slider-thickness)",
                background:
                    "var(--color-slider-spectrum, var(--color-slider-background, linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)))"
            },
            "&[data-disabled]": {
                cursor: "not-allowed"
            }
        },
        slider: {
            position: "relative",
            width: "full",
            height: "var(--color-picker-slider-thickness)",
            borderRadius: "full",
            backgroundImage:
                "var(--color-slider-background), repeating-conic-gradient(rgba(128, 128, 128, 0.24) 0% 25%, transparent 0% 50%)",
            backgroundSize: "100% 100%, 8px 8px",
            boxShadow: "inset 0 0 0 1px rgba(0, 0, 0, 0.16)",
            cursor: "pointer",
            touchAction: "none",
            userSelect: "none",
            "&[data-orientation='vertical']": {
                width: "var(--color-picker-slider-thickness)",
                height: "var(--color-picker-area-height)"
            },
            "&[data-disabled]": {
                cursor: "not-allowed"
            }
        },
        sliderThumb: {
            position: "absolute",
            borderRadius: "full",
            backgroundColor: "#ffffff",
            borderWidth: "1px",
            borderStyle: "solid",
            borderColor: "rgba(0, 0, 0, 0.22)",
            boxShadow: "0 1px 3px rgba(0, 0, 0, 0.45)",
            cursor: "grab",
            outline: "none",
            "&[data-orientation='vertical']": {
                left: "50%",
                width: "calc(var(--color-picker-slider-thickness) + 6px)",
                height: "4px",
                transform: "translate(-50%, 50%)",
                borderRadius: "full"
            },
            "&[data-orientation='horizontal']": {
                top: "50%",
                width: "4px",
                height: "calc(var(--color-picker-slider-thickness) + 6px)",
                transform: "translate(-50%, -50%)",
                _rtl: {
                    transform: "translate(50%, -50%)"
                },
                borderRadius: "full"
            },
            "&[data-channel='alpha'][data-orientation='horizontal']": {
                width: "3.5",
                height: "3.5",
                borderWidth: "2px",
                borderColor: "#ffffff",
                backgroundColor: "var(--color-picker-color)",
                boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.35), 0 1px 3px rgba(0, 0, 0, 0.35)"
            },
            _focusVisible: {
                outline: "2px solid {colors.primary}",
                outlineOffset: "2px"
            },
            "&[data-disabled]": {
                cursor: "not-allowed"
            }
        },
        wheelWrapper: {
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "full",
            py: "1"
        },
        wheel: {
            position: "relative",
            width: "var(--color-picker-wheel-size)",
            height: "var(--color-picker-wheel-size)",
            borderRadius: "full",
            borderWidth: "1px",
            borderStyle: "solid",
            borderColor: "border",
            boxShadow: "inset 0 0 0 1px rgba(0, 0, 0, 0.14), 0 2px 10px rgba(0, 0, 0, 0.18)",
            background:
                "radial-gradient(circle, #ffffff 0%, rgba(255, 255, 255, 0) 70%), conic-gradient(from 90deg, #ff0000 0deg, #ffff00 60deg, #00ff00 120deg, #00ffff 180deg, #0000ff 240deg, #ff00ff 300deg, #ff0000 360deg)",
            cursor: "crosshair",
            touchAction: "none",
            userSelect: "none",
            outline: "none",
            _focusVisible: {
                outline: "2px solid {colors.primary}",
                outlineOffset: "3px"
            },
            "&[data-disabled]": {
                cursor: "not-allowed"
            },
            "&[data-readonly]": {
                cursor: "default"
            }
        },
        wheelThumb: {
            position: "absolute",
            width: "4.5",
            height: "4.5",
            borderRadius: "full",
            borderWidth: "2.5px",
            borderStyle: "solid",
            borderColor: "#ffffff",
            backgroundColor: "var(--color-picker-color)",
            boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.55), 0 2px 5px rgba(0, 0, 0, 0.4)",
            transform: "translate(-50%, -50%)",
            pointerEvents: "none"
        },
        controls: {
            display: "flex",
            alignItems: "center",
            gap: "2",
            width: "full"
        },
        input: {
            width: "full",
            minW: "0",
            height: "8",
            px: "2.5",
            borderRadius: "l1",
            borderWidth: "1px",
            borderStyle: "solid",
            borderColor: "border",
            bg: "bg.subtle",
            color: "fg",
            fontFamily: "mono",
            fontSize: "xs",
            outline: "none",
            fontVariantNumeric: "tabular-nums",
            transition: "border-color {durations.fast} {easings.easeInOut}",
            _hover: {
                borderColor: "border.hover"
            },
            _focusVisible: {
                borderColor: "primary",
                outline: "2px solid color-mix(in srgb, {colors.primary} 30%, transparent)",
                outlineOffset: "0"
            },
            _disabled: {
                cursor: "not-allowed",
                opacity: 0.5
            }
        },
        channelGroup: {
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(3rem, 1fr))",
            gap: "1.5",
            width: "full"
        },
        channelField: {
            display: "flex",
            flexDirection: "column",
            gap: "1",
            minW: "0"
        },
        channelLabel: {
            fontSize: "2xs",
            fontWeight: "medium",
            color: "fg.medium",
            textTransform: "uppercase",
            letterSpacing: "0.04em",
            textAlign: "center",
            userSelect: "none"
        },
        channelInput: {
            width: "full",
            minW: "0",
            height: "7.5",
            px: "1.5",
            borderRadius: "l1",
            borderWidth: "1px",
            borderStyle: "solid",
            borderColor: "border",
            bg: "bg.subtle",
            color: "fg",
            fontFamily: "mono",
            fontSize: "xs",
            textAlign: "center",
            outline: "none",
            fontVariantNumeric: "tabular-nums",
            transition: "border-color {durations.fast} {easings.easeInOut}",
            _hover: {
                borderColor: "border.hover"
            },
            _focusVisible: {
                borderColor: "primary",
                outline: "2px solid color-mix(in srgb, {colors.primary} 30%, transparent)",
                outlineOffset: "0"
            },
            _disabled: {
                cursor: "not-allowed",
                opacity: 0.5
            }
        },
        formatSelect: {
            height: "8",
            px: "2",
            borderRadius: "l1",
            borderWidth: "1px",
            borderStyle: "solid",
            borderColor: "border",
            bg: "bg.subtle",
            color: "fg",
            fontSize: "xs",
            fontWeight: "medium",
            cursor: "pointer",
            outline: "none",
            flexShrink: 0,
            _hover: {
                borderColor: "border.hover"
            },
            _focusVisible: {
                borderColor: "primary",
                outline: "2px solid color-mix(in srgb, {colors.primary} 30%, transparent)",
                outlineOffset: "0"
            },
            _disabled: {
                cursor: "not-allowed",
                opacity: 0.5
            }
        },
        eyeDropper: {
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: "8",
            height: "8",
            flexShrink: 0,
            borderRadius: "l1",
            borderWidth: "1px",
            borderStyle: "solid",
            borderColor: "border",
            bg: "bg.subtle",
            color: "fg.medium",
            cursor: "pointer",
            transition: "color {durations.fast} {easings.easeInOut}, border-color {durations.fast} {easings.easeInOut}, background-color {durations.fast} {easings.easeInOut}",
            "& svg": {
                width: "4",
                height: "4"
            },
            _hover: {
                color: "fg",
                borderColor: "border.hover",
                bg: "alpha.50"
            },
            _focusVisible: {
                outline: "2px solid {colors.primary}",
                outlineOffset: "2px"
            },
            "&[data-unsupported]": {
                display: "none"
            },
            _disabled: {
                cursor: "not-allowed",
                opacity: 0.5
            }
        },
        swatch: {
            width: "6",
            height: "6",
            borderRadius: "full",
            borderWidth: "1px",
            borderStyle: "solid",
            borderColor: "border",
            backgroundColor: "var(--color-picker-color)",
            flexShrink: 0
        },
        swatches: {
            display: "grid",
            gridTemplateColumns: "repeat(8, minmax(0, 1fr))",
            gap: "1.5",
            width: "full"
        },
        swatchItem: {
            position: "relative",
            width: "full",
            aspectRatio: "1",
            borderRadius: "l1",
            backgroundColor: "var(--color-picker-color)",
            borderWidth: "1px",
            borderStyle: "solid",
            borderColor: "rgba(0, 0, 0, 0.14)",
            cursor: "pointer",
            outline: "none",
            transition: "transform {durations.fast} {easings.easeInOut}, box-shadow {durations.fast} {easings.easeInOut}",
            _hover: {
                transform: "scale(1.08)"
            },
            "&[data-selected]": {
                boxShadow: "0 0 0 2px {colors.bg.surface}, 0 0 0 3.5px {colors.primary}"
            },
            _focusVisible: {
                boxShadow: "0 0 0 2px {colors.bg.surface}, 0 0 0 3.5px {colors.primary}"
            },
            _disabled: {
                cursor: "not-allowed",
                transform: "none"
            }
        }
    },
    variants: {
        size: {
            sm: {
                root: {
                    "--color-picker-width": "16rem",
                    "--color-picker-padding": "{spacing.2.5}",
                    "--color-picker-gap": "{spacing.2.5}",
                    "--color-picker-radius": "{radii.l2}",
                    "--color-picker-swatch-size": "1.75rem",
                    "--color-picker-area-height": "7rem",
                    "--color-picker-slider-thickness": "0.625rem",
                    "--color-picker-wheel-size": "10.5rem"
                },
                panel: {
                    "--color-picker-width": "16rem",
                    "--color-picker-padding": "{spacing.2.5}",
                    "--color-picker-gap": "{spacing.2.5}",
                    "--color-picker-radius": "{radii.l2}",
                    "--color-picker-swatch-size": "1.75rem",
                    "--color-picker-area-height": "7rem",
                    "--color-picker-slider-thickness": "0.625rem",
                    "--color-picker-wheel-size": "10.5rem"
                },
                content: {
                    "--color-picker-width": "16rem",
                    "--color-picker-padding": "{spacing.2.5}",
                    "--color-picker-gap": "{spacing.2.5}",
                    "--color-picker-radius": "{radii.l2}",
                    "--color-picker-swatch-size": "1.75rem",
                    "--color-picker-area-height": "7rem",
                    "--color-picker-slider-thickness": "0.625rem",
                    "--color-picker-wheel-size": "10.5rem"
                }
            },
            md: {
                root: {
                    "--color-picker-width": "20rem",
                    "--color-picker-padding": "{spacing.3}",
                    "--color-picker-gap": "{spacing.3}",
                    "--color-picker-radius": "{radii.l3}",
                    "--color-picker-swatch-size": "2rem",
                    "--color-picker-area-height": "8.25rem",
                    "--color-picker-slider-thickness": "0.625rem",
                    "--color-picker-wheel-size": "12.5rem"
                },
                panel: {
                    "--color-picker-width": "20rem",
                    "--color-picker-padding": "{spacing.3}",
                    "--color-picker-gap": "{spacing.3}",
                    "--color-picker-radius": "{radii.l3}",
                    "--color-picker-swatch-size": "2rem",
                    "--color-picker-area-height": "8.25rem",
                    "--color-picker-slider-thickness": "0.625rem",
                    "--color-picker-wheel-size": "12.5rem"
                },
                content: {
                    "--color-picker-width": "20rem",
                    "--color-picker-padding": "{spacing.3}",
                    "--color-picker-gap": "{spacing.3}",
                    "--color-picker-radius": "{radii.l3}",
                    "--color-picker-swatch-size": "2rem",
                    "--color-picker-area-height": "8.25rem",
                    "--color-picker-slider-thickness": "0.625rem",
                    "--color-picker-wheel-size": "12.5rem"
                }
            },
            lg: {
                root: {
                    "--color-picker-width": "24rem",
                    "--color-picker-padding": "{spacing.4}",
                    "--color-picker-gap": "{spacing.3.5}",
                    "--color-picker-radius": "{radii.l3}",
                    "--color-picker-swatch-size": "2.25rem",
                    "--color-picker-area-height": "10.5rem",
                    "--color-picker-slider-thickness": "0.75rem",
                    "--color-picker-wheel-size": "15rem"
                },
                panel: {
                    "--color-picker-width": "24rem",
                    "--color-picker-padding": "{spacing.4}",
                    "--color-picker-gap": "{spacing.3.5}",
                    "--color-picker-radius": "{radii.l3}",
                    "--color-picker-swatch-size": "2.25rem",
                    "--color-picker-area-height": "10.5rem",
                    "--color-picker-slider-thickness": "0.75rem",
                    "--color-picker-wheel-size": "15rem"
                },
                content: {
                    "--color-picker-width": "24rem",
                    "--color-picker-padding": "{spacing.4}",
                    "--color-picker-gap": "{spacing.3.5}",
                    "--color-picker-radius": "{radii.l3}",
                    "--color-picker-swatch-size": "2.25rem",
                    "--color-picker-area-height": "10.5rem",
                    "--color-picker-slider-thickness": "0.75rem",
                    "--color-picker-wheel-size": "15rem"
                }
            }
        }
    },
    defaultVariants: {
        size: "md"
    }
});
