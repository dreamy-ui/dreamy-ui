import type { ConditionalValue } from '../types/system';
import type { ConfigRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type ProgressVariant = {
  isIndeterminate?: boolean
  size?: "sm" | "md" | "lg"
  scheme?: "primary" | "secondary" | "success" | "warning" | "error" | "info" | "none"
}

export type ProgressVariantProps = {
  [K in keyof ProgressVariant]?: ConditionalValue<ProgressVariant[K]>
}

export type ProgressVariantMap = RecipeVariantMap<ProgressVariant>

export type ProgressRecipe = ConfigRecipeRuntimeFn<ProgressVariantProps, ProgressVariantMap>

export declare const progress: ProgressRecipe;