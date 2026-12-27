import { createRecipe } from './runtime';

const skeletonConfig = {"name":"skeleton","defaultVariants":{"isLoaded":false,"variant":"pulse"},"variantMap":{"isLoaded":["false","true"],"variant":["pulse","shine","none"]}}

export const skeleton = /* @__PURE__ */ createRecipe(skeletonConfig)