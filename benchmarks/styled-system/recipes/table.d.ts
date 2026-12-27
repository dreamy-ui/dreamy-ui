import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type TableVariant = {
  interactive?: boolean
  striped?: boolean
  showColumnBorder?: boolean
  withBackground?: boolean
  variant?: "simple" | "line" | "bordered"
  size?: "sm" | "md" | "lg"
  scheme?: "primary" | "secondary" | "success" | "warning" | "error" | "info" | "none"
}

export type TableVariantProps = {
  [K in keyof TableVariant]?: TableVariant[K] | undefined
}

export type TableVariantMap = RecipeVariantMap<TableVariant>

export type TableSlot = "root" | "table" | "body" | "header" | "row" | "cell" | "columnHeader" | "caption"

export type TableRecipe = ConfigSlotRecipeRuntimeFn<TableSlot, TableVariantProps, TableVariantMap>

export declare const table: TableRecipe;