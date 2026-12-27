import { createSlotRecipe } from './runtime';

const sliderConfig = {"name":"slider","slots":["root","control","track","trackFilled","thumb","marker"],"defaultVariants":{"scheme":"primary"},"variantMap":{"scheme":["primary","secondary","success","warning","error","info","none"]}}

export const slider = /* @__PURE__ */ createSlotRecipe(sliderConfig)