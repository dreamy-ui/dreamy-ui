import type { ConditionalValue } from '../types/system';
import type { ConfigRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type CollapseVariant = {}

export type CollapseVariantProps = {
  [K in keyof CollapseVariant]?: ConditionalValue<CollapseVariant[K]>
}

export type CollapseVariantMap = RecipeVariantMap<CollapseVariant>

export type CollapseRecipe = ConfigRecipeRuntimeFn<CollapseVariantProps, CollapseVariantMap>

export declare const collapse: CollapseRecipe;