import { createSlotRecipe } from './runtime';

const cardConfig = {"name":"card","slots":["root","header","body","footer","title","description"],"defaultVariants":{"size":"md","variant":"outline"},"variantMap":{"size":["sm","md","lg"],"variant":["elevated","outline"]}}

export const card = /* @__PURE__ */ createSlotRecipe(cardConfig)