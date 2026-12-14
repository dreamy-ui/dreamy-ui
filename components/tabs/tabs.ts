import { defineSlotRecipe } from "@pandacss/dev";

export const tabs = defineSlotRecipe({
    className: "tabs",
    description:
        "A tabbed interface for switching between related content panels with an animated indicator. filled is a segmented control on a tinted rounded track; underline uses a bottom border (left border when vertical) with a primary indicator line; filled-simple highlights only the active tab with a subtle tinted background; folder uses browser-style tabs with concave outward bottom corners seamlessly joined to the panel; fitted stretches tabs to equal width; orientation flips between horizontal and vertical layouts.",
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
            overflowClipMargin: "12px",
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
            overflow: "visible",
            gap: 1.5,
            minWidth: 20,
            borderRadius: "none",
            cursor: "pointer",
            fontWeight: "medium",
            WebkitTapHighlightColor: "transparent",
            transitionProperty: "color, background-color, border-color, opacity",
            transitionDuration: "normal",
            transitionTimingFunction: "default",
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
                    backgroundColor: "{colors.alpha.50}",
                    borderWidth: "1px",
                    borderStyle: "solid",
                    borderColor: "{colors.border.muted}"
                },
                tab: {
                    zIndex: 1,
                    borderRadius: "l2",
                    color: "{colors.fg.medium}",
                    "&:hover:not([data-selected]):not([data-disabled])": {
                        backgroundColor: "{colors.alpha.50}",
                        color: "{colors.fg}"
                    },
                    _selected: {
                        zIndex: 0,
                        color: "{colors.fg}"
                    }
                },
                tabIndicator: {
                    backgroundColor: { _light: "{colors.bg}", _dark: "{colors.bg.muted}" },
                    borderWidth: "1px",
                    borderStyle: "solid",
                    borderColor: { _light: "{colors.border.muted}", _dark: "{colors.alpha.100}" },
                    boxShadow: "xs",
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
                    borderRadius: "full",
                    height: "2px",
                    top: "auto",
                    bottom: "-1px",
                    zIndex: 1
                },
                tab: {
                    overflow: "visible",
                    color: "{colors.fg.medium}",
                    "&:hover:not([data-disabled])": {
                        background: "transparent",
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
                    color: "{colors.fg.medium}",
                    "&:hover:not([data-selected]):not([data-disabled])": {
                        backgroundColor: "{colors.alpha.50}",
                        color: "{colors.fg}"
                    },
                    _selected: {
                        zIndex: 0,
                        color: "{colors.fg}"
                    }
                },
                tabList: {
                    width: "fit-content"
                },
                tabIndicator: {
                    backgroundColor: "{colors.alpha.50}",
                    borderWidth: "1px",
                    borderStyle: "solid",
                    borderColor: "{colors.border.muted}",
                    borderRadius: "l2",
                    top: 0,
                    bottom: 0,
                    zIndex: -1
                }
            },
            folder: {
                root: {
                    "--folder-bg": {
                        _light: "{colors.bg.subtle}",
                        _dark: "{colors.bg.muted}"
                    }
                },
                tabList: {
                    width: "100%",
                    paddingInline: 3,
                    gap: 1,
                    overflowClipMargin: "12px"
                },
                tab: {
                    zIndex: 1,
                    color: "{colors.fg.medium}",
                    borderTopLeftRadius: "l2",
                    borderTopRightRadius: "l2",
                    borderBottomLeftRadius: "none",
                    borderBottomRightRadius: "none",
                    "&:hover:not([data-selected]):not([data-disabled])": {
                        backgroundColor: "{colors.alpha.50}",
                        color: "{colors.fg}"
                    },
                    _selected: {
                        zIndex: 0,
                        color: "{colors.fg}"
                    }
                },
                tabIndicator: {
                    backgroundColor: "var(--folder-bg)",
                    borderTopLeftRadius: "l2",
                    borderTopRightRadius: "l2",
                    borderBottomLeftRadius: "none",
                    borderBottomRightRadius: "none",
                    top: 0,
                    bottom: 0,
                    zIndex: -1,
                    _before: {
                        content: '""',
                        position: "absolute",
                        bottom: 0,
                        left: "-10px",
                        width: "10px",
                        height: "10px",
                        pointerEvents: "none",
                        backgroundImage:
                            "radial-gradient(circle at 0 0, transparent 10px, var(--folder-bg) 10.5px)"
                    },
                    _after: {
                        content: '""',
                        position: "absolute",
                        bottom: 0,
                        right: "-10px",
                        width: "10px",
                        height: "10px",
                        pointerEvents: "none",
                        backgroundImage:
                            "radial-gradient(circle at 100% 0, transparent 10px, var(--folder-bg) 10.5px)"
                    }
                },
                tabPanels: {
                    backgroundColor: "var(--folder-bg)",
                    borderRadius: "l3",
                    padding: 4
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
                    borderLeftWidth: "1px",
                    borderRightWidth: 0
                },
                tab: {
                    width: "100%",
                    justifyContent: "flex-start"
                },
                tabIndicator: {
                    left: "-1px",
                    right: "auto",
                    height: "100%",
                    top: 0,
                    bottom: 0,
                    width: "2px"
                }
            }
        },
        {
            orientation: "horizontal",
            variant: "folder",
            css: {
                tabPanel: {
                    paddingTop: 0
                }
            }
        },
        {
            orientation: "vertical",
            variant: "folder",
            css: {
                root: {
                    width: "100%",
                    gap: 0
                },
                tabList: {
                    width: "fit-content",
                    overflow: "visible",
                    paddingInline: 0,
                    paddingBlock: 3
                },
                tab: {
                    width: "100%",
                    justifyContent: "flex-start",
                    borderTopLeftRadius: "l2",
                    borderBottomLeftRadius: "l2",
                    borderTopRightRadius: "none",
                    borderBottomRightRadius: "none"
                },
                tabIndicator: {
                    borderTopLeftRadius: "l2",
                    borderBottomLeftRadius: "l2",
                    borderTopRightRadius: "none",
                    borderBottomRightRadius: "none",
                    _before: {
                        top: "-10px",
                        bottom: "auto",
                        right: 0,
                        left: "auto",
                        backgroundImage:
                            "radial-gradient(circle at 0 0, transparent 10px, var(--folder-bg) 10.5px)"
                    },
                    _after: {
                        bottom: "-10px",
                        top: "auto",
                        right: 0,
                        left: "auto",
                        backgroundImage:
                            "radial-gradient(circle at 0 100%, transparent 10px, var(--folder-bg) 10.5px)"
                    }
                },
                tabPanels: {
                    flex: 1
                },
                tabPanel: {
                    paddingLeft: 0
                }
            }
        },
        {
            variant: "folder",
            size: "sm",
            css: {
                tab: {
                    paddingBlock: 1.5
                },
                tabPanels: {
                    padding: 3
                }
            }
        },
        {
            variant: "folder",
            size: "md",
            css: {
                tab: {
                    paddingBlock: 2
                },
                tabPanels: {
                    padding: 4
                }
            }
        },
        {
            variant: "folder",
            size: "lg",
            css: {
                tab: {
                    paddingBlock: 2.5
                },
                tabPanels: {
                    padding: 5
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
