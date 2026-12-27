import { defineSlotRecipe } from "@pandacss/dev";

export const command = defineSlotRecipe({
    className: "command",
    description:
        "A searchable command menu and Cmd+K palette with keyboard navigation, grouping, fuzzy match highlighting, async loading states, sub-pages, and keyboard shortcut hints.",
    slots: [
        "root",
        "inputWrapper",
        "inputIcon",
        "input",
        "list",
        "empty",
        "status",
        "group",
        "groupLabel",
        "item",
        "itemIcon",
        "itemText",
        "shortcut",
        "separator",
        "footer",
        "hint",
        "dialogContent",
        "srOnly"
    ],
    jsx: [
        "Command.Root",
        "Command.Input",
        "Command.List",
        "Command.Empty",
        "Command.Status",
        "Command.Loading",
        "Command.Group",
        "Command.GroupLabel",
        "Command.GroupHeading",
        "Command.Item",
        "Command.ItemIcon",
        "Command.ItemText",
        "Command.Shortcut",
        "Command.Separator",
        "Command.Footer",
        "Command.Hint",
        "Command.Dialog",
        "Command.DialogTrigger",
        "Command.DialogShortcut"
    ],
    staticCss: ["*"],
    base: {
        root: {
            display: "flex",
            flexDirection: "column",
            width: "full",
            minW: "0",
            color: "fg",
            overflow: "hidden",
            "&[data-loading]": {
                "& [data-slot='command-list']": {
                    opacity: 0.72
                }
            }
        },
        inputWrapper: {
            display: "flex",
            alignItems: "center",
            gap: "2.5",
            width: "full",
            flexShrink: 0,
            borderBottomWidth: "1px",
            borderBottomStyle: "solid",
            borderBottomColor: "{colors.border}",
            _focusWithin: {
                borderBottomColor: "{colors.border.hover}",
                "& [data-part='command-input-icon']": {
                    color: "fg"
                }
            }
        },
        inputIcon: {
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            color: "fg.medium",
            pointerEvents: "none",
            "& svg": {
                width: "1.05em",
                height: "1.05em"
            }
        },
        input: {
            flex: "1",
            minW: "0",
            width: "full",
            border: "none",
            backgroundColor: "transparent",
            color: "fg",
            outline: "none",
            boxShadow: "none",
            fontFamily: "inherit",
            _placeholder: {
                color: "fg.medium"
            },
            _disabled: {
                opacity: 0.5,
                cursor: "not-allowed"
            }
        },
        status: {
            display: "flex",
            alignItems: "center",
            gap: "2",
            width: "full",
            flexShrink: 0,
            fontSize: "xs",
            color: "fg.medium",
            backgroundColor: "bg.subtle",
            borderBottomWidth: "1px",
            borderBottomStyle: "solid",
            borderBottomColor: "{colors.border}",
            "&:empty": {
                display: "none"
            }
        },
        list: {
            display: "flex",
            flexDirection: "column",
            width: "full",
            minW: "0",
            overflowY: "auto",
            overflowX: "hidden",
            overscrollBehavior: "contain",
            gap: "0.5"
        },
        empty: {
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "1.5",
            textAlign: "center",
            color: "fg.medium",
            fontSize: "sm",
            "&[data-empty]": {
                paddingY: "8",
                paddingX: "4"
            },
            "&:not([data-empty])": {
                padding: 0,
                margin: 0,
                height: 0,
                minHeight: 0,
                overflow: "hidden",
                opacity: 0,
                pointerEvents: "none"
            }
        },
        group: {
            display: "flex",
            flexDirection: "column",
            gap: "0.5",
            "&[hidden]": {
                display: "none"
            }
        },
        groupLabel: {
            fontSize: "xs",
            fontWeight: "semibold",
            letterSpacing: "0.02em",
            color: "fg.medium",
            userSelect: "none"
        },
        item: {
            position: "relative",
            display: "flex",
            alignItems: "center",
            width: "full",
            minW: "0",
            gap: "2.5",
            borderRadius: "l2",
            color: "fg",
            textAlign: "start",
            lineHeight: "snug",
            cursor: "pointer",
            userSelect: "none",
            outline: "none",
            "&[data-highlighted]": {
                backgroundColor: "alpha.100",
                color: "fg",
                "& [data-slot='command-item-icon']": {
                    color: "fg"
                }
            },
            "&[data-disabled], &[aria-disabled='true']": {
                opacity: 0.45,
                cursor: "not-allowed",
                pointerEvents: "none"
            },
            "&[data-pending]": {
                opacity: 0.72,
                cursor: "wait"
            },
            "&[hidden]": {
                display: "none"
            }
        },
        itemIcon: {
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            color: "fg.medium",
            "& svg": {
                width: "1.05em",
                height: "1.05em"
            },
            "&[data-mirror]": {
                _rtl: {
                    transform: "scaleX(-1)"
                }
            }
        },
        itemText: {
            flex: "1",
            minW: "0",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            "& mark": {
                backgroundColor: "primary/18",
                color: "inherit",
                borderRadius: "xs",
                paddingInline: "0.5",
                fontWeight: "semibold"
            }
        },
        shortcut: {
            marginInlineStart: "auto",
            flexShrink: 0,
            fontSize: "xs",
            color: "fg.medium",
            letterSpacing: "wider"
        },
        separator: {
            height: "1px",
            backgroundColor: "{colors.border}",
            flexShrink: 0,
            "&[hidden]": {
                display: "none"
            }
        },
        footer: {
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "3",
            width: "full",
            flexShrink: 0,
            borderTopWidth: "1px",
            borderTopStyle: "solid",
            borderTopColor: "{colors.border}",
            fontSize: "xs",
            color: "fg.medium"
        },
        hint: {
            display: "inline-flex",
            alignItems: "center",
            gap: "1.5",
            whiteSpace: "nowrap"
        },
        dialogContent: {
            padding: "0 !important",
            overflow: "hidden",
            borderWidth: "1px",
            borderStyle: "solid",
            borderColor: "{colors.border}",
            boxShadow: "lg"
        },
        srOnly: {
            position: "absolute",
            width: "1px",
            height: "1px",
            padding: "0",
            margin: "-1px",
            overflow: "hidden",
            clip: "rect(0, 0, 0, 0)",
            whiteSpace: "nowrap",
            borderWidth: "0"
        }
    },
    variants: {
        variant: {
            inline: {
                root: {
                    backgroundColor: "bg.surface",
                    borderWidth: "1px",
                    borderStyle: "solid",
                    borderColor: "{colors.border}",
                    borderRadius: "l3",
                    boxShadow: "sm"
                }
            },
            plain: {
                root: {
                    backgroundColor: "transparent",
                    borderWidth: "0",
                    borderRadius: "0",
                    boxShadow: "none"
                }
            }
        },
        size: {
            sm: {
                inputWrapper: {
                    paddingX: "3",
                    height: "10"
                },
                inputIcon: {
                    fontSize: "sm"
                },
                input: {
                    fontSize: "xs"
                },
                status: {
                    paddingX: "3",
                    paddingY: "1"
                },
                list: {
                    maxH: "var(--command-list-max-h, 16rem)",
                    padding: "1"
                },
                groupLabel: {
                    paddingX: "2",
                    paddingTop: "1.5",
                    paddingBottom: "0.5"
                },
                item: {
                    paddingX: "2",
                    paddingY: "1.5",
                    fontSize: "xs",
                    minH: "8"
                },
                separator: {
                    marginY: "1",
                    marginX: "-1"
                },
                footer: {
                    paddingX: "3",
                    paddingY: "1.5"
                }
            },
            md: {
                inputWrapper: {
                    paddingX: "3.5",
                    height: "12"
                },
                inputIcon: {
                    fontSize: "md"
                },
                input: {
                    fontSize: "sm"
                },
                status: {
                    paddingX: "3.5",
                    paddingY: "1.5"
                },
                list: {
                    maxH: "var(--command-list-max-h, 20rem)",
                    padding: "1.5"
                },
                groupLabel: {
                    paddingX: "2.5",
                    paddingTop: "2",
                    paddingBottom: "1"
                },
                item: {
                    paddingX: "2.5",
                    paddingY: "2",
                    fontSize: "sm",
                    minH: "9"
                },
                separator: {
                    marginY: "1.5",
                    marginX: "-1.5"
                },
                footer: {
                    paddingX: "3.5",
                    paddingY: "2"
                }
            },
            lg: {
                inputWrapper: {
                    paddingX: "4",
                    height: "14"
                },
                inputIcon: {
                    fontSize: "lg"
                },
                input: {
                    fontSize: "md"
                },
                status: {
                    paddingX: "4",
                    paddingY: "2"
                },
                list: {
                    maxH: "var(--command-list-max-h, 26rem)",
                    padding: "2"
                },
                groupLabel: {
                    paddingX: "3",
                    paddingTop: "2.5",
                    paddingBottom: "1"
                },
                item: {
                    paddingX: "3",
                    paddingY: "2.5",
                    fontSize: "md",
                    minH: "11"
                },
                separator: {
                    marginY: "2",
                    marginX: "-2"
                },
                footer: {
                    paddingX: "4",
                    paddingY: "2.5"
                }
            }
        }
    },
    defaultVariants: {
        variant: "inline",
        size: "md"
    }
});
