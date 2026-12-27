import { defineRecipe } from "@pandacss/dev";

/**
 * Empty metadata recipe so Panda's build-time source transform (`transform: true`)
 * rewrites style props on `Span` into static `className` strings while keeping
 * `render`, `asChild`, and `unstyled` semantics intact.
 */
export const span = defineRecipe({
    className: "span",
    description:
        "Metadata-only recipe enabling Panda CSS build-time JSX style prop transforms for Span without emitting extra CSS.",
    jsx: ["Span"],
    base: {}
});
