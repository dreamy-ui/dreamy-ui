import { useEffect, useLayoutEffect } from "react";

/**
 * SSR-safe `useLayoutEffect` that falls back to `useEffect` on the server.
 */
export const useSafeLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
