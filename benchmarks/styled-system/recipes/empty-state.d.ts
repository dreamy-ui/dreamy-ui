import type { ConditionalValue } from '../types/system';
import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type EmptyStateVariant = {
  size?: "sm" | "md" | "lg"
}

export type EmptyStateVariantProps = {
  [K in keyof EmptyStateVariant]?: ConditionalValue<EmptyStateVariant[K]>
}

export type EmptyStateVariantMap = RecipeVariantMap<EmptyStateVariant>

export type EmptyStateSlot = "root" | "content" | "indicator" | "title" | "description"

export type EmptyStateRecipe = ConfigSlotRecipeRuntimeFn<EmptyStateSlot, EmptyStateVariantProps, EmptyStateVariantMap>

export declare const emptyState: EmptyStateRecipe;