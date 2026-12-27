import type { ConditionalValue } from '../types/system';
import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type ToastVariant = {}

export type ToastVariantProps = {
  [K in keyof ToastVariant]?: ConditionalValue<ToastVariant[K]>
}

export type ToastVariantMap = RecipeVariantMap<ToastVariant>

export type ToastSlot = "region" | "root" | "container" | "title" | "description" | "icon" | "action" | "cancel" | "close"

export type ToastRecipe = ConfigSlotRecipeRuntimeFn<ToastSlot, ToastVariantProps, ToastVariantMap>

export declare const toast: ToastRecipe;