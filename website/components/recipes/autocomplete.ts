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
        "Autocomplete.Item"
    ],
    slots: [
        "root",
        "control",
        "icon",
        "input",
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
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: "1.5",
                px: "2",
                py: "1.5",
                minH: "9",
                borderWidth: "1px",
                borderStyle: "solid",
                borderColor: "{colors.border}",
                borderRadius: "l2",
                bg: "transparent",
                "&:focus-within": {
                    borderColor: "{colors.border.hover}"
                },
                "& [data-slot='control']": {
                    flex: "1",
                    minW: "24",
                    width: "auto"
                },
                "& [data-slot='combobox-input']": {
                    border: "none",
                    bg: "transparent",
                    boxShadow: "none",
                    minH: "6",
                    height: "6",
                    px: "1",
                    py: "0"
                }
            },
            "& [data-slot='combobox-chip']": {
                display: "inline-flex",
                alignItems: "center",
                gap: "1",
                px: "2",
                py: "0.5",
                fontSize: "xs",
                fontWeight: "medium",
                borderRadius: "l1",
                bg: "alpha.100",
                color: "fg",
                userSelect: "none"
            },
            "& [data-slot='combobox-chip-remove']": {
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                color: "fg.medium",
                borderRadius: "full",
                _hover: {
                    color: "fg"
                },
                _disabled: {
                    cursor: "not-allowed",
                    opacity: 0.4
                }
            },
            "& [data-slot='combobox-chips-overflow']": {
                fontSize: "xs",
                color: "fg.medium",
                px: "1"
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
            width: "full"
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
            flex: 1
        },
        indicatorGroup: {
            display: "flex",
            alignItems: "center",
            gap: "1",
            pos: "absolute",
            right: "0",
            top: "0",
            bottom: "0",
            px: "var(--ac-px)",
            pointerEvents: "none"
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
            "[data-open] &": {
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
                width: "full",
                maxW: "full",
                maxH: "85vh",
                borderRadius: "0 !important",
                borderTopRadius: "l3 !important",
                pt: "3",
                pb: "calc(env(safe-area-inset-bottom, 0px) + 1rem)",
                boxShadow: "lg"
            },
            "& [data-slot='combobox-list']": {
                display: "flex",
                flexDirection: "column",
                overflowY: "auto",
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
                gap: "2",
                px: "2",
                py: "1.5",
                borderRadius: "l1",
                cursor: "pointer",
                fontSize: "sm",
                color: "fg",
                outline: "none",
                "&[data-highlighted]": {
                    bg: "alpha.50"
                },
                "&[data-pending]": {
                    opacity: 0.7,
                    cursor: "wait"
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
            flex: "1",
            textAlign: "start",
            width: "full",
            outline: "none",
            "& [data-slot='combobox-item-text']": {
                flex: "1",
                minW: "0",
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
                    py: "1"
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
                    "--ac-pe": "{spacing.7}"
                },
                content: { textStyle: "xs" },
                item: { py: "1", px: "2" },
                itemIndicator: { right: "2" },
                indicator: { width: "3.5", height: "3.5" },
                clearButton: {
                    p: 1.5,
                    "& svg": { width: "3.5", height: "3.5" }
                }
            },
            sm: {
                root: {
                    "--ac-px": "{spacing.2.5}",
                    "--ac-pe": "{spacing.8}"
                },
                content: { textStyle: "sm" },
                indicator: { width: "4", height: "4" },
                item: { py: "1", px: "1.5" },
                itemIndicator: { right: "1.5" },
                clearButton: {
                    p: 1.5,
                    "& svg": { width: "3.5", height: "3.5" }
                }
            },
            md: {
                root: {
                    "--ac-px": "{spacing.3}",
                    "--ac-pe": "{spacing.10}"
                },
                content: { textStyle: "sm" },
                item: { py: "1.5", px: "2" },
                itemIndicator: { right: "2" },
                indicator: { width: "4", height: "4" },
                clearButton: {
                    p: 2,
                    "& svg": { width: "4", height: "4" }
                }
            },
            lg: {
                root: {
                    "--ac-px": "{spacing.4}",
                    "--ac-pe": "{spacing.12}"
                },
                content: { textStyle: "md" },
                item: { py: "2", px: "3" },
                itemIndicator: { right: "3" },
                indicator: { width: "5", height: "5" },
                clearButton: {
                    p: 2.5,
                    "& svg": { width: "5", height: "5" }
                }
            },
            xl: {
                root: {
                    "--ac-px": "{spacing.4}",
                    "--ac-pe": "{spacing.12}"
                },
                content: { textStyle: "md" },
                item: { py: "2", px: "3" },
                itemIndicator: { right: "3" },
                indicator: { width: "5", height: "5" },
                clearButton: {
                    p: 2.5,
                    "& svg": { width: "5", height: "5" }
                }
            },
            "2xl": {
                root: {
                    "--ac-px": "{spacing.5}",
                    "--ac-pe": "{spacing.14}"
                },
                content: { textStyle: "lg" },
                item: { py: "2.5", px: "3.5" },
                itemIndicator: { right: "3.5" },
                indicator: { width: "5.5", height: "5.5" },
                clearButton: {
                    p: 3,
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
                                  ? "colors.bg"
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
