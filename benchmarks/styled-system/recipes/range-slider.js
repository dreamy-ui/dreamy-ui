import { createSlotRecipe } from './runtime';

const rangeSliderConfig = {"name":"rangeSlider","slots":["root","control","track","trackFilled","thumb","marker"],"defaultVariants":{"scheme":"primary"},"variantMap":{"scheme":["primary","secondary","success","warning","error","info","none"]}}

export const rangeSlider = /* @__PURE__ */ createSlotRecipe(rangeSliderConfig)