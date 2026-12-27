import { createRecipe } from './runtime';

const progressConfig = {"name":"progress","defaultVariants":{"scheme":"primary","size":"md"},"variantMap":{"isIndeterminate":["true"],"size":["sm","md","lg"],"scheme":["primary","secondary","success","warning","error","info","none"]}}

export const progress = /* @__PURE__ */ createRecipe(progressConfig)