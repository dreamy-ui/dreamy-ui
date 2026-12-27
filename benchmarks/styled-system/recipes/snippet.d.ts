import type { ConditionalValue } from '../types/system';
import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type SnippetVariant = {
  size?: "sm" | "md" | "lg"
}

export type SnippetVariantProps = {
  [K in keyof SnippetVariant]?: ConditionalValue<SnippetVariant[K]>
}

export type SnippetVariantMap = RecipeVariantMap<SnippetVariant>

export type SnippetSlot = "root" | "header" | "headerInner" | "headerIcon" | "headerContent" | "copy" | "body" | "pre"

export type SnippetRecipe = ConfigSlotRecipeRuntimeFn<SnippetSlot, SnippetVariantProps, SnippetVariantMap>

export declare const snippet: SnippetRecipe;