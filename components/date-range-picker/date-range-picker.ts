import { mapJsx } from "@dreamy-ui/panda-preset";
import { defineSlotRecipe } from "@pandacss/dev";

export const dateRangePicker = defineSlotRecipe({
    className: "date-range-picker",
    description:
        "A date range picker with dual calendars, presets, and in-range highlighting for selecting start and end dates. Selected days use a solid primary fill, in-range days use primary/15, and today gets a primary border — only size affects spacing.",
    slots: [
        "root",
        "trigger",
        "popover",
        "calendar",
        "calendarHeader",
        "calendarTitle",
        "calendarNav",
        "calendarNavButton",
        "calendarGrid",
        "calendarGridHeader",
        "calendarGridHeaderCell",
        "calendarGridBody",
        "calendarCell",
        "calendarCellButton",
        "rangePreset",
        "rangePresetButton",
        "footer",
        "footerButton"
    ],
    jsx: mapJsx("DateRangePicker", [
        "Root",
        "Trigger",
        "Input",
        "PopoverContent",
        "Content",
        "Calendar",
        "CalendarHeader",
        "CalendarTitle",
        "CalendarNav",
        "CalendarNavButton",
        "CalendarGrid",
        "CalendarGridHeader",
        "CalendarGridHeaderCell",
        "CalendarGridBody",
        "CalendarCell",
        "CalendarCellButton",
        "RangePreset",
        "RangePresetButton",
        "Footer",
        "FooterButton"
    ]),
    base: {
        root: {
            display: "flex",
            flexDirection: "column",
            gap: 2
        },
        trigger: {
            width: "full"
        },
        popover: {
            width: "fit-content",
            maxWidth: "none",
            "&[data-months]": {
                width: "fit-content!"
            },
            "& [data-slot='calendar-heading']": {
                fontSize: "sm",
                fontWeight: "semibold",
                color: "fg"
            },
            "& [data-slot='calendar-month-select'], & [data-slot='calendar-year-select']": {
                borderRadius: "l2",
                borderWidth: "1px",
                borderStyle: "solid",
                borderColor: "border",
                backgroundColor: "transparent",
                color: "fg",
                fontSize: "xs",
                fontWeight: "medium",
                px: 2,
                py: 1,
                cursor: "pointer",
                outline: "none",
                _focusVisible: {
                    borderColor: "primary"
                },
                _disabled: {
                    opacity: 0.4,
                    cursor: "not-allowed"
                }
            },
            "& [data-slot='date-range-picker-clear']": {
                "&[data-empty]": {
                    opacity: 0.5
                }
            }
        },
        calendar: {
            display: "flex",
            flexDirection: "column",
            gap: 4,
            p: 4,
            "& [data-slot='calendar-grids']": {
                display: "flex",
                flexDirection: "row",
                alignItems: "flex-start",
                gap: 4
            },
            "& [data-slot='calendar-grid']": {
                display: "grid",
                gridTemplateColumns: "repeat(7, 1fr)",
                gap: 0.5,
                width: "full",
                borderCollapse: "collapse"
            },
            "&[data-months] [data-slot='calendar-grid']": {
                minWidth: "60"
            },
            "& [data-slot='calendar-grid'] thead, & [data-slot='calendar-grid'] tbody, & [data-slot='calendar-weekdays'], & [data-slot='calendar-week']": {
                display: "contents"
            },
            "& [data-slot='calendar-weekday']": {
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "xs",
                fontWeight: "medium",
                color: "fg.medium",
                py: 2
            },
            "& [data-slot='calendar-day']": {
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: "full",
                aspectRatio: "1 / 1",
                borderRadius: "l2",
                borderWidth: "1px",
                borderStyle: "solid",
                borderColor: "transparent",
                backgroundColor: "transparent",
                cursor: "pointer",
                fontSize: "sm",
                padding: 0,
                minWidth: 0,
                transition: "all",
                transitionDuration: "fast",
                userSelect: "none",
                _hover: {
                    backgroundColor: "alpha.100"
                },
                _disabled: {
                    opacity: 0.4,
                    cursor: "not-allowed"
                },
                "&[data-unavailable]": {
                    opacity: 0.4,
                    textDecoration: "line-through",
                    cursor: "not-allowed",
                    _hover: {
                        backgroundColor: "transparent"
                    }
                },
                "&[data-today]": {
                    borderColor: "primary",
                    fontWeight: "semibold"
                },
                "&[data-outside-month], &[data-outside]": {
                    opacity: 0.4
                },
                "&[data-preview]": {
                    backgroundColor: "primary/15",
                    color: "fg"
                },
                "&[data-selected]": {
                    backgroundColor: "primary",
                    color: "primary.fg",
                    borderColor: "primary",
                    _hover: {
                        backgroundColor: "primary.hover",
                        borderColor: "primary.hover"
                    }
                },
                "&[data-range-middle]": {
                    backgroundColor: "primary/15",
                    color: "fg",
                    borderColor: "transparent",
                    borderRadius: "none",
                    _hover: {
                        backgroundColor: "primary/25",
                        borderColor: "transparent"
                    }
                },
                "&[data-range-start]": {
                    backgroundColor: "primary",
                    color: "primary.fg",
                    borderColor: "primary",
                    borderStartRadius: "l2",
                    borderEndRadius: "none"
                },
                "&[data-range-end]": {
                    backgroundColor: "primary",
                    color: "primary.fg",
                    borderColor: "primary",
                    borderStartRadius: "none",
                    borderEndRadius: "l2"
                },
                "&[data-range-start][data-range-end]": {
                    borderRadius: "l2"
                }
            },
            "[data-readonly] & [data-slot='calendar-day'], &[data-readonly] [data-slot='calendar-day']": {
                cursor: "default"
            }
        },
        calendarHeader: {
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2
        },
        calendarTitle: {
            fontWeight: "semibold",
            fontSize: "md"
        },
        calendarNav: {
            display: "flex",
            alignItems: "center",
            gap: 1
        },
        calendarNavButton: {
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "l2",
            borderWidth: "1px",
            borderStyle: "solid",
            borderColor: "transparent",
            backgroundColor: "transparent",
            cursor: "pointer",
            transition: "all",
            transitionDuration: "normal",
            _hover: {
                backgroundColor: "alpha.100"
            },
            _disabled: {
                opacity: 0.4,
                cursor: "not-allowed"
            }
        },
        calendarGrid: {
            display: "grid",
            gridTemplateColumns: "repeat(7, 1fr)",
            gap: 1
        },
        calendarGridHeader: {
            display: "contents"
        },
        calendarGridHeaderCell: {
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "xs",
            fontWeight: "medium",
            color: "fg.muted",
            py: 2
        },
        calendarGridBody: {
            display: "contents"
        },
        calendarCell: {
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
        },
        calendarCellButton: {
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "full",
            aspectRatio: "1/1",
            borderRadius: "l2",
            borderWidth: "1px",
            borderStyle: "solid",
            borderColor: "transparent",
            backgroundColor: "transparent",
            cursor: "pointer",
            fontSize: "sm",
            transition: "all",
            transitionDuration: "normal",
            _hover: {
                backgroundColor: "alpha.100"
            },
            _disabled: {
                opacity: 0.4,
                cursor: "not-allowed"
            },
            "&[data-unavailable]": {
                opacity: 0.4,
                textDecoration: "line-through",
                cursor: "not-allowed"
            },
            "&[data-preview]": {
                backgroundColor: "primary/15",
                color: "fg"
            },
            "&[data-selected]": {
                backgroundColor: "primary",
                color: "primary.fg",
                borderColor: "primary",
                _hover: {
                    backgroundColor: "primary.hover",
                    borderColor: "primary.hover"
                }
            },
            "&[data-range-middle]": {
                backgroundColor: "primary/15",
                color: "fg",
                borderColor: "transparent"
            },
            "&[data-range-start]": {
                borderStartRadius: "l2",
                borderEndRadius: "none"
            },
            "&[data-range-end]": {
                borderStartRadius: "none",
                borderEndRadius: "l2"
            },
            "&[data-today]": {
                borderColor: "primary",
                fontWeight: "semibold"
            },
            "&[data-outside-month], &[data-outside]": {
                opacity: 0.4
            }
        },
        rangePreset: {
            display: "flex",
            flexDirection: "column",
            gap: 2,
            p: 4,
            borderBottomWidth: "1px",
            borderBottomStyle: "solid",
            borderBottomColor: "border"
        },
        rangePresetButton: {
            width: "full",
            justifyContent: "flex-start",
            textAlign: "left"
        },
        footer: {
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: 2,
            p: 4,
            borderTopWidth: "1px",
            borderTopStyle: "solid",
            borderTopColor: "border"
        },
        footerButton: {}
    },
    variants: {
        size: {
            sm: {
                calendar: {
                    p: 3,
                    "&[data-months] [data-slot='calendar-grid']": {
                        minWidth: "52"
                    },
                    "& [data-slot='calendar-day']": {
                        fontSize: "xs"
                    }
                },
                calendarTitle: {
                    fontSize: "sm"
                },
                calendarNavButton: {
                    width: 7,
                    height: 7
                },
                calendarCellButton: {
                    fontSize: "xs"
                },
                rangePreset: {
                    p: 3
                },
                footer: {
                    p: 3
                }
            },
            md: {
                calendar: {
                    p: 4,
                    "&[data-months] [data-slot='calendar-grid']": {
                        minWidth: "60"
                    },
                    "& [data-slot='calendar-day']": {
                        fontSize: "sm"
                    }
                },
                calendarTitle: {
                    fontSize: "md"
                },
                calendarNavButton: {
                    width: 8,
                    height: 8
                },
                calendarCellButton: {
                    fontSize: "sm"
                },
                rangePreset: {
                    p: 4
                },
                footer: {
                    p: 4
                }
            },
            lg: {
                calendar: {
                    p: 5,
                    "&[data-months] [data-slot='calendar-grid']": {
                        minWidth: "68"
                    },
                    "& [data-slot='calendar-day']": {
                        fontSize: "md"
                    }
                },
                calendarTitle: {
                    fontSize: "lg"
                },
                calendarNavButton: {
                    width: 9,
                    height: 9
                },
                calendarCellButton: {
                    fontSize: "md"
                },
                rangePreset: {
                    p: 5
                },
                footer: {
                    p: 5
                }
            }
        }
    },
    defaultVariants: {
        size: "md"
    }
});
