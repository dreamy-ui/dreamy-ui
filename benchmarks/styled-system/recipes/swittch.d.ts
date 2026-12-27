import type { ConditionalValue } from '../types/system';
import type { ConfigRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type SwittchVariant = {
  size?: "sm" | "md" | "lg"
  scheme?: "primary" | "secondary" | "success" | "warning" | "error" | "info" | "none"
}

export type SwittchVariantProps = {
  [K in keyof SwittchVariant]?: ConditionalValue<SwittchVariant[K]>
}

export type SwittchVariantMap = RecipeVariantMap<SwittchVariant>

export type SwittchRecipe = ConfigRecipeRuntimeFn<SwittchVariantProps, SwittchVariantMap>

export declare const swittch: SwittchRecipe;