import { getColorSchemes } from "@dreamy-ui/panda-preset";
import { defineSlotRecipe } from "@pandacss/dev";

export const tree = defineSlotRecipe({
    className: "tree",
    description:
        "A hierarchical tree view with expandable branches, roving keyboard navigation, optional multi-selection, tri-state checkboxes, lazy loading, and indentation guide lines.",
    slots: ["root", "item", "label", "indicator", "checkbox", "group"],
    jsx: [
        "Tree.Root",
        "Tree.Item",
        "Tree.ItemLabel",
        "Tree.ItemIndicator",
        "Tree.ItemCheckbox",
        "Tree.Group"
    ],
    base: {
        root: {
            display: "flex",
            flexDirection: "column",
            width: "full",
            color: "fg",
            userSelect: "none",
            "&[data-disabled]": {
                opacity: 0.6,
                cursor: "not-allowed"
            }
        },
        item: {
            display: "flex",
            flexDirection: "column",
            outline: "none",
            "&:focus-visible > [data-slot=tree-label], &:focus-visible > [data-slot=label]": {
                outline: "2px solid",
                outlineColor: "var(--tree-color)",
                outlineOffset: "-2px"
            }
        },
        label: {
            display: "flex",
            alignItems: "center",
            gap: "var(--tree-gap)",
            minHeight: "var(--tree-row-height)",
            paddingInline: "var(--tree-padding-x)",
            paddingBlock: "1",
            borderRadius: "l2",
            fontSize: "var(--tree-font-size)",
            lineHeight: "normal",
            color: "fg",
            textDecoration: "none",
            cursor: "pointer",
            transitionProperty: "background-color, color",
            transitionDuration: "140ms",
            transitionTimingFunction: "{easings.default}",
            _hover: {
                bg: "{colors.alpha.50}"
            },
            "&[data-current]": {
                fontWeight: "semibold",
                color: "var(--tree-color)"
            },
            "&[data-disabled]": {
                color: "fg.disabled",
                cursor: "not-allowed",
                _hover: {
                    bg: "transparent"
                }
            },
            "&[data-failed]": {
                color: "error.subtleFg"
            },
            "& svg": {
                flexShrink: 0,
                width: "var(--tree-icon-size)",
                height: "var(--tree-icon-size)"
            },
            "@media (prefers-reduced-motion: reduce)": {
                transition: "none"
            }
        },
        indicator: {
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            width: "var(--tree-icon-size)",
            height: "var(--tree-icon-size)",
            color: "fg.medium",
            borderRadius: "l1",
            transition: "transform 160ms {easings.default}, color 140ms {easings.default}",
            "&[data-expanded]": {
                transform: "rotate(90deg)"
            },
            "&[data-loading]": {
                animation: "spin 0.8s linear infinite"
            },
            "& svg": {
                width: "var(--tree-icon-size)",
                height: "var(--tree-icon-size)"
            },
            "@media (prefers-reduced-motion: reduce)": {
                transition: "none",
                "&[data-loading]": {
                    animation: "none"
                }
            }
        },
        checkbox: {
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            width: "var(--tree-checkbox-size)",
            height: "var(--tree-checkbox-size)",
            borderRadius: "l1",
            borderWidth: "1px",
            borderStyle: "solid",
            borderColor: "{colors.border.hover}",
            bg: "{colors.bg.surface}",
            color: "var(--tree-color-fg)",
            transitionProperty: "background-color, border-color, color",
            transitionDuration: "140ms",
            transitionTimingFunction: "{easings.default}",
            "&[data-checked], &[data-indeterminate]": {
                bg: "var(--tree-color)",
                borderColor: "var(--tree-color)"
            },
            "& svg": {
                width: "calc(var(--tree-checkbox-size) - 4px)",
                height: "calc(var(--tree-checkbox-size) - 4px)"
            }
        },
        group: {
            position: "relative",
            display: "flex",
            flexDirection: "column",
            paddingInlineStart: "var(--tree-indent)",
            height: "var(--tree-group-height)",
            overflow: "hidden",
            transition: "height 160ms {easings.default}",
            "&[data-starting-style], &[data-ending-style]": {
                height: "0px"
            },
            "&[hidden]": {
                display: "none"
            },
            "@media (prefers-reduced-motion: reduce)": {
                transition: "none"
            }
        }
    },
    variants: {
        variant: {
            subtle: {
                label: {
                    "&[data-selected]": {
                        bg: "color-mix(in srgb, var(--tree-color) 12%, transparent)",
                        color: "var(--tree-color)",
                        fontWeight: "medium"
                    }
                }
            },
            solid: {
                label: {
                    "&[data-selected]": {
                        bg: "var(--tree-color)",
                        color: "var(--tree-color-fg)",
                        fontWeight: "medium",
                        "& [data-slot=tree-indicator], & [data-slot=indicator]": {
                            color: "var(--tree-color-fg)"
                        }
                    }
                }
            }
        },
        showLines: {
            true: {
                group: {
                    _before: {
                        content: '""',
                        position: "absolute",
                        insetStart: "calc(var(--tree-indent) / 2)",
                        top: "0",
                        bottom: "0",
                        width: "1px",
                        bg: "{colors.border}",
                        pointerEvents: "none"
                    }
                }
            },
            false: {}
        },
        scheme: getColorSchemes("--tree-color", undefined, "root", true),
        size: {
            sm: {
                root: {
                    "--tree-row-height": "{sizes.7}",
                    "--tree-font-size": "{fontSizes.xs}",
                    "--tree-padding-x": "{spacing.2}",
                    "--tree-gap": "{spacing.1.5}",
                    "--tree-indent": "{spacing.4}",
                    "--tree-icon-size": "{sizes.3.5}",
                    "--tree-checkbox-size": "{sizes.3.5}"
                }
            },
            md: {
                root: {
                    "--tree-row-height": "{sizes.8}",
                    "--tree-font-size": "{fontSizes.sm}",
                    "--tree-padding-x": "{spacing.2.5}",
                    "--tree-gap": "{spacing.2}",
                    "--tree-indent": "{spacing.5}",
                    "--tree-icon-size": "{sizes.4}",
                    "--tree-checkbox-size": "{sizes.4}"
                }
            },
            lg: {
                root: {
                    "--tree-row-height": "{sizes.10}",
                    "--tree-font-size": "{fontSizes.md}",
                    "--tree-padding-x": "{spacing.3}",
                    "--tree-gap": "{spacing.2.5}",
                    "--tree-indent": "{spacing.6}",
                    "--tree-icon-size": "{sizes.4.5}",
                    "--tree-checkbox-size": "{sizes.4.5}"
                }
            }
        }
    },
    defaultVariants: {
        variant: "subtle",
        size: "md",
        scheme: "primary",
        showLines: false
    }
});
