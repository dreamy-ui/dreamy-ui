import { getColorSchemes } from "@dreamy-ui/panda-preset";
import { defineRecipe } from "@pandacss/dev";

export const badge = defineRecipe({
    className: "badge",
    description:
        "A compact uppercase label for statuses, counts, or tags beside other content. pill (default) uses a 10% scheme-tinted fill with a fully rounded shape and extra padding; outline shows scheme-colored text with a matching border and no fill; subtle adds a 10% tinted background; plain is text-only with no border or background; dot displays a scheme-colored indicator dot before the label inside a subtle pill border.",
    jsx: ["Badge"],
    base: {
        display: "flex",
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
        scheme: "primary"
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
            dot: {
                gap: 1.5,
                borderRadius: "full",
                px: 2.5,
                py: 0.5,
                bg: "alpha.50",
                borderWidth: "1px",
                borderStyle: "solid",
                borderColor: "border",
                color: "fg",
                _before: {
                    content: '""',
                    display: "inline-block",
                    width: "1.5",
                    height: "1.5",
                    borderRadius: "full",
                    bg: "var(--badge-color)",
                    flexShrink: 0
                }
            }
        },
        scheme: getColorSchemes("--badge-color")
    }
});
