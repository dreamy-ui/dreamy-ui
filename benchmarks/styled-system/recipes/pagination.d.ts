import type { ConditionalValue } from '../types/system';
import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type PaginationVariant = {
  size?: "sm" | "md" | "lg" | "xl" | "2xl"
}

export type PaginationVariantProps = {
  [K in keyof PaginationVariant]?: ConditionalValue<PaginationVariant[K]>
}

export type PaginationVariantMap = RecipeVariantMap<PaginationVariant>

export type PaginationSlot = "root" | "item" | "ellipsis" | "firstTrigger" | "prevTrigger" | "nextTrigger" | "lastTrigger"

export type PaginationRecipe = ConfigSlotRecipeRuntimeFn<PaginationSlot, PaginationVariantProps, PaginationVariantMap>

export declare const pagination: PaginationRecipe;