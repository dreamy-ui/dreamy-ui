import { defineRecipe } from "@pandacss/dev";

/**
 * Empty metadata recipe so Panda's build-time source transform (`transform: true`)
 * rewrites style props on `MotionBox` and `MotionFlex` into static `className`
 * strings while keeping the Motion component tag and animation props intact.
 */
export const motion = defineRecipe({
    className: "motion",
    description:
        "Metadata-only recipe enabling Panda CSS build-time JSX style prop transforms for MotionBox and MotionFlex without emitting extra CSS.",
    jsx: ["MotionBox", "MotionFlex"],
    base: {}
});
