import { defineRecipe } from "@pandacss/dev";

export const link = defineRecipe({
    className: "link",
    description:
        "A styled anchor link for navigation with typographic size scales and hover color transitions.",
    jsx: ["Link"],
    base: {},
    variants: {
        variant: {
            link: {
                fontWeight: "semibold",
                transition: "colors",
                _hover: {
                    color: "fg.max"
                }
            },
            heading: {
                textStyle: "xl",
                fontWeight: "bold",
                fontFamily: "heading"
            }
        },
        size: {
            xs: { textStyle: "xs" },
            sm: { textStyle: "sm" },
            md: { textStyle: "md" },
            lg: { textStyle: "lg" },
            xl: { textStyle: "xl" },
            "2xl": { textStyle: "2xl" },
            "3xl": { textStyle: "3xl" },
            "4xl": { textStyle: "4xl" },
            "5xl": { textStyle: "5xl" },
            "6xl": { textStyle: "6xl" },
            "7xl": { textStyle: "7xl" }
        }
    },
    defaultVariants: {
        variant: "link"
    }
});
