import type { ConditionalValue } from '../types/system';
import type { ConfigRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type IconVariant = {
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl"
}

export type IconVariantProps = {
  [K in keyof IconVariant]?: ConditionalValue<IconVariant[K]>
}

export type IconVariantMap = RecipeVariantMap<IconVariant>

export type IconRecipe = ConfigRecipeRuntimeFn<IconVariantProps, IconVariantMap>

export declare const icon: IconRecipe;