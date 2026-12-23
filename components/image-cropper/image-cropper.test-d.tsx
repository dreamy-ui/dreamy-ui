import { assertType } from "vitest";
import type {
    ImageCrop,
    ImageCropperFlipDirection,
    ImageCropperHandlePosition,
    ImageCropperMode,
    ImageCropperRootProps,
    ImageCropperShape
} from "./index";

assertType<string | undefined>({} as ImageCropperRootProps["src"]);
assertType<ImageCrop | undefined>({} as ImageCropperRootProps["crop"]);
assertType<ImageCrop | undefined>({} as ImageCropperRootProps["defaultCrop"]);
assertType<ImageCropperMode | undefined>({} as ImageCropperRootProps["mode"]);
assertType<ImageCropperShape | undefined>({} as ImageCropperRootProps["shape"]);
assertType<number | undefined>({} as ImageCropperRootProps["aspectRatio"]);
assertType<number | undefined>({} as ImageCropperRootProps["maxZoom"]);
assertType<boolean | undefined>({} as ImageCropperRootProps["disabled"]);
assertType<"sm" | "md" | "lg" | undefined>({} as ImageCropperRootProps["size"]);

const _pos: ImageCropperHandlePosition = "se";
const _flip: ImageCropperFlipDirection = "vertical";
void (_pos && _flip);
