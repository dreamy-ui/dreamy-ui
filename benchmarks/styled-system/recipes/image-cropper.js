import { createSlotRecipe } from './runtime';

const imageCropperConfig = {"name":"imageCropper","className":"image-cropper","slots":["root","viewport","image","selection","grid","handle","controls","actions","zoom","zoomValue","zoomGroup","rotate","flip","reset","status"],"defaultVariants":{"size":"md"},"variantMap":{"size":["sm","md","lg"]}}

export const imageCropper = /* @__PURE__ */ createSlotRecipe(imageCropperConfig)