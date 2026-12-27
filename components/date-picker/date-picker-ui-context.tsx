"use client";

import { type PositioningProps, type UiSdkMotionController, createContext } from "@dreamy-ui/react";
import type { DateMatchers } from "@ui-sdk/react/calendar";
import type { DatePickerController } from "@ui-sdk/react/date-picker";
import type { DatePickerVariantProps } from "styled-system/recipes";

export type WeekStartsOn = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export type DatePickerSize = DatePickerVariantProps["size"] | "xs" | "xl" | "2xl";
export type DatePickerVariant = "outline" | "solid" | "filledOutline";

export interface DatePickerUiContextValue {
    id: string;
    value: Date | null;
    setValue: (next: Date | null) => void;
    setIsoValue?: (
        nextIso: string | null,
        details?: { reason?: string; event?: Event }
    ) => boolean;
    placeholder?: string;
    locale?: string;
    form?: string;
    size?: DatePickerSize;
    variant?: DatePickerVariant;
    clearable?: boolean;
    minDate?: Date;
    maxDate?: Date;
    min?: string;
    max?: string;
    today?: string;
    timeZone?: string;
    unavailable?: DateMatchers;
    ariaDescribedBy?: string;
    ariaLabelledBy?: string;
    fieldId?: string;
    disabled?: boolean;
    readOnly?: boolean;
    required?: boolean;
    invalid?: boolean;
    hasFooter: boolean;
    setHasFooter: React.Dispatch<React.SetStateAction<boolean>>;
    closeOnSelect?: boolean;
    onApply?: () => void;
    onCancel?: () => void;
    openPopover?: () => void;
    closePopover: () => void;
    controlEl: HTMLElement | null;
    setControlEl: (el: HTMLElement | null) => void;
    container?: DocumentFragment | Element | null;
    months?: number;
    controller?: DatePickerController;
    positioning?: PositioningProps;
    reduceMotion: boolean;
    motion: UiSdkMotionController;
    registerClearSegments?: (fn: () => void) => () => void;
    clearSegments?: () => void;
    registerFocusInput?: (fn: () => void) => () => void;
    focusInput?: () => void;
}

export const [DatePickerUiProvider, useDatePickerUi] = createContext<DatePickerUiContextValue>({
    strict: true,
    name: "DatePickerUiContext"
});
