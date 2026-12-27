import type { ConditionalValue } from '../types/system';
import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type FieldJsxVariant = {}

export type FieldJsxVariantProps = {
  [K in keyof FieldJsxVariant]?: ConditionalValue<FieldJsxVariant[K]>
}

export type FieldJsxVariantMap = RecipeVariantMap<FieldJsxVariant>

export type FieldJsxSlot = "root"

export type FieldJsxRecipe = ConfigSlotRecipeRuntimeFn<FieldJsxSlot, FieldJsxVariantProps, FieldJsxVariantMap>

export declare const fieldJsx: FieldJsxRecipe;