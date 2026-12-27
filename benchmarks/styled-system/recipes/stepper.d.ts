import type { ConditionalValue } from '../types/system';
import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type StepperVariant = {
  variant?: "solid" | "subtle"
  scheme?: "primary" | "secondary" | "success" | "warning" | "error" | "info" | "none"
  size?: "sm" | "md" | "lg"
}

export type StepperVariantProps = {
  [K in keyof StepperVariant]?: ConditionalValue<StepperVariant[K]>
}

export type StepperVariantMap = RecipeVariantMap<StepperVariant>

export type StepperSlot = "root" | "list" | "item" | "trigger" | "indicator" | "title" | "description" | "separator" | "content" | "completedContent" | "nextTrigger" | "prevTrigger"

export type StepperRecipe = ConfigSlotRecipeRuntimeFn<StepperSlot, StepperVariantProps, StepperVariantMap>

export declare const stepper: StepperRecipe;