import { getColorSchemes } from "@dreamy-ui/panda-preset";
import { defineSlotRecipe } from "@pandacss/dev";

type ColorSchemeStyle = ReturnType<NonNullable<Parameters<typeof getColorSchemes>[1]>>;

export const autocomplete = defineSlotRecipe({
    className: "autocomplete",
    description:
        "A searchable combobox with a filterable dropdown for picking one or more options from a list. The plain variant pads the dropdown and rounds each item; stretched removes inner padding so items span edge to edge; selectedItemBackgroundScheme controls the highlight color of the selected item.",
    jsx: [
        "Autocomplete.Root",
        "Autocomplete.Input",
        "Autocomplete.Content",
        "Autocomplete.VirtualContent",
        "Autocomplete.Item",
        "Autocomplete.Group",
        "Autocomplete.GroupLabel",
        "Autocomplete.Separator",
        "Autocomplete.ItemText",
        "Autocomplete.ItemIcon",
        "Autocomplete.ValueIcon",
        "Autocomplete.Status",
        "Autocomplete.Create",
        "Autocomplete.Empty",
        "Autocomplete.List",
        "Autocomplete.Arrow",
        "Autocomplete.Trigger",
        "Autocomplete.Clear",
        "Autocomplete.Label",
        "Autocomplete.Value",
        "Autocomplete.SelectAll",
        "Autocomplete.Chips",
        "Autocomplete.Chip",
        "Autocomplete.ChipRemove",
        "Autocomplete.ChipsOverflow"
    ],
    slots: [
        "root",
        "control",
        "icon",
        "input",
        "sheetDisplay",
        "indicatorGroup",
        "indicator",
        "clearButton",
        "content",
        "item",
        "itemIndicator",
        "noResults"
    ],
    base: {
        root: {
            display: "flex",
            flexDirection: "column",
            gap: "1.5",
            position: "relative",
            "& [data-slot='combobox-label']": {
                fontSize: "sm",
                fontWeight: "medium",
                color: "fg",
                userSelect: "none",
                _disabled: {
                    opacity: 0.4,
                    cursor: "not-allowed"
                }
            },
            "& [data-slot='combobox-chips']": {
                position: "relative",
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: "1.5",
                width: "full",
                minH: "var(--ac-control-h)",
                ps: "var(--ac-chips-ps)",
                pe: "var(--ac-pe)",
                py: "var(--ac-chips-py)",
                borderRadius: "l2",
                transitionProperty: "box-shadow, border-color, background",
                transitionDuration: "normal",
                transitionTimingFunction: "default",
                "&:has([data-slot='combobox-clear'])": {
                    pe: "var(--ac-pe-clear)"
                },
                "&[data-variant='outline'], &:not([data-variant])": {
                    bg: "transparent",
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
                    "&[data-invalid]": {
                        borderColor: "{colors.error} !important",
                        _focusWithin: {
                            boxShadow: "0 0 0 0.5px {colors.error} !important"
                        },
                        _hover: {
                            boxShadow: "0 0 0 0.5px {colors.error}",
                            borderColor: "{colors.error}"
                        }
                    }
                },
                "&[data-variant='filled']": {
                    bg: "{colors.alpha.50}",
                    borderWidth: "0",
                    borderColor: "transparent",
                    _hover: {
                        bg: "{colors.alpha.100}"
                    },
                    _focusWithin: {
                        boxShadow: "0 0 0 1.5px {colors.primary}"
                    },
                    "&[data-invalid]": {
                        boxShadow: "0 0 0 1px {colors.error} !important",
                        _focusWithin: {
                            boxShadow: "0 0 0 1.5px {colors.error} !important"
                        }
                    }
                },
                "&[data-variant='flushed']": {
                    borderRadius: 0,
                    bg: "transparent",
                    borderBottomWidth: "1px",
                    borderBottomStyle: "solid",
                    borderBottomColor: "{colors.border}",
                    _hover: {
                        borderBottomColor: "{colors.border.hover}"
                    },
                    _focusWithin: {
                        borderBottomColor: "{colors.primary}",
                        boxShadow: "0 0.5px 0 0 {colors.primary}"
                    },
                    "&[data-invalid]": {
                        borderBottomColor: "{colors.error} !important",
                        _focusWithin: {
                            boxShadow: "0 0.5px 0 0 {colors.error} !important"
                        }
                    }
                },
                "&[data-variant='filledOutline']": {
                    borderWidth: "2px",
                    borderStyle: "solid",
                    bg: "{colors.alpha.50}",
                    borderColor: "{colors.border}",
                    _hover: {
                        borderColor: "{colors.border.hover}",
                        bg: "{colors.alpha.100}"
                    },
                    _focusWithin: {
                        boxShadow: "0 0 0 0.5px {colors.primary}",
                        borderColor: "{colors.primary}",
                        _hover: {
                            boxShadow: "0 0 0 0.5px {colors.primary}",
                            borderColor: "{colors.primary}"
                        }
                    },
                    "&[data-invalid]": {
                        borderColor: "{colors.error} !important",
                        _focusWithin: {
                            boxShadow: "0 0 0 0.5px {colors.error} !important"
                        }
                    }
                },
                "&[data-disabled]": {
                    opacity: 0.4,
                    cursor: "not-allowed"
                },
                "& [data-slot='combobox-input']": {
                    border: "none",
                    bg: "transparent",
                    boxShadow: "none",
                    outline: "none",
                    width: "full",
                    minW: "16",
                    minH: "var(--ac-chip-h)",
                    height: "var(--ac-chip-h)",
                    fontSize: "var(--ac-input-fs)",
                    color: "fg",
                    px: "1",
                    py: "0",
                    _placeholder: {
                        color: "fg.medium"
                    },
                    _disabled: {
                        cursor: "not-allowed"
                    }
                }
            },
            "& [data-slot='combobox-chip']": {
                display: "inline-flex",
                alignItems: "center",
                gap: "1",
                h: "var(--ac-chip-h)",
                ps: "2",
                pe: "1",
                fontSize: "xs",
                fontWeight: "medium",
                lineHeight: "1",
                borderRadius: "l1",
                bg: "alpha.100",
                borderWidth: "1px",
                borderStyle: "solid",
                borderColor: "{colors.border}",
                color: "fg",
                userSelect: "none",
                maxW: "full",
                outline: "none",
                transition: "border-color {durations.fast}, background {durations.fast}",
                "&:focus-visible": {
                    borderColor: "{colors.primary}",
                    boxShadow: "0 0 0 0.5px {colors.primary}"
                },
                "&[data-disabled]": {
                    opacity: 0.6
                },
                "&[hidden]": {
                    display: "none"
                }
            },
            "& [data-slot='combobox-chip-remove']": {
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                w: "4",
                h: "4",
                borderRadius: "l1",
                cursor: "pointer",
                color: "fg.medium",
                flexShrink: 0,
                transition: "background {durations.fast}, color {durations.fast}",
                _hover: {
                    color: "fg",
                    bg: "alpha.200"
                },
                _disabled: {
                    cursor: "not-allowed",
                    opacity: 0.4
                }
            },
            "& [data-slot='combobox-chips-overflow']": {
                display: "inline-flex",
                alignItems: "center",
                h: "var(--ac-chip-h)",
                px: "2",
                borderRadius: "l1",
                bg: "alpha.50",
                borderWidth: "1px",
                borderStyle: "solid",
                borderColor: "{colors.border}",
                fontSize: "xs",
                fontWeight: "medium",
                color: "fg.medium",
                whiteSpace: "nowrap",
                "&[hidden]": {
                    display: "none"
                }
            },
            "& [data-slot='combobox-value-icon']": {
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                color: "fg.medium"
            },
            "& [data-slot='combobox-trigger']": {
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                color: "fg.medium",
                _disabled: {
                    cursor: "not-allowed",
                    opacity: 0.4
                }
            },
            "& [data-slot='combobox-clear']": {
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                color: "fg.medium",
                _hover: {
                    color: "fg"
                },
                _disabled: {
                    cursor: "not-allowed",
                    opacity: 0.4
                }
            }
        },
        control: {
            position: "relative",
            display: "flex",
            alignItems: "stretch",
            width: "full",
            "& [data-slot='combobox-input']": {
                pe: "var(--ac-pe)"
            },
            "&:has([data-slot='combobox-clear']) [data-slot='combobox-input']": {
                pe: "var(--ac-pe-clear)"
            },
            "&[data-has-icon] [data-slot='combobox-input'], &[data-has-icon] [data-part='sheet-display']":
                {
                    ps: "calc(var(--ac-px) * 1.5 + 1.125rem)"
                },
            "&:has([data-slot='combobox-input']) [data-part='sheet-display']": {
                display: "none"
            },
            "&[data-in-chips]": {
                position: "static",
                flex: "1 1 4rem",
                minW: "16",
                width: "auto",
                alignItems: "center",
                "& [data-slot='combobox-input']": {
                    pe: "1"
                },
                "&:has([data-slot='combobox-clear']) [data-slot='combobox-input']": {
                    pe: "1"
                },
                "& [data-part='sheet-display']": {
                    h: "var(--ac-chip-h)",
                    minH: "var(--ac-chip-h)",
                    px: "1",
                    py: "0",
                    pe: "1",
                    border: "none",
                    bg: "transparent",
                    boxShadow: "none",
                    fontSize: "var(--ac-input-fs)"
                }
            }
        },
        icon: {
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            pos: "absolute",
            left: "0",
            top: "0",
            bottom: "0",
            px: "var(--ac-px)",
            color: "fg.medium",
            pointerEvents: "none",
            zIndex: 1
        },
        input: {
            flex: 1,
            minW: "0"
        },
        sheetDisplay: {
            display: "flex",
            alignItems: "center",
            flex: "1",
            minW: "0",
            width: "full",
            overflow: "hidden",
            whiteSpace: "nowrap",
            textOverflow: "ellipsis",
            pe: "var(--ac-pe)",
            cursor: "pointer",
            userSelect: "none",
            "& [data-placeholder]": {
                color: "fg.medium"
            }
        },
        indicatorGroup: {
            display: "flex",
            alignItems: "center",
            gap: "1",
            pos: "absolute",
            right: "0",
            top: "0",
            bottom: "0",
            pe: "var(--ac-px)",
            pointerEvents: "none",
            "& [data-slot='combobox-trigger']": {
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                pointerEvents: "auto",
                cursor: "pointer"
            }
        },
        indicator: {
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: {
                base: "fg.medium",
                _disabled: "fg.disabled"
            },
            transition: "transform {durations.normal} {easings.easeInOut}",
            transform: "rotate(0deg)",
            "[data-slot='combobox-trigger'][data-open] &": {
                transform: "rotate(180deg)"
            }
        },
        clearButton: {
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "fg.medium",
            cursor: "pointer",
            isolation: "isolate",
            pointerEvents: "auto",
            borderRadius: "l1",
            transition: "color {durations.normal} {easings.easeInOut}, background {durations.fast}",
            _hover: {
                color: "fg",
                bg: "alpha.100"
            },
            _disabled: {
                color: "fg.disabled"
            }
        },
        content: {
            display: "flex",
            flexDirection: "column",
            boxSizing: "border-box",
            outline: 0,
            maxW: "100vw",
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
                position: "relative",
                inset: "auto",
                margin: "0 !important",
                boxSizing: "border-box",
                width: "100% !important",
                maxW: "100% !important",
                minW: "0 !important",
                height: "65dvh",
                minH: "50dvh",
                maxH: "85dvh",
                borderRadius: "0 !important",
                borderTopLeftRadius: "{radii.l3} !important",
                borderTopRightRadius: "{radii.l3} !important",
                borderLeftWidth: "0",
                borderRightWidth: "0",
                borderBottomWidth: "0",
                px: "0 !important",
                pt: "0 !important",
                pb: "calc(env(safe-area-inset-bottom, 0px) + 0.75rem) !important",
                overflow: "hidden",
                boxShadow: "lg",
                "&::before": {
                    content: '""',
                    display: "block",
                    width: "9",
                    height: "1",
                    borderRadius: "full",
                    bg: "alpha.300",
                    mx: "auto",
                    mt: "2.5",
                    mb: "1.5",
                    flexShrink: 0
                },
                "& [data-slot='combobox-header']": {
                    display: "flex",
                    alignItems: "center",
                    width: "full",
                    maxW: "100%",
                    minW: "0",
                    boxSizing: "border-box",
                    px: "4",
                    pt: "1.5",
                    pb: "3",
                    borderBottomWidth: "1px",
                    borderBottomStyle: "solid",
                    borderBottomColor: "{colors.border}",
                    flexShrink: 0
                },
                "& [data-slot='combobox-header'] [data-slot='combobox-input']": {
                    width: "full",
                    maxW: "100% !important",
                    flex: "1",
                    minW: "0 !important",
                    boxSizing: "border-box",
                    pe: "var(--ac-px, {spacing.3})"
                },
                "& [data-slot='combobox-list']": {
                    px: "3",
                    py: "2",
                    gap: "0.5"
                },
                "& [data-slot='combobox-item']": {
                    py: "2 !important",
                    px: "3 !important",
                    pe: "9 !important",
                    minH: "10",
                    flexShrink: 0
                },
                "& [data-slot='combobox-item-indicator']": {
                    right: "3 !important"
                },
                "& [data-slot='combobox-create']": {
                    py: "2 !important",
                    px: "3 !important",
                    minH: "10",
                    flexShrink: 0
                }
            },
            "& [data-slot='combobox-list']": {
                display: "flex",
                flexDirection: "column",
                width: "full",
                maxW: "100%",
                minW: "0",
                boxSizing: "border-box",
                overflowY: "auto",
                overflowX: "hidden",
                flex: "1",
                minH: "0"
            },
            "& [data-slot='combobox-group']": {
                display: "flex",
                flexDirection: "column"
            },
            "& [data-slot='combobox-group-label']": {
                px: "2",
                py: "1",
                fontSize: "xs",
                fontWeight: "semibold",
                color: "fg.medium",
                userSelect: "none"
            },
            "& [data-slot='combobox-separator']": {
                my: "1",
                height: "1px",
                bg: "{colors.border}"
            },
            "& [data-slot='combobox-empty']": {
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
            "& [data-slot='combobox-status']": {
                px: "2.5",
                py: "1.5",
                borderTopWidth: "1px",
                borderTopStyle: "solid",
                borderTopColor: "{colors.border}",
                fontSize: "xs",
                color: "fg.medium"
            },
            "& [data-slot='combobox-select-all']": {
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
            "& [data-slot='combobox-create']": {
                position: "relative",
                userSelect: "none",
                display: "flex",
                alignItems: "center",
                gap: "2.5",
                px: "2",
                py: "1.5",
                mt: "1",
                borderRadius: "l1",
                cursor: "pointer",
                fontSize: "sm",
                color: "fg",
                outline: "none",
                transition: "background {durations.fast} {easings.easeInOut}",
                "& [data-part='create-icon']": {
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    w: "5",
                    h: "5",
                    borderRadius: "l1",
                    bg: "primary/12",
                    color: "primary",
                    flexShrink: 0,
                    transition: "background {durations.fast}, color {durations.fast}"
                },
                "& [data-part='create-label']": {
                    flex: "1",
                    minW: "0",
                    fontWeight: "medium",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap"
                },
                "& [data-part='create-hint']": {
                    fontSize: "xs",
                    fontWeight: "medium",
                    color: "fg.medium",
                    px: "1.5",
                    py: "0.5",
                    borderRadius: "l1",
                    bg: "alpha.100",
                    flexShrink: 0
                },
                "& [data-part='create-error']": {
                    fontSize: "xs",
                    color: "error",
                    flexShrink: 0
                },
                "&[data-highlighted], &:hover": {
                    bg: "alpha.50",
                    "& [data-part='create-icon']": {
                        bg: "primary",
                        color: "primary.fg"
                    }
                },
                "&[data-pending]": {
                    opacity: 0.7,
                    cursor: "wait",
                    "& [data-part='create-icon'] svg": {
                        animation: "spin 1s linear infinite"
                    }
                }
            },
            "& [data-slot='combobox-arrow']": {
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
            flexShrink: 0,
            boxSizing: "border-box",
            minW: "0",
            maxW: "100%",
            textAlign: "start",
            width: "full",
            outline: "none",
            "& [data-slot='combobox-item-text']": {
                flex: "1",
                minW: "0",
                overflowWrap: "break-word",
                "& mark": {
                    bg: "primary/20",
                    color: "inherit",
                    borderRadius: "xs",
                    fontWeight: "semibold"
                }
            },
            "& [data-slot='combobox-item-icon']": {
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
            _hover: {
                "&:not([data-selected])": {
                    bg: "alpha.50"
                }
            },
            "&[data-focused], &[data-highlighted]": {
                bg: "alpha.50"
            },
            "&[data-selected]": {
                bg: "var(--selected-item-background)",
                color: "var(--selected-item-color)"
            },
            _disabled: {
                pointerEvents: "none",
                opacity: "0.5"
            }
        },
        itemIndicator: {
            position: "absolute"
        },
        noResults: {
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "fg.medium",
            textAlign: "center",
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
                    py: "1",
                    "& [data-slot='combobox-create']": {
                        borderRadius: "0",
                        px: "3"
                    }
                },
                item: {
                    borderRadius: "0"
                }
            }
        },
        size: {
            xs: {
                root: {
                    "--ac-px": "{spacing.2}",
                    "--ac-pe": "{spacing.7}",
                    "--ac-pe-clear": "{spacing.12}",
                    "--ac-control-h": "{sizes.8}",
                    "--ac-chip-h": "{sizes.5}",
                    "--ac-chips-ps": "{spacing.1.5}",
                    "--ac-chips-py": "5px",
                    "--ac-input-fs": "{fontSizes.xs}"
                },
                content: { textStyle: "xs" },
                item: { minH: "8", py: "1", px: "2" },
                itemIndicator: { right: "2" },
                indicator: { width: "3.5", height: "3.5" },
                clearButton: {
                    p: 1,
                    "& svg": { width: "3.5", height: "3.5" }
                }
            },
            sm: {
                root: {
                    "--ac-px": "{spacing.2.5}",
                    "--ac-pe": "{spacing.8}",
                    "--ac-pe-clear": "{spacing.12}",
                    "--ac-control-h": "{sizes.8}",
                    "--ac-chip-h": "{sizes.5}",
                    "--ac-chips-ps": "{spacing.1.5}",
                    "--ac-chips-py": "5px",
                    "--ac-input-fs": "{fontSizes.xs}"
                },
                content: { textStyle: "sm" },
                indicator: { width: "4", height: "4" },
                item: { minH: "8", py: "1", px: "1.5" },
                itemIndicator: { right: "1.5" },
                clearButton: {
                    p: 1,
                    "& svg": { width: "3.5", height: "3.5" }
                }
            },
            md: {
                root: {
                    "--ac-px": "{spacing.3}",
                    "--ac-pe": "{spacing.9}",
                    "--ac-pe-clear": "{spacing.14}",
                    "--ac-control-h": "{sizes.9}",
                    "--ac-chip-h": "{sizes.6}",
                    "--ac-chips-ps": "{spacing.2}",
                    "--ac-chips-py": "5px",
                    "--ac-input-fs": "{fontSizes.md}"
                },
                content: { textStyle: "sm" },
                item: { minH: "9", py: "1.5", px: "2" },
                itemIndicator: { right: "2" },
                indicator: { width: "4", height: "4" },
                clearButton: {
                    p: 1,
                    "& svg": { width: "4", height: "4" }
                }
            },
            lg: {
                root: {
                    "--ac-px": "{spacing.4}",
                    "--ac-pe": "{spacing.10}",
                    "--ac-pe-clear": "{spacing.16}",
                    "--ac-control-h": "{sizes.10}",
                    "--ac-chip-h": "{sizes.7}",
                    "--ac-chips-ps": "{spacing.2.5}",
                    "--ac-chips-py": "5px",
                    "--ac-input-fs": "{fontSizes.lg}"
                },
                content: { textStyle: "md" },
                item: { minH: "10", py: "2", px: "3" },
                itemIndicator: { right: "3" },
                indicator: { width: "5", height: "5" },
                clearButton: {
                    p: 1.5,
                    "& svg": { width: "5", height: "5" }
                }
            },
            xl: {
                root: {
                    "--ac-px": "{spacing.4}",
                    "--ac-pe": "{spacing.11}",
                    "--ac-pe-clear": "{spacing.16}",
                    "--ac-control-h": "{sizes.11}",
                    "--ac-chip-h": "{sizes.7}",
                    "--ac-chips-ps": "{spacing.2.5}",
                    "--ac-chips-py": "7px",
                    "--ac-input-fs": "{fontSizes.lg}"
                },
                content: { textStyle: "md" },
                item: { minH: "10", py: "2", px: "3" },
                itemIndicator: { right: "3" },
                indicator: { width: "5", height: "5" },
                clearButton: {
                    p: 1.5,
                    "& svg": { width: "5", height: "5" }
                }
            },
            "2xl": {
                root: {
                    "--ac-px": "{spacing.5}",
                    "--ac-pe": "{spacing.12}",
                    "--ac-pe-clear": "{spacing.20}",
                    "--ac-control-h": "{sizes.12}",
                    "--ac-chip-h": "{sizes.8}",
                    "--ac-chips-ps": "{spacing.3}",
                    "--ac-chips-py": "7px",
                    "--ac-input-fs": "{fontSizes.xl}"
                },
                content: { textStyle: "lg" },
                item: { minH: "11", py: "2.5", px: "3.5" },
                itemIndicator: { right: "3.5" },
                indicator: { width: "5.5", height: "5.5" },
                clearButton: {
                    p: 2,
                    "& svg": { width: "5.5", height: "5.5" }
                }
            }
        },
        selectedItemBackgroundScheme: getColorSchemes(
            "--selected-item-background",
            (scheme) => {
                return {
                    "--selected-item-color":
                        scheme === "primary"
                            ? "{colors.primary.fg}"
                            : scheme === "secondary"
                              ? "{colors.secondary.fg}"
                              : scheme === "success" || scheme === "warning" || scheme === "info"
                                ? "color-mix(in srgb, black 87%, transparent)"
                                : scheme === "none"
                                  ? "{colors.bg}"
                                  : "color-mix(in srgb, white 87%, transparent)"
                } as ColorSchemeStyle;
            },
            "content"
        )
    },
    defaultVariants: {
        size: "md",
        variant: "plain",
        selectedItemBackgroundScheme: "primary"
    }
});
