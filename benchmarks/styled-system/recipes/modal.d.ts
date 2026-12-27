import type { ConditionalValue } from '../types/system';
import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type ModalVariant = {
  size?: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl" | "6xl" | "7xl" | "8xl" | "full"
  placement?: "top" | "center"
}

export type ModalVariantProps = {
  [K in keyof ModalVariant]?: ConditionalValue<ModalVariant[K]>
}

export type ModalVariantMap = RecipeVariantMap<ModalVariant>

export type ModalSlot = "overlay" | "container" | "content" | "body" | "header" | "footer" | "close"

export type ModalRecipe = ConfigSlotRecipeRuntimeFn<ModalSlot, ModalVariantProps, ModalVariantMap>

export declare const modal: ModalRecipe;