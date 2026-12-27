import type { ConditionalValue } from '../types/system';
import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type CardVariant = {
  size?: "sm" | "md" | "lg"
  variant?: "elevated" | "outline"
}

export type CardVariantProps = {
  [K in keyof CardVariant]?: ConditionalValue<CardVariant[K]>
}

export type CardVariantMap = RecipeVariantMap<CardVariant>

export type CardSlot = "root" | "header" | "body" | "footer" | "title" | "description"

export type CardRecipe = ConfigSlotRecipeRuntimeFn<CardSlot, CardVariantProps, CardVariantMap>

export declare const card: CardRecipe;