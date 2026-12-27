import { createSlotRecipe } from './runtime';

const menuConfig = {"name":"menu","slots":["root","content","item","control"],"defaultVariants":{"size":"md","variant":"plain"},"variantMap":{"variant":["plain","stretched"],"size":["xs","sm","md","lg","xl","2xl"]}}

export const menu = /* @__PURE__ */ createSlotRecipe(menuConfig)