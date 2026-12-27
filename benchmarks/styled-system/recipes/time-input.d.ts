import type { ConditionalValue } from '../types/system';
import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type TimeInputVariant = {
  variant?: "outline" | "solid" | "filledOutline"
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl"
}

export type TimeInputVariantProps = {
  [K in keyof TimeInputVariant]?: ConditionalValue<TimeInputVariant[K]>
}

export type TimeInputVariantMap = RecipeVariantMap<TimeInputVariant>

export type TimeInputSlot = "root" | "trigger" | "segment" | "separator" | "indicator"

export type TimeInputRecipe = ConfigSlotRecipeRuntimeFn<TimeInputSlot, TimeInputVariantProps, TimeInputVariantMap>

export declare const timeInput: TimeInputRecipe;