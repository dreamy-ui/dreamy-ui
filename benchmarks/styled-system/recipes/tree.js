import { createSlotRecipe } from './runtime';

const treeConfig = {"name":"tree","slots":["root","item","label","indicator","checkbox","group"],"defaultVariants":{"scheme":"primary","showLines":false,"size":"md","variant":"subtle"},"variantMap":{"variant":["subtle","solid"],"showLines":["true","false"],"scheme":["primary","secondary","success","warning","error","info","none"],"size":["sm","md","lg"]}}

export const tree = /* @__PURE__ */ createSlotRecipe(treeConfig)