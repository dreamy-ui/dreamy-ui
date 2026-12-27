import { createSlotRecipe } from './runtime';

const passwordInputConfig = {"name":"passwordInput","className":"password-input","slots":["root","input","toggle"],"defaultVariants":{"size":"md","variant":"outline"},"variantMap":{"size":["sm","md","lg","xl","2xl"],"variant":["outline","filled","flushed","filledOutline"]}}

export const passwordInput = /* @__PURE__ */ createSlotRecipe(passwordInputConfig)