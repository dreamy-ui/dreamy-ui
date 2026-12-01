import { mapJsx } from "@dreamy-ui/panda-preset";
import { defineSlotRecipe } from "@pandacss/dev";

export const datePicker = defineSlotRecipe({
    className: "date-picker",
    description:
        "A calendar popover for selecting a single date from a monthly grid. Base styling uses circular day cells with primary fill for selected days and a subtle highlight for today — only size changes popover width and padding.",
    slots: [
        "root",
        "trigger",
        "control",
        "nav",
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
        "selectionGrid",
        "footer",
        "footerButton",
        "calendarIcon"
    ],
    jsx: mapJsx("DatePicker", [
        "Root",
        "Trigger",
        "Input",
        "Control",
        "DateInput",
        "TodayButton",
        "Nav",
        "Content",
        "Header",
        "Previous",
        "Next",
        "Heading",
        "MonthSelect",
        "YearSelect",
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
        "SelectionGrid",
        "Footer",
        "FooterButton",
        "CancelButton",
        "ApplyButton",
        "Clear",
        "Preset",
        "AIO"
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
        calendarIcon: {
            stroke: "fg.medium"
        },
        control: {
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: 2,
            width: "full",
            "& > input": {
                width: "full"
            }
        },
        nav: {
            display: "flex",
            flexDirection: "row",
            gap: 1,
            w: "full",
            "& > button": {
                flex: 1
            }
        },
        popover: {
            "&[data-months]": {
                width: "fit-content!",
                maxWidth: "none"
            },
            "& [data-slot='calendar-heading']": {
                fontSize: "sm",
                fontWeight: "medium",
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
            "& [data-slot='date-picker-clear']": {
                "&[data-empty]": {
                    opacity: 0.5
                }
            },
            "& [data-slot='date-picker-preset']": {
                "&[data-selected]": {
                    backgroundColor: "primary",
                    color: "primary.fg",
                    borderColor: "primary"
                }
            }
        },
        calendar: {
            display: "flex",
            flexDirection: "column",
            gap: 4,
            "& [data-slot='calendar-grids']": {
                display: "flex",
                flexDirection: "row",
                alignItems: "flex-start",
                gap: 4
            },
            "& [data-slot='calendar-grid']": {
                display: "grid",
                gridTemplateColumns: "repeat(7, 1fr)",
                gap: 0,
                width: "full",
                borderCollapse: "collapse"
            },
            "& [data-slot='calendar-grid'] thead, & [data-slot='calendar-grid'] tbody, & [data-slot='calendar-weekdays'], & [data-slot='calendar-week']": {
                display: "contents"
            },
            "& [data-slot='calendar-weekday']": {
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                fontSize: "xs",
                fontWeight: "medium",
                width: "full",
                color: "fg.medium",
                py: 2
            },
            "& [data-slot='calendar-day']": {
                position: "relative",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: "full",
                aspectRatio: "1 / 1",
                borderRadius: "full",
                borderWidth: "1px",
                borderStyle: "solid",
                borderColor: "transparent",
                backgroundColor: "transparent",
                cursor: "pointer",
                fontSize: "sm",
                padding: 0,
                minWidth: 0,
                transition: "all",
                isolation: "isolate",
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
                    borderColor: "alpha.100",
                    backgroundColor: "alpha.100",
                    color: "fg"
                },
                "&[data-outside-month], &[data-outside]": {
                    opacity: 0.4
                },
                "&[data-selected]": {
                    color: "primary.fg!",
                    _hover: {
                        backgroundColor: "primary.hover!",
                        borderColor: "primary.hover!"
                    }
                },
                "& [data-part='indicator']": {
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: "primary",
                    borderRadius: "full",
                    zIndex: -1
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
            w: "full",
            gap: 2
        },
        calendarTitle: {
            fontSize: "sm",
            fontWeight: "medium",
            color: "fg.medium"
        },
        calendarNav: {
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            w: "full",
            gap: 2
        },
        calendarNavButton: {
            color: "fg.medium"
        },
        calendarGrid: {
            display: "grid",
            gridTemplateColumns: "repeat(7, 1fr)",
            gap: 0
        },
        calendarGridHeader: {
            display: "contents"
        },
        calendarGridHeaderCell: {
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            fontSize: "xs",
            fontWeight: "medium",
            width: "full",
            color: "fg.medium",
            py: 2
        },
        calendarGridBody: {
            display: "contents"
        },
        calendarCell: {
            position: "relative",
            width: "full",
            paddingBottom: "100%"
        },
        selectionGrid: {
            display: "grid",
            gap: 2,
            gridTemplateColumns: "repeat(3, 1fr)"
        },
        calendarCellButton: {
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "full",
            height: "full",
            borderRadius: "full",
            borderWidth: "1px",
            borderStyle: "solid",
            borderColor: "transparent",
            backgroundColor: "transparent",
            cursor: "pointer",
            fontSize: "sm",
            padding: 0,
            minWidth: 0,
            transition: "all",
            isolation: "isolate",
            transitionDuration: "fast",
            _hover: {
                backgroundColor: "alpha.100"
            },
            _disabled: {
                opacity: 0.4,
                cursor: "not-allowed"
            },
            "&[data-selected]": {
                // backgroundColor: "primary!",
                color: "primary.fg!",
                // borderColor: "primary!",
                // scale: "0.95",
                // transition: "scale {durations.fast} {easings.easeInOut}",
                _hover: {
                    backgroundColor: "primary.hover!",
                    borderColor: "primary.hover!"
                }
            },
            "&[data-today]": {
                borderColor: "alpha.100",
                backgroundColor: "alpha.100",
                color: "fg"
                // fontWeight: "semibold"
            },
            "&[data-outside-month], &[data-outside]": {
                opacity: 0.4
            },
            "& [data-part='indicator']": {
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: "primary",
                borderRadius: "full",
                zIndex: -1
            }
        },
        footer: {
            w: "full",
            display: "flex",
            alignItems: "center",
            justifyContent: "stretch",
            gap: 2,
            borderTopWidth: "1px",
            borderTopStyle: "solid",
            borderTopColor: "border"
        },
        footerButton: {
            w: "full"
        }
    },
    variants: {
        size: {
            sm: {
                popover: {
                    width: "2xs!",
                    "&[data-months]": {
                        width: "fit-content!"
                    }
                },
                calendarHeader: {
                    pt: 3,
                    px: 3
                },
                nav: {
                    px: 3
                },
                calendar: {
                    px: 3,
                    "&[data-no-footer]": {
                        pb: 3
                    },
                    "&[data-months] [data-slot='calendar-grid']": {
                        minWidth: "56"
                    },
                    "& [data-slot='calendar-day']": {
                        fontSize: "xs"
                    }
                },
                calendarTitle: {
                    fontSize: "sm"
                },
                calendarCellButton: {
                    fontSize: "xs"
                },
                footer: {
                    p: 3
                },
                control: {
                    px: 3
                }
            },
            md: {
                popover: {
                    width: "xs!",
                    "&[data-months]": {
                        width: "fit-content!"
                    }
                },
                calendarHeader: {
                    pt: 4,
                    px: 4
                },
                nav: {
                    px: 4
                },
                calendar: {
                    px: 4,
                    "&[data-no-footer]": {
                        pb: 4
                    },
                    "&[data-months] [data-slot='calendar-grid']": {
                        minWidth: "64"
                    },
                    "& [data-slot='calendar-day']": {
                        fontSize: "sm"
                    }
                },
                calendarTitle: {
                    fontSize: "md"
                },
                calendarCellButton: {
                    fontSize: "sm"
                },
                footer: {
                    p: 4
                },
                control: {
                    px: 4
                }
            },
            lg: {
                popover: {
                    width: "sm!",
                    "&[data-months]": {
                        width: "fit-content!"
                    }
                },
                calendarHeader: {
                    pt: 5,
                    px: 5
                },
                nav: {
                    px: 5
                },
                calendar: {
                    px: 5,
                    "&[data-no-footer]": {
                        pb: 5
                    },
                    "&[data-months] [data-slot='calendar-grid']": {
                        minWidth: "72"
                    },
                    "& [data-slot='calendar-day']": {
                        fontSize: "md"
                    }
                },
                calendarTitle: {
                    fontSize: "lg"
                },
                calendarCellButton: {
                    fontSize: "md"
                },
                footer: {
                    p: 5
                },
                control: {
                    px: 5
                }
            }
        }
    },
    defaultVariants: {
        size: "md"
    }
});
