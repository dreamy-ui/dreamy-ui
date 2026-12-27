import type { ConditionalValue } from '../types/system';
import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type JsonTreeViewVariant = {
  variant?: "surface" | "subtle" | "plain"
  showLines?: boolean
  size?: "sm" | "md" | "lg"
}

export type JsonTreeViewVariantProps = {
  [K in keyof JsonTreeViewVariant]?: ConditionalValue<JsonTreeViewVariant[K]>
}

export type JsonTreeViewVariantMap = RecipeVariantMap<JsonTreeViewVariant>

export type JsonTreeViewSlot = "root" | "tree" | "item" | "row" | "indicator" | "spacer" | "group" | "key" | "punctuation" | "value" | "preview" | "typeTag" | "copyButton" | "empty"

export type JsonTreeViewRecipe = ConfigSlotRecipeRuntimeFn<JsonTreeViewSlot, JsonTreeViewVariantProps, JsonTreeViewVariantMap>

export declare const jsonTreeView: JsonTreeViewRecipe;