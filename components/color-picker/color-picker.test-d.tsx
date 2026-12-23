import { assertType } from "vitest";
import type {
    ColorFormat,
    ColorPickerInlineProps,
    ColorPickerRootProps,
    ColorPickerSpace,
    ColorPickerView
} from "./index";

assertType<string | undefined>({} as ColorPickerRootProps["value"]);
assertType<string | undefined>({} as ColorPickerRootProps["defaultValue"]);
assertType<ColorPickerSpace | undefined>({} as ColorPickerRootProps["space"]);
assertType<ColorFormat | undefined>({} as ColorPickerRootProps["format"]);
assertType<ColorPickerView | undefined>({} as ColorPickerRootProps["view"]);
assertType<ColorPickerView | undefined>({} as ColorPickerRootProps["defaultView"]);
assertType<boolean | undefined>({} as ColorPickerRootProps["open"]);
assertType<boolean | undefined>({} as ColorPickerRootProps["defaultOpen"]);
assertType<boolean | undefined>({} as ColorPickerRootProps["disabled"]);
assertType<boolean | undefined>({} as ColorPickerRootProps["readOnly"]);
assertType<"sm" | "md" | "lg" | undefined>({} as ColorPickerRootProps["size"]);
assertType<((value: string) => void) | undefined>({} as ColorPickerInlineProps["onSwatchClick"]);
