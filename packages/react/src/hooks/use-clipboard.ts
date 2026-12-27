import { useCallback, useEffect, useRef, useState } from "react";

export interface UseClipboardProps {
    /**
     * The time in milliseconds to wait before resetting the clipboard.
     * @default 5000
     */
    timeout?: number;
}

/**
 * Copies the given text to the clipboard.
 * @param { number } timeout - timeout in ms, default 5000
 * @returns { copy, copied, error, reset } - copy function, copied state, error state, reset function
 */
export function useClipboard({ timeout = 5000 }: UseClipboardProps = {}) {
    const [error, setError] = useState<Error | null>(null);
    const [copied, setCopied] = useState(false);
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const onClearTimeout = useCallback(() => {
        if (timeoutRef.current !== null) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }
    }, []);

    useEffect(() => {
        return () => {
            onClearTimeout();
        };
    }, [onClearTimeout]);

    const handleCopyResult = useCallback(
        (value: boolean) => {
            onClearTimeout();
            if (value) {
                setError(null);
            }
            timeoutRef.current = setTimeout(() => {
                timeoutRef.current = null;
                setCopied(false);
            }, timeout);
            setCopied(value);
        },
        [onClearTimeout, timeout]
    );

    const copy = useCallback(
        (valueToCopy: any) => {
            if (typeof navigator !== "undefined" && "clipboard" in navigator) {
                navigator.clipboard
                    .writeText(valueToCopy)
                    .then(() => handleCopyResult(true))
                    .catch((err) => {
                        onClearTimeout();
                        setCopied(false);
                        setError(err instanceof Error ? err : new Error(String(err)));
                    });
            } else {
                onClearTimeout();
                setCopied(false);
                setError(new Error("useClipboard: navigator.clipboard is not supported"));
            }
        },
        [handleCopyResult, onClearTimeout]
    );

    const reset = useCallback(() => {
        setCopied(false);
        setError(null);
        onClearTimeout();
    }, [onClearTimeout]);

    return { copy, reset, error, copied };
}

export type UseClipboardReturn = ReturnType<typeof useClipboard>;
