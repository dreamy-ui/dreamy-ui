"use client";

import type { PositioningProps, UiSdkMotionController } from "@dreamy-ui/react";
import { createContext, useContext } from "react";

export interface AutocompleteItem {
    value: string;
    label: string;
    keywords?: string[];
    disabled?: boolean;
}

export interface AutocompleteUiContextValue {
    items: AutocompleteItem[];
    size: "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
    triggerVariant: string;
    clearable: boolean;
    reduceMotion: boolean;
    invalid: boolean;
    openOnFocus: boolean;
    motion: UiSdkMotionController;
    positioning?: PositioningProps;
    inputFieldProps: React.InputHTMLAttributes<HTMLInputElement>;
    registerVirtualHighlight?: (handler: ((index: number) => void) | null) => void;
    openOnFocusTrigger: (event?: FocusEvent) => void;
    suppressFocusOpen: () => void;
    markPointerType: (pointerType: string) => void;
    isTouchInteraction: () => boolean;
}

const AutocompleteUiContext = createContext<AutocompleteUiContextValue | null>(null);
const ChipsScopeContext = createContext<boolean>(false);

export function AutocompleteChipsScope({ children }: { children: React.ReactNode }) {
    return <ChipsScopeContext.Provider value={true}>{children}</ChipsScopeContext.Provider>;
}

export function useIsInsideChips() {
    return useContext(ChipsScopeContext);
}

export function AutocompleteUiProvider({
    value,
    children
}: {
    value: AutocompleteUiContextValue;
    children: React.ReactNode;
}) {
    return (
        <AutocompleteUiContext.Provider value={value}>{children}</AutocompleteUiContext.Provider>
    );
}

export function useAutocompleteUi() {
    const context = useContext(AutocompleteUiContext);
    if (!context) {
        throw new Error("useAutocompleteUi must be used within Autocomplete.Root");
    }
    return context;
}
