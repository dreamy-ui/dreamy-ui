import type { ConditionalValue } from '../types/system';
import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type DateRangePickerVariant = {
  variant?: "outline" | "solid" | "filledOutline"
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl"
}

export type DateRangePickerVariantProps = {
  [K in keyof DateRangePickerVariant]?: ConditionalValue<DateRangePickerVariant[K]>
}

export type DateRangePickerVariantMap = RecipeVariantMap<DateRangePickerVariant>

export type DateRangePickerSlot = "root" | "trigger" | "popover" | "calendar" | "calendarHeader" | "calendarTitle" | "calendarNav" | "calendarNavButton" | "calendarGrid" | "calendarGridHeader" | "calendarGridHeaderCell" | "calendarGridBody" | "calendarCell" | "calendarCellButton" | "rangePreset" | "rangePresetButton" | "footer" | "footerButton"

export type DateRangePickerRecipe = ConfigSlotRecipeRuntimeFn<DateRangePickerSlot, DateRangePickerVariantProps, DateRangePickerVariantMap>

export declare const dateRangePicker: DateRangePickerRecipe;