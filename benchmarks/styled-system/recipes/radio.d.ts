import type { ConditionalValue } from '../types/system';
import type { ConfigRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type RadioVariant = {
  size?: "sm" | "md" | "lg"
  variant?: "solid"
  scheme?: "primary" | "secondary" | "success" | "warning" | "error" | "info" | "none"
}

export type RadioVariantProps = {
  [K in keyof RadioVariant]?: ConditionalValue<RadioVariant[K]>
}

export type RadioVariantMap = RecipeVariantMap<RadioVariant>

export type RadioRecipe = ConfigRecipeRuntimeFn<RadioVariantProps, RadioVariantMap>

export declare const radio: RadioRecipe;