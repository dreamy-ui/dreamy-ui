"use client";

import { useSafeLayoutEffect } from "@/hooks/use-safe-layout-effect";
import { createContext } from "@/provider/create-context";
import { useMemo } from "react";

export interface PortalManagerConfig {
    zIndex?: string | number;
}

const [PortalManagerContextProvider, usePortalManagerContext] =
    createContext<PortalManagerConfig | null>({
        strict: false,
        name: "PortalManagerContext",
        defaultValue: null
    });

// Client-only stack for legacy non-React callers of `getPortalManager()`.
// Never mutated during render or on the server to prevent SSR cross-request leaks.
const portalManagerStack: PortalManagerConfig[] = [];

/**
 * Returns the active portal manager config for non-React callers on the client.
 * Inside React components, prefer `usePortalManager()`.
 */
export function getPortalManager(): PortalManagerConfig | null {
    if (typeof document === "undefined") return null;
    return portalManagerStack.at(-1) ?? null;
}

/**
 * Reads the active portal manager config from React Context so Portals remain
 * SSR-safe, concurrent-safe, and reactive to `zIndex` updates.
 */
export function usePortalManager(): PortalManagerConfig | null {
    return usePortalManagerContext() ?? getPortalManager();
}

export interface PortalManagerProps {
    children?: React.ReactNode;
    /**
     * [Z-Index war] If your has multiple elements
     * with z-index clashing, you might need to apply a z-index to the Portal manager
     */
    zIndex?: string | number;
}

/**
 * Sets a default base z-index for Portals within this subtree.
 * Place once near the root of your app.
 */
export function PortalManager(props: PortalManagerProps) {
    const { children, zIndex } = props;

    const config = useMemo<PortalManagerConfig>(() => ({ zIndex }), [zIndex]);

    useSafeLayoutEffect(
        function syncPortalManagerStack() {
            if (typeof document === "undefined") return;
            portalManagerStack.push(config);
            return function removePortalManagerEntry() {
                const index = portalManagerStack.lastIndexOf(config);
                if (index !== -1) {
                    portalManagerStack.splice(index, 1);
                }
            };
        },
        [config]
    );

    return (
        <PortalManagerContextProvider value={config}>{children}</PortalManagerContextProvider>
    );
}

PortalManager.displayName = "PortalManager";
