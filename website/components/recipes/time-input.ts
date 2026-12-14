import { mapJsx } from "@dreamy-ui/panda-preset";
import { defineSlotRecipe } from "@pandacss/dev";

export const timeInput = defineSlotRecipe({
    className: "time-input",
    description:
        "A segmented time input powered by UI SDK with hour, minute, optional second, and optional AM/PM segments. Variants match Input (outline, solid, filledOutline) and sizes scale height, padding, font size, and icon size.",
    jsx: mapJsx("TimeInput", [
        "Root",
        "Trigger",
        "Segment",
        "Separator",
        "Indicator",
        "Clear",
        "AIO"
    ]),
    slots: ["root", "trigger", "segment", "separator", "indicator"],
    base: {
        root: {
            display: "flex",
            flexDirection: "column",
            gap: "1.5",
            position: "relative",
            width: "fit-content",
            "&[data-size='xs']": {
                "--time-input-height": "{sizes.7}",
                "--time-input-padding-x": "{spacing.2}",
                "--time-input-segment-min-w": "{sizes.4}",
                "--time-input-period-min-w": "{sizes.6}",
                "--time-input-icon-size": "{sizes.3.5}",
                "& [data-slot='time-input']": {
                    textStyle: "xs"
                }
            },
            "&[data-size='xl']": {
                "--time-input-height": "{sizes.11}",
                "--time-input-padding-x": "{spacing.4}",
                "--time-input-segment-min-w": "{sizes.7}",
                "--time-input-period-min-w": "{sizes.9}",
                "--time-input-icon-size": "{sizes.5}",
                "& [data-slot='time-input']": {
                    textStyle: "lg"
                }
            },
            "&[data-size='2xl']": {
                "--time-input-height": "{sizes.12}",
                "--time-input-padding-x": "{spacing.5}",
                "--time-input-segment-min-w": "{sizes.8}",
                "--time-input-period-min-w": "{sizes.10}",
                "--time-input-icon-size": "{sizes.5.5}",
                "& [data-slot='time-input']": {
                    textStyle: "xl"
                }
            }
        },
        trigger: {
            position: "relative",
            display: "inline-flex",
            alignItems: "center",
            gap: "0",
            width: "fit-content",
            maxW: "full",
            h: "var(--time-input-height)",
            minH: "var(--time-input-height)",
            px: "var(--time-input-padding-x)",
            borderRadius: "l2",
            color: "fg",
            cursor: "text",
            userSelect: "none",
            outline: "none",
            transitionProperty: "background, border-color, box-shadow",
            transitionDuration: "normal",
            transitionTimingFunction: "ease-in-out",
            _disabled: {
                cursor: "not-allowed",
                opacity: 0.4
            },
            "&[data-readonly]": {
                cursor: "default",
                opacity: 0.75
            },
            "& [data-slot='time-input-clear']": {
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                color: "fg.medium",
                cursor: "pointer",
                borderRadius: "l1",
                p: "0.5",
                ml: "1",
                flexShrink: 0,
                background: "transparent",
                borderWidth: 0,
                transition: "color {durations.fast} {easings.easeInOut}",
                _hover: {
                    color: "fg"
                },
                _disabled: {
                    opacity: 0.4,
                    cursor: "not-allowed"
                },
                "&[data-empty]": {
                    display: "none"
                },
                "& svg": {
                    width: "var(--time-input-icon-size)",
                    height: "var(--time-input-icon-size)"
                }
            }
        },
        segment: {
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: "calc(2ch + {spacing.1.5})",
            minW: "0",
            height: "calc(var(--time-input-height) - {spacing.2.5})",
            px: "0.5",
            py: "0",
            borderRadius: "l1",
            font: "inherit",
            fontVariantNumeric: "tabular-nums",
            lineHeight: "1",
            textAlign: "center",
            background: "transparent",
            borderWidth: 0,
            color: "fg",
            outline: "none",
            cursor: "text",
            caretColor: "transparent",
            transitionProperty: "background, color",
            transitionDuration: "fast",
            "&[data-type='dayPeriod']": {
                width: "calc(2.8ch + {spacing.1.5})",
                minW: "0",
                ml: "0.5",
                fontWeight: "medium"
            },
            "&[data-readonly]": {
                cursor: "default"
            },
            "&[data-disabled]": {
                cursor: "not-allowed"
            },
            "&:focus, &:focus-visible, &[data-focused]": {
                background: "primary/15",
                color: "fg"
            },
            "&[data-empty]": {
                color: "fg.medium"
            }
        },
        separator: {
            color: "fg.medium",
            userSelect: "none",
            flexShrink: 0,
            lineHeight: "1",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: "fit-content",
            px: "1px",
            whiteSpace: "pre"
        },
        indicator: {
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            ml: "auto",
            pl: "1.5",
            color: "fg.medium",
            flexShrink: 0,
            pointerEvents: "none",
            "& svg": {
                width: "var(--time-input-icon-size)",
                height: "var(--time-input-icon-size)"
            }
        }
    },
    variants: {
        variant: {
            outline: {
                trigger: {
                    bg: "transparent",
                    borderWidth: "1px",
                    borderStyle: "solid",
                    borderColor: "border",
                    _hover: {
                        borderColor: "border.hover",
                        _invalid: {
                            borderColor: "error"
                        }
                    },
                    _focusWithin: {
                        borderColor: "primary",
                        boxShadow: "0 0 0 0.5px {colors.primary}",
                        _hover: {
                            borderColor: "primary",
                            boxShadow: "0 0 0 0.5px {colors.primary}"
                        }
                    },
                    "&[data-invalid], &[aria-invalid='true']": {
                        borderColor: "error !important",
                        _focusWithin: {
                            borderColor: "error !important",
                            boxShadow: "0 0 0 0.5px {colors.error} !important"
                        },
                        _hover: {
                            borderColor: "error"
                        }
                    }
                }
            },
            solid: {
                trigger: {
                    borderWidth: "0px",
                    borderColor: "transparent",
                    bg: "alpha.50",
                    _hover: {
                        bg: "alpha.100"
                    },
                    _focusWithin: {
                        bg: "alpha.100",
                        boxShadow: "0 0 0 1.5px {colors.primary}"
                    },
                    "&[data-invalid], &[aria-invalid='true']": {
                        boxShadow: "0 0 0 1.5px {colors.error} !important",
                        _focusWithin: {
                            boxShadow: "0 0 0 1.5px {colors.error} !important"
                        }
                    }
                }
            },
            filledOutline: {
                trigger: {
                    bg: "alpha.50",
                    borderWidth: "2px",
                    borderStyle: "solid",
                    borderColor: "border",
                    _hover: {
                        borderColor: "border.hover",
                        bg: "alpha.100",
                        _invalid: {
                            borderColor: "error"
                        }
                    },
                    _focusWithin: {
                        borderColor: "primary",
                        bg: "alpha.100",
                        boxShadow: "0 0 0 0.5px {colors.primary}",
                        _hover: {
                            borderColor: "primary",
                            boxShadow: "0 0 0 0.5px {colors.primary}"
                        }
                    },
                    "&[data-invalid], &[aria-invalid='true']": {
                        borderColor: "error !important",
                        _focusWithin: {
                            borderColor: "error !important",
                            boxShadow: "0 0 0 0.5px {colors.error} !important"
                        },
                        _hover: {
                            borderColor: "error"
                        }
                    }
                }
            }
        },
        size: {
            xs: {
                root: {
                    "--time-input-height": "{sizes.7}",
                    "--time-input-padding-x": "{spacing.2}",
                    "--time-input-segment-min-w": "{sizes.4}",
                    "--time-input-period-min-w": "{sizes.6}",
                    "--time-input-icon-size": "{sizes.3.5}"
                },
                trigger: {
                    textStyle: "xs"
                }
            },
            sm: {
                root: {
                    "--time-input-height": "{sizes.8}",
                    "--time-input-padding-x": "{spacing.2.5}",
                    "--time-input-segment-min-w": "{sizes.5}",
                    "--time-input-period-min-w": "{sizes.7}",
                    "--time-input-icon-size": "{sizes.3.5}"
                },
                trigger: {
                    textStyle: "sm"
                }
            },
            md: {
                root: {
                    "--time-input-height": "{sizes.9}",
                    "--time-input-padding-x": "{spacing.3}",
                    "--time-input-segment-min-w": "{sizes.6}",
                    "--time-input-period-min-w": "{sizes.8}",
                    "--time-input-icon-size": "{sizes.4}"
                },
                trigger: {
                    textStyle: "md"
                }
            },
            lg: {
                root: {
                    "--time-input-height": "{sizes.10}",
                    "--time-input-padding-x": "{spacing.4}",
                    "--time-input-segment-min-w": "{sizes.7}",
                    "--time-input-period-min-w": "{sizes.9}",
                    "--time-input-icon-size": "{sizes.4.5}"
                },
                trigger: {
                    textStyle: "lg"
                }
            },
            xl: {
                root: {
                    "--time-input-height": "{sizes.11}",
                    "--time-input-padding-x": "{spacing.4}",
                    "--time-input-segment-min-w": "{sizes.7}",
                    "--time-input-period-min-w": "{sizes.9}",
                    "--time-input-icon-size": "{sizes.5}"
                },
                trigger: {
                    textStyle: "lg"
                }
            },
            "2xl": {
                root: {
                    "--time-input-height": "{sizes.12}",
                    "--time-input-padding-x": "{spacing.5}",
                    "--time-input-segment-min-w": "{sizes.8}",
                    "--time-input-period-min-w": "{sizes.10}",
                    "--time-input-icon-size": "{sizes.5.5}"
                },
                trigger: {
                    textStyle: "xl"
                }
            }
        }
    },
    defaultVariants: {
        size: "md",
        variant: "outline"
    }
});
