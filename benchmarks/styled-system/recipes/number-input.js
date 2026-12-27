import { createSlotRecipe } from './runtime';

const numberInputConfig = {"name":"numberInput","className":"number-input","slots":["root","group","input","decrement","increment","scrubArea","scrubAreaCursor"],"defaultVariants":{"size":"md","variant":"outline"},"variantMap":{"size":["sm","md","lg","xl","2xl"],"variant":["outline","filled","flushed","filledOutline"]}}

export const numberInput = /* @__PURE__ */ createSlotRecipe(numberInputConfig)