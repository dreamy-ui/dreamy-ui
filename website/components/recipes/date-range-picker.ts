import { mapJsx } from "@dreamy-ui/panda-preset";
import { defineSlotRecipe } from "@pandacss/dev";

export const dateRangePicker = defineSlotRecipe({
    className: "date-range-picker",
    description:
        "A date range picker with enterable start/end inputs, calendar trigger button, dual-month range calendar, presets, and footer actions. Variants match Input/Select (outline, solid, filledOutline) and sizes scale input height, font size, icon size, and calendar spacing.",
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
        "RangePreset",
        "RangePresetButton",
        "Preset",
        "Clear",
        "Hint",
        "Footer",
        "FooterButton",
        "CancelButton",
        "ApplyButton",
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
                "--drp-height": "{sizes.7}",
                "--drp-padding-s": "{spacing.2}",
                "--drp-padding-e": "{spacing.1}",
                "--drp-font-size": "{fontSizes.xs}",
                "--drp-icon-size": "{sizes.3.5}",
                "--drp-btn-size": "{sizes.5}"
            },
            "&[data-size='sm']": {
                "--drp-height": "{sizes.8}",
                "--drp-padding-s": "{spacing.2.5}",
                "--drp-padding-e": "{spacing.1}",
                "--drp-font-size": "{fontSizes.sm}",
                "--drp-icon-size": "{sizes.4}",
                "--drp-btn-size": "{sizes.6}"
            },
            "&[data-size='md']": {
                "--drp-height": "{sizes.9}",
                "--drp-padding-s": "{spacing.3}",
                "--drp-padding-e": "{spacing.1.5}",
                "--drp-font-size": "{fontSizes.md}",
                "--drp-icon-size": "{sizes.4}",
                "--drp-btn-size": "{sizes.6}"
            },
            "&[data-size='lg']": {
                "--drp-height": "{sizes.10}",
                "--drp-padding-s": "{spacing.4}",
                "--drp-padding-e": "{spacing.1.5}",
                "--drp-font-size": "{fontSizes.lg}",
                "--drp-icon-size": "{sizes.4.5}",
                "--drp-btn-size": "{sizes.7}"
            },
            "&[data-size='xl']": {
                "--drp-height": "{sizes.11}",
                "--drp-padding-s": "{spacing.4}",
                "--drp-padding-e": "{spacing.2}",
                "--drp-font-size": "{fontSizes.lg}",
                "--drp-icon-size": "{sizes.5}",
                "--drp-btn-size": "{sizes.7}"
            },
            "&[data-size='2xl']": {
                "--drp-height": "{sizes.12}",
                "--drp-padding-s": "{spacing.5}",
                "--drp-padding-e": "{spacing.2}",
                "--drp-font-size": "{fontSizes.xl}",
                "--drp-icon-size": "{sizes.5.5}",
                "--drp-btn-size": "{sizes.8}"
            },
            "& [data-slot='date-picker-hint']": {
                fontSize: "xs",
                color: "fg.medium"
            },
            "& [data-slot='date-picker-clear']": {
                "&[data-empty]": {
                    opacity: 0.5
                }
            },
            "& [data-part='control']": {
                position: "relative",
                display: "inline-flex",
                flexDirection: "row",
                alignItems: "center",
                gap: "1",
                width: "fit-content",
                maxW: "full",
                h: "var(--drp-height, {sizes.9})",
                minH: "var(--drp-height, {sizes.9})",
                ps: "var(--drp-padding-s, {spacing.3})",
                pe: "var(--drp-padding-e, {spacing.1.5})",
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
                },
                "& [data-slot='date-picker-input']": {
                    flex: "0 1 auto",
                    width: "auto",
                    minW: "9.5ch",
                    maxW: "15ch",
                    fieldSizing: "content",
                    h: "full",
                    px: "1",
                    bg: "transparent",
                    borderWidth: 0,
                    outline: "none",
                    color: "fg",
                    fontSize: "var(--drp-font-size, {fontSizes.md})",
                    fontVariantNumeric: "tabular-nums",
                    textAlign: "center",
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
                    flex: "0 0 auto",
                    h: "full",
                    gap: "0",
                    fontSize: "var(--drp-font-size, {fontSizes.md})",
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
                    height: "calc(var(--drp-height, {sizes.9}) - {spacing.2.5})",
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
                "& [data-part='separator']": {
                    color: "fg.medium",
                    userSelect: "none",
                    flexShrink: 0,
                    px: "0.5",
                    fontSize: "var(--drp-font-size, {fontSizes.md})",
                    lineHeight: "1"
                },
                "& [data-part='clear-button']": {
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    w: "var(--drp-btn-size, {sizes.6})",
                    h: "var(--drp-btn-size, {sizes.6})",
                    borderRadius: "l1",
                    color: "fg.medium",
                    bg: "transparent",
                    borderWidth: 0,
                    cursor: "pointer",
                    flexShrink: 0,
                    ms: "auto",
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
                        width: "var(--drp-icon-size, {sizes.4})",
                        height: "var(--drp-icon-size, {sizes.4})"
                    }
                },
                "& [data-part='clear-button']:not([data-empty]) + [data-part='trigger-button']": {
                    ms: "0"
                },
                "& [data-part='trigger-button']": {
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    w: "var(--drp-btn-size, {sizes.6})",
                    h: "var(--drp-btn-size, {sizes.6})",
                    borderRadius: "l1",
                    color: "fg.medium",
                    bg: "transparent",
                    borderWidth: 0,
                    cursor: "pointer",
                    flexShrink: 0,
                    ms: "auto",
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
                        width: "var(--drp-icon-size, {sizes.4})",
                        height: "var(--drp-icon-size, {sizes.4})"
                    }
                }
            }
        },
        trigger: {
            width: "full"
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
            "& [data-slot='calendarHeader']": {
                px: 0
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
                fontSize: "sm",
                padding: 0,
                minWidth: 0,
                transition: "none",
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
                    color: "primary.fg",
                    borderColor: "primary",
                    _hover: {
                        backgroundColor: "primary.hover",
                        borderColor: "primary.hover"
                    }
                },
                "&[data-range-start]:not([data-range-end])": {
                    backgroundColor: "primary",
                    color: "primary.fg",
                    borderColor: "primary",
                    borderRadius: "none",
                    borderStartRadius: "full",
                    _hover: {
                        backgroundColor: "primary.hover",
                        borderColor: "primary.hover"
                    }
                },
                "&[data-range-end]:not([data-range-start])": {
                    backgroundColor: "primary",
                    color: "primary.fg",
                    borderColor: "primary",
                    borderRadius: "none",
                    borderEndRadius: "full",
                    _hover: {
                        backgroundColor: "primary.hover",
                        borderColor: "primary.hover"
                    }
                },
                "&[data-range-start][data-range-end]": {
                    backgroundColor: "primary",
                    color: "primary.fg",
                    borderColor: "primary",
                    borderRadius: "full",
                    _hover: {
                        backgroundColor: "primary.hover",
                        borderColor: "primary.hover"
                    }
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
            fontWeight: "medium",
            fontSize: "sm",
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
            fontSize: "xs",
            fontWeight: "medium",
            color: "fg.medium",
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
            borderRadius: "full",
            borderWidth: "1px",
            borderStyle: "solid",
            borderColor: "transparent",
            backgroundColor: "transparent",
            cursor: "pointer",
            fontSize: "sm",
            transition: "none",
            _hover: {
                backgroundColor: "alpha.100"
            },
            _disabled: {
                opacity: 0.4,
                cursor: "not-allowed"
            }
        },
        rangePreset: {
            display: "flex",
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 1.5,
            borderBottomWidth: "1px",
            borderBottomStyle: "solid",
            borderBottomColor: "border"
        },
        rangePresetButton: {
            justifyContent: "center"
        },
        footer: {
            w: "full",
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: 2,
            borderTopWidth: "1px",
            borderTopStyle: "solid",
            borderTopColor: "border"
        },
        footerButton: {}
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
                rangePreset: {
                    p: 3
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
                rangePreset: {
                    p: 3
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
                rangePreset: {
                    p: 4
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
                rangePreset: {
                    p: 5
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
                rangePreset: {
                    p: 5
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
        size: "md",
        variant: "outline"
    }
});
