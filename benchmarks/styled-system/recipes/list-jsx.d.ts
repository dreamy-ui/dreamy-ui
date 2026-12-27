import type { ConditionalValue } from '../types/system';
import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type ListJsxVariant = {}

export type ListJsxVariantProps = {
  [K in keyof ListJsxVariant]?: ConditionalValue<ListJsxVariant[K]>
}

export type ListJsxVariantMap = RecipeVariantMap<ListJsxVariant>

export type ListJsxSlot = "root"

export type ListJsxRecipe = ConfigSlotRecipeRuntimeFn<ListJsxSlot, ListJsxVariantProps, ListJsxVariantMap>

export declare const listJsx: ListJsxRecipe;