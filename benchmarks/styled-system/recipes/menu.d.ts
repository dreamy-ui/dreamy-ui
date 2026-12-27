import type { ConditionalValue } from '../types/system';
import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type MenuVariant = {
  variant?: "plain" | "stretched"
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl"
}

export type MenuVariantProps = {
  [K in keyof MenuVariant]?: ConditionalValue<MenuVariant[K]>
}

export type MenuVariantMap = RecipeVariantMap<MenuVariant>

export type MenuSlot = "root" | "content" | "item" | "control"

export type MenuRecipe = ConfigSlotRecipeRuntimeFn<MenuSlot, MenuVariantProps, MenuVariantMap>

export declare const menu: MenuRecipe;