import { createRecipe } from './runtime';

const swittchConfig = {"name":"swittch","className":"switch","defaultVariants":{"scheme":"primary","size":"md"},"variantMap":{"size":["sm","md","lg"],"scheme":["primary","secondary","success","warning","error","info","none"]}}

export const swittch = /* @__PURE__ */ createRecipe(swittchConfig)