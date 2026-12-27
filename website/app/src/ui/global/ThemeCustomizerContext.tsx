"use client";

import {
    type PropsWithChildren,
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState
} from "react";
import { useRouteLoaderData } from "react-router";
import type { Route } from "../../../+types/root";
import {
    type CuratedThemePreset,
    DEFAULT_THEME_CUSTOMIZER,
    type DeepPartialTheme,
    THEME_CUSTOMIZER_COOKIE,
    type ThemeCustomizerState,
    buildRuntimeThemeCss,
    createThemeFromCuratedPreset,
    isDefaultThemeState,
    mergeThemeState,
    serializeThemeCustomizerCookie
} from "~/src/theme/presets";

const STYLE_TAG_ID = "dreamy-runtime-theme";

export interface ThemeCustomizerContextValue {
    theme: ThemeCustomizerState;
    isModified: boolean;
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
    openCustomizer: () => void;
    updateTheme: (patch: DeepPartialTheme) => void;
    setFullTheme: (next: ThemeCustomizerState) => void;
    applyCuratedTheme: (preset: CuratedThemePreset) => void;
    resetTheme: () => void;
}

const ThemeCustomizerContext = createContext<ThemeCustomizerContextValue | null>(null);

function applyRuntimeThemeToDocument(state: ThemeCustomizerState) {
    if (typeof document === "undefined") return;

    const cssText = buildRuntimeThemeCss(state);
    const existing = document.querySelectorAll<HTMLStyleElement>(`style#${STYLE_TAG_ID}`);
    let styleEl = existing.length > 0 ? existing[existing.length - 1] : null;
    for (let i = 0; i < existing.length - 1; i++) {
        existing[i]?.remove();
    }
    if (!styleEl) {
        styleEl = document.createElement("style");
        styleEl.id = STYLE_TAG_ID;
        document.head.appendChild(styleEl);
    }

    if (styleEl.textContent !== cssText) {
        styleEl.textContent = cssText;
    }

    if (isDefaultThemeState(state)) {
        delete document.documentElement.dataset.customTheme;
    } else {
        document.documentElement.dataset.customTheme = "custom";
    }
}

function persistThemeCookie(state: ThemeCustomizerState) {
    if (typeof document === "undefined") return;

    if (isDefaultThemeState(state)) {
        document.cookie = `${THEME_CUSTOMIZER_COOKIE}=; max-age=0; path=/; SameSite=Lax`;
    } else {
        const value = encodeURIComponent(serializeThemeCustomizerCookie(state));
        document.cookie = `${THEME_CUSTOMIZER_COOKIE}=${value}; max-age=31536000; path=/; SameSite=Lax`;
    }
}

export function ThemeCustomizerProvider({ children }: PropsWithChildren) {
    const rootData = useRouteLoaderData<Route.ComponentProps["loaderData"]>("root");
    const [theme, setTheme] = useState<ThemeCustomizerState>(
        () => rootData?.customTheme ?? DEFAULT_THEME_CUSTOMIZER
    );
    const [isOpen, setIsOpen] = useState(false);
    const isInitialMount = useRef(true);

    useEffect(() => {
        applyRuntimeThemeToDocument(theme);
        if (isInitialMount.current) {
            isInitialMount.current = false;
            return;
        }
        persistThemeCookie(theme);
    }, [theme]);

    const openCustomizer = useCallback(() => {
        setIsOpen(true);
    }, []);

    const updateTheme = useCallback((patch: DeepPartialTheme) => {
        setTheme((prev) => mergeThemeState(prev, patch));
    }, []);

    const setFullTheme = useCallback((next: ThemeCustomizerState) => {
        setTheme(next);
    }, []);

    const applyCuratedTheme = useCallback((preset: CuratedThemePreset) => {
        setTheme(createThemeFromCuratedPreset(preset));
    }, []);

    const resetTheme = useCallback(() => {
        setTheme(DEFAULT_THEME_CUSTOMIZER);
    }, []);

    const isModified = useMemo(() => !isDefaultThemeState(theme), [theme]);

    const value = useMemo<ThemeCustomizerContextValue>(
        () => ({
            theme,
            isModified,
            isOpen,
            setIsOpen,
            openCustomizer,
            updateTheme,
            setFullTheme,
            applyCuratedTheme,
            resetTheme
        }),
        [
            applyCuratedTheme,
            isModified,
            isOpen,
            openCustomizer,
            resetTheme,
            setFullTheme,
            theme,
            updateTheme
        ]
    );

    return (
        <ThemeCustomizerContext.Provider value={value}>
            {children}
        </ThemeCustomizerContext.Provider>
    );
}

export function useThemeCustomizer(): ThemeCustomizerContextValue {
    const context = useContext(ThemeCustomizerContext);
    if (!context) {
        throw new Error("useThemeCustomizer must be used within a ThemeCustomizerProvider");
    }
    return context;
}
