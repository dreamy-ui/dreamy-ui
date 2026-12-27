import { defineSlotRecipe } from "@pandacss/dev";

/**
 * Empty metadata slot recipe so Panda's build-time source transform (`transform: true`)
 * rewrites style props on `Field.*` compound tags into static `className` strings.
 * `field` stays a normal `defineRecipe` at runtime so single-tag `<Field label="..." />`
 * and `field()` keep returning a class string.
 */
export const fieldJsx = defineSlotRecipe({
    className: "fieldJsx",
    description:
        "Metadata-only slot recipe enabling Panda CSS build-time JSX style prop transforms for Field subcomponents without emitting extra CSS.",
    slots: ["root"],
    jsx: [
        "Field",
        "Field.Root",
        "Field.Set",
        "Field.Legend",
        "Field.Group",
        "Field.Control",
        "Field.Label",
        "Field.RequiredIndicator",
        "Field.Error",
        "Field.ErrorIcon",
        "Field.Hint"
    ],
    base: {}
});
