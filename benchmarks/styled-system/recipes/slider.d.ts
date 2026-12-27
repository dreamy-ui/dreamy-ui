import type { ConditionalValue } from '../types/system';
import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type SliderVariant = {
  scheme?: "primary" | "secondary" | "success" | "warning" | "error" | "info" | "none"
}

export type SliderVariantProps = {
  [K in keyof SliderVariant]?: ConditionalValue<SliderVariant[K]>
}

export type SliderVariantMap = RecipeVariantMap<SliderVariant>

export type SliderSlot = "root" | "control" | "track" | "trackFilled" | "thumb" | "marker"

export type SliderRecipe = ConfigSlotRecipeRuntimeFn<SliderSlot, SliderVariantProps, SliderVariantMap>

export declare const slider: SliderRecipe;