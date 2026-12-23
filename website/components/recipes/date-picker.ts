import { mapJsx } from "@dreamy-ui/panda-preset";
import { defineSlotRecipe } from "@pandacss/dev";

export const datePicker = defineSlotRecipe({
    className: "date-picker",
    description:
        "A date picker with an enterable text input, calendar trigger button, and floating calendar popover. Variants match Input/Select (outline, solid, filledOutline) and sizes scale input height, font size, icon size, and calendar spacing.",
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
        "Hint",
        "Preset",
        "AIO"
    ]),
    base: {
        root: {
            display: "flex",
            flexDirection: "column",
            gap: "1.5",
            position: "relative",
            width: "fit-content",
            "&[data-size='xs']": {
                "--dp-height": "{sizes.7}",
                "--dp-padding-s": "{spacing.2}",
                "--dp-padding-e": "{spacing.1}",
                "--dp-font-size": "{fontSizes.xs}",
                "--dp-icon-size": "{sizes.3.5}",
                "--dp-btn-size": "{sizes.5}"
            },
            "&[data-size='sm']": {
                "--dp-height": "{sizes.8}",
                "--dp-padding-s": "{spacing.2.5}",
                "--dp-padding-e": "{spacing.1}",
                "--dp-font-size": "{fontSizes.sm}",
                "--dp-icon-size": "{sizes.4}",
                "--dp-btn-size": "{sizes.6}"
            },
            "&[data-size='md']": {
                "--dp-height": "{sizes.9}",
                "--dp-padding-s": "{spacing.3}",
                "--dp-padding-e": "{spacing.1.5}",
                "--dp-font-size": "{fontSizes.md}",
                "--dp-icon-size": "{sizes.4}",
                "--dp-btn-size": "{sizes.6}"
            },
            "&[data-size='lg']": {
                "--dp-height": "{sizes.10}",
                "--dp-padding-s": "{spacing.4}",
                "--dp-padding-e": "{spacing.1.5}",
                "--dp-font-size": "{fontSizes.lg}",
                "--dp-icon-size": "{sizes.4.5}",
                "--dp-btn-size": "{sizes.7}"
            },
            "&[data-size='xl']": {
                "--dp-height": "{sizes.11}",
                "--dp-padding-s": "{spacing.4}",
                "--dp-padding-e": "{spacing.2}",
                "--dp-font-size": "{fontSizes.lg}",
                "--dp-icon-size": "{sizes.5}",
                "--dp-btn-size": "{sizes.7}"
            },
            "&[data-size='2xl']": {
                "--dp-height": "{sizes.12}",
                "--dp-padding-s": "{spacing.5}",
                "--dp-padding-e": "{spacing.2}",
                "--dp-font-size": "{fontSizes.xl}",
                "--dp-icon-size": "{sizes.5.5}",
                "--dp-btn-size": "{sizes.8}"
            },
            "& [data-slot='date-picker-hint']": {
                fontSize: "xs",
                color: "fg.medium"
            },
            "& [data-slot='date-picker-clear']": {
                "&[data-empty]": {
                    opacity: 0.5
                }
            }
        },
        trigger: {
            width: "full"
        },
        calendarIcon: {
            stroke: "currentColor",
            width: "var(--dp-icon-size, {sizes.4})",
            height: "var(--dp-icon-size, {sizes.4})"
        },
        control: {
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: "1",
            width: "full",
            "&[data-part='control']": {
                position: "relative",
                h: "var(--dp-height, {sizes.9})",
                minH: "var(--dp-height, {sizes.9})",
                ps: "var(--dp-padding-s, {spacing.3})",
                pe: "var(--dp-padding-e, {spacing.1.5})",
                borderRadius: "l2",
                transitionProperty: "background, border-color, box-shadow",
                transitionDuration: "normal",
                transitionTimingFunction: "ease-in-out",
                "&[data-disabled]": {
                    opacity: 0.4,
                    cursor: "not-allowed"
                },
                "&[data-variant='outline'], &:not([data-variant])": {
                    bg: "transparent",
                    borderWidth: "1px",
                    borderStyle: "solid",
                    borderColor: "border",
                    _hover: {
                        borderColor: "border.hover"
                    },
                    _focusWithin: {
                        borderColor: "primary",
                        boxShadow: "0 0 0 0.5px {colors.primary}",
                        _hover: {
                            borderColor: "primary",
                            boxShadow: "0 0 0 0.5px {colors.primary}"
                        }
                    },
                    "&[data-invalid], &:has([data-invalid])": {
                        borderColor: "error !important",
                        _focusWithin: {
                            borderColor: "error !important",
                            boxShadow: "0 0 0 0.5px {colors.error} !important"
                        },
                        _hover: {
                            borderColor: "error"
                        }
                    }
                },
                "&[data-variant='solid']": {
                    bg: "alpha.50",
                    borderWidth: "0px",
                    borderColor: "transparent",
                    _hover: {
                        bg: "alpha.100"
                    },
                    _focusWithin: {
                        bg: "alpha.100",
                        boxShadow: "0 0 0 1.5px {colors.primary}"
                    },
                    "&[data-invalid], &:has([data-invalid])": {
                        boxShadow: "0 0 0 1.5px {colors.error} !important",
                        _focusWithin: {
                            boxShadow: "0 0 0 1.5px {colors.error} !important"
                        }
                    }
                },
                "&[data-variant='filledOutline']": {
                    bg: "alpha.50",
                    borderWidth: "2px",
                    borderStyle: "solid",
                    borderColor: "border",
                    _hover: {
                        borderColor: "border.hover",
                        bg: "alpha.100"
                    },
                    _focusWithin: {
                        borderColor: "primary",
                        bg: "alpha.100",
                        boxShadow: "0 0 0 0.5px {colors.primary}",
                        _hover: {
                            borderColor: "primary",
                            boxShadow: "0 0 0 0.5px {colors.primary}"
                        }
                    },
                    "&[data-invalid], &:has([data-invalid])": {
                        borderColor: "error !important",
                        _focusWithin: {
                            borderColor: "error !important",
                            boxShadow: "0 0 0 0.5px {colors.error} !important"
                        },
                        _hover: {
                            borderColor: "error"
                        }
                    }
                }
            },
            "& [data-slot='date-picker-input']": {
                flex: "1",
                minW: "0",
                w: "full",
                h: "full",
                bg: "transparent",
                borderWidth: 0,
                outline: "none",
                color: "fg",
                fontSize: "var(--dp-font-size, {fontSizes.md})",
                fontVariantNumeric: "tabular-nums",
                _placeholder: {
                    color: "fg.medium"
                },
                _disabled: {
                    cursor: "not-allowed"
                }
            },
            "& [data-slot='date-input']": {
                display: "inline-flex",
                alignItems: "center",
                flex: "1",
                minW: "0",
                h: "full",
                gap: "0",
                fontSize: "var(--dp-font-size, {fontSizes.md})",
                fontVariantNumeric: "tabular-nums",
                color: "fg",
                outline: "none",
                cursor: "text",
                userSelect: "none",
                "&[data-readonly]": {
                    cursor: "default",
                    opacity: 0.75
                },
                "&[data-disabled]": {
                    cursor: "not-allowed"
                }
            },
            "& [data-slot='date-input-segment']": {
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: "calc(2ch + {spacing.1.5})",
                minW: "0",
                height: "calc(var(--dp-height, {sizes.9}) - {spacing.2.5})",
                px: "0.5",
                py: "0",
                borderRadius: "l1",
                font: "inherit",
                fontVariantNumeric: "tabular-nums",
                lineHeight: "1",
                textAlign: "center",
                background: "transparent",
                borderWidth: 0,
                color: "fg",
                outline: "none",
                cursor: "text",
                caretColor: "transparent",
                transitionProperty: "background, color",
                transitionDuration: "fast",
                "&[data-type='year']": {
                    width: "calc(4ch + {spacing.1.5})"
                },
                "&[data-type='literal']": {
                    width: "fit-content",
                    px: "1px",
                    color: "fg.medium",
                    userSelect: "none",
                    flexShrink: 0,
                    whiteSpace: "pre"
                },
                "&[data-readonly]": {
                    cursor: "default"
                },
                "&[data-disabled]": {
                    cursor: "not-allowed"
                },
                "&:not([data-type='literal']):focus, &:not([data-type='literal']):focus-visible, &:not([data-type='literal'])[data-focused]":
                    {
                        background: "primary/15",
                        color: "fg",
                        outline: "none"
                    },
                "&[data-empty]": {
                    color: "fg.medium"
                }
            },
            "& [data-part='clear-button']": {
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                w: "var(--dp-btn-size, {sizes.6})",
                h: "var(--dp-btn-size, {sizes.6})",
                borderRadius: "l1",
                color: "fg.medium",
                bg: "transparent",
                borderWidth: 0,
                cursor: "pointer",
                flexShrink: 0,
                transitionProperty: "background, color",
                transitionDuration: "fast",
                _hover: {
                    color: "fg",
                    bg: "alpha.100"
                },
                _disabled: {
                    opacity: 0.4,
                    cursor: "not-allowed"
                },
                "&[data-empty]": {
                    display: "none"
                },
                "& svg": {
                    width: "var(--dp-icon-size, {sizes.4})",
                    height: "var(--dp-icon-size, {sizes.4})"
                }
            },
            "& [data-part='trigger-button']": {
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                w: "var(--dp-btn-size, {sizes.6})",
                h: "var(--dp-btn-size, {sizes.6})",
                borderRadius: "l1",
                color: "fg.medium",
                bg: "transparent",
                borderWidth: 0,
                cursor: "pointer",
                flexShrink: 0,
                outline: "none",
                transitionProperty: "background, color",
                transitionDuration: "fast",
                _hover: {
                    color: "fg",
                    bg: "alpha.100"
                },
                _focusVisible: {
                    color: "fg",
                    bg: "alpha.100"
                },
                "&[data-open]": {
                    color: "primary",
                    bg: "primary/10"
                },
                _disabled: {
                    opacity: 0.4,
                    cursor: "not-allowed"
                },
                "& svg": {
                    width: "var(--dp-icon-size, {sizes.4})",
                    height: "var(--dp-icon-size, {sizes.4})"
                }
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
            "--popper-z-index": "{zIndex.popover}",
            display: "flex",
            flexDirection: "column",
            position: "relative",
            overflow: "visible",
            backgroundColor: "bg.panel",
            backdropFilter: "blur({blurs.base})",
            boxShadow: "md",
            borderWidth: "1px",
            borderStyle: "solid",
            borderColor: "{colors.border}",
            borderRadius: "l2",
            transformOrigin: "var(--transform-origin, center)",
            width: "fit-content",
            maxW: "100vw",
            boxSizing: "border-box",
            outline: 0,
            "&[data-presentation='sheet']": {
                "--sheet-backdrop": "rgba(0, 0, 0, 0.4)",
                position: "relative",
                inset: "auto",
                margin: "0 !important",
                width: "100% !important",
                maxWidth: "100% !important",
                borderBottomLeftRadius: "0 !important",
                borderBottomRightRadius: "0 !important",
                maxHeight: "calc(100dvh - 2rem)",
                overflowY: "auto",
                paddingBottom: "env(safe-area-inset-bottom, 0px)"
            },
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
                gap: 6
            },
            "& [data-slot='calendar-grid']": {
                display: "grid",
                gridTemplateColumns: "repeat(7, 1fr)",
                gap: 0,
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
                fontSize: "sm",
                padding: 0,
                minWidth: 0,
                transition: "none",
                isolation: "isolate",
                userSelect: "none",
                "&:hover:not([data-outside], [data-disabled], [data-unavailable], [data-selected])": {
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
                "&[data-today]:not([data-selected])": {
                    borderColor: "alpha.100",
                    backgroundColor: "alpha.100",
                    color: "fg"
                },
                "&[data-outside-month], &[data-outside]": {
                    opacity: 0.4
                },
                "&[data-selected]": {
                    backgroundColor: "primary",
                    borderColor: "primary",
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
            "[data-readonly] & [data-slot='calendar-day'], &[data-readonly] [data-slot='calendar-day']":
                {
                    cursor: "default"
                }
        },
        calendarHeader: {
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            w: "full",
            gap: 2,
            "& [data-slot='calendar-heading']": {
                flex: 1,
                textAlign: "center",
                fontSize: "sm",
                fontWeight: "medium",
                color: "fg"
            }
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
            transition: "none",
            isolation: "isolate",
            _hover: {
                backgroundColor: "alpha.100"
            },
            _disabled: {
                opacity: 0.4,
                cursor: "not-allowed"
            },
            "&[data-selected]": {
                color: "primary.fg!",
                _hover: {
                    backgroundColor: "primary.hover!",
                    borderColor: "primary.hover!"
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
        variant: {
            outline: {},
            solid: {},
            filledOutline: {}
        },
        size: {
            xs: {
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
                footer: {
                    p: 3
                }
            },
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
                }
            },
            xl: {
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
                footer: {
                    p: 5
                }
            },
            "2xl": {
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
                footer: {
                    p: 5
                }
            }
        }
    },
    defaultVariants: {
        size: "md",
        variant: "outline"
    }
});
