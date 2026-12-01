import { defineParts } from "@dreamy-ui/panda-preset";
import { defineRecipe } from "@pandacss/dev";

const parts = defineParts({
    root: {
        selector: "&"
    },
    label: {
        selector: "& [data-part='label']"
    },
    error: {
        selector: "& [data-part='error']"
    },
    hint: {
        selector: "& [data-part='hint'], [data-part='set']:has(&) > [data-part='hint']"
    },
    requiredIndicator: {
        selector: "& [data-part='requiredIndicator']"
    },
    errorIcon: {
        selector: "& [data-part='errorIcon']"
    },
    set: {
        selector: "[data-part='set']:has(&), &[data-part='set']"
    },
    legend: {
        selector: "[data-part='set']:has(&) [data-part='legend'], & [data-part='legend']"
    },
    group: {
        selector: "[data-part='set']:has(&) [data-part='group'], & [data-part='group']"
    }
});

export { parts as fieldParts };

export const field = defineRecipe({
    className: "field",
    description:
        "A form field wrapper that pairs a label, control, hint text, and error message around inputs. orientation vertical stacks the label above the control; horizontal places the label in a fixed-width column beside the control.",
    jsx: [
        "Field.Root",
        "Field.Label",
        "Field.Error",
        "Field.Hint",
        "Field.ErrorIcon",
        "Field.Set",
        "Field.Legend",
        "Field.Group",
        "Field.Control"
    ],
    base: parts({
        set: {
            display: "flex",
            flexDirection: "column",
            gap: 3,
            width: "full",
            borderWidth: 0,
            margin: 0,
            padding: 0,
            "&[data-disabled], &:disabled": {
                opacity: 0.6
            }
        },
        legend: {
            color: "fg",
            fontWeight: "semibold",
            textStyle: "md",
            "&[data-disabled]": {
                opacity: 0.5
            }
        },
        group: {
            display: "flex",
            flexDirection: "column",
            gap: 4,
            width: "full"
        },
        root: {
            width: "100%",
            position: "relative",
            display: "flex",
            gap: 1.5,
            "& > *": {
                width: "full"
            }
        },
        label: {
            display: "flex",
            alignItems: "center",
            textAlign: "start",
            textStyle: "sm",
            fontWeight: "medium",
            opacity: 1,
            width: "100%",
            _disabled: {
                opacity: 0.4
            }
        },
        error: {
            fontSize: "sm",
            color: "{colors.error}",
            display: "flex",
            alignItems: "center",
            fontWeight: "medium",
            gap: 1
        },
        errorIcon: {
            color: "{colors.error}",
            width: "4",
            height: "4",
            flexShrink: 0
        },
        hint: {
            fontSize: "sm",
            color: "{colors.fg.medium}"
        },
        requiredIndicator: {
            color: "{colors.error}",
            marginStart: 0.5
        }
    }),
    variants: {
        orientation: {
            vertical: parts({
                root: {
                    flexDirection: "column",
                    alignItems: "flex-start"
                }
            }),
            horizontal: parts({
                root: {
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between"
                },
                label: {
                    flex: "0 0 var(--field-label-width, 80px)"
                }
            })
        }
    },
    defaultVariants: {
        orientation: "vertical"
    }
});
