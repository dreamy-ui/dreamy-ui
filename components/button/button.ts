import { defineParts, getColorSchemes } from "@dreamy-ui/panda-preset";
import { defineRecipe } from "@pandacss/dev";

const parts = defineParts({
    root: { selector: "&" },
    statusStack: { selector: '& > [data-part="status-stack"]' },
    content: { selector: '& > [data-part="status-stack"] > [data-part="content"]' },
    status: { selector: '& > [data-part="status-stack"] > [data-part="status"]' },
    leftIcon: { selector: '& [data-part="icon-left"]' },
    rightIcon: { selector: '& [data-part="icon-right"]' },
    ripple: { selector: '& [data-part="ripple"]' },
    rippleContainer: { selector: '& > [data-part="ripple-container"]' },
    icons: {
        selector: '& [data-part="icon-left"], & [data-part="icon-right"]'
    },
    spinner: { selector: "& [data-spinner]" },
    successIcon: { selector: "& [data-success-icon]" },
    successCheck: { selector: "& [data-success-check]" },
    errorIcon: { selector: "& [data-error-icon]" },
    errorMark: { selector: "& [data-error-mark]" }
});

export { parts as buttonParts };

/**
 * Lives inside every variant (not `base`) so it outranks the variant's own styles,
 * since `base` is emitted in a lower cascade sublayer.
 */
const statusRoot = {
    "&[data-success]": {
        bg: "success",
        color: "{colors.success.fg}",
        borderColor: "transparent",
        outlineColor: "success",
        _hover: {
            bg: "success/90",
            borderColor: "transparent"
        }
    },
    "&[data-error]": {
        bg: "error",
        color: "{colors.error.fg}",
        borderColor: "transparent",
        outlineColor: "error",
        _hover: {
            bg: "error/90",
            borderColor: "transparent"
        }
    }
};

export const button = defineRecipe({
    className: "button",
    description:
        "An interactive button for primary actions, forms, and toolbars, also used by IconButton and CloseButton. primary and secondary are solid filled buttons; danger is a solid error-filled button for destructive actions; dangerSubtle uses a soft error tint with error text; solid uses a subtle currentColor tint; outline has a transparent background with a border; filledOutline combines a tinted fill with a border; ghost is borderless with a hover tint; link looks like inline text with no padding or ripple. The success state (data-success) turns any variant into a filled success button with an animated check icon, and the error state (data-error) turns any variant into a filled error button with an animated error icon.",
    staticCss: ["*"],
    jsx: [
        "Button",
        "ModalCloseButton",
        "PopoverCloseButton",
        "CloseButton",
        "IconButton",
        "ModalCloseButtonBase",
        "ButtonIcon"
    ],
    base: parts({
        root: {
            position: "relative",
            display: "inline-flex",
            alignItems: "center",
            cursor: "pointer",
            borderRadius: "l2",
            isolation: "isolate",
            textAlign: "center",
            userSelect: "none",
            transitionProperty: "background-color, color, border-color, fill",
            transitionDuration: "{durations.normal}",
            transitionTimingFunction: "{easings.easeInOut}",
            justifyContent: "center",
            // lineHeight: 0,
            _disabled: {
                cursor: "not-allowed",
                opacity: 0.5
            },
            "&[data-pending]": {
                cursor: "wait",
                opacity: 0.7
            },
            "&:not([data-pending]) [data-show='pending']": {
                display: "none"
            },
            "&[data-pending] [data-show='idle']": {
                display: "none"
            },
            "&[data-type='icon-button']": {
                px: "0 !important",
                py: "0 !important",
                aspectRatio: 1
            }
        },
        statusStack: {
            display: "inline-grid",
            gridTemplateColumns: "1fr",
            gridTemplateRows: "1fr",
            alignItems: "center",
            justifyItems: "center",
            alignSelf: "stretch",
            justifyContent: "inherit",
            gap: "inherit",
            width: "100%",
            maxWidth: "100%",
            overflow: "hidden"
        },
        content: {
            gridArea: "1 / 1",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "inherit",
            width: "100%",
            gap: "inherit",
            "&[data-hidden]": {
                pointerEvents: "none"
            },
            "&[data-hidden][data-reduced-motion]": {
                opacity: 0
            }
        },
        status: {
            gridArea: "1 / 1",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "inherit",
            "&[data-exiting]": {
                pointerEvents: "none"
            }
        },
        icons: {
            display: "flex",
            alignSelf: "center",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            lineHeight: "normal"
        },
        spinner: {
            display: "inline-flex",
            alignSelf: "center",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            lineHeight: 0
        },
        successIcon: {
            display: "inline-flex",
            alignSelf: "center",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            lineHeight: 0
        },
        successCheck: {
            width: "1.25em",
            height: "1.25em"
        },
        errorIcon: {
            display: "inline-flex",
            alignSelf: "center",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            lineHeight: 0
        },
        errorMark: {
            width: "1.25em",
            height: "1.25em"
        },
        rippleContainer: {
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            overflow: "hidden",
            pointerEvents: "none",
            borderRadius: "inherit"
        }
    }),
    defaultVariants: {
        variant: "solid",
        size: "md"
    },
    variants: {
        variant: {
            primary: parts({
                root: {
                    bg: "primary",
                    color: "{colors.primary.fg}",
                    _hover: {
                        bg: "{colors.primary.hover}"
                    },
                    ...statusRoot
                }
            }),
            secondary: parts({
                root: {
                    bg: "secondary",
                    outlineColor: "{colors.secondary}",
                    color: "{colors.secondary.fg}",
                    _hover: {
                        bg: "{colors.secondary.hover}"
                    },
                    ...statusRoot
                }
            }),
            danger: parts({
                root: {
                    bg: "error",
                    color: "{colors.error.fg}",
                    outlineColor: "error",
                    _hover: {
                        bg: "error/90"
                    },
                    _focusVisible: {
                        outlineColor: "error",
                        borderColor: "transparent"
                    },
                    ...statusRoot
                }
            }),
            dangerSubtle: parts({
                root: {
                    bg: "error/10",
                    color: "error",
                    outlineColor: "error",
                    _hover: {
                        bg: "error/18"
                    },
                    _focusVisible: {
                        outlineColor: "error",
                        borderColor: "transparent"
                    },
                    ...statusRoot
                }
            }),
            solid: parts({
                root: {
                    bg: "currentColor/06",
                    outlineColor: "currentColor",
                    _hover: {
                        bg: "currentColor/10"
                    },
                    ...statusRoot
                }
            }),
            outline: parts({
                root: {
                    bg: "transparent",
                    borderWidth: 1,
                    borderStyle: "solid",
                    outlineColor: "currentColor",
                    borderColor: "border",
                    _hover: {
                        bg: "currentColor/04",
                        borderColor: "border.hover"
                    },
                    ...statusRoot
                }
            }),
            filledOutline: parts({
                root: {
                    bg: "currentColor/06",
                    borderWidth: 1,
                    borderStyle: "solid",
                    outlineColor: "currentColor",
                    borderColor: "border",
                    _hover: {
                        bg: "currentColor/10",
                        borderColor: "border.hover"
                    },
                    ...statusRoot
                }
            }),
            ghost: parts({
                root: {
                    bg: "transparent",
                    outlineColor: "currentColor",
                    _hover: {
                        bg: "currentColor/08"
                    },
                    ...statusRoot
                }
            }),
            link: parts({
                root: {
                    bg: "transparent",
                    // h: "fit-content",
                    outlineColor: "currentColor",
                    px: 0,
                    py: 0,
                    rounded: "none",
                    _hover: {
                        bg: "transparent",
                        color: "fg.max"
                    },
                    "&[data-success]": {
                        color: "success",
                        _hover: {
                            color: "success"
                        }
                    },
                    "&[data-error]": {
                        color: "error",
                        _hover: {
                            color: "error"
                        }
                    }
                },
                ripple: {
                    display: "none"
                },
                rippleContainer: {
                    display: "none"
                }
            })
        },
        size: {
            xs: parts({
                root: {
                    fontSize: "xs",
                    h: 6,
                    px: 2,
                    gap: 1,
                    "--icon-button-icon-size": "16px"
                }
            }),
            sm: parts({
                root: {
                    fontSize: "sm",
                    h: 8,
                    px: 3,
                    gap: 1.5,
                    "--icon-button-icon-size": "20px"
                }
            }),
            md: parts({
                root: {
                    fontSize: "md",
                    h: 9,
                    px: 4,
                    gap: 2,
                    "--icon-button-icon-size": "24px"
                }
            }),
            lg: parts({
                root: {
                    fontSize: "lg",
                    h: 10,
                    px: 5,
                    gap: 2.5,
                    "--icon-button-icon-size": "26px"
                }
            }),
            xl: parts({
                root: {
                    fontSize: "lg",
                    h: 11,
                    px: 5,
                    gap: 3,
                    "--icon-button-icon-size": "28px"
                }
            }),
            "2xl": parts({
                root: {
                    fontSize: "xl",
                    h: 12,
                    px: 6,
                    gap: 3,
                    "--icon-button-icon-size": "30px"
                }
            })
        },
        scheme: getColorSchemes("--button-scheme")
    },
    compoundVariants: [
        {
            variant: ["outline", "filledOutline"],
            scheme: ["error", "warning", "info", "success", "primary", "secondary"],
            css: {
                color: "var(--button-scheme)",
                borderColor: "var(--button-scheme)/16",
                _hover: {
                    bg: "var(--button-scheme)/08",
                    borderColor: "var(--button-scheme)/16"
                }
            }
        },
        {
            variant: ["ghost", "solid"],
            scheme: ["error", "warning", "info", "success", "primary", "secondary"],
            css: {
                color: "var(--button-scheme)"
            }
        }
    ]
});
