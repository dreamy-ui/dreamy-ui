import type { ConditionalValue } from '../types/system';
import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type PasswordInputVariant = {
  size?: "sm" | "md" | "lg" | "xl" | "2xl"
  variant?: "outline" | "filled" | "flushed" | "filledOutline"
}

export type PasswordInputVariantProps = {
  [K in keyof PasswordInputVariant]?: ConditionalValue<PasswordInputVariant[K]>
}

export type PasswordInputVariantMap = RecipeVariantMap<PasswordInputVariant>

export type PasswordInputSlot = "root" | "input" | "toggle"

export type PasswordInputRecipe = ConfigSlotRecipeRuntimeFn<PasswordInputSlot, PasswordInputVariantProps, PasswordInputVariantMap>

export declare const passwordInput: PasswordInputRecipe;