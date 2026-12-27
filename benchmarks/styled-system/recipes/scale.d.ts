import type { ConditionalValue } from '../types/system';
import type { ConfigRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type ScaleVariant = {}

export type ScaleVariantProps = {
  [K in keyof ScaleVariant]?: ConditionalValue<ScaleVariant[K]>
}

export type ScaleVariantMap = RecipeVariantMap<ScaleVariant>

export type ScaleRecipe = ConfigRecipeRuntimeFn<ScaleVariantProps, ScaleVariantMap>

export declare const scale: ScaleRecipe;