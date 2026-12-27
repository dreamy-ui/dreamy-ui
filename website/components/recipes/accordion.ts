import { defineSlotRecipe } from "@pandacss/dev";

export const accordion = defineSlotRecipe({
    className: "accordion",
    description:
        "A collapsible accordion for showing and hiding sections of related content, such as FAQs or settings panels. The outline variant separates items with bottom border dividers and a subtle hover tint; cards renders each item as a separated rounded card with a circular icon badge; solid wraps the whole list in a tinted rounded panel with padded items; subtle uses gap between items and highlights the expanded item with a soft background tint.",
    slots: ["root", "item", "trigger", "content", "body", "icon"],
    jsx: [
        "Accordion.Root",
        "Accordion.Item",
        "Accordion.Header",
        "Accordion.Trigger",
        "Accordion.Content"
    ],
    base: {
        root: {
            display: "flex",
            flexDirection: "column",
            width: "100%",
            "&[data-disabled]": {
                opacity: 0.5,
                cursor: "not-allowed"
            }
        },
        item: {
            display: "flex",
            flexDirection: "column",
            width: "100%"
        },
        trigger: {
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 3,
            cursor: "pointer",
            fontFamily: "body",
            width: "100%",
            paddingY: "var(--accordion-padding-y)",
            fontSize: "md",
            fontWeight: "medium",
            textAlign: "left",
            "&[data-disabled]": {
                opacity: 0.4,
                cursor: "not-allowed"
            }
        },
        content: {
            overflow: "hidden"
        },
        body: {
            textAlign: "left",
            color: "fg.medium",
            paddingBottom: "calc(var(--accordion-padding-y) * 1.25)"
        },
        icon: {
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            width: 4,
            height: 4,
            transition: "transform 0.2s {easings.default}, background-color 0.2s {easings.default}",
            color: "fg.medium",
            "&[data-open], [data-open] > &": {
                transform: "rotate(180deg)"
            },
            "@media (prefers-reduced-motion: reduce)": {
                transition: "none"
            }
        }
    },
    variants: {
        size: {
            sm: {
                root: {
                    "--accordion-padding-y": "{spacing.2.5}",
                    "--accordion-padding-x": "{spacing.3}"
                }
            },
            md: {
                root: {
                    "--accordion-padding-y": "{spacing.3.5}",
                    "--accordion-padding-x": "{spacing.4}"
                }
            },
            lg: {
                root: {
                    "--accordion-padding-y": "{spacing.4.5}",
                    "--accordion-padding-x": "{spacing.5}"
                }
            }
        },
        variant: {
            outline: {
                item: {
                    borderBottom: "1px solid",
                    borderColor: "{colors.border}",
                    transition: "background-color 0.2s {easings.default}",
                    _hover: {
                        bg: "{colors.alpha.50}"
                    }
                },
                trigger: {
                    paddingX: "var(--accordion-padding-x)"
                },
                body: {
                    paddingX: "var(--accordion-padding-x)"
                }
            },
            cards: {
                root: {
                    gap: "{spacing.3}"
                },
                item: {
                    borderRadius: "l3",
                    borderWidth: "1px",
                    borderStyle: "solid",
                    borderColor: "{colors.border}",
                    bg: "{colors.bg.surface}",
                    transitionProperty: "background-color, border-color",
                    transitionDuration: "200ms",
                    transitionTimingFunction: "{easings.default}",
                    _hover: {
                        bg: "{colors.bg.muted}",
                        borderColor: "{colors.border.hover}"
                    }
                },
                trigger: {
                    paddingX: "calc(var(--accordion-padding-x) * 1.25)",
                    paddingY: "calc(var(--accordion-padding-y) * 1.15)",
                    fontWeight: "semibold"
                },
                body: {
                    paddingX: "calc(var(--accordion-padding-x) * 1.25)",
                    paddingBottom: "calc(var(--accordion-padding-y) * 1.25)"
                },
                icon: {
                    width: 8,
                    height: 8,
                    borderRadius: "full",
                    bg: "{colors.alpha.100}",
                    color: "fg",
                    "& svg": {
                        width: 4,
                        height: 4
                    },
                    "&[data-open], [data-open] > &": {
                        bg: "{colors.alpha.200}",
                        transform: "rotate(180deg)"
                    }
                }
            },
            solid: {
                item: {
                    borderBottom: "1px solid",
                    borderColor: "{colors.border}",
                    transition: "background-color 0.2s {easings.default}",
                    _last: {
                        borderBottom: "none"
                    }
                },
                root: {
                    backgroundColor: "{colors.alpha.50}",
                    paddingX: "{spacing.3}",
                    paddingY: "{spacing.1}",
                    borderRadius: "l2"
                },
                trigger: {
                    paddingX: "var(--accordion-padding-x)"
                },
                body: {
                    paddingX: "var(--accordion-padding-x)"
                }
            },
            subtle: {
                root: {
                    gap: "{spacing.1}"
                },
                item: {
                    borderRadius: "l2",
                    transition: "background-color 0.2s {easings.default}",
                    "&[data-open]": {
                        bg: "{colors.alpha.50}"
                    },
                    _hover: {
                        bg: "{colors.alpha.50}"
                    }
                },
                trigger: {
                    paddingX: "var(--accordion-padding-x)"
                },
                body: {
                    paddingX: "var(--accordion-padding-x)"
                }
            }
        }
    },
    defaultVariants: {
        size: "md",
        variant: "outline"
    }
});
