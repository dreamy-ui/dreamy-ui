import { defineRecipe } from "@pandacss/dev";

export const textarea = defineRecipe({
    className: "textarea",
    description:
        "A multi-line text input for longer form content like comments or descriptions. outline has a bordered box; filled uses a tinted background with no border; flushed has only a bottom underline border with no corner radius; filledOutline combines border and tinted fill.",
    jsx: ["Textarea", "TextareaNoAutoSize"],
    base: {
        appearance: "none",
        background: "none",
        borderColor: "border",
        borderRadius: "l2",
        borderWidth: "1px",
        minWidth: 0,
        width: "full",
        p: 2,
        outline: 0,
        position: "relative",
        transitionDuration: "normal",
        transitionProperty: "box-shadow, border-color, background",
        transitionTimingFunction: "default",
        _disabled: {
            opacity: 0.4,
            cursor: "not-allowed"
        }
    },
    defaultVariants: {
        size: "md",
        variant: "outline"
    },
    variants: {
        size: {
            sm: {
                p: "2.5",
                minW: "8",
                fontSize: "xs",
                minH: 8,
                "--textarea-py": "1.25rem"
            },
            md: {
                p: "3",
                minW: "9",
                fontSize: "md",
                minH: 9,
                "--textarea-py": "1.5rem"
            },
            lg: {
                p: "4",
                minW: "10",
                fontSize: "lg",
                minH: 10,
                "--textarea-py": "2rem"
            },
            xl: {
                p: "4",
                minW: "11",
                fontSize: "lg",
                minH: 11,
                "--textarea-py": "2rem"
            },
            "2xl": {
                p: "5",
                minW: "12",
                fontSize: "xl",
                minH: 12,
                "--textarea-py": "2.5rem"
            }
        },
        variant: {
            outline: {
                borderWidth: "1px",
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
                borderWidth: 0,
                borderRadius: 0,
                borderBottomWidth: "1px",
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
                    borderBottomColor: "{colors.error}  !important",
                    _focusWithin: {
                        boxShadow: "0 0.5px 0 0 {colors.error}  !important"
                    },
                    _hover: {
                        borderBottomColor: "{colors.error}"
                    }
                }
            },
            filledOutline: {
                borderWidth: "2px",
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
        }
    }
});
