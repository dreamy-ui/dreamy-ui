import { useDisableRipple, useReducedMotion } from "@/provider";
import { getId } from "@/utils";
import type React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { getRippleMetrics, prefersReducedMotion } from "./ripple-animation";

const MAX_ACTIVE_RIPPLES = 4;

export interface IRipple {
    key: React.Key;
    x: number;
    y: number;
    size: number;
}

export type UseRippleProps = {};

function getPointerId(
    event: React.PointerEvent<HTMLElement> | React.MouseEvent<HTMLElement, MouseEvent>
): number | null {
    return "pointerId" in event && typeof event.pointerId === "number"
        ? event.pointerId
        : null;
}

export function useRipple(props: UseRippleProps = {}) {
    const isGloballyDisabled = useDisableRipple();
    const isReducedMotion = useReducedMotion() ?? false;
    const isDisabled = isGloballyDisabled || isReducedMotion;
    const [ripples, setRipples] = useState<IRipple[]>([]);
    const [currentRipple, setCurrentRipple] = useState<string | null>(null);
    const activePointerIdRef = useRef<number | null>(null);

    const clearCurrentRipple = useCallback(() => {
        activePointerIdRef.current = null;
        setCurrentRipple((prev) => (prev === null ? prev : null));
    }, []);

    const releaseForPointer = useCallback(
        (event: React.PointerEvent<HTMLElement>) => {
            const pointerId = getPointerId(event);
            if (
                pointerId !== null &&
                activePointerIdRef.current !== null &&
                pointerId !== activePointerIdRef.current
            ) {
                return;
            }
            clearCurrentRipple();
        },
        [clearCurrentRipple]
    );

    useEffect(() => {
        if (!isDisabled) return;
        activePointerIdRef.current = null;
        setRipples((prev) => (prev.length === 0 ? prev : []));
        setCurrentRipple((prev) => (prev === null ? prev : null));
    }, [isDisabled]);

    const onPointerDown = useCallback(
        (event: React.PointerEvent<HTMLElement> | React.MouseEvent<HTMLElement, MouseEvent>) => {
            if (isDisabled || prefersReducedMotion()) return;

            // Only trigger on primary button; secondary/right-click opens a context menu
            // and never fires click, which previously left `currentRipple` stuck.
            if (event.button !== 0) {
                clearCurrentRipple();
                return;
            }

            const trigger = event.currentTarget;
            const isKeyboardClick =
                event.detail === 0 && event.clientX === 0 && event.clientY === 0;
            const { x, y, size } = getRippleMetrics(
                trigger,
                event.clientX,
                event.clientY,
                isKeyboardClick
            );

            const key = getId();
            activePointerIdRef.current = getPointerId(event);

            setRipples((prevRipples) => [
                ...prevRipples.slice(-(MAX_ACTIVE_RIPPLES - 1)),
                {
                    key,
                    size,
                    x,
                    y
                }
            ]);
            setCurrentRipple(key);
        },
        [clearCurrentRipple, isDisabled]
    );

    const onClick = useCallback(
        (_event: React.MouseEvent<HTMLElement, MouseEvent>) => {
            clearCurrentRipple();
        },
        [clearCurrentRipple]
    );

    const onPointerUp = useCallback(
        (event: React.PointerEvent<HTMLElement>) => {
            releaseForPointer(event);
        },
        [releaseForPointer]
    );

    const onPointerCancel = useCallback(
        (event: React.PointerEvent<HTMLElement>) => {
            releaseForPointer(event);
        },
        [releaseForPointer]
    );

    const onPointerLeave = useCallback(
        (event: React.PointerEvent<HTMLElement>) => {
            releaseForPointer(event);
        },
        [releaseForPointer]
    );

    const onBlur = useCallback(
        (_event: React.FocusEvent<HTMLElement>) => {
            clearCurrentRipple();
        },
        [clearCurrentRipple]
    );

    const onClear = useCallback((key: React.Key) => {
        setRipples((prevState) => {
            if (!prevState.some((ripple) => ripple.key === key)) return prevState;
            return prevState.filter((ripple) => ripple.key !== key);
        });
        setCurrentRipple((prev) => {
            if (prev === key) {
                activePointerIdRef.current = null;
                return null;
            }
            return prev;
        });
    }, []);

    return {
        ripples,
        onClick,
        onPointerDown,
        onPointerUp,
        onPointerCancel,
        onPointerLeave,
        onBlur,
        onClear,
        currentRipple,
        isDisabled,
        ...props
    };
}

export type UseRippleReturn = ReturnType<typeof useRipple>;
