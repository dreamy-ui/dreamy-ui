import type { ConditionalValue } from '../types/system';
import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type AutocompleteVariant = {
  variant?: "plain" | "stretched"
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl"
  selectedItemBackgroundScheme?: "primary" | "secondary" | "success" | "warning" | "error" | "info" | "none"
}

export type AutocompleteVariantProps = {
  [K in keyof AutocompleteVariant]?: ConditionalValue<AutocompleteVariant[K]>
}

export type AutocompleteVariantMap = RecipeVariantMap<AutocompleteVariant>

export type AutocompleteSlot = "root" | "control" | "icon" | "input" | "sheetDisplay" | "indicatorGroup" | "indicator" | "clearButton" | "content" | "item" | "itemIndicator" | "noResults"

export type AutocompleteRecipe = ConfigSlotRecipeRuntimeFn<AutocompleteSlot, AutocompleteVariantProps, AutocompleteVariantMap>

export declare const autocomplete: AutocompleteRecipe;