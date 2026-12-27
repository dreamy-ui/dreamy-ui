import type { ConditionalValue } from '../types/system';
import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type HoverCardVariant = {
  size?: "sm" | "md" | "lg"
}

export type HoverCardVariantProps = {
  [K in keyof HoverCardVariant]?: ConditionalValue<HoverCardVariant[K]>
}

export type HoverCardVariantMap = RecipeVariantMap<HoverCardVariant>

export type HoverCardSlot = "content" | "header" | "body" | "footer" | "arrow"

export type HoverCardRecipe = ConfigSlotRecipeRuntimeFn<HoverCardSlot, HoverCardVariantProps, HoverCardVariantMap>

export declare const hoverCard: HoverCardRecipe;