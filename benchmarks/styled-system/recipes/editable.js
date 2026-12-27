import { createSlotRecipe } from './runtime';

const editableConfig = {"name":"editable","slots":["root","preview","input","editButton","submitButton","cancelButton"],"defaultVariants":{"variant":"plain"},"variantMap":{"variant":["plain","soft"]}}

export const editable = /* @__PURE__ */ createSlotRecipe(editableConfig)