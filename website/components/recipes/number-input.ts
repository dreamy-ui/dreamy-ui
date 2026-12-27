import { mapJsx } from "@dreamy-ui/panda-preset";
import { defineSlotRecipe } from "@pandacss/dev";

export const numberInput = defineSlotRecipe({
    className: "number-input",
    description:
        "A numeric input with optional decrement/increment step buttons and drag scrubbing, powered by UI SDK. Variants match Input (outline, filled, flushed, filledOutline) and sizes scale height, padding, font size, and control widths.",
    jsx: mapJsx("NumberInput", [
        "Root",
        "Group",
        "Input",
        "Decrement",
        "Increment",
        "ScrubArea",
        "ScrubAreaCursor"
    ]),
    slots: [
        "root",
        "group",
        "input",
        "decrement",
        "increment",
        "scrubArea",
        "scrubAreaCursor"
    ],
    staticCss: ["*"],
    base: {
        root: {
            display: "inline-flex",
            flexDirection: "column",
            gap: "1.5",
            position: "relative",
            width: "fit-content",
            maxW: "full",
            "&[data-disabled], &[data-disabled='true']": {
                opacity: 0.4,
                cursor: "not-allowed",
                "& [data-slot='number-input-decrement'], & [data-slot='number-input-increment'], & [data-part='decrement'], & [data-part='increment']":
                    {
                        opacity: 1
                    }
            }
        },
        group: {
            position: "relative",
            display: "inline-flex",
            alignItems: "center",
            width: "fit-content",
            maxW: "full",
            height: "var(--number-input-height)",
            minH: "var(--number-input-height)",
            borderRadius: "l2",
            color: "fg",
            overflow: "hidden",
            transitionDuration: "normal",
            transitionTimingFunction: "default",
            transitionProperty: "box-shadow, border-color, background",
            outline: "none",
            "&[data-disabled], &[data-disabled='true']": {
                cursor: "not-allowed"
            },
            "&[data-readonly], &[data-readonly='true']": {
                cursor: "default"
            }
        },
        input: {
            appearance: "none",
            flex: "1",
            minW: "var(--number-input-input-min-w)",
            width: "var(--number-input-input-w)",
            height: "full",
            px: "var(--number-input-padding-x)",
            py: "0",
            bg: "transparent",
            borderWidth: 0,
            color: "fg",
            fontFamily: "inherit",
            fontSize: "var(--number-input-font-size)",
            fontVariantNumeric: "tabular-nums",
            lineHeight: "1",
            textAlign: "center",
            outline: "none",
            _placeholder: {
                color: "fg.medium"
            },
            _disabled: {
                cursor: "not-allowed"
            },
            "&[data-readonly], &[data-readonly='true']": {
                cursor: "default"
            }
        },
        decrement: {
            appearance: "none",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            width: "var(--number-input-button-w)",
            height: "full",
            padding: 0,
            bg: "transparent",
            borderWidth: 0,
            borderInlineEndWidth: "1px",
            borderInlineEndStyle: "solid",
            borderInlineEndColor: "border",
            color: "fg.medium",
            cursor: "pointer",
            userSelect: "none",
            outline: "none",
            transitionProperty: "background, color",
            transitionDuration: "fast",
            transitionTimingFunction: "default",
            _hover: {
                bg: "bg.muted",
                color: "fg"
            },
            _active: {
                bg: "alpha.100"
            },
            _disabled: {
                opacity: 0.4,
                cursor: "not-allowed",
                pointerEvents: "none"
            },
            "& svg": {
                width: "var(--number-input-icon-size)",
                height: "var(--number-input-icon-size)"
            }
        },
        increment: {
            appearance: "none",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            width: "var(--number-input-button-w)",
            height: "full",
            padding: 0,
            bg: "transparent",
            borderWidth: 0,
            borderInlineStartWidth: "1px",
            borderInlineStartStyle: "solid",
            borderInlineStartColor: "border",
            color: "fg.medium",
            cursor: "pointer",
            userSelect: "none",
            outline: "none",
            transitionProperty: "background, color",
            transitionDuration: "fast",
            transitionTimingFunction: "default",
            _hover: {
                bg: "bg.muted",
                color: "fg"
            },
            _active: {
                bg: "alpha.100"
            },
            _disabled: {
                opacity: 0.4,
                cursor: "not-allowed",
                pointerEvents: "none"
            },
            "& svg": {
                width: "var(--number-input-icon-size)",
                height: "var(--number-input-icon-size)"
            }
        },
        scrubArea: {
            display: "inline-flex",
            alignItems: "center",
            gap: "1.5",
            userSelect: "none",
            touchAction: "none",
            cursor: "ew-resize",
            color: "fg.medium",
            fontSize: "sm",
            fontWeight: "medium",
            transitionProperty: "color",
            transitionDuration: "fast",
            _hover: {
                color: "fg"
            },
            "&[data-orientation='vertical']": {
                cursor: "ns-resize"
            },
            "&[data-scrubbing]": {
                color: "fg"
            },
            "&[data-disabled], &[data-disabled='true']": {
                cursor: "not-allowed",
                opacity: 0.5
            }
        },
        scrubAreaCursor: {
            position: "fixed",
            top: 0,
            left: 0,
            pointerEvents: "none",
            zIndex: "tooltip",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            color: "fg",
            filter: "drop-shadow(0 1px 2px rgba(0, 0, 0, 0.35))",
            marginStart: "-0.5em",
            marginTop: "-0.5em",
            "& svg": {
                width: "4",
                height: "4"
            }
        }
    },
    defaultVariants: {
        size: "md",
        variant: "outline"
    },
    variants: {
        size: {
            sm: {
                root: {
                    "--number-input-height": "{sizes.8}",
                    "--number-input-padding-x": "{spacing.2}",
                    "--number-input-button-w": "{sizes.7}",
                    "--number-input-input-min-w": "3rem",
                    "--number-input-input-w": "4rem",
                    "--number-input-font-size": "{fontSizes.xs}",
                    "--number-input-icon-size": "{sizes.3.5}"
                }
            },
            md: {
                root: {
                    "--number-input-height": "{sizes.9}",
                    "--number-input-padding-x": "{spacing.3}",
                    "--number-input-button-w": "{sizes.8}",
                    "--number-input-input-min-w": "3.5rem",
                    "--number-input-input-w": "5rem",
                    "--number-input-font-size": "{fontSizes.md}",
                    "--number-input-icon-size": "{sizes.4}"
                }
            },
            lg: {
                root: {
                    "--number-input-height": "{sizes.10}",
                    "--number-input-padding-x": "{spacing.4}",
                    "--number-input-button-w": "{sizes.9}",
                    "--number-input-input-min-w": "4rem",
                    "--number-input-input-w": "6rem",
                    "--number-input-font-size": "{fontSizes.lg}",
                    "--number-input-icon-size": "{sizes.4}"
                }
            },
            xl: {
                root: {
                    "--number-input-height": "{sizes.11}",
                    "--number-input-padding-x": "{spacing.4}",
                    "--number-input-button-w": "{sizes.10}",
                    "--number-input-input-min-w": "4.5rem",
                    "--number-input-input-w": "7rem",
                    "--number-input-font-size": "{fontSizes.lg}",
                    "--number-input-icon-size": "{sizes.5}"
                }
            },
            "2xl": {
                root: {
                    "--number-input-height": "{sizes.12}",
                    "--number-input-padding-x": "{spacing.5}",
                    "--number-input-button-w": "{sizes.11}",
                    "--number-input-input-min-w": "5rem",
                    "--number-input-input-w": "8rem",
                    "--number-input-font-size": "{fontSizes.xl}",
                    "--number-input-icon-size": "{sizes.5}"
                }
            }
        },
        variant: {
            outline: {
                group: {
                    background: "none",
                    borderWidth: "1px",
                    borderStyle: "solid",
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
                    "&[data-invalid], &[aria-invalid='true'], &:has([data-invalid]), &:has([aria-invalid='true']), &:has(:user-invalid)":
                        {
                            borderColor: "{colors.error} !important",
                            _focusWithin: {
                                boxShadow: "0 0 0 0.5px {colors.error} !important"
                            },
                            _hover: {
                                boxShadow: "0 0 0 0.5px {colors.error}",
                                borderColor: "{colors.error}"
                            }
                        }
                }
            },
            filled: {
                group: {
                    background: "{colors.alpha.50}",
                    borderColor: "transparent",
                    borderWidth: "0",
                    _hover: {
                        background: "{colors.alpha.100}"
                    },
                    _focusWithin: {
                        boxShadow: "0 0 0 1.5px {colors.primary}"
                    },
                    "&[data-invalid], &[aria-invalid='true'], &:has([data-invalid]), &:has([aria-invalid='true']), &:has(:user-invalid)":
                        {
                            boxShadow: "0 0 0 1px {colors.error} !important",
                            _focusWithin: {
                                boxShadow: "0 0 0 1.5px {colors.error} !important"
                            }
                        }
                },
                decrement: {
                    borderInlineEndColor: "transparent"
                },
                increment: {
                    borderInlineStartColor: "transparent"
                }
            },
            flushed: {
                group: {
                    bg: "transparent",
                    borderRadius: 0,
                    borderBottomWidth: "1px",
                    borderBottomStyle: "solid",
                    borderBottomColor: "{colors.border}",
                    _hover: {
                        borderBottomColor: "{colors.border.hover}"
                    },
                    _focusWithin: {
                        borderBottomColor: "{colors.primary}",
                        boxShadow: "0 0.5px 0 0 {colors.primary}",
                        _hover: {
                            borderBottomColor: "{colors.primary}"
                        }
                    },
                    "&[data-invalid], &[aria-invalid='true'], &:has([data-invalid]), &:has([aria-invalid='true']), &:has(:user-invalid)":
                        {
                            borderBottomColor: "{colors.error} !important",
                            _focusWithin: {
                                boxShadow: "0 0.5px 0 0 {colors.error} !important"
                            },
                            _hover: {
                                borderBottomColor: "{colors.error}"
                            }
                        }
                },
                decrement: {
                    borderInlineEndColor: "transparent"
                },
                increment: {
                    borderInlineStartColor: "transparent"
                }
            },
            filledOutline: {
                group: {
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
                    "&[data-invalid], &[aria-invalid='true'], &:has([data-invalid]), &:has([aria-invalid='true']), &:has(:user-invalid)":
                        {
                            borderColor: "{colors.error} !important",
                            _focusWithin: {
                                boxShadow: "0 0 0 0.5px {colors.error} !important"
                            },
                            _hover: {
                                boxShadow: "0 0 0 0.5px {colors.error}",
                                borderColor: "{colors.error}"
                            }
                        }
                }
            }
        }
    }
});
