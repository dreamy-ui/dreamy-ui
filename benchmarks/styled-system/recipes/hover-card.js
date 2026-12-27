import { createSlotRecipe } from './runtime';

const hoverCardConfig = {"name":"hoverCard","className":"hover-card","slots":["content","header","body","footer","arrow"],"defaultVariants":{"size":"md"},"variantMap":{"size":["sm","md","lg"]}}

export const hoverCard = /* @__PURE__ */ createSlotRecipe(hoverCardConfig)