import type { ConditionalValue } from '../types/system';
import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type RadioCardVariant = {
  size?: "sm" | "md" | "lg"
  variant?: "outline" | "subtle"
  radioVariant?: "solid"
  scheme?: "primary" | "secondary" | "success" | "warning" | "error" | "info" | "none"
}

export type RadioCardVariantProps = {
  [K in keyof RadioCardVariant]?: ConditionalValue<RadioCardVariant[K]>
}

export type RadioCardVariantMap = RecipeVariantMap<RadioCardVariant>

export type RadioCardSlot = "root" | "header" | "title" | "description" | "radio" | "label"

export type RadioCardRecipe = ConfigSlotRecipeRuntimeFn<RadioCardSlot, RadioCardVariantProps, RadioCardVariantMap>

export declare const radioCard: RadioCardRecipe;