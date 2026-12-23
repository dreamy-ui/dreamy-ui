import { mapJsx } from "@dreamy-ui/panda-preset";
import { defineSlotRecipe } from "@pandacss/dev";

export const passwordInput = defineSlotRecipe({
    className: "password-input",
    description:
        "A native password field with a visibility toggle button powered by UI SDK. Variants match Input (outline, filled, flushed, filledOutline) and sizes scale height, padding, font size, and toggle icon size.",
    jsx: mapJsx("PasswordInput", ["Root", "Input", "Toggle"]),
    slots: ["root", "input", "toggle"],
    staticCss: ["*"],
    base: {
        root: {
            position: "relative",
            display: "inline-flex",
            alignItems: "center",
            width: "full",
            height: "var(--password-input-height)",
            minH: "var(--password-input-height)",
            borderRadius: "l2",
            color: "fg",
            transitionDuration: "normal",
            transitionTimingFunction: "default",
            transitionProperty: "box-shadow, border-color, background",
            outline: "none",
            "&[data-disabled], &[data-disabled='true']": {
                opacity: 0.4,
                cursor: "not-allowed"
            },
            "&[data-readonly], &[data-readonly='true']": {
                cursor: "default"
            }
        },
        input: {
            appearance: "none",
            flex: "1",
            minW: "0",
            width: "full",
            height: "full",
            paddingInlineStart: "var(--password-input-padding-x)",
            paddingInlineEnd: "1",
            py: "0",
            bg: "transparent",
            borderWidth: 0,
            color: "fg",
            fontFamily: "inherit",
            fontSize: "var(--password-input-font-size)",
            lineHeight: "1",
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
        toggle: {
            appearance: "none",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            width: "var(--password-input-toggle-size)",
            height: "var(--password-input-toggle-size)",
            marginInlineEnd: "1",
            padding: 0,
            bg: "transparent",
            borderWidth: 0,
            borderRadius: "l1",
            color: "fg.medium",
            cursor: "pointer",
            userSelect: "none",
            outline: "none",
            transitionProperty: "background, color, box-shadow",
            transitionDuration: "fast",
            transitionTimingFunction: "default",
            _hover: {
                bg: "bg.muted",
                color: "fg"
            },
            _focusVisible: {
                color: "fg",
                boxShadow: "0 0 0 1.5px {colors.primary}"
            },
            _disabled: {
                cursor: "not-allowed",
                pointerEvents: "none"
            },
            "&[data-visible]": {
                color: "fg"
            },
            "& svg": {
                width: "var(--password-input-icon-size)",
                height: "var(--password-input-icon-size)"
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
                    "--password-input-height": "{sizes.8}",
                    "--password-input-padding-x": "{spacing.2}",
                    "--password-input-toggle-size": "{sizes.6}",
                    "--password-input-font-size": "{fontSizes.xs}",
                    "--password-input-icon-size": "{sizes.3.5}"
                }
            },
            md: {
                root: {
                    "--password-input-height": "{sizes.9}",
                    "--password-input-padding-x": "{spacing.3}",
                    "--password-input-toggle-size": "{sizes.7}",
                    "--password-input-font-size": "{fontSizes.md}",
                    "--password-input-icon-size": "{sizes.4}"
                }
            },
            lg: {
                root: {
                    "--password-input-height": "{sizes.10}",
                    "--password-input-padding-x": "{spacing.4}",
                    "--password-input-toggle-size": "{sizes.8}",
                    "--password-input-font-size": "{fontSizes.lg}",
                    "--password-input-icon-size": "{sizes.4}"
                }
            },
            xl: {
                root: {
                    "--password-input-height": "{sizes.11}",
                    "--password-input-padding-x": "{spacing.4}",
                    "--password-input-toggle-size": "{sizes.9}",
                    "--password-input-font-size": "{fontSizes.lg}",
                    "--password-input-icon-size": "{sizes.5}"
                }
            },
            "2xl": {
                root: {
                    "--password-input-height": "{sizes.12}",
                    "--password-input-padding-x": "{spacing.5}",
                    "--password-input-toggle-size": "{sizes.10}",
                    "--password-input-font-size": "{fontSizes.xl}",
                    "--password-input-icon-size": "{sizes.5}"
                }
            }
        },
        variant: {
            outline: {
                root: {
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
                root: {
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
                }
            },
            flushed: {
                root: {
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
                }
            },
            filledOutline: {
                root: {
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
