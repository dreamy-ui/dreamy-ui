import type { ConfigRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type ButtonVariant = {
  variant?: "primary" | "secondary" | "danger" | "dangerSubtle" | "solid" | "outline" | "filledOutline" | "ghost" | "link"
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl"
  scheme?: "primary" | "secondary" | "success" | "warning" | "error" | "info" | "none"
}

export type ButtonVariantProps = {
  [K in keyof ButtonVariant]?: ButtonVariant[K] | undefined
}

export type ButtonVariantMap = RecipeVariantMap<ButtonVariant>

export type ButtonRecipe = ConfigRecipeRuntimeFn<ButtonVariantProps, ButtonVariantMap>

export declare const button: ButtonRecipe;