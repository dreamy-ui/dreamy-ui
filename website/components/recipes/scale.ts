import { defineRecipe } from "@pandacss/dev";

/**
 * Empty metadata recipe so Panda's build-time source transform (`transform: true`)
 * rewrites style props on `Scale` into static `className` strings without applying
 * `Collapse`'s `overflow: hidden` base styles.
 */
export const scale = defineRecipe({
    className: "scale",
    description:
        "Metadata-only recipe enabling Panda CSS build-time JSX style prop transforms for Scale without emitting extra CSS.",
    jsx: ["Scale"],
    base: {}
});
