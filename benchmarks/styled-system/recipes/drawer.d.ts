import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type DrawerVariant = {
  variant?: "simple" | "inset"
  placement?: "right" | "left" | "top" | "bottom"
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl" | "6xl" | "7xl" | "8xl" | "full"
}

export type DrawerVariantProps = {
  [K in keyof DrawerVariant]?: DrawerVariant[K] | undefined
}

export type DrawerVariantMap = RecipeVariantMap<DrawerVariant>

export type DrawerSlot = "overlay" | "container" | "content" | "body" | "header" | "footer" | "close" | "grabber" | "grabberIndicator" | "trigger" | "title" | "description" | "swipeArea"

export type DrawerRecipe = ConfigSlotRecipeRuntimeFn<DrawerSlot, DrawerVariantProps, DrawerVariantMap>

export declare const drawer: DrawerRecipe;