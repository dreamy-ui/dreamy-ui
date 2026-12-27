import { createSlotRecipe } from './runtime';

const checkboxCardConfig = {"name":"checkboxCard","className":"checkbox-card","slots":["root","header","title","description","checkbox","label"],"defaultVariants":{"checkboxVariant":"solid","scheme":"primary","size":"md","variant":"outline"},"variantMap":{"size":["sm","md","lg"],"variant":["outline","subtle"],"checkboxVariant":["outline","solid"],"scheme":["primary","secondary","success","warning","error","info","none"]}}

export const checkboxCard = /* @__PURE__ */ createSlotRecipe(checkboxCardConfig)