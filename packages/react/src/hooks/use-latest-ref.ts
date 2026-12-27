import { useRef } from "react";

/**
 * React hook to persist any value between renders,
 * but keeps it up-to-date if it changes.
 *
 * Note: intentionally assigns during render so synchronous render-phase reads
 * see the latest value; in concurrent rendering, prefer `useCallbackRef` or
 * an effect-synced ref if only reading from effects or event handlers.
 *
 * @param value the value or function to persist
 */
export function useLatestRef<T>(value: T) {
    const ref = useRef<T | null>(null);
    ref.current = value;
    return ref as React.MutableRefObject<T>;
}
