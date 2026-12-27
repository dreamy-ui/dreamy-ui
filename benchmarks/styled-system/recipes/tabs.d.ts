import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type TabsVariant = {
  variant?: "filled" | "underline" | "filled-simple" | "folder"
  fitted?: boolean
  size?: "sm" | "md" | "lg"
  orientation?: "vertical" | "horizontal"
}

export type TabsVariantProps = {
  [K in keyof TabsVariant]?: TabsVariant[K] | undefined
}

export type TabsVariantMap = RecipeVariantMap<TabsVariant>

export type TabsSlot = "root" | "tabList" | "tab" | "tabPanels" | "tabPanel" | "tabIndicator"

export type TabsRecipe = ConfigSlotRecipeRuntimeFn<TabsSlot, TabsVariantProps, TabsVariantMap>

export declare const tabs: TabsRecipe;