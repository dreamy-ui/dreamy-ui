import { definePattern } from "@pandacss/dev";

export const heading = definePattern({
    jsxElement: "h3",
    jsx: ["Heading"],
    properties: {
        variant: {
            type: "enum",
            value: ["heading", "link"]
        },
        size: {
            type: "enum",
            value: ["xs", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl", "5xl", "6xl", "7xl"]
        }
    },
    defaultValues: {
        variant: "heading"
    },
    transform(props, { map }) {
        const { variant, size, ...rest } = props;
        return {
            textStyle: size ?? map(variant, (v) => (v === "heading" ? "xl" : undefined)),
            fontWeight: map(variant, (v) =>
                v === "heading" ? "bold" : v === "link" ? "semibold" : undefined
            ),
            fontFamily: map(variant, (v) => (v === "heading" ? "heading" : undefined)),
            transition: map(variant, (v) => (v === "link" ? "colors" : undefined)),
            _hover: {
                color: map(variant, (v) => (v === "link" ? "fg.max" : undefined))
            },
            ...rest
        };
    }
});
