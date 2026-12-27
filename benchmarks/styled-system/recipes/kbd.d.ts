import type { ConditionalValue } from '../types/system';
import type { ConfigRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type KbdVariant = {
  variant?: "subtle" | "plain"
  size?: "sm" | "md" | "lg"
}

export type KbdVariantProps = {
  [K in keyof KbdVariant]?: ConditionalValue<KbdVariant[K]>
}

export type KbdVariantMap = RecipeVariantMap<KbdVariant>

export type KbdRecipe = ConfigRecipeRuntimeFn<KbdVariantProps, KbdVariantMap>

export declare const kbd: KbdRecipe;