import { mapJsx } from "@dreamy-ui/panda-preset";
import { defineSlotRecipe } from "@pandacss/dev";

export const calendar = defineSlotRecipe({
    className: "calendar",
    description:
        "A standalone inline calendar supporting single date, multiple date, and date range selection, multi-month layouts, month/year selects, and custom day rendering. Shares the visual language and UI SDK calendar primitives used by DatePicker and DateRangePicker.",
    slots: ["root", "header", "heading", "navButton", "grid", "footer", "footerButton"],
    jsx: mapJsx("Calendar", [
        "Root",
        "Header",
        "Previous",
        "Next",
        "Heading",
        "MonthSelect",
        "YearSelect",
        "Grid",
        "Footer",
        "TodayButton",
        "Clear"
    ]),
    base: {
        root: {
            display: "flex",
            flexDirection: "column",
            position: "relative",
            width: "var(--cal-width, {sizes.xs})",
            maxW: "full",
            boxSizing: "border-box",
            borderRadius: "l2",
            color: "fg",
            outline: 0,
            "--cal-px": "var(--cal-pad, {spacing.4})",
            "--cal-pt": "var(--cal-pad, {spacing.4})",
            "--cal-pb": "var(--cal-pad, {spacing.4})",
            "&[data-months]": {
                width: "fit-content!",
                maxWidth: "none"
            },
            "& [data-slot='calendar-heading']": {
                fontSize: "var(--cal-heading-size, {fontSizes.sm})",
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
            "&[data-disabled]": {
                opacity: 0.6
            }
        },
        header: {
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            w: "full",
            gap: 2,
            pt: "var(--cal-pt)",
            px: "var(--cal-px)",
            "& [data-slot='calendar-heading']": {
                flex: 1,
                textAlign: "center",
                fontSize: "var(--cal-heading-size, {fontSizes.sm})",
                fontWeight: "medium",
                color: "fg"
            }
        },
        heading: {
            fontSize: "var(--cal-heading-size, {fontSizes.sm})",
            fontWeight: "medium",
            color: "fg"
        },
        navButton: {
            color: "fg.medium"
        },
        grid: {
            display: "flex",
            flexDirection: "column",
            gap: 4,
            px: "var(--cal-px)",
            "&[data-no-footer]": {
                pb: "var(--cal-pb)"
            },
            "&[data-months] [data-slot='calendar-grid']": {
                minWidth: "var(--cal-min-grid-w, {sizes.64})"
            },
            "& [data-slot='calendar-grids']": {
                display: "flex",
                flexDirection: "row",
                alignItems: "flex-start",
                gap: 6
            },
            "& [data-slot='calendar-grid']": {
                display: "grid",
                gridTemplateColumns: "repeat(7, 1fr)",
                rowGap: 0.5,
                columnGap: 0,
                width: "full",
                borderCollapse: "collapse"
            },
            "& [data-slot='calendar-grid'] thead, & [data-slot='calendar-grid'] tbody, & [data-slot='calendar-weekdays'], & [data-slot='calendar-week']":
                {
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
                fontSize: "var(--cal-day-font-size, {fontSizes.sm})",
                padding: 0,
                minWidth: 0,
                transition: "none",
                isolation: "isolate",
                userSelect: "none",
                "&:hover:not([data-outside], [data-disabled], [data-unavailable], [data-selected], [data-range-start], [data-range-end], [data-range-middle], [data-preview])":
                    {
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
                "&[data-today]:not([data-selected], [data-range-start], [data-range-end])": {
                    borderColor: "alpha.200",
                    backgroundColor: "alpha.100",
                    color: "fg",
                    fontWeight: "semibold"
                },
                "&[data-outside-month], &[data-outside]": {
                    opacity: 0.4
                },
                "&[data-preview]": {
                    backgroundColor: "primary/12",
                    color: "fg",
                    borderColor: "transparent",
                    borderRadius: "none"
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
                "&[data-selected]:not([data-range-middle])": {
                    backgroundColor: "primary",
                    borderColor: "primary",
                    color: "primary.fg!",
                    _hover: {
                        backgroundColor: "primary.hover!",
                        borderColor: "primary.hover!"
                    }
                },
                "&[data-range-start]:not([data-range-end])": {
                    backgroundColor: "primary",
                    color: "primary.fg!",
                    borderColor: "primary",
                    borderRadius: "none",
                    borderStartRadius: "full",
                    _hover: {
                        backgroundColor: "primary.hover!",
                        borderColor: "primary.hover!"
                    }
                },
                "&[data-range-end]:not([data-range-start])": {
                    backgroundColor: "primary",
                    color: "primary.fg!",
                    borderColor: "primary",
                    borderRadius: "none",
                    borderEndRadius: "full",
                    _hover: {
                        backgroundColor: "primary.hover!",
                        borderColor: "primary.hover!"
                    }
                },
                "&[data-range-start][data-range-end]": {
                    backgroundColor: "primary",
                    color: "primary.fg!",
                    borderColor: "primary",
                    borderRadius: "full",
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
            "[data-readonly] & [data-slot='calendar-day'], &[data-readonly] [data-slot='calendar-day']":
                {
                    cursor: "default"
                }
        },
        footer: {
            w: "full",
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: 2,
            borderTopWidth: "1px",
            borderTopStyle: "solid",
            borderTopColor: "border",
            py: "var(--cal-pad, {spacing.4})",
            px: "var(--cal-px)"
        },
        footerButton: {}
    },
    variants: {
        variant: {
            outline: {
                root: {
                    bg: "bg.surface",
                    borderWidth: "1px",
                    borderStyle: "solid",
                    borderColor: "border"
                }
            },
            elevated: {
                root: {
                    bg: "bg.surface",
                    boxShadow: "md"
                }
            },
            plain: {
                root: {
                    bg: "transparent",
                    borderWidth: 0,
                    boxShadow: "none",
                    "--cal-px": "0px",
                    "--cal-pt": "0px",
                    "--cal-pb": "0px"
                },
                footer: {
                    pt: "var(--cal-pad, {spacing.4})",
                    pb: 0
                }
            }
        },
        size: {
            xs: {
                root: {
                    "--cal-width": "{sizes.2xs}",
                    "--cal-pad": "{spacing.3}",
                    "--cal-min-grid-w": "{sizes.56}",
                    "--cal-day-font-size": "{fontSizes.xs}",
                    "--cal-heading-size": "{fontSizes.sm}"
                }
            },
            sm: {
                root: {
                    "--cal-width": "{sizes.2xs}",
                    "--cal-pad": "{spacing.3}",
                    "--cal-min-grid-w": "{sizes.56}",
                    "--cal-day-font-size": "{fontSizes.xs}",
                    "--cal-heading-size": "{fontSizes.sm}"
                }
            },
            md: {
                root: {
                    "--cal-width": "{sizes.xs}",
                    "--cal-pad": "{spacing.4}",
                    "--cal-min-grid-w": "{sizes.64}",
                    "--cal-day-font-size": "{fontSizes.sm}",
                    "--cal-heading-size": "{fontSizes.sm}"
                }
            },
            lg: {
                root: {
                    "--cal-width": "{sizes.sm}",
                    "--cal-pad": "{spacing.5}",
                    "--cal-min-grid-w": "{sizes.72}",
                    "--cal-day-font-size": "{fontSizes.md}",
                    "--cal-heading-size": "{fontSizes.md}"
                }
            },
            xl: {
                root: {
                    "--cal-width": "{sizes.sm}",
                    "--cal-pad": "{spacing.5}",
                    "--cal-min-grid-w": "{sizes.72}",
                    "--cal-day-font-size": "{fontSizes.md}",
                    "--cal-heading-size": "{fontSizes.md}"
                }
            },
            "2xl": {
                root: {
                    "--cal-width": "{sizes.sm}",
                    "--cal-pad": "{spacing.5}",
                    "--cal-min-grid-w": "{sizes.72}",
                    "--cal-day-font-size": "{fontSizes.md}",
                    "--cal-heading-size": "{fontSizes.lg}"
                }
            }
        }
    },
    defaultVariants: {
        variant: "outline",
        size: "md"
    }
});
