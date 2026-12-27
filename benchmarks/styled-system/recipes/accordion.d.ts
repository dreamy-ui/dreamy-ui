import type { ConditionalValue } from '../types/system';
import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type AccordionVariant = {
  size?: "sm" | "md" | "lg"
  variant?: "outline" | "cards" | "solid" | "subtle"
}

export type AccordionVariantProps = {
  [K in keyof AccordionVariant]?: ConditionalValue<AccordionVariant[K]>
}

export type AccordionVariantMap = RecipeVariantMap<AccordionVariant>

export type AccordionSlot = "root" | "item" | "trigger" | "content" | "body" | "icon"

export type AccordionRecipe = ConfigSlotRecipeRuntimeFn<AccordionSlot, AccordionVariantProps, AccordionVariantMap>

export declare const accordion: AccordionRecipe;