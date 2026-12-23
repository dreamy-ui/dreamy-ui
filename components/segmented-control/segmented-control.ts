import { defineSlotRecipe } from "@pandacss/dev";

export const segmentedControl = defineSlotRecipe({
    className: "segmented-control",
    description:
        "A single-choice row or column of buttons styled like a radio group with a sliding active indicator. filled matches the Dreamy Tabs filled aesthetic on a tinted track with a raised bg.surface indicator; surface uses a recessed bg.muted well with a crisp raised bg.surface indicator; outline renders a bordered track with a soft tinted indicator; fitted stretches items to equal width; orientation flips between horizontal and vertical layouts.",
    jsx: ["SegmentedControl.Root", "SegmentedControl.Indicator", "SegmentedControl.Item"],
    slots: ["root", "indicator", "item"],
    base: {
        root: {
            position: "relative",
            display: "inline-flex",
            flexWrap: "nowrap",
            alignItems: "center",
            width: "fit-content",
            maxWidth: "100%",
            isolation: "isolate",
            WebkitTapHighlightColor: "transparent",
            "&[data-orientation=horizontal]": {
                flexDirection: "row"
            },
            "&[data-orientation=vertical]": {
                flexDirection: "column",
                alignItems: "stretch"
            },
            "&[data-disabled]": {
                cursor: "not-allowed"
            }
        },
        indicator: {
            position: "absolute",
            zIndex: -1,
            top: "var(--segmented-control-indicator-top)",
            left: "var(--segmented-control-indicator-left)",
            width: "var(--segmented-control-indicator-width)",
            height: "var(--segmented-control-indicator-height)",
            pointerEvents: "none",
            opacity: 0,
            transitionProperty: "top, left, width, height, opacity",
            transitionDuration: "normal",
            transitionTimingFunction: "default",
            "&[data-visible]": {
                opacity: 1
            },
            "&[data-activation-direction=none]": {
                transitionProperty: "opacity"
            }
        },
        item: {
            position: "relative",
            zIndex: 1,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            whiteSpace: "nowrap",
            gap: 1.5,
            fontWeight: "medium",
            color: "{colors.fg.medium}",
            backgroundColor: "transparent",
            borderRadius: "l2",
            cursor: "pointer",
            userSelect: "none",
            outline: "none",
            WebkitTapHighlightColor: "transparent",
            transitionProperty: "color, background-color, border-color, opacity, box-shadow",
            transitionDuration: "normal",
            transitionTimingFunction: "default",
            "&[data-checked]": {
                color: "{colors.fg}"
            },
            "&:focus-visible": {
                boxShadow: "0 0 0 2px {colors.primary}"
            },
            "&[data-disabled]": {
                opacity: 0.4,
                cursor: "not-allowed"
            },
            "&[data-readonly]": {
                cursor: "default"
            },
            "& svg": {
                flexShrink: 0,
                width: "var(--segmented-control-icon-size)",
                height: "var(--segmented-control-icon-size)"
            }
        }
    },
    variants: {
        variant: {
            filled: {
                root: {
                    padding: 1,
                    gap: 1,
                    borderRadius: "l3",
                    backgroundColor: "{colors.alpha.50}",
                    borderWidth: "1px",
                    borderStyle: "solid",
                    borderColor: "{colors.border.muted}"
                },
                indicator: {
                    backgroundColor: "{colors.bg.surface}",
                    borderWidth: "1px",
                    borderStyle: "solid",
                    borderColor: {
                        _light: "{colors.border.muted}",
                        _dark: "{colors.alpha.100}"
                    },
                    boxShadow: "xs",
                    borderRadius: "l2"
                },
                item: {
                    "&:hover:not([data-checked]):not([data-disabled]):not([data-readonly])": {
                        backgroundColor: "{colors.alpha.50}",
                        color: "{colors.fg}"
                    }
                }
            },
            surface: {
                root: {
                    padding: 1,
                    gap: 1,
                    borderRadius: "l3",
                    backgroundColor: "{colors.bg.muted}"
                },
                indicator: {
                    backgroundColor: "{colors.bg.surface}",
                    borderWidth: "1px",
                    borderStyle: "solid",
                    borderColor: {
                        _light: "{colors.border.muted}",
                        _dark: "{colors.alpha.100}"
                    },
                    boxShadow: "xs",
                    borderRadius: "l2"
                },
                item: {
                    "&:hover:not([data-checked]):not([data-disabled]):not([data-readonly])": {
                        color: "{colors.fg}"
                    }
                }
            },
            outline: {
                root: {
                    padding: 1,
                    gap: 1,
                    borderRadius: "l3",
                    backgroundColor: "transparent",
                    borderWidth: "1px",
                    borderStyle: "solid",
                    borderColor: "{colors.border}"
                },
                indicator: {
                    backgroundColor: "{colors.alpha.100}",
                    borderWidth: "1px",
                    borderStyle: "solid",
                    borderColor: "{colors.border.muted}",
                    borderRadius: "l2"
                },
                item: {
                    "&:hover:not([data-checked]):not([data-disabled]):not([data-readonly])": {
                        backgroundColor: "{colors.alpha.50}",
                        color: "{colors.fg}"
                    }
                }
            }
        },
        size: {
            sm: {
                root: {
                    "--segmented-control-icon-size": "0.875rem"
                },
                item: {
                    paddingInline: 2.5,
                    paddingBlock: 1,
                    fontSize: "sm",
                    minHeight: 7
                }
            },
            md: {
                root: {
                    "--segmented-control-icon-size": "1rem"
                },
                item: {
                    paddingInline: 3.5,
                    paddingBlock: 1.5,
                    fontSize: "md",
                    minHeight: 8
                }
            },
            lg: {
                root: {
                    "--segmented-control-icon-size": "1.125rem"
                },
                item: {
                    paddingInline: 4.5,
                    paddingBlock: 2,
                    fontSize: "lg",
                    minHeight: 10
                }
            }
        },
        fitted: {
            true: {
                root: {
                    display: "flex",
                    width: "100%"
                },
                item: {
                    flex: 1
                }
            }
        }
    },
    defaultVariants: {
        variant: "filled",
        size: "md"
    }
});
