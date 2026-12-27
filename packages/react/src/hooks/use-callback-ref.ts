"use client";

import { useCallback, useRef } from "react";
import { useSafeLayoutEffect } from "./use-safe-layout-effect";

export function useCallbackRef<T extends (...args: any[]) => any>(
    callback: T | undefined,
    deps: React.DependencyList = []
) {
    const callbackRef = useRef(callback);

    useSafeLayoutEffect(() => {
        callbackRef.current = callback;
    });

    return useCallback(((...args) => callbackRef.current?.(...args)) as T, deps);
}
