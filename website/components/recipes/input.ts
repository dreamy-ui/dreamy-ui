import { defineRecipe } from "@pandacss/dev";

export const input = defineRecipe({
    className: "input",
    description:
        "A single-line text input, also used for pin/OTP entry. outline has a bordered box with focus ring; filled uses a tinted background with no border; flushed has only a bottom border with no corner radius; filledOutline combines border and tinted fill; inputType pin makes square aspect-ratio cells.",
    jsx: [
        "Input",
        "PinInput.Root",
        "PinInput.Field",
        "DatePicker.Input",
        "DateRangePicker.Input",
        "Autocomplete.Input"
    ],
    staticCss: ["*"],
    base: {
        appearance: "none",
        borderRadius: "l2",
        borderWidth: 0,
        color: "fg",
        background: "transparent",
        position: "relative",
        transitionDuration: "normal",
        transitionTimingFunction: "default",
        transitionProperty: "box-shadow, border-color, background",
        outline: "none",
        _disabled: {
            opacity: 0.4,
            cursor: "not-allowed"
        },
        "[data-pin-input]:has(&), [data-slot='otp-input-group']:has(&)": {
            display: "flex",
            alignItems: "center",
            gap: 2
        },
        "[data-input-group]:has(&)": {
            display: "flex",
            position: "relative",
            isolation: "isolate"
        },
        "[data-input-group]:has([data-part='prefix']) > &": {
            borderStartRadius: "0"
        },
        "[data-input-group]:has([data-part='suffix']) > &": {
            borderEndRadius: "0"
        },
        "[data-input-group]:has([data-part='start-addon']) > &": {
            paddingInlineStart: "10!"
        },
        "[data-input-group]:has([data-part='end-addon']) > &": {
            paddingInlineEnd: "10!"
        },
        "[data-input-group]:has([data-part='clear']) > &, [data-input-group]:has([data-slot='input-clear']) > &": {
            paddingInlineEnd: "9!"
        },
        "[data-input-group]:has([data-part='end-addon']):has([data-part='clear']) > &, [data-input-group]:has([data-part='end-addon']):has([data-slot='input-clear']) > &":
            {
                paddingInlineEnd: "16!"
            }
    },
    defaultVariants: {
        size: "md",
        variant: "outline"
    },
    variants: {
        size: {
            sm: { px: "2", h: "8", minW: "8", fontSize: "xs" },
            md: { px: "3", h: "9", minW: "9", fontSize: "md" },
            lg: { px: "4", h: "10", minW: "10", fontSize: "lg" },
            xl: { px: "4", h: "11", minW: "11", fontSize: "lg" },
            "2xl": { px: "5", h: "12", minW: "12", fontSize: "xl" }
        },
        variant: {
            outline: {
                borderWidth: "1px",
                borderStyle: "solid",
                background: "none",
                borderColor: "{colors.border}",
                _hover: {
                    borderColor: "{colors.border.hover}"
                },
                _focusWithin: {
                    boxShadow: "0 0 0 0.5px {colors.primary}",
                    borderColor: "{colors.primary}",
                    _hover: {
                        boxShadow: "0 0 0 0.5px {colors.primary}",
                        borderColor: "{colors.primary}"
                    }
                },
                "&:user-invalid, &[data-invalid], &[aria-invalid='true']": {
                    _focusWithin: {
                        boxShadow: "0 0 0 0.5px {colors.error} !important"
                    },
                    borderColor: "{colors.error} !important",
                    _hover: {
                        boxShadow: "0 0 0 0.5px {colors.error}",
                        borderColor: "{colors.error}"
                    }
                }
            },
            filled: {
                background: "{colors.alpha.50}",
                borderColor: "transparent",
                borderWidth: "0",
                _hover: {
                    background: "{colors.alpha.100}"
                },
                _focusWithin: {
                    boxShadow: "0 0 0 1.5px {colors.primary}"
                },
                "&:user-invalid, &[data-invalid], &[aria-invalid='true']": {
                    _focusWithin: {
                        boxShadow: "0 0 0 1.5px {colors.error} !important"
                    },
                    boxShadow: "0 0 0 1px {colors.error} !important"
                }
            },
            flushed: {
                borderRadius: 0,
                borderBottomWidth: "1px",
                borderBottomStyle: "solid",
                borderBottomColor: "{colors.border}",
                _hover: {
                    borderBottomColor: "{colors.border.hover}"
                },
                _focusVisible: {
                    borderBottomColor: "{colors.primary}",
                    boxShadow: "0 0.5px 0 0 {colors.primary}",
                    outline: "none",
                    _hover: {
                        borderBottomColor: "{colors.primary}"
                    }
                },
                "&:user-invalid, &[data-invalid], &[aria-invalid='true']": {
                    borderBottomColor: "{colors.error} !important",
                    _focusWithin: {
                        boxShadow: "0 0.5px 0 0 {colors.error} !important"
                    },
                    _hover: {
                        borderBottomColor: "{colors.error}"
                    }
                }
            },
            // Variant combining a visible border with a filled background
            filledOutline: {
                borderWidth: "2px",
                borderStyle: "solid",
                background: "{colors.alpha.50}",
                borderColor: "{colors.border}",
                _hover: {
                    borderColor: "{colors.border.hover}",
                    background: "{colors.alpha.100}"
                },
                _focusWithin: {
                    boxShadow: "0 0 0 0.5px {colors.primary}",
                    borderColor: "{colors.primary}",
                    _hover: {
                        boxShadow: "0 0 0 0.5px {colors.primary}",
                        borderColor: "{colors.primary}"
                    }
                },
                "&:user-invalid, &[data-invalid], &[aria-invalid='true']": {
                    _focusWithin: {
                        boxShadow: "0 0 0 0.5px {colors.error} !important"
                    },
                    borderColor: "{colors.error} !important",
                    _hover: {
                        boxShadow: "0 0 0 0.5px {colors.error}",
                        borderColor: "{colors.error}"
                    }
                }
            }
        },
        inputType: {
            pin: {
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
                userSelect: "none",
                width: "fit-content",
                minWidth: "0",
                aspectRatio: "1/1",
                textAlign: "center",
                "&[data-active]": {
                    boxShadow: "0 0 0 1.5px {colors.primary}",
                    borderColor: "{colors.primary}",
                    "&:user-invalid, &[data-invalid], &[aria-invalid='true']": {
                        boxShadow: "0 0 0 1.5px {colors.error} !important",
                        borderColor: "{colors.error} !important"
                    }
                },
                "&[data-fake-caret]::after": {
                    content: '""',
                    position: "absolute",
                    width: "1.5px",
                    height: "55%",
                    bg: "fg",
                    pointerEvents: "none",
                    animation: "otp-caret-blink 1.2s ease-out infinite",
                    "@media (prefers-reduced-motion: reduce)": {
                        animation: "none"
                    }
                },
                "& [data-slot='otp-input-placeholder']": {
                    color: "fg.disabled",
                    pointerEvents: "none",
                    userSelect: "none"
                }
            },
            default: {}
        }
    },
    compoundVariants: [
        {
            size: "sm",
            inputType: "pin",
            css: {
                px: "0",
                fontSize: "xs"
            }
        },
        {
            size: "md",
            inputType: "pin",
            css: {
                px: "0",
                fontSize: "sm"
            }
        },
        {
            size: "lg",
            inputType: "pin",
            css: {
                px: "0",
                fontSize: "md"
            }
        },
        {
            size: "xl",
            inputType: "pin",
            css: {
                px: "0",
                fontSize: "lg"
            }
        },
        {
            size: "2xl",
            inputType: "pin",
            css: {
                px: "0",
                fontSize: "xl"
            }
        }
    ]
});
