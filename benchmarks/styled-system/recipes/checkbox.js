import { createRecipe } from './runtime';

const checkboxConfig = {"name":"checkbox","defaultVariants":{"scheme":"primary","size":"md","variant":"solid"},"variantMap":{"size":["sm","md","lg"],"variant":["outline","solid"],"scheme":["primary","secondary","success","warning","error","info","none"]}}

export const checkbox = /* @__PURE__ */ createRecipe(checkboxConfig)