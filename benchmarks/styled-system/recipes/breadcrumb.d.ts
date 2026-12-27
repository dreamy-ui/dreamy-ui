import type { ConditionalValue } from '../types/system';
import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type BreadcrumbVariant = {
  size?: "sm" | "md" | "lg"
  variant?: "plain" | "underline"
}

export type BreadcrumbVariantProps = {
  [K in keyof BreadcrumbVariant]?: ConditionalValue<BreadcrumbVariant[K]>
}

export type BreadcrumbVariantMap = RecipeVariantMap<BreadcrumbVariant>

export type BreadcrumbSlot = "root" | "list" | "item" | "link" | "currentLink" | "separator" | "ellipsis"

export type BreadcrumbRecipe = ConfigSlotRecipeRuntimeFn<BreadcrumbSlot, BreadcrumbVariantProps, BreadcrumbVariantMap>

export declare const breadcrumb: BreadcrumbRecipe;