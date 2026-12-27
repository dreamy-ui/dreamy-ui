import { createSlotRecipe } from './runtime';

const datePickerConfig = {"name":"datePicker","className":"date-picker","slots":["root","trigger","control","nav","popover","calendar","calendarHeader","calendarTitle","calendarNav","calendarNavButton","calendarGrid","calendarGridHeader","calendarGridHeaderCell","calendarGridBody","calendarCell","calendarCellButton","selectionGrid","footer","footerButton","calendarIcon"],"defaultVariants":{"size":"md","variant":"outline"},"variantMap":{"variant":["outline","solid","filledOutline"],"size":["xs","sm","md","lg","xl","2xl"]}}

export const datePicker = /* @__PURE__ */ createSlotRecipe(datePickerConfig)