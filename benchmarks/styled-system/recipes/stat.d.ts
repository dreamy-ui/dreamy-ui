import type { ConditionalValue } from '../types/system';
import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type StatVariant = {
  size?: "sm" | "md" | "lg"
}

export type StatVariantProps = {
  [K in keyof StatVariant]?: ConditionalValue<StatVariant[K]>
}

export type StatVariantMap = RecipeVariantMap<StatVariant>

export type StatSlot = "root" | "label" | "hint" | "valueUnit" | "valueText" | "indicator"

export type StatRecipe = ConfigSlotRecipeRuntimeFn<StatSlot, StatVariantProps, StatVariantMap>

export declare const stat: StatRecipe;