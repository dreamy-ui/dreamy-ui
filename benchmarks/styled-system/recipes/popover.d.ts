import type { ConditionalValue } from '../types/system';
import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type PopoverVariant = {
  size?: "sm" | "md" | "reference" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl" | "6xl" | "7xl" | "8xl"
}

export type PopoverVariantProps = {
  [K in keyof PopoverVariant]?: ConditionalValue<PopoverVariant[K]>
}

export type PopoverVariantMap = RecipeVariantMap<PopoverVariant>

export type PopoverSlot = "content" | "body" | "header" | "footer" | "close" | "arrow"

export type PopoverRecipe = ConfigSlotRecipeRuntimeFn<PopoverSlot, PopoverVariantProps, PopoverVariantMap>

export declare const popover: PopoverRecipe;