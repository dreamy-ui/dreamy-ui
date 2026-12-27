import { createSlotRecipe } from './runtime';

const colorPickerConfig = {"name":"colorPicker","className":"color-picker","slots":["root","trigger","triggerSwatch","triggerValue","content","panel","header","headerMeta","swatchButton","formatLabel","valueText","viewToggle","body","areaRow","area","areaCanvas","areaThumb","hueSlider","slider","sliderThumb","wheelWrapper","wheel","wheelThumb","controls","input","channelGroup","channelField","channelLabel","channelInput","formatSelect","eyeDropper","swatch","swatches","swatchItem"],"defaultVariants":{"size":"md"},"variantMap":{"size":["sm","md","lg"]}}

export const colorPicker = /* @__PURE__ */ createSlotRecipe(colorPickerConfig)