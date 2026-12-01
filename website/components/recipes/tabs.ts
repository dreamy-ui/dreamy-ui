import { defineSlotRecipe } from "@pandacss/dev";

export const tabs = defineSlotRecipe({
    className: "tabs",
    description:
        "A tabbed interface for switching between related content panels with an animated indicator. filled is a segmented control on a tinted rounded track; underline uses a bottom border with a primary indicator line; filled-simple highlights only the active tab with a soft background; fitted stretches tabs to equal width; orientation flips between horizontal and vertical layouts.",
    jsx: ["Tabs.Root", "Tabs.List", "Tabs.Tab", "Tabs.Panels", "Tabs.Panel"],
    slots: ["root", "tabList", "tab", "tabPanels", "tabPanel", "tabIndicator"],
    base: {
        root: {
            display: "flex"
        },
        tabList: {
            width: "100%",
            maxWidth: "100%",
            display: "flex",
            height: "fit",
            gap: 2,
            alignItems: "center",
            flexWrap: "nowrap",
            _scrollbar: {
                display: "none"
            },
            overflowX: "clip",
            overflowClipMargin: "10px",
            overflowY: "visible",
            position: "relative",
            isolation: "isolate"
        },
        tab: {
            position: "relative",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            whiteSpace: "nowrap",
            gap: 1.5,
            minWidth: 20,
            borderRadius: "none",
            cursor: "pointer",
            fontWeight: "medium",
            WebkitTapHighlightColor: "transparent",
            "&[data-disabled]": {
                opacity: 0.4,
                cursor: "not-allowed"
            },
            "& [data-slot='tabs-tab-icon']": {
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0
            },
            "& [data-slot='tabs-tab-icon'][data-mirror]": {
                "&:dir(rtl)": {
                    transform: "scaleX(-1)"
                },
                "[dir='rtl'] &": {
                    transform: "scaleX(-1)"
                }
            }
        },
        tabPanels: {},
        tabPanel: {},
        tabIndicator: {
            position: "absolute",
            left: 0,
            right: 0,
            borderRadius: "inherit",
            pointerEvents: "none"
        }
    },
    variants: {
        variant: {
            filled: {
                tabList: {
                    width: "fit-content",
                    padding: 1,
                    borderRadius: "l3",
                    backgroundColor: "{colors.alpha.100}"
                },
                tab: {
                    zIndex: 1,
                    borderRadius: "l2",
                    _selected: {
                        zIndex: 0
                    },
                    _hover: {
                        backgroundColor: "alpha.50!"
                    }
                },
                tabIndicator: {
                    backgroundColor: { _dark: "alpha.100", _light: "bg" },
                    borderRadius: "l2",
                    top: 0,
                    bottom: 0,
                    zIndex: -1
                }
            },
            underline: {
                tabList: {
                    width: "100%",
                    borderBottomWidth: 1,
                    borderStyle: "solid",
                    borderColor: "{colors.border}"
                },
                tabIndicator: {
                    backgroundColor: "{colors.primary}",
                    height: "2px",
                    top: "auto",
                    bottom: "-1px",
                    zIndex: 1
                },
                tab: {
                    overflow: "visible",
                    color: "{colors.fg.medium}",
                    _hover: {
                        background: "transparent !important",
                        color: "{colors.fg.max}"
                    },
                    _selected: {
                        color: "{colors.fg}"
                    }
                }
            },
            "filled-simple": {
                tab: {
                    zIndex: 1,
                    borderRadius: "l2",
                    _selected: {
                        zIndex: 0
                    }
                },
                tabList: {
                    width: "fit-content"
                },
                tabIndicator: {
                    backgroundColor: "{colors.alpha.100}",
                    borderRadius: "l2",
                    top: 0,
                    bottom: 0,
                    zIndex: -1
                }
            }
        },
        fitted: {
            true: {
                tabList: {
                    width: "100%"
                },
                tab: {
                    flex: 1
                }
            }
        },
        size: {
            sm: {
                tab: {
                    paddingInline: 3,
                    paddingBlock: 0.5,
                    fontSize: "sm"
                }
            },
            md: {
                tab: {
                    paddingInline: 4,
                    paddingBlock: 1,
                    fontSize: "md"
                }
            },
            lg: {
                tab: {
                    paddingInline: 5,
                    paddingBlock: 1.5,
                    fontSize: "lg"
                }
            }
        },
        orientation: {
            vertical: {
                root: {
                    width: "fit-content",
                    flexDirection: "row",
                    gap: 4
                },
                tabList: {
                    flexDirection: "column"
                }
            },
            horizontal: {
                root: {
                    width: "100%",
                    flexDirection: "column"
                },
                tabList: {
                    flexDirection: "row"
                }
            }
        }
    },
    defaultVariants: {
        variant: "filled",
        orientation: "horizontal",
        size: "md"
    },
    compoundVariants: [
        {
            orientation: "vertical",
            variant: "underline",
            css: {
                tabList: {
                    width: "fit-content",
                    overflow: "visible",
                    borderBottomWidth: 0,
                    borderRightWidth: "1px"
                },
                tab: {
                    width: "100%",
                    justifyContent: "flex-start"
                },
                tabIndicator: {
                    left: "auto",
                    height: "100%",
                    right: "-1px",
                    top: 0,
                    bottom: 0,
                    width: "2px"
                }
            }
        },
        {
            orientation: "vertical",
            size: "sm",
            css: {
                tabPanel: {
                    paddingLeft: 2
                }
            }
        },
        {
            orientation: "vertical",
            size: "md",
            css: {
                tabPanel: {
                    paddingLeft: 3
                }
            }
        },
        {
            orientation: "vertical",
            size: "lg",
            css: {
                tabPanel: {
                    paddingLeft: 4
                }
            }
        },
        {
            orientation: "horizontal",
            size: "sm",
            css: {
                tabPanel: {
                    paddingTop: 2
                }
            }
        },
        {
            orientation: "horizontal",
            size: "md",
            css: {
                tabPanel: {
                    paddingTop: 3
                }
            }
        },
        {
            orientation: "horizontal",
            size: "lg",
            css: {
                tabPanel: {
                    paddingTop: 4
                }
            }
        }
    ]
});
