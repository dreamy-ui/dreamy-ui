import type { ConditionalValue } from '../types/system';
import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type ColorPickerVariant = {
  size?: "sm" | "md" | "lg"
}

export type ColorPickerVariantProps = {
  [K in keyof ColorPickerVariant]?: ConditionalValue<ColorPickerVariant[K]>
}

export type ColorPickerVariantMap = RecipeVariantMap<ColorPickerVariant>

export type ColorPickerSlot = "root" | "trigger" | "triggerSwatch" | "triggerValue" | "content" | "panel" | "header" | "headerMeta" | "swatchButton" | "formatLabel" | "valueText" | "viewToggle" | "body" | "areaRow" | "area" | "areaCanvas" | "areaThumb" | "hueSlider" | "slider" | "sliderThumb" | "wheelWrapper" | "wheel" | "wheelThumb" | "controls" | "input" | "channelGroup" | "channelField" | "channelLabel" | "channelInput" | "formatSelect" | "eyeDropper" | "swatch" | "swatches" | "swatchItem"

export type ColorPickerRecipe = ConfigSlotRecipeRuntimeFn<ColorPickerSlot, ColorPickerVariantProps, ColorPickerVariantMap>

export declare const colorPicker: ColorPickerRecipe;