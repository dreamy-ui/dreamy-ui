import type { ConditionalValue } from '../types/system';
import type { ConfigRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type LinkVariant = {
  variant?: "link" | "heading"
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl" | "6xl" | "7xl"
}

export type LinkVariantProps = {
  [K in keyof LinkVariant]?: ConditionalValue<LinkVariant[K]>
}

export type LinkVariantMap = RecipeVariantMap<LinkVariant>

export type LinkRecipe = ConfigRecipeRuntimeFn<LinkVariantProps, LinkVariantMap>

export declare const link: LinkRecipe;