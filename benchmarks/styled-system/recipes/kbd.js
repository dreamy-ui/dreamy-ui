import { createRecipe } from './runtime';

const kbdConfig = {"name":"kbd","defaultVariants":{"size":"md","variant":"subtle"},"variantMap":{"variant":["subtle","plain"],"size":["sm","md","lg"]}}

export const kbd = /* @__PURE__ */ createRecipe(kbdConfig)