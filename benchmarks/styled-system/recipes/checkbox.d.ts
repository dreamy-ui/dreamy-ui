import type { ConditionalValue } from '../types/system';
import type { ConfigRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type CheckboxVariant = {
  size?: "sm" | "md" | "lg"
  variant?: "outline" | "solid"
  scheme?: "primary" | "secondary" | "success" | "warning" | "error" | "info" | "none"
}

export type CheckboxVariantProps = {
  [K in keyof CheckboxVariant]?: ConditionalValue<CheckboxVariant[K]>
}

export type CheckboxVariantMap = RecipeVariantMap<CheckboxVariant>

export type CheckboxRecipe = ConfigRecipeRuntimeFn<CheckboxVariantProps, CheckboxVariantMap>

export declare const checkbox: CheckboxRecipe;