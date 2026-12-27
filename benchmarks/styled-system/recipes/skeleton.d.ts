import type { ConditionalValue } from '../types/system';
import type { ConfigRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type SkeletonVariant = {
  isLoaded?: boolean
  variant?: "pulse" | "shine" | "none"
}

export type SkeletonVariantProps = {
  [K in keyof SkeletonVariant]?: ConditionalValue<SkeletonVariant[K]>
}

export type SkeletonVariantMap = RecipeVariantMap<SkeletonVariant>

export type SkeletonRecipe = ConfigRecipeRuntimeFn<SkeletonVariantProps, SkeletonVariantMap>

export declare const skeleton: SkeletonRecipe;