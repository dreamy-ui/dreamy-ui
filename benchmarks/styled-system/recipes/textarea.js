import { createRecipe } from './runtime';

const textareaConfig = {"name":"textarea","defaultVariants":{"size":"md","variant":"outline"},"variantMap":{"size":["sm","md","lg","xl","2xl"],"variant":["outline","filled","flushed","filledOutline"]}}

export const textarea = /* @__PURE__ */ createRecipe(textareaConfig)