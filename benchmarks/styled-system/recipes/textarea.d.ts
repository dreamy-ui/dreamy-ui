import type { ConditionalValue } from '../types/system';
import type { ConfigRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type TextareaVariant = {
  size?: "sm" | "md" | "lg" | "xl" | "2xl"
  variant?: "outline" | "filled" | "flushed" | "filledOutline"
}

export type TextareaVariantProps = {
  [K in keyof TextareaVariant]?: ConditionalValue<TextareaVariant[K]>
}

export type TextareaVariantMap = RecipeVariantMap<TextareaVariant>

export type TextareaRecipe = ConfigRecipeRuntimeFn<TextareaVariantProps, TextareaVariantMap>

export declare const textarea: TextareaRecipe;