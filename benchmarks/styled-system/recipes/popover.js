import { createSlotRecipe } from './runtime';

const popoverConfig = {"name":"popover","slots":["content","body","header","footer","close","arrow"],"defaultVariants":{"size":"md"},"variantMap":{"size":["sm","md","reference","lg","xl","2xl","3xl","4xl","5xl","6xl","7xl","8xl"]}}

export const popover = /* @__PURE__ */ createSlotRecipe(popoverConfig)