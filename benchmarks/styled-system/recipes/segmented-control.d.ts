import type { ConditionalValue } from '../types/system';
import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type SegmentedControlVariant = {
  variant?: "filled" | "surface" | "outline"
  size?: "sm" | "md" | "lg"
  fitted?: boolean
}

export type SegmentedControlVariantProps = {
  [K in keyof SegmentedControlVariant]?: ConditionalValue<SegmentedControlVariant[K]>
}

export type SegmentedControlVariantMap = RecipeVariantMap<SegmentedControlVariant>

export type SegmentedControlSlot = "root" | "indicator" | "item"

export type SegmentedControlRecipe = ConfigSlotRecipeRuntimeFn<SegmentedControlSlot, SegmentedControlVariantProps, SegmentedControlVariantMap>

export declare const segmentedControl: SegmentedControlRecipe;