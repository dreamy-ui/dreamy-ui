import type { ConditionalValue } from '../types/system';
import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type RangeSliderVariant = {
  scheme?: "primary" | "secondary" | "success" | "warning" | "error" | "info" | "none"
}

export type RangeSliderVariantProps = {
  [K in keyof RangeSliderVariant]?: ConditionalValue<RangeSliderVariant[K]>
}

export type RangeSliderVariantMap = RecipeVariantMap<RangeSliderVariant>

export type RangeSliderSlot = "root" | "control" | "track" | "trackFilled" | "thumb" | "marker"

export type RangeSliderRecipe = ConfigSlotRecipeRuntimeFn<RangeSliderSlot, RangeSliderVariantProps, RangeSliderVariantMap>

export declare const rangeSlider: RangeSliderRecipe;