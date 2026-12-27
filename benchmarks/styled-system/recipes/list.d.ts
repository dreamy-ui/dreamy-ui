import type { ConditionalValue } from '../types/system';
import type { ConfigRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type ListVariant = {}

export type ListVariantProps = {
  [K in keyof ListVariant]?: ConditionalValue<ListVariant[K]>
}

export type ListVariantMap = RecipeVariantMap<ListVariant>

export type ListRecipe = ConfigRecipeRuntimeFn<ListVariantProps, ListVariantMap>

export declare const list: ListRecipe;