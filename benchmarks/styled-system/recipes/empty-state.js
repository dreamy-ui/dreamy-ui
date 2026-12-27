import { createSlotRecipe } from './runtime';

const emptyStateConfig = {"name":"emptyState","className":"empty-state","slots":["root","content","indicator","title","description"],"defaultVariants":{"size":"md"},"variantMap":{"size":["sm","md","lg"]}}

export const emptyState = /* @__PURE__ */ createSlotRecipe(emptyStateConfig)