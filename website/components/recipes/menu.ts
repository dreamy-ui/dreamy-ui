import { defineSlotRecipe } from "@pandacss/dev";

export const menu = defineSlotRecipe({
    className: "menu",
    description:
        "A dropdown menu for action lists with items, separators, and keyboard navigation. plain pads the content and rounds each item; stretched removes inner padding so items span the full dropdown width edge to edge.",
    jsx: ["Menu.Root", "Menu.Trigger", "Menu.TriggerItem", "Menu.Content", "Menu.Item"],
    slots: ["root", "content", "item", "control"],
    base: {
        root: {
            display: "flex",
            flexDirection: "column",
            gap: "1.5",
            width: "full"
        },
        content: {
            display: "flex",
            flexDirection: "column",
            zIndex: "dropdown",
            borderRadius: "l2!",
            outline: 0,
            maxH: "96",
            gap: "0 !important",
            overflowY: "auto",
            backgroundColor: "bg",
            borderWidth: "1px",
            borderStyle: "solid",
            borderColor: "{colors.border}",
            boxShadow: "md",
            width: "2xs !important",
            transformOrigin: "var(--transform-origin, center)",
            "&[data-presentation='sheet']": {
                "--sheet-backdrop": "rgba(0, 0, 0, 0.4)",
                width: "100% !important",
                maxWidth: "100%",
                maxHeight: "calc(100dvh - 2rem)",
                borderBottomLeftRadius: "0 !important",
                borderBottomRightRadius: "0 !important"
            },
            "& [data-slot='menu-item'], & [data-slot='menu-checkbox-item'], & [data-slot='menu-radio-item'], & [data-slot='menu-trigger']":
                {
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
                    py: "var(--menu-item-py, 0.375rem)",
                    px: "var(--menu-item-px, 0.5rem)",
                    borderRadius: "var(--menu-item-radius, l1)",
                    "&[data-focused], &[data-highlighted]": {
                        bg: "alpha.50"
                    },
                    "&[data-destructive]": {
                        color: "error"
                    },
                    "&[data-disabled], &[aria-disabled='true']": {
                        opacity: "0.5",
                        cursor: "not-allowed"
                    },
                    "&[data-pending]": {
                        opacity: "0.7",
                        cursor: "wait"
                    },
                    "& span": {
                        display: "flex",
                        alignItems: "center",
                        gap: "2"
                    }
                },
            "& [data-slot='menu-checkbox-item'], & [data-slot='menu-radio-item']": {
                justifyContent: "flex-start"
            },
            "& [data-slot='menu-item-indicator']": {
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: "4",
                height: "4",
                flexShrink: 0,
                "&[data-unchecked]": {
                    opacity: 0
                },
                "&[data-checked]:empty::before": {
                    content: '""',
                    width: "1.5",
                    height: "1.5",
                    borderRadius: "full",
                    bg: "currentColor"
                }
            },
            "& [data-slot='menu-item-icon']": {
                display: "inline-flex",
                alignItems: "center",
                flexShrink: 0,
                "&[data-mirror]": {
                    "[dir='rtl'] &": {
                        transform: "scaleX(-1)"
                    }
                }
            },
            "& [data-slot='menu-shortcut']": {
                marginInlineStart: "auto",
                fontSize: "xs",
                color: "fg.muted",
                letterSpacing: "wider"
            },
            "& [data-slot='menu-separator']": {
                height: "1px",
                bg: "border",
                my: "1"
            },
            "& [data-slot='menu-group']": {
                display: "flex",
                flexDirection: "column"
            },
            "& [data-slot='menu-group-label']": {
                fontSize: "xs",
                fontWeight: "semibold",
                color: "fg.muted",
                px: "var(--menu-item-px, 0.5rem)",
                py: "1",
                userSelect: "none"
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
            "&[data-focused], &[data-highlighted]": {
                bg: "alpha.50"
            },
            "&[data-destructive]": {
                color: "error"
            },
            "&[data-disabled], &[aria-disabled='true']": {
                opacity: "0.5",
                cursor: "not-allowed"
            },
            "&[data-pending]": {
                opacity: "0.7",
                cursor: "wait"
            },
            "& span": {
                display: "flex",
                alignItems: "center",
                gap: "2"
            }
        },
        control: {
            pos: "relative"
        }
    },
    variants: {
        variant: {
            plain: {
                content: {
                    p: "1.5!",
                    "--menu-item-radius": "radii.l1"
                },
                item: {
                    borderRadius: "l1"
                }
            },
            stretched: {
                content: {
                    p: "0!",
                    py: "1!",
                    "--menu-item-radius": "0px"
                },
                item: {
                    borderRadius: "0"
                }
            }
        },
        size: {
            xs: {
                root: {
                    "--menu-trigger-height": "sizes.7",
                    "--menu-trigger-padding-x": "spacing.2"
                },
                content: {
                    textStyle: "xs",
                    "--menu-item-py": "spacing.1",
                    "--menu-item-px": "spacing.2"
                },
                item: {
                    py: "1",
                    px: "2",
                    "& span": {
                        gap: "1"
                    }
                }
            },
            sm: {
                root: {
                    "--menu-trigger-height": "sizes.8",
                    "--menu-trigger-padding-x": "spacing.2.5"
                },
                content: {
                    textStyle: "sm",
                    "--menu-item-py": "spacing.1",
                    "--menu-item-px": "spacing.1.5"
                },
                item: {
                    py: "1",
                    px: "1.5",
                    "& span": {
                        gap: "1.5"
                    }
                }
            },
            md: {
                root: {
                    "--menu-trigger-height": "sizes.9",
                    "--menu-trigger-padding-x": "spacing.3"
                },
                content: {
                    textStyle: "sm",
                    "--menu-item-py": "spacing.1.5",
                    "--menu-item-px": "spacing.2"
                },
                item: {
                    py: "1.5",
                    px: "2",
                    "& span": {
                        gap: "2"
                    }
                }
            },
            lg: {
                root: {
                    "--menu-trigger-height": "sizes.10",
                    "--menu-trigger-padding-x": "spacing.4"
                },
                content: {
                    textStyle: "md",
                    "--menu-item-py": "spacing.2",
                    "--menu-item-px": "spacing.3"
                },
                item: {
                    py: "2",
                    px: "3",
                    "& span": {
                        gap: "2.5"
                    }
                }
            },
            xl: {
                root: {
                    "--menu-trigger-height": "sizes.11",
                    "--menu-trigger-padding-x": "spacing.4"
                },
                content: {
                    textStyle: "md",
                    "--menu-item-py": "spacing.2",
                    "--menu-item-px": "spacing.3"
                },
                item: {
                    py: "2",
                    px: "3",
                    "& span": {
                        gap: "2.5"
                    }
                }
            },
            "2xl": {
                root: {
                    "--menu-trigger-height": "sizes.12",
                    "--menu-trigger-padding-x": "spacing.5"
                },
                content: {
                    textStyle: "lg",
                    "--menu-item-py": "spacing.2.5",
                    "--menu-item-px": "spacing.3.5"
                },
                item: {
                    py: "2.5",
                    px: "3.5",
                    "& span": {
                        gap: "3"
                    }
                }
            }
        }
    },
    defaultVariants: {
        size: "md",
        variant: "plain"
    }
});
