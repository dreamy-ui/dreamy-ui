import { createSlotRecipe } from './runtime';

const accordionConfig = {"name":"accordion","slots":["root","item","trigger","content","body","icon"],"defaultVariants":{"size":"md","variant":"outline"},"variantMap":{"size":["sm","md","lg"],"variant":["outline","cards","solid","subtle"]}}

export const accordion = /* @__PURE__ */ createSlotRecipe(accordionConfig)