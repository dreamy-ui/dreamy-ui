import type { ConditionalValue } from '../types/system';
import type { ConfigRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type ImageVariant = {}

export type ImageVariantProps = {
  [K in keyof ImageVariant]?: ConditionalValue<ImageVariant[K]>
}

export type ImageVariantMap = RecipeVariantMap<ImageVariant>

export type ImageRecipe = ConfigRecipeRuntimeFn<ImageVariantProps, ImageVariantMap>

export declare const image: ImageRecipe;