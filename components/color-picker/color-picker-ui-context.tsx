"use client";

import { type UiSdkMotionController, createContext } from "@dreamy-ui/react";
import type { Color, ColorFormat } from "@ui-sdk/react/color";
import type { ColorPickerController, ColorPickerSpace } from "@ui-sdk/react/color-picker";

export type ColorPickerView = "area" | "wheel";

export interface ColorPickerUiContextValue {
    /** Current CSS color value string. */
    value: string;
    /** Parsed color object matching `value` in the current space. */
    color: Color;
    /** Formatted display value in the active `format`. */
    formattedValue: string;
    /** Uppercase short label for the active format (e.g. "HEX", "RGB", "HSL", "OKLCH"). */
    formatLabel: string;
    /** Active color editing space. */
    space: ColorPickerSpace;
    /** Active output format. */
    format: ColorFormat;
    /** Updates the active output format (when uncontrolled). */
    setFormat: (format: ColorFormat) => void;
    /** Current picker body view: 2D saturation/brightness area or color wheel. */
    view: ColorPickerView;
    /** Switches the picker body view. */
    setView: (view: ColorPickerView) => void;
    /** Toggles between "area" and "wheel" views. */
    toggleView: () => void;
    /** Whether the picker is disabled. */
    disabled: boolean;
    /** Whether the picker is read-only. */
    readOnly: boolean;
    /** Best contrasting foreground tone ("light" | "dark") over the active color. */
    contrastTone: "light" | "dark";
    /** Internal UI SDK controller syncing custom wheel & actions with root state. */
    controller: ColorPickerController;
    /** Sets color via the UI SDK controller. */
    setColorValue: (nextValue: string) => void;
    /** Fires commit callback and dispatches native input/change events when custom wheel editing ends. */
    commitColorValue: (nextValue: string, reason: "drag" | "step-key", event?: Event) => void;
    /** Optional Field id propagated from Dreamy Field context. */
    fieldId?: string;
    /** Optional aria-describedby propagated from Dreamy Field context. */
    ariaDescribedBy?: string;
    /** Whether the picker is invalid. */
    invalid?: boolean;
    /** Whether popup animations should be reduced. */
    reduceMotion: boolean;
    /** Motion lifecycle controller for popup Content. */
    motion: UiSdkMotionController;
}

export const [ColorPickerUiProvider, useColorPickerUi] =
    createContext<ColorPickerUiContextValue>({
        strict: true,
        name: "ColorPickerUiContext"
    });
