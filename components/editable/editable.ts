import { defineSlotRecipe } from "@pandacss/dev";

export const editable = defineSlotRecipe({
    className: "editable",
    description:
        "An inline editable field that toggles between read-only preview and edit mode with submit/cancel actions. plain is text-only with no hover affordance; soft uses a rounded l1 preview that shows an alpha background on hover/focus to signal editability.",
    slots: ["root", "preview", "input", "editButton", "submitButton", "cancelButton"],
    jsx: [
        "Editable.Root",
        "Editable.Preview",
        "Editable.Input",
        "Editable.EditButton",
        "Editable.SubmitButton",
        "Editable.CancelButton"
    ],
    base: {
        root: {
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            gap: 1
        },
        preview: {
            cursor: "text",
            display: "inline-block",
            "&[data-disabled], &[aria-disabled='true']": {
                cursor: "not-allowed",
                opacity: 0.4
            },
            "&[data-invalid], &[aria-invalid='true']": {
                color: "{colors.error}"
            }
        },
        input: {
            outline: 0,
            rounded: "l05",
            _focusVisible: {
                boxShadow: "0 0 0 2px {colors.primary}"
            },
            _disabled: {
                opacity: 0.4,
                cursor: "not-allowed"
            },
            "&[data-invalid], &[aria-invalid='true']": {
                boxShadow: "0 0 0 1px {colors.error}"
            }
        },
        cancelButton: {
            color: "fg.medium",
            fontSize: "sm",
            fontWeight: "medium",
            px: 0,
            py: 0.5,
            rounded: "l1",
            cursor: "pointer",
            transition: "all {durations.normal} {easings.easeInOut}",
            _hover: {
                color: "fg",
                bg: "alpha.50"
            },
            _disabled: {
                opacity: 0.4,
                cursor: "not-allowed",
                pointerEvents: "none"
            }
        },
        submitButton: {
            color: "fg.medium",
            fontSize: "sm",
            fontWeight: "medium",
            px: 0,
            py: 0.5,
            rounded: "l1",
            cursor: "pointer",
            transition: "all {durations.normal} {easings.easeInOut}",
            _hover: {
                color: "fg",
                bg: "alpha.50"
            },
            _disabled: {
                opacity: 0.4,
                cursor: "not-allowed",
                pointerEvents: "none"
            }
        },
        editButton: {
            color: "fg.medium",
            fontSize: "sm",
            fontWeight: "medium",
            px: 0,
            py: 0.5,
            rounded: "l1",
            cursor: "pointer",
            transition: "all {durations.normal} {easings.easeInOut}",
            _hover: {
                color: "fg",
                bg: "alpha.50"
            },
            _disabled: {
                opacity: 0.4,
                cursor: "not-allowed",
                pointerEvents: "none"
            }
        }
    },
    variants: {
        variant: {
            plain: {},
            soft: {
                preview: {
                    rounded: "l1",
                    px: 1,
                    py: 0.5,
                    transition: "background-color {durations.normal} {easings.easeInOut}",
                    _hover: {
                        bg: "alpha.50"
                    },
                    _focusVisible: {
                        bg: "alpha.50",
                        outline: "none"
                    },
                    "&[aria-disabled=true]": {
                        cursor: "not-allowed",
                        _hover: {
                            bg: "transparent"
                        }
                    }
                },
                input: {
                    rounded: "l1",
                    px: 1,
                    py: 0.5
                }
            }
        }
    },
    defaultVariants: {
        variant: "plain"
    }
});
