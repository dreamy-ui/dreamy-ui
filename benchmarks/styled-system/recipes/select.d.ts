import type { ConditionalValue } from '../types/system';
import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type SelectVariant = {
  variant?: "plain" | "stretched"
  triggerVariant?: "outline" | "solid" | "filledOutline"
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl"
  selectedItemBackgroundScheme?: "primary" | "secondary" | "success" | "warning" | "error" | "info" | "none"
  selectedItemVariant?: "solid" | "subtle"
}

export type SelectVariantProps = {
  [K in keyof SelectVariant]?: ConditionalValue<SelectVariant[K]>
}

export type SelectVariantMap = RecipeVariantMap<SelectVariant>

export type SelectSlot = "root" | "trigger" | "indicatorGroup" | "indicator" | "clearButton" | "content" | "item" | "itemIndicator" | "control"

export type SelectRecipe = ConfigSlotRecipeRuntimeFn<SelectSlot, SelectVariantProps, SelectVariantMap>

export declare const select: SelectRecipe;