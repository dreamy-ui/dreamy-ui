import { createSlotRecipe } from './runtime';

const paginationConfig = {"name":"pagination","slots":["root","item","ellipsis","firstTrigger","prevTrigger","nextTrigger","lastTrigger"],"defaultVariants":{"size":"md"},"variantMap":{"size":["sm","md","lg","xl","2xl"]}}

export const pagination = /* @__PURE__ */ createSlotRecipe(paginationConfig)