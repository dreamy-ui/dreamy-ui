import type { ConfigRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type BadgeVariant = {
  variant?: "outline" | "subtle" | "plain" | "pill" | "pillOutline"
  dot?: boolean
  scheme?: "primary" | "secondary" | "success" | "warning" | "error" | "info" | "none"
  dotScheme?: "primary" | "secondary" | "success" | "warning" | "error" | "info" | "none"
}

export type BadgeVariantProps = {
  [K in keyof BadgeVariant]?: BadgeVariant[K] | undefined
}

export type BadgeVariantMap = RecipeVariantMap<BadgeVariant>

export type BadgeRecipe = ConfigRecipeRuntimeFn<BadgeVariantProps, BadgeVariantMap>

export declare const badge: BadgeRecipe;