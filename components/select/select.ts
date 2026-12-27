import { getColorSchemes } from "@dreamy-ui/panda-preset";
import { defineSlotRecipe } from "@pandacss/dev";

export const select = defineSlotRecipe({
    className: "select",
    description:
        "A dropdown select for choosing one value from a list with chevron indicator and clear button. triggerVariant outline shows a bordered transparent trigger; solid uses a tinted background with no border; filledOutline combines border and tinted fill; variant plain pads and rounds dropdown items while stretched makes them edge-to-edge; selectedItemVariant solid uses a filled scheme background while subtle uses a tinted alpha background with high-contrast scheme text; selectedItemBackgroundScheme controls the selected item highlight color.",
    jsx: [
        "Select.Root",
        "Select.Label",
        "Select.Trigger",
        "Select.Value",
        "Select.ValueIcon",
        "Select.Clear",
        "Select.Arrow",
        "Select.Content",
        "Select.VirtualContent",
        "Select.Input",
        "Select.List",
        "Select.Group",
        "Select.GroupLabel",
        "Select.Separator",
        "Select.Item",
        "Select.ItemText",
        "Select.ItemIcon",
        "Select.ItemIndicator",
        "Select.SelectAll",
        "Select.Empty",
        "Select.Status"
    ],
    slots: [
        "root",
        "trigger",
        "indicatorGroup",
        "indicator",
        "clearButton",
        "content",
        "item",
        "itemIndicator",
        "control"
    ],
    base: {
        root: {
            display: "flex",
            flexDirection: "column",
            gap: "1.5",
            position: "relative",
            "& [data-slot='select-label']": {
                fontSize: "sm",
                fontWeight: "medium",
                color: "fg",
                userSelect: "none",
                _disabled: {
                    opacity: 0.4,
                    cursor: "not-allowed"
                }
            }
        },
        trigger: {
            position: "relative",
            display: "flex",
            alignItems: "center",
            width: "full",
            cursor: "pointer",
            justifyContent: "flex-start",
            gap: 4,
            h: "var(--select-trigger-height)",
            minH: "var(--select-trigger-height)",
            px: "var(--select-trigger-padding-x)",
            borderRadius: "l2",
            userSelect: "none",
            textAlign: "start",
            "& [data-part='value'], & [data-slot='select-value']": {
                flex: "1",
                minW: "0",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                display: "flex",
                alignItems: "center",
                gap: "1"
            },
            "& [data-slot='select-value-icon']": {
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                color: "fg.medium"
            },
            "&[data-placeholder], &[data-placeholder-shown]": {
                color: "fg.medium"
            },
            _disabled: {
                cursor: "not-allowed",
                opacity: 0.4
            }
        },
        indicatorGroup: {
            display: "flex",
            alignItems: "center",
            gap: "1",
            flexShrink: 0,
            ml: "auto",
            pl: "2",
            pointerEvents: "none"
        },
        indicator: {
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "fg.medium",
            transition: "transform {durations.normal} {easings.easeInOut}",
            transform: "rotate(0deg)",
            "[data-slot='select-trigger'][data-open] &": {
                transform: "rotate(180deg)"
            },
            "[data-slot='select-trigger'][data-disabled] &": {
                color: "fg.disabled"
            },
            "[data-slot='select-trigger'][data-invalid] &": {
                color: "error"
            }
        },
        clearButton: {
            position: "absolute",
            insetInlineEnd: "8",
            top: "50%",
            transform: "translateY(-50%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "fg.medium",
            cursor: "pointer",
            isolation: "isolate",
            pointerEvents: "auto",
            transition: "color {durations.normal} {easings.easeInOut}",
            _hover: {
                color: "fg"
            },
            _disabled: {
                color: "fg.disabled"
            }
        },
        content: {
            display: "flex",
            flexDirection: "column",
            outline: 0,
            maxH: "96",
            gap: "0 !important",
            overflowY: "auto",
            borderRadius: "l2!",
            width: "var(--anchor-width)",
            minW: "0",
            backgroundColor: "bg.panel",
            backdropFilter: "blur({blurs.base})",
            boxShadow: "md",
            borderWidth: "1px",
            borderStyle: "solid",
            borderColor: "{colors.border}",
            transformOrigin: "var(--transform-origin, center)",
            "&[data-presentation='sheet']": {
                "--sheet-backdrop": "rgba(0, 0, 0, 0.4)",
                width: "full",
                maxW: "full",
                maxH: "85vh",
                borderRadius: "0 !important",
                borderTopRadius: "l3 !important",
                borderLeftWidth: "0",
                borderRightWidth: "0",
                borderBottomWidth: "0",
                pt: "3!",
                pb: "calc(env(safe-area-inset-bottom, 0px) + 1rem)!",
                boxShadow: "lg"
            },
            "& [data-slot='select-input']": {
                width: "full",
                px: "2.5",
                py: "1.5",
                mb: "1",
                fontSize: "sm",
                color: "fg",
                bg: "transparent",
                borderBottomWidth: "1px",
                borderBottomStyle: "solid",
                borderBottomColor: "{colors.border}",
                outline: "none",
                _placeholder: {
                    color: "fg.medium"
                }
            },
            "& [data-slot='select-list']": {
                display: "flex",
                flexDirection: "column",
                overflowY: "auto",
                flex: "1",
                minH: "0"
            },
            "& [data-slot='select-group']": {
                display: "flex",
                flexDirection: "column"
            },
            "& [data-slot='select-group-label']": {
                px: "2",
                py: "1",
                fontSize: "xs",
                fontWeight: "semibold",
                color: "fg.medium",
                userSelect: "none"
            },
            "& [data-slot='select-separator']": {
                my: "1",
                height: "1px",
                bg: "{colors.border}"
            },
            "& [data-slot='select-empty']": {
                textAlign: "center",
                fontSize: "sm",
                color: "fg.medium",
                "&[data-empty]": {
                    py: "4",
                    px: "2"
                },
                "&:not([data-empty])": {
                    p: 0,
                    m: 0,
                    height: 0,
                    minHeight: 0,
                    overflow: "hidden",
                    opacity: 0,
                    pointerEvents: "none"
                }
            },
            "& [data-slot='select-status']": {
                px: "2.5",
                py: "1.5",
                borderTopWidth: "1px",
                borderTopStyle: "solid",
                borderTopColor: "{colors.border}",
                fontSize: "xs",
                color: "fg.medium"
            },
            "& [data-slot='select-select-all']": {
                position: "relative",
                userSelect: "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "2",
                px: "2",
                py: "1.5",
                borderRadius: "l1",
                cursor: "pointer",
                fontWeight: "medium",
                outline: "none",
                "&[data-highlighted]": {
                    bg: "alpha.50"
                },
                _disabled: {
                    pointerEvents: "none",
                    opacity: 0.5
                }
            },
            "& [data-slot='select-arrow']": {
                width: "2.5",
                height: "2.5",
                bg: "bg.panel",
                borderLeftWidth: "1px",
                borderTopWidth: "1px",
                borderColor: "{colors.border}",
                transform: "rotate(45deg)"
            }
        },
        item: {
            position: "relative",
            userSelect: "none",
            display: "flex",
            alignItems: "center",
            gap: "2",
            cursor: "pointer",
            justifyContent: "space-between",
            flex: "1",
            textAlign: "start",
            width: "full",
            outline: "none",
            "& [data-slot='select-item-text']": {
                flex: "1",
                minW: "0",
                "& mark": {
                    bg: "primary/20",
                    color: "inherit",
                    borderRadius: "xs",
                    fontWeight: "semibold"
                }
            },
            "& [data-slot='select-item-icon']": {
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                color: "fg.medium",
                "&[data-mirror]": {
                    _rtl: {
                        transform: "scaleX(-1)"
                    }
                }
            },
            "&[data-focused], &[data-highlighted]": {
                bg: "alpha.50"
            },
            "&:is([data-selected-strategy='both'][data-selected], [data-selected-strategy='background'][data-selected])":
                {
                    bg: "var(--selected-item-background)",
                    color: "var(--selected-item-color)",
                    "& [data-slot='select-item-icon']": {
                        color: "inherit"
                    }
                },
            _disabled: {
                pointerEvents: "none",
                opacity: "0.5"
            }
        },
        itemIndicator: {
            position: "absolute"
        },
        control: {
            pos: "relative",
            width: "full",
            display: "flex",
            alignItems: "center",
            "&[data-clearable] [data-slot='select-trigger']": {
                pe: "14"
            },
            "& [data-slot='select-clear']": {
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                color: "fg.medium",
                cursor: "pointer",
                p: "1.5",
                borderRadius: "l1",
                _hover: {
                    color: "fg"
                },
                _disabled: {
                    opacity: 0.4,
                    cursor: "not-allowed"
                }
            }
        }
    },
    variants: {
        variant: {
            plain: {
                content: {
                    p: "1.5"
                },
                item: {
                    borderRadius: "l1"
                }
            },
            stretched: {
                content: {
                    p: "0",
                    py: "1"
                },
                item: {
                    borderRadius: "0"
                }
            }
        },
        triggerVariant: {
            outline: {
                trigger: {
                    bg: "transparent",
                    borderWidth: "1px",
                    borderColor: "border",
                    transition: "border-color {durations.normal} {easings.easeInOut}",
                    _hover: {
                        borderColor: "border.hover",
                        _invalid: {
                            borderColor: "error"
                        }
                    },
                    _expanded: {
                        borderColor: "border.hover",
                        _invalid: {
                            borderColor: "error"
                        }
                    },
                    _focusVisible: {
                        _invalid: {
                            boxShadow: "0 0 0 0.5px {colors.error}"
                        }
                    },
                    _invalid: {
                        borderColor: "error"
                    }
                }
            },
            solid: {
                trigger: {
                    borderWidth: "0px",
                    borderColor: "transparent",
                    bg: "alpha.50",
                    transition: "background 0.2s {easings.easeInOut}",
                    _hover: {
                        bg: "alpha.100"
                    },
                    _expanded: {
                        bg: "alpha.100"
                    },
                    _invalid: {
                        boxShadow: "0 0 0 1.5px {colors.error}"
                    }
                }
            },
            filledOutline: {
                trigger: {
                    bg: "alpha.50",
                    borderWidth: "2px",
                    borderColor: "border",
                    transition:
                        "border-color {durations.normal} {easings.easeInOut}, background {durations.normal} {easings.easeInOut}",
                    _hover: {
                        borderColor: "border.hover",
                        bg: "alpha.100",
                        _invalid: {
                            borderColor: "error"
                        }
                    },
                    _expanded: {
                        borderColor: "border.hover",
                        bg: "alpha.100",
                        _invalid: {
                            borderColor: "error"
                        }
                    },
                    _focusVisible: {
                        _invalid: {
                            boxShadow: "0 0 0 0.5px {colors.error}"
                        }
                    },
                    _invalid: {
                        borderColor: "error"
                    }
                }
            }
        },
        size: {
            xs: {
                root: {
                    "--select-trigger-height": "{sizes.7}",
                    "--select-trigger-padding-x": "{spacing.2}"
                },
                content: {
                    textStyle: "xs"
                },
                trigger: {
                    textStyle: "xs",
                    gap: "1"
                },
                item: {
                    py: "1",
                    px: "2",
                    "&:is([data-selected-strategy='checkmark'], [data-selected-strategy='both'])": {
                        pe: "7"
                    }
                },
                itemIndicator: {
                    insetInlineEnd: "2"
                },
                indicator: {
                    width: "3.5",
                    height: "3.5"
                },
                clearButton: {
                    p: 1.5,
                    "& svg": {
                        width: "3.5",
                        height: "3.5"
                    }
                }
            },
            sm: {
                root: {
                    "--select-trigger-height": "{sizes.8}",
                    "--select-trigger-padding-x": "{spacing.2.5}"
                },
                content: {
                    textStyle: "sm"
                },
                trigger: {
                    textStyle: "sm",
                    gap: "1.5"
                },
                indicator: {
                    width: "4",
                    height: "4"
                },
                item: {
                    py: "1",
                    px: "1.5",
                    "&:is([data-selected-strategy='checkmark'], [data-selected-strategy='both'])": {
                        pe: "6"
                    }
                },
                itemIndicator: {
                    insetInlineEnd: "1.5"
                },
                clearButton: {
                    p: 1.5,
                    "& svg": {
                        width: "3.5",
                        height: "3.5"
                    }
                }
            },
            md: {
                root: {
                    "--select-trigger-height": "{sizes.9}",
                    "--select-trigger-padding-x": "{spacing.3}"
                },
                content: {
                    textStyle: "sm"
                },
                item: {
                    py: "1.5",
                    px: "2",
                    "&:is([data-selected-strategy='checkmark'], [data-selected-strategy='both'])": {
                        pe: "7"
                    }
                },
                itemIndicator: {
                    insetInlineEnd: "2"
                },
                trigger: {
                    textStyle: "md",
                    gap: "2"
                },
                indicator: {
                    width: "4",
                    height: "4"
                },
                clearButton: {
                    p: 2,
                    "& svg": {
                        width: "4",
                        height: "4"
                    }
                }
            },
            lg: {
                root: {
                    "--select-trigger-height": "{sizes.10}",
                    "--select-trigger-padding-x": "{spacing.4}"
                },
                content: {
                    textStyle: "md"
                },
                item: {
                    py: "2",
                    px: "3",
                    "&:is([data-selected-strategy='checkmark'], [data-selected-strategy='both'])": {
                        pe: "9"
                    }
                },
                trigger: {
                    textStyle: "lg",
                    gap: "3"
                },
                itemIndicator: {
                    insetInlineEnd: "3"
                },
                indicator: {
                    width: "5",
                    height: "5"
                },
                clearButton: {
                    p: 2.5,
                    "& svg": {
                        width: "5",
                        height: "5"
                    }
                }
            },
            xl: {
                root: {
                    "--select-trigger-height": "{sizes.11}",
                    "--select-trigger-padding-x": "{spacing.4}"
                },
                content: {
                    textStyle: "md"
                },
                item: {
                    py: "2",
                    px: "3",
                    "&:is([data-selected-strategy='checkmark'], [data-selected-strategy='both'])": {
                        pe: "9"
                    }
                },
                trigger: {
                    textStyle: "lg",
                    gap: "3"
                },
                itemIndicator: {
                    insetInlineEnd: "3"
                },
                indicator: {
                    width: "5",
                    height: "5"
                },
                clearButton: {
                    p: 2.5,
                    "& svg": {
                        width: "5",
                        height: "5"
                    }
                }
            },
            "2xl": {
                root: {
                    "--select-trigger-height": "{sizes.12}",
                    "--select-trigger-padding-x": "{spacing.5}"
                },
                content: {
                    textStyle: "lg"
                },
                item: {
                    py: "2.5",
                    px: "3.5",
                    "&:is([data-selected-strategy='checkmark'], [data-selected-strategy='both'])": {
                        pe: "10"
                    }
                },
                trigger: {
                    textStyle: "xl",
                    gap: "3"
                },
                itemIndicator: {
                    insetInlineEnd: "3.5"
                },
                indicator: {
                    width: "5.5",
                    height: "5.5"
                },
                clearButton: {
                    p: 3,
                    "& svg": {
                        width: "5.5",
                        height: "5.5"
                    }
                }
            }
        },
        selectedItemBackgroundScheme: getColorSchemes(
            "--selected-item-scheme",
            undefined,
            "content",
            { generateFg: true, generateSubtle: true }
        ),
        selectedItemVariant: {
            solid: {
                content: {
                    "--selected-item-background": "var(--selected-item-scheme)",
                    "--selected-item-color": "var(--selected-item-scheme-fg)"
                }
            },
            subtle: {
                content: {
                    "--selected-item-background": "var(--selected-item-scheme-subtle)",
                    "--selected-item-color": "var(--selected-item-scheme-subtle-fg)"
                }
            }
        }
    },
    defaultVariants: {
        size: "md",
        variant: "plain",
        triggerVariant: "outline",
        selectedItemBackgroundScheme: "primary",
        selectedItemVariant: "solid"
    }
});
