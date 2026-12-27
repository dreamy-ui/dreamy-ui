import type { ConditionalValue } from '../types/system';
import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type FieldsetVariant = {
  size?: "sm" | "md" | "lg"
}

export type FieldsetVariantProps = {
  [K in keyof FieldsetVariant]?: ConditionalValue<FieldsetVariant[K]>
}

export type FieldsetVariantMap = RecipeVariantMap<FieldsetVariant>

export type FieldsetSlot = "root" | "legend" | "helperText" | "errorText" | "header" | "content" | "footer"

export type FieldsetRecipe = ConfigSlotRecipeRuntimeFn<FieldsetSlot, FieldsetVariantProps, FieldsetVariantMap>

export declare const fieldset: FieldsetRecipe;