import { createSlotRecipe } from './runtime';

const breadcrumbConfig = {"name":"breadcrumb","slots":["root","list","item","link","currentLink","separator","ellipsis"],"defaultVariants":{"size":"md","variant":"underline"},"variantMap":{"size":["sm","md","lg"],"variant":["plain","underline"]}}

export const breadcrumb = /* @__PURE__ */ createSlotRecipe(breadcrumbConfig)