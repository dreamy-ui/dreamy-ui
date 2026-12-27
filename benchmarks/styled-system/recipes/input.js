import { createRecipe } from './runtime';

const inputConfig = {"name":"input","defaultVariants":{"size":"md","variant":"outline"},"compoundVariants":[{"inputType":"pin","size":"sm","className":"input--compound__inputType_pin__size_sm"},{"inputType":"pin","size":"md","className":"input--compound__inputType_pin__size_md"},{"inputType":"pin","size":"lg","className":"input--compound__inputType_pin__size_lg"},{"inputType":"pin","size":"xl","className":"input--compound__inputType_pin__size_xl"},{"inputType":"pin","size":"2xl","className":"input--compound__inputType_pin__size_2xl"}],"variantMap":{"size":["sm","md","lg","xl","2xl"],"variant":["outline","filled","flushed","filledOutline"],"inputType":["pin","default"]}}

export const input = /* @__PURE__ */ createRecipe(inputConfig)