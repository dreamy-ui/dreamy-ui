import type { ConditionalValue } from '../types/system';
import type { ConfigRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type AvatarVariant = {
  size?: "sm" | "md" | "lg"
  showBorder?: boolean
  scheme?: "primary" | "secondary" | "success" | "warning" | "error" | "info" | "none"
  variant?: "filled" | "subtle" | "outline"
}

export type AvatarVariantProps = {
  [K in keyof AvatarVariant]?: ConditionalValue<AvatarVariant[K]>
}

export type AvatarVariantMap = RecipeVariantMap<AvatarVariant>

export type AvatarRecipe = ConfigRecipeRuntimeFn<AvatarVariantProps, AvatarVariantMap>

export declare const avatar: AvatarRecipe;