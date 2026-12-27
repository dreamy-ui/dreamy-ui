import { createSlotRecipe } from './runtime';

const snippetConfig = {"name":"snippet","slots":["root","header","headerInner","headerIcon","headerContent","copy","body","pre"],"defaultVariants":{"size":"md"},"variantMap":{"size":["sm","md","lg"]}}

export const snippet = /* @__PURE__ */ createSlotRecipe(snippetConfig)