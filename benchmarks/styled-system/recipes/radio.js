import { createRecipe } from './runtime';

const radioConfig = {"name":"radio","defaultVariants":{"scheme":"primary","size":"md","variant":"solid"},"variantMap":{"size":["sm","md","lg"],"variant":["solid"],"scheme":["primary","secondary","success","warning","error","info","none"]}}

export const radio = /* @__PURE__ */ createRecipe(radioConfig)