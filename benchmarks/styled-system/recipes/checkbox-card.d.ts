import type { ConditionalValue } from '../types/system';
import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type CheckboxCardVariant = {
  size?: "sm" | "md" | "lg"
  variant?: "outline" | "subtle"
  checkboxVariant?: "outline" | "solid"
  scheme?: "primary" | "secondary" | "success" | "warning" | "error" | "info" | "none"
}

export type CheckboxCardVariantProps = {
  [K in keyof CheckboxCardVariant]?: ConditionalValue<CheckboxCardVariant[K]>
}

export type CheckboxCardVariantMap = RecipeVariantMap<CheckboxCardVariant>

export type CheckboxCardSlot = "root" | "header" | "title" | "description" | "checkbox" | "label"

export type CheckboxCardRecipe = ConfigSlotRecipeRuntimeFn<CheckboxCardSlot, CheckboxCardVariantProps, CheckboxCardVariantMap>

export declare const checkboxCard: CheckboxCardRecipe;