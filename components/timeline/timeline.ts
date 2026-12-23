import { getColorSchemes } from "@dreamy-ui/panda-preset";
import { defineSlotRecipe } from "@pandacss/dev";

export const timeline = defineSlotRecipe({
    className: "timeline",
    description:
        "A chronological sequence of dated events with markers, connecting lines, and roving arrow-key navigation. solid fills active/complete markers with the scheme color; subtle uses soft tinted backgrounds; outline renders bordered markers.",
    slots: [
        "root",
        "item",
        "indicator",
        "connector",
        "content",
        "title",
        "time",
        "description"
    ],
    jsx: [
        "Timeline.Root",
        "Timeline.Item",
        "Timeline.Indicator",
        "Timeline.Connector",
        "Timeline.Content",
        "Timeline.Title",
        "Timeline.Time",
        "Timeline.Description"
    ],
    base: {
        root: {
            display: "flex",
            flexDirection: "column",
            width: "full",
            "--timeline-line-width": "2px",
            "--timeline-line-gap": "4px",
            "&[data-orientation=horizontal]": {
                display: "grid",
                gridAutoFlow: "column",
                gridAutoColumns: "minmax(0, 1fr)",
                alignItems: "start",
                gap: "0"
            },
            "&[data-busy]": {
                opacity: 0.85
            }
        },
        item: {
            position: "relative",
            display: "grid",
            gridTemplateColumns: "var(--timeline-indicator-size) minmax(0, 1fr)",
            columnGap: "var(--timeline-gap)",
            rowGap: "0.5",
            alignItems: "start",
            paddingBottom: "var(--timeline-item-gap)",
            outline: "none",
            borderRadius: "l2",
            "&:last-child": {
                paddingBottom: "0",
                "& [data-slot=timeline-connector], & [data-slot=connector]": {
                    display: "none"
                }
            },
            "&[data-last]": {
                paddingBottom: "0",
                "& [data-slot=timeline-connector], & [data-slot=connector]": {
                    display: "none"
                }
            },
            "&[data-orientation=horizontal]": {
                gridTemplateColumns: "minmax(0, 1fr)",
                gridTemplateRows: "var(--timeline-indicator-size) auto",
                columnGap: "0",
                rowGap: "var(--timeline-gap)",
                paddingBottom: "0",
                paddingInlineEnd: "var(--timeline-item-gap)",
                "&:last-child, &[data-last]": {
                    paddingInlineEnd: "0"
                }
            },
            _focusVisible: {
                outline: "2px solid",
                outlineColor: "var(--timeline-color)",
                outlineOffset: "4px"
            }
        },
        indicator: {
            position: "relative",
            zIndex: 1,
            gridColumn: "1",
            gridRow: "1",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            justifySelf: "center",
            flexShrink: 0,
            width: "var(--timeline-indicator-size)",
            height: "var(--timeline-indicator-size)",
            borderRadius: "full",
            fontSize: "var(--timeline-icon-size)",
            lineHeight: 1,
            transitionProperty: "background-color, border-color, color, box-shadow",
            transitionDuration: "200ms",
            transitionTimingFunction: "{easings.default}",
            "& svg": {
                width: "var(--timeline-icon-size)",
                height: "var(--timeline-icon-size)",
                flexShrink: 0
            },
            "&[data-orientation=horizontal]": {
                justifySelf: "start",
                alignSelf: "center"
            },
            "@media (prefers-reduced-motion: reduce)": {
                transition: "none"
            }
        },
        connector: {
            position: "absolute",
            insetStart: "calc(var(--timeline-indicator-size) / 2 - var(--timeline-line-width) / 2)",
            top: "calc(var(--timeline-indicator-size) + var(--timeline-line-gap))",
            bottom: "var(--timeline-line-gap)",
            width: "var(--timeline-line-width)",
            borderRadius: "full",
            bg: "{colors.border}",
            transition: "background-color 200ms {easings.default}",
            "&[data-complete]": {
                bg: "var(--timeline-color)"
            },
            "&[data-orientation=horizontal]": {
                top: "calc(var(--timeline-indicator-size) / 2 - var(--timeline-line-width) / 2)",
                bottom: "auto",
                insetStart: "calc(var(--timeline-indicator-size) + var(--timeline-line-gap))",
                insetEnd: "var(--timeline-line-gap)",
                width: "auto",
                height: "var(--timeline-line-width)"
            },
            "@media (prefers-reduced-motion: reduce)": {
                transition: "none"
            }
        },
        content: {
            gridColumn: "2",
            gridRow: "1",
            display: "flex",
            flexDirection: "column",
            gap: "1",
            minWidth: 0,
            paddingTop: "0.5",
            "&[data-orientation=horizontal]": {
                gridColumn: "1",
                gridRow: "2",
                paddingTop: "0"
            }
        },
        title: {
            gridColumn: "2",
            fontWeight: "semibold",
            color: "fg",
            fontSize: "var(--timeline-title-size)",
            lineHeight: "tight",
            "&[data-upcoming]": {
                color: "fg.medium"
            },
            "&[data-orientation=horizontal]": {
                gridColumn: "1"
            }
        },
        time: {
            gridColumn: "2",
            color: "fg.disabled",
            fontSize: "var(--timeline-time-size)",
            lineHeight: "normal",
            fontVariantNumeric: "tabular-nums",
            "&[data-orientation=horizontal]": {
                gridColumn: "1"
            }
        },
        description: {
            gridColumn: "2",
            color: "fg.medium",
            fontSize: "var(--timeline-desc-size)",
            lineHeight: "relaxed",
            "&[data-upcoming]": {
                color: "fg.disabled"
            },
            "&[data-orientation=horizontal]": {
                gridColumn: "1"
            }
        }
    },
    variants: {
        variant: {
            solid: {
                indicator: {
                    bg: "var(--timeline-color)",
                    color: "var(--timeline-color-fg)",
                    "&[data-complete]": {
                        bg: "var(--timeline-color)",
                        color: "var(--timeline-color-fg)"
                    },
                    "&[data-current]": {
                        bg: "var(--timeline-color)",
                        color: "var(--timeline-color-fg)",
                        boxShadow: "0 0 0 4px color-mix(in srgb, var(--timeline-color) 20%, transparent)"
                    },
                    "&[data-upcoming]": {
                        bg: "{colors.bg.muted}",
                        borderWidth: "var(--timeline-line-width)",
                        borderStyle: "solid",
                        borderColor: "{colors.border}",
                        color: "fg.disabled"
                    }
                }
            },
            subtle: {
                indicator: {
                    bg: "color-mix(in srgb, var(--timeline-color) 14%, transparent)",
                    color: "var(--timeline-color)",
                    "&[data-complete]": {
                        bg: "color-mix(in srgb, var(--timeline-color) 18%, transparent)",
                        color: "var(--timeline-color)"
                    },
                    "&[data-current]": {
                        bg: "color-mix(in srgb, var(--timeline-color) 22%, transparent)",
                        color: "var(--timeline-color)",
                        boxShadow: "0 0 0 4px color-mix(in srgb, var(--timeline-color) 12%, transparent)"
                    },
                    "&[data-upcoming]": {
                        bg: "{colors.bg.subtle}",
                        borderWidth: "1px",
                        borderStyle: "solid",
                        borderColor: "{colors.border}",
                        color: "fg.disabled"
                    }
                }
            },
            outline: {
                indicator: {
                    bg: "{colors.bg.surface}",
                    borderWidth: "var(--timeline-line-width)",
                    borderStyle: "solid",
                    borderColor: "{colors.border.hover}",
                    color: "fg.medium",
                    "&[data-complete]": {
                        borderColor: "var(--timeline-color)",
                        color: "var(--timeline-color)"
                    },
                    "&[data-current]": {
                        borderColor: "var(--timeline-color)",
                        color: "var(--timeline-color)",
                        boxShadow: "0 0 0 4px color-mix(in srgb, var(--timeline-color) 16%, transparent)"
                    },
                    "&[data-upcoming]": {
                        borderColor: "{colors.border}",
                        color: "fg.disabled"
                    }
                }
            }
        },
        scheme: getColorSchemes("--timeline-color", undefined, "root", true),
        size: {
            sm: {
                root: {
                    "--timeline-indicator-size": "{sizes.5}",
                    "--timeline-icon-size": "{sizes.3}",
                    "--timeline-gap": "{spacing.2.5}",
                    "--timeline-item-gap": "{spacing.4}",
                    "--timeline-title-size": "{fontSizes.xs}",
                    "--timeline-time-size": "{fontSizes.2xs}",
                    "--timeline-desc-size": "{fontSizes.xs}"
                }
            },
            md: {
                root: {
                    "--timeline-indicator-size": "{sizes.7}",
                    "--timeline-icon-size": "{sizes.3.5}",
                    "--timeline-gap": "{spacing.3.5}",
                    "--timeline-item-gap": "{spacing.6}",
                    "--timeline-title-size": "{fontSizes.sm}",
                    "--timeline-time-size": "{fontSizes.xs}",
                    "--timeline-desc-size": "{fontSizes.sm}"
                }
            },
            lg: {
                root: {
                    "--timeline-indicator-size": "{sizes.9}",
                    "--timeline-icon-size": "{sizes.4.5}",
                    "--timeline-gap": "{spacing.4}",
                    "--timeline-item-gap": "{spacing.8}",
                    "--timeline-title-size": "{fontSizes.md}",
                    "--timeline-time-size": "{fontSizes.sm}",
                    "--timeline-desc-size": "{fontSizes.md}"
                }
            }
        }
    },
    defaultVariants: {
        variant: "solid",
        size: "md",
        scheme: "primary"
    }
});
