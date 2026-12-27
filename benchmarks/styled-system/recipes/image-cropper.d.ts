import type { ConditionalValue } from '../types/system';
import type { ConfigSlotRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type ImageCropperVariant = {
  size?: "sm" | "md" | "lg"
}

export type ImageCropperVariantProps = {
  [K in keyof ImageCropperVariant]?: ConditionalValue<ImageCropperVariant[K]>
}

export type ImageCropperVariantMap = RecipeVariantMap<ImageCropperVariant>

export type ImageCropperSlot = "root" | "viewport" | "image" | "selection" | "grid" | "handle" | "controls" | "actions" | "zoom" | "zoomValue" | "zoomGroup" | "rotate" | "flip" | "reset" | "status"

export type ImageCropperRecipe = ConfigSlotRecipeRuntimeFn<ImageCropperSlot, ImageCropperVariantProps, ImageCropperVariantMap>

export declare const imageCropper: ImageCropperRecipe;