import type { ConditionalValue } from '../types/system';
import type { ConfigRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type MotionVariant = {}

export type MotionVariantProps = {
  [K in keyof MotionVariant]?: ConditionalValue<MotionVariant[K]>
}

export type MotionVariantMap = RecipeVariantMap<MotionVariant>

export type MotionRecipe = ConfigRecipeRuntimeFn<MotionVariantProps, MotionVariantMap>

export declare const motion: MotionRecipe;