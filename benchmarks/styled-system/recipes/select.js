import { createSlotRecipe } from './runtime';

const selectConfig = {"name":"select","slots":["root","trigger","indicatorGroup","indicator","clearButton","content","item","itemIndicator","control"],"defaultVariants":{"selectedItemBackgroundScheme":"primary","selectedItemVariant":"solid","size":"md","triggerVariant":"outline","variant":"plain"},"variantMap":{"variant":["plain","stretched"],"triggerVariant":["outline","solid","filledOutline"],"size":["xs","sm","md","lg","xl","2xl"],"selectedItemBackgroundScheme":["primary","secondary","success","warning","error","info","none"],"selectedItemVariant":["solid","subtle"]}}

export const select = /* @__PURE__ */ createSlotRecipe(selectConfig)