import { createSlotRecipe } from './runtime';

const ratingConfig = {"name":"rating","slots":["root","item","icon"],"defaultVariants":{"scheme":"warning","size":"md"},"variantMap":{"size":["sm","md","lg"],"scheme":["primary","secondary","success","warning","error","info","none"]}}

export const rating = /* @__PURE__ */ createSlotRecipe(ratingConfig)