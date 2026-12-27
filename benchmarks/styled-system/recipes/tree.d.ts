import type { ConditionalValue } from '../types/system';
import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type TreeVariant = {
  variant?: "subtle" | "solid"
  showLines?: boolean
  scheme?: "primary" | "secondary" | "success" | "warning" | "error" | "info" | "none"
  size?: "sm" | "md" | "lg"
}

export type TreeVariantProps = {
  [K in keyof TreeVariant]?: ConditionalValue<TreeVariant[K]>
}

export type TreeVariantMap = RecipeVariantMap<TreeVariant>

export type TreeSlot = "root" | "item" | "label" | "indicator" | "checkbox" | "group"

export type TreeRecipe = ConfigSlotRecipeRuntimeFn<TreeSlot, TreeVariantProps, TreeVariantMap>

export declare const tree: TreeRecipe;