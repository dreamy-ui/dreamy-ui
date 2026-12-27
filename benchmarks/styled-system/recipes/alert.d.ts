import type { ConditionalValue } from '../types/system';
import type { ConfigRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type AlertVariant = {
  variant?: "subtle" | "outline"
}

export type AlertVariantProps = {
  [K in keyof AlertVariant]?: ConditionalValue<AlertVariant[K]>
}

export type AlertVariantMap = RecipeVariantMap<AlertVariant>

export type AlertRecipe = ConfigRecipeRuntimeFn<AlertVariantProps, AlertVariantMap>

export declare const alert: AlertRecipe;