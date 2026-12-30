import { useDisableRipple, useReducedMotion } from "@/provider";
import { getId } from "@/utils";
import type React from "react";
import { useCallback, useState } from "react";

export interface IRipple {
    key: React.Key;
    x: number;
    y: number;
    size: number;
}

export type UseRippleProps = {};

export function useRipple(props: UseRippleProps = {}) {
    const isGloballyDisabled = useDisableRipple();
    const isReducedMotion = useReducedMotion() ?? false;
    const isDisabled = isGloballyDisabled || isReducedMotion;
    const [ripples, setRipples] = useState<IRipple[]>([]);

    const [currentRipple, setCurrentRipple] = useState<string | null>(null);

    const clearCurrentRipple = useCallback(() => {
        setCurrentRipple(null);
    }, []);

    const onPointerDown = useCallback(
        (event: React.PointerEvent<HTMLElement> | React.MouseEvent<HTMLElement, MouseEvent>) => {
            if (isDisabled) return;

            // Only trigger on primary button; secondary/right-click opens a context menu
            // and never fires click, which previously left `currentRipple` stuck.
            if (event.button !== 0) {
                setCurrentRipple(null);
                return;
            }

            const trigger = event.currentTarget;
            const size = Math.max(trigger.clientWidth, trigger.clientHeight);
            const rect = trigger.getBoundingClientRect();

            const isKeyboardClick =
                event.detail === 0 && event.clientX === 0 && event.clientY === 0;
            const x = isKeyboardClick
                ? trigger.clientWidth / 2 - size / 2
                : event.clientX - rect.left - size / 2;
            const y = isKeyboardClick
                ? trigger.clientHeight / 2 - size / 2
                : event.clientY - rect.top - size / 2;

            const key = getId();

            setRipples((prevRipples) => [
                ...prevRipples.slice(-3),
                {
                    key,
                    size,
                    x,
                    y
                }
            ]);
            setCurrentRipple(key);
        },
        [isDisabled]
    );

    const onClick = useCallback(
        (_event: React.MouseEvent<HTMLElement, MouseEvent>) => {
            clearCurrentRipple();
        },
        [clearCurrentRipple]
    );

    const onPointerUp = useCallback(
        (_event: React.PointerEvent<HTMLElement>) => {
            clearCurrentRipple();
        },
        [clearCurrentRipple]
    );

    const onPointerCancel = useCallback(
        (_event: React.PointerEvent<HTMLElement>) => {
            clearCurrentRipple();
        },
        [clearCurrentRipple]
    );

    const onPointerLeave = useCallback(
        (_event: React.PointerEvent<HTMLElement>) => {
            clearCurrentRipple();
        },
        [clearCurrentRipple]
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
        setCurrentRipple((prev) => (prev === key ? null : prev));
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
