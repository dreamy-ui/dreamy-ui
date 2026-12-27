import { createSlotRecipe } from './runtime';

const fieldsetConfig = {"name":"fieldset","slots":["root","legend","helperText","errorText","header","content","footer"],"defaultVariants":{"size":"md"},"variantMap":{"size":["sm","md","lg"]}}

export const fieldset = /* @__PURE__ */ createSlotRecipe(fieldsetConfig)