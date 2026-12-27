import { defineSlotRecipe } from "@pandacss/dev";

/**
 * Empty metadata slot recipe so Panda's build-time source transform (`transform: true`)
 * rewrites style props on `List.*` compound tags into static `className` strings.
 * `list` stays a normal `defineRecipe` at runtime so `list()` keeps returning a class string.
 */
export const listJsx = defineSlotRecipe({
    className: "listJsx",
    description:
        "Metadata-only slot recipe enabling Panda CSS build-time JSX style prop transforms for List subcomponents without emitting extra CSS.",
    slots: ["root"],
    jsx: ["List", "List.Root", "List.Item"],
    base: {}
});
