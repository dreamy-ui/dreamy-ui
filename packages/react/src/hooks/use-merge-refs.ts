"use client";

import { useMemo } from "react";

export type ReactRef<T> = React.RefCallback<T> | React.MutableRefObject<T>;

export function assignRef<T = any>(ref: ReactRef<T> | null | undefined, value: T) {
    if (ref == null) return;

    if (typeof ref === "function") {
        return ref(value);
    }

    try {
        ref.current = value;
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        throw new Error(`Cannot assign ref: ${message}`);
    }
    return undefined;
}

export function mergeRefs<T>(...refs: (ReactRef<T> | null | undefined)[]): React.RefCallback<T> {
    return (node: T | null) => {
        const entries = refs
            .filter((ref): ref is ReactRef<T> => ref != null)
            .map((ref) => ({
                ref,
                cleanup: assignRef(ref, node)
            }));

        if (entries.some((entry) => typeof entry.cleanup === "function")) {
            return () => {
                for (const { ref, cleanup } of entries) {
                    if (typeof cleanup === "function") {
                        cleanup();
                    } else if (typeof ref === "function") {
                        ref(null);
                    } else {
                        (ref as React.MutableRefObject<T | null>).current = null;
                    }
                }
            };
        }

        return undefined;
    };
}

export function useMergeRefs<T>(...refs: (ReactRef<T> | null | undefined)[]) {
    // eslint-disable-next-line react-hooks/exhaustive-deps -- refs array is intentionally spread as deps
    return useMemo(() => mergeRefs(...refs), refs);
}
