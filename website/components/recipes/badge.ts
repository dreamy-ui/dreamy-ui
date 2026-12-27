import { getColorSchemes } from "@dreamy-ui/panda-preset";
import { defineRecipe } from "@pandacss/dev";

export const badge = defineRecipe({
    className: "badge",
    description:
        "A compact uppercase label for statuses, counts, or tags beside other content. pill (default) uses a 10% scheme-tinted fill with a fully rounded shape and extra padding; pillOutline adds a matching border to the pill shape (and uses neutral alpha/border styling when scheme is none); outline shows scheme-colored text with a matching border and no fill; subtle adds a 10% tinted background; plain is text-only with no border or background. Set dot to true on any variant to prepend a status indicator dot colored by dotScheme or the badge scheme.",
    jsx: ["Badge"],
    staticCss: ["*"],
    base: {
        display: "inline-flex",
        alignItems: "center",
        whiteSpace: "nowrap",
        verticalAlign: "middle",
        px: 1,
        textTransform: "uppercase",
        fontSize: "xs",
        borderRadius: "sm",
        fontWeight: "bold",
        width: "fit-content"
    },
    defaultVariants: {
        variant: "pill",
        scheme: "primary",
        dot: false
    },
    variants: {
        variant: {
            outline: {
                border: "1px solid",
                borderColor: "var(--badge-color)",
                color: "var(--badge-color)",
                bg: "transparent"
            },
            subtle: {
                color: "var(--badge-color)",
                bg: "var(--badge-color)/10"
            },
            plain: {
                color: "var(--badge-color)",
                bg: "transparent"
            },
            pill: {
                color: "var(--badge-color)",
                bg: "var(--badge-color)/10",
                borderRadius: "full",
                px: 2.5,
                py: 0.5
            },
            pillOutline: {
                color: "var(--badge-color)",
                bg: "var(--badge-color)/10",
                borderWidth: "1px",
                borderStyle: "solid",
                borderColor: "var(--badge-color)/25",
                borderRadius: "full",
                px: 2.5,
                py: 0.5
            }
        },
        dot: {
            true: {
                gap: 1.5,
                _before: {
                    content: '""',
                    display: "inline-block",
                    width: "1.5",
                    height: "1.5",
                    borderRadius: "full",
                    bg: "var(--badge-dot-color, var(--badge-color))",
                    flexShrink: 0
                }
            },
            false: {}
        },
        scheme: getColorSchemes("--badge-color"),
        dotScheme: getColorSchemes("--badge-dot-color")
    },
    compoundVariants: [
        {
            variant: "pillOutline",
            scheme: "none",
            css: {
                bg: "alpha.50",
                borderColor: "border",
                color: "fg"
            }
        }
    ]
});
