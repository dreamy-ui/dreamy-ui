import type { ConditionalValue } from '../types/system';
import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type CommandVariant = {
  variant?: "inline" | "plain"
  size?: "sm" | "md" | "lg"
}

export type CommandVariantProps = {
  [K in keyof CommandVariant]?: ConditionalValue<CommandVariant[K]>
}

export type CommandVariantMap = RecipeVariantMap<CommandVariant>

export type CommandSlot = "root" | "inputWrapper" | "inputIcon" | "input" | "list" | "empty" | "status" | "group" | "groupLabel" | "item" | "itemIcon" | "itemText" | "shortcut" | "separator" | "footer" | "hint" | "dialogContent" | "srOnly"

export type CommandRecipe = ConfigSlotRecipeRuntimeFn<CommandSlot, CommandVariantProps, CommandVariantMap>

export declare const command: CommandRecipe;