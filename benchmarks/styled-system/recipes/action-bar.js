import { createSlotRecipe } from './runtime';

const actionBarConfig = {"name":"actionBar","className":"action-bar","slots":["root","content","selectionTrigger","separator","closeTrigger"],"defaultVariants":{"size":"md"},"variantMap":{"size":["sm","md","lg"]}}

export const actionBar = /* @__PURE__ */ createSlotRecipe(actionBarConfig)