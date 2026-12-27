import type { ConditionalValue } from '../types/system';
import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type RatingVariant = {
  size?: "sm" | "md" | "lg"
  scheme?: "primary" | "secondary" | "success" | "warning" | "error" | "info" | "none"
}

export type RatingVariantProps = {
  [K in keyof RatingVariant]?: ConditionalValue<RatingVariant[K]>
}

export type RatingVariantMap = RecipeVariantMap<RatingVariant>

export type RatingSlot = "root" | "item" | "icon"

export type RatingRecipe = ConfigSlotRecipeRuntimeFn<RatingSlot, RatingVariantProps, RatingVariantMap>

export declare const rating: RatingRecipe;