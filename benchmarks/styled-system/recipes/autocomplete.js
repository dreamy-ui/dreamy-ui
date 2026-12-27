import { createSlotRecipe } from './runtime';

const autocompleteConfig = {"name":"autocomplete","slots":["root","control","icon","input","sheetDisplay","indicatorGroup","indicator","clearButton","content","item","itemIndicator","noResults"],"defaultVariants":{"selectedItemBackgroundScheme":"primary","size":"md","variant":"plain"},"variantMap":{"variant":["plain","stretched"],"size":["xs","sm","md","lg","xl","2xl"],"selectedItemBackgroundScheme":["primary","secondary","success","warning","error","info","none"]}}

export const autocomplete = /* @__PURE__ */ createSlotRecipe(autocompleteConfig)