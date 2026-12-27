import type { ConditionalValue } from '../types/system';
import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type DatePickerVariant = {
  variant?: "outline" | "solid" | "filledOutline"
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl"
}

export type DatePickerVariantProps = {
  [K in keyof DatePickerVariant]?: ConditionalValue<DatePickerVariant[K]>
}

export type DatePickerVariantMap = RecipeVariantMap<DatePickerVariant>

export type DatePickerSlot = "root" | "trigger" | "control" | "nav" | "popover" | "calendar" | "calendarHeader" | "calendarTitle" | "calendarNav" | "calendarNavButton" | "calendarGrid" | "calendarGridHeader" | "calendarGridHeaderCell" | "calendarGridBody" | "calendarCell" | "calendarCellButton" | "selectionGrid" | "footer" | "footerButton" | "calendarIcon"

export type DatePickerRecipe = ConfigSlotRecipeRuntimeFn<DatePickerSlot, DatePickerVariantProps, DatePickerVariantMap>

export declare const datePicker: DatePickerRecipe;