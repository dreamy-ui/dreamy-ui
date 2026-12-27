import type { ConditionalValue } from '../types/system';
import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type ActionBarVariant = {
  size?: "sm" | "md" | "lg"
}

export type ActionBarVariantProps = {
  [K in keyof ActionBarVariant]?: ConditionalValue<ActionBarVariant[K]>
}

export type ActionBarVariantMap = RecipeVariantMap<ActionBarVariant>

export type ActionBarSlot = "root" | "content" | "selectionTrigger" | "separator" | "closeTrigger"

export type ActionBarRecipe = ConfigSlotRecipeRuntimeFn<ActionBarSlot, ActionBarVariantProps, ActionBarVariantMap>

export declare const actionBar: ActionBarRecipe;