import { createSlotRecipe } from './runtime';

const jsonTreeViewConfig = {"name":"jsonTreeView","className":"json-tree-view","slots":["root","tree","item","row","indicator","spacer","group","key","punctuation","value","preview","typeTag","copyButton","empty"],"defaultVariants":{"showLines":true,"size":"md","variant":"surface"},"variantMap":{"variant":["surface","subtle","plain"],"showLines":["true","false"],"size":["sm","md","lg"]}}

export const jsonTreeView = /* @__PURE__ */ createSlotRecipe(jsonTreeViewConfig)