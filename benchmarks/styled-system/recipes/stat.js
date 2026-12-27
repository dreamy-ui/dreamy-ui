import { createSlotRecipe } from './runtime';

const statConfig = {"name":"stat","slots":["root","label","hint","valueUnit","valueText","indicator"],"defaultVariants":{"size":"md"},"variantMap":{"size":["sm","md","lg"]}}

export const stat = /* @__PURE__ */ createSlotRecipe(statConfig)