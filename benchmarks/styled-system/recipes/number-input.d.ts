import type { ConditionalValue } from '../types/system';
import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type NumberInputVariant = {
  size?: "sm" | "md" | "lg" | "xl" | "2xl"
  variant?: "outline" | "filled" | "flushed" | "filledOutline"
}

export type NumberInputVariantProps = {
  [K in keyof NumberInputVariant]?: ConditionalValue<NumberInputVariant[K]>
}

export type NumberInputVariantMap = RecipeVariantMap<NumberInputVariant>

export type NumberInputSlot = "root" | "group" | "input" | "decrement" | "increment" | "scrubArea" | "scrubAreaCursor"

export type NumberInputRecipe = ConfigSlotRecipeRuntimeFn<NumberInputSlot, NumberInputVariantProps, NumberInputVariantMap>

export declare const numberInput: NumberInputRecipe;