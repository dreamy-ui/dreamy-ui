import { createSlotRecipe } from './runtime';

const modalConfig = {"name":"modal","slots":["overlay","container","content","body","header","footer","close"],"defaultVariants":{"placement":"center","size":"md"},"variantMap":{"size":["sm","md","lg","xl","2xl","3xl","4xl","5xl","6xl","7xl","8xl","full"],"placement":["top","center"]}}

export const modal = /* @__PURE__ */ createSlotRecipe(modalConfig)