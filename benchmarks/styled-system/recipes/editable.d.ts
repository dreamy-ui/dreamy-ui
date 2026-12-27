import type { ConditionalValue } from '../types/system';
import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type EditableVariant = {
  variant?: "plain" | "soft"
}

export type EditableVariantProps = {
  [K in keyof EditableVariant]?: ConditionalValue<EditableVariant[K]>
}

export type EditableVariantMap = RecipeVariantMap<EditableVariant>

export type EditableSlot = "root" | "preview" | "input" | "editButton" | "submitButton" | "cancelButton"

export type EditableRecipe = ConfigSlotRecipeRuntimeFn<EditableSlot, EditableVariantProps, EditableVariantMap>

export declare const editable: EditableRecipe;