import type { ConditionalValue } from '../types/system';
import type { ConfigRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type ThemeVariant = {}

export type ThemeVariantProps = {
  [K in keyof ThemeVariant]?: ConditionalValue<ThemeVariant[K]>
}

export type ThemeVariantMap = RecipeVariantMap<ThemeVariant>

export type ThemeRecipe = ConfigRecipeRuntimeFn<ThemeVariantProps, ThemeVariantMap>

export declare const theme: ThemeRecipe;