import type { ConditionalValue } from '../types/system';
import type { ConfigRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type ProgressCircularVariant = {
  size?: "xs" | "sm" | "md" | "lg" | "xl"
  scheme?: "primary" | "secondary" | "success" | "warning" | "error" | "info" | "none"
}

export type ProgressCircularVariantProps = {
  [K in keyof ProgressCircularVariant]?: ConditionalValue<ProgressCircularVariant[K]>
}

export type ProgressCircularVariantMap = RecipeVariantMap<ProgressCircularVariant>

export type ProgressCircularRecipe = ConfigRecipeRuntimeFn<ProgressCircularVariantProps, ProgressCircularVariantMap>

export declare const progressCircular: ProgressCircularRecipe;