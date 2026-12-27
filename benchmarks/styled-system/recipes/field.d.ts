import type { ConditionalValue } from '../types/system';
import type { ConfigRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type FieldVariant = {
  orientation?: "vertical" | "horizontal"
}

export type FieldVariantProps = {
  [K in keyof FieldVariant]?: ConditionalValue<FieldVariant[K]>
}

export type FieldVariantMap = RecipeVariantMap<FieldVariant>

export type FieldRecipe = ConfigRecipeRuntimeFn<FieldVariantProps, FieldVariantMap>

export declare const field: FieldRecipe;