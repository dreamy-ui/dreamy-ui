import { defineSlotRecipe } from "@pandacss/dev";

export const actionBar = defineSlotRecipe({
    className: "action-bar",
    description:
        "A fixed bottom bar for bulk-selection actions when users select multiple items in a list or table. Renders a floating panel with panel background, blur, border, and strong shadow — only size affects padding and typography.",
    slots: ["root", "content", "selectionTrigger", "separator", "closeTrigger"],
    jsx: [
        "ActionBar.Root",
        "ActionBar.Content",
        "ActionBar.SelectionTrigger",
        "ActionBar.Separator",
        "ActionBar.CloseTrigger"
    ],
    base: {
        root: {
            position: "fixed",
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: "modal",
            display: "flex",
            justifyContent: "center",
            paddingX: 4,
            paddingBottom: 4,
            pointerEvents: "none"
        },
        content: {
            display: "flex",
            pointerEvents: "auto",
            alignItems: "center",
            gap: 2,
            backgroundColor: "bg.panel",
            backdropFilter: "blur({blurs.base})",
            border: "1px solid",
            borderColor: "border",
            borderRadius: "l3",
            boxShadow: "2xl",
            paddingX: 4,
            paddingY: 3,
            maxWidth: "2xl",
            flexWrap: "wrap",
            justifyContent: "center",
            "& > button": {
                flexShrink: 0
            }
        },
        selectionTrigger: {
            fontSize: "sm",
            fontWeight: "medium",
            color: "fg.medium",
            display: "flex",
            alignItems: "center"
        },
        separator: {
            width: "1px",
            height: 6,
            backgroundColor: "border",
            marginX: 1
        },
        closeTrigger: {
            flexShrink: 0
        }
    },
    variants: {
        size: {
            sm: {
                content: {
                    paddingX: 3,
                    paddingY: 2,
                    gap: 1.5
                },
                selectionTrigger: {
                    fontSize: "xs"
                }
            },
            md: {
                content: {
                    paddingX: 4,
                    paddingY: 3,
                    gap: 2
                },
                selectionTrigger: {
                    fontSize: "sm"
                }
            },
            lg: {
                content: {
                    paddingX: 5,
                    paddingY: 4,
                    gap: 3
                },
                selectionTrigger: {
                    fontSize: "md"
                }
            }
        }
    },
    defaultVariants: {
        size: "md"
    }
});
