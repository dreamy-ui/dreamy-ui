import { createSlotRecipe } from './runtime';

const radioCardConfig = {"name":"radioCard","className":"radio-card","slots":["root","header","title","description","radio","label"],"defaultVariants":{"radioVariant":"solid","scheme":"primary","size":"md","variant":"outline"},"variantMap":{"size":["sm","md","lg"],"variant":["outline","subtle"],"radioVariant":["solid"],"scheme":["primary","secondary","success","warning","error","info","none"]}}

export const radioCard = /* @__PURE__ */ createSlotRecipe(radioCardConfig)