import { defineSlotRecipe } from "@pandacss/dev";

/**
 * Empty metadata slot recipe so Panda's build-time source transform (`transform: true`)
 * rewrites style props on `PinInput.*` subcomponents into static `className` strings.
 * PinInput reuses the `input` recipe at runtime for visual styling.
 */
export const pinInput = defineSlotRecipe({
    className: "pinInput",
    description:
        "Metadata-only slot recipe enabling Panda CSS build-time JSX style prop transforms for PinInput subcomponents without emitting extra CSS.",
    slots: ["root"],
    jsx: ["PinInput", "PinInput.Root", "PinInput.Group", "PinInput.Separator", "PinInput.Field"],
    base: {}
});
