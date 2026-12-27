import { createSlotRecipe } from './runtime';

const timeInputConfig = {"name":"timeInput","className":"time-input","slots":["root","trigger","segment","separator","indicator"],"defaultVariants":{"size":"md","variant":"outline"},"variantMap":{"variant":["outline","solid","filledOutline"],"size":["xs","sm","md","lg","xl","2xl"]}}

export const timeInput = /* @__PURE__ */ createSlotRecipe(timeInputConfig)