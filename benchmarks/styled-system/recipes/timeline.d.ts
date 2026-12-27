import type { ConditionalValue } from '../types/system';
import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type TimelineVariant = {
  variant?: "solid" | "subtle" | "outline"
  scheme?: "primary" | "secondary" | "success" | "warning" | "error" | "info" | "none"
  size?: "sm" | "md" | "lg"
}

export type TimelineVariantProps = {
  [K in keyof TimelineVariant]?: ConditionalValue<TimelineVariant[K]>
}

export type TimelineVariantMap = RecipeVariantMap<TimelineVariant>

export type TimelineSlot = "root" | "item" | "indicator" | "connector" | "content" | "title" | "time" | "description"

export type TimelineRecipe = ConfigSlotRecipeRuntimeFn<TimelineSlot, TimelineVariantProps, TimelineVariantMap>

export declare const timeline: TimelineRecipe;