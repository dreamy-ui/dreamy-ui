"use client";

import { dataAttr } from "@dreamy-ui/react";
import { type Color, convertColor, formatColor } from "@ui-sdk/react/color";
import type React from "react";
import { useCallback, useRef } from "react";

export interface ColorWheelControlProps
    extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "color"> {
    /** Active color used to place the wheel thumb and preserve brightness/alpha. */
    color: Color;
    /** CSS color string applied to `--color-picker-color` on the wheel. */
    cssColor: string;
    /** Called with the new CSS color string as the user drags or uses arrow keys. */
    onColorChange: (nextColor: string) => void;
    /** Called once when a drag or keyboard interaction commits a new color. */
    onColorCommit?: (nextColor: string, reason: "drag" | "step-key", event?: Event) => void;
    /** Whether the wheel is disabled. */
    disabled?: boolean;
    /** Whether the wheel is read-only. */
    readOnly?: boolean;
    /** Optional custom thumb renderer styled by the recipe slot. */
    renderThumb?: (style: React.CSSProperties) => React.ReactNode;
}

function clamp(value: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, value));
}

function normalizeHue(hue: number): number {
    const mod = hue % 360;
    return mod < 0 ? mod + 360 : mod;
}

function pointToHueSaturation(
    clientX: number,
    clientY: number,
    rect: DOMRect
): { hue: number; saturation: number } {
    const radius = Math.min(rect.width, rect.height) / 2;
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const dx = clientX - centerX;
    const dy = clientY - centerY;
    const distance = Math.hypot(dx, dy);
    const saturation = radius > 0 ? clamp((distance / radius) * 100, 0, 100) : 0;
    // Matches CSS `conic-gradient(from 90deg, red 0deg, yellow 60deg, ...)` where 0° (red) is at 3 o'clock
    // going clockwise: angle = atan2(dy, dx) in degrees [0, 360).
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    return {
        hue: normalizeHue(angle),
        saturation
    };
}

/**
 * Interactive pointer + keyboard HSL/HSV color wheel.
 * Renders via layered conic + radial CSS gradients for sharp HiDPI output.
 */
export function ColorWheelControl(props: ColorWheelControlProps) {
    const {
        color,
        cssColor,
        onColorChange,
        onColorCommit,
        disabled = false,
        readOnly = false,
        renderThumb,
        style,
        onPointerDown,
        onPointerMove,
        onPointerUp,
        onPointerCancel,
        onKeyDown,
        onKeyUp,
        "aria-label": ariaLabel = "Color wheel",
        ...rest
    } = props;

    const draggingRef = useRef(false);
    const startColorRef = useRef<string | null>(null);
    const lastEmittedColorRef = useRef<string | null>(null);
    const pendingKeyCommitRef = useRef(false);

    const hsv = convertColor(color, "hsv");
    const hue = normalizeHue(hsv.coords[0] ?? 0);
    const saturation = clamp(hsv.coords[1] ?? 0, 0, 100);
    const value = clamp(hsv.coords[2] ?? 100, 0, 100);

    const emitFromHueSat = useCallback(
        (nextHue: number, nextSat: number) => {
            if (disabled || readOnly) {
                return;
            }
            // Keep vivid brightness when exploring the wheel if current color is pure black.
            const effectiveValue = value < 1 ? 100 : value;
            const nextColor: Color = {
                space: "hsv",
                coords: [normalizeHue(nextHue), clamp(nextSat, 0, 100), effectiveValue],
                alpha: color.alpha
            };
            const formatted = formatColor(nextColor, color.alpha < 1 ? "hsl" : "hex");
            lastEmittedColorRef.current = formatted;
            onColorChange(formatted);
            return formatted;
        },
        [color.alpha, disabled, onColorChange, readOnly, value]
    );

    const updateFromPointer = useCallback(
        (event: React.PointerEvent<HTMLDivElement>) => {
            const rect = event.currentTarget.getBoundingClientRect();
            if (!rect.width || !rect.height) {
                return;
            }
            const next = pointToHueSaturation(event.clientX, event.clientY, rect);
            emitFromHueSat(next.hue, next.saturation);
        },
        [emitFromHueSat]
    );

    const handlePointerDown = useCallback(
        (event: React.PointerEvent<HTMLDivElement>) => {
            onPointerDown?.(event);
            if (event.defaultPrevented || disabled || readOnly || event.button !== 0) {
                return;
            }
            draggingRef.current = true;
            startColorRef.current = cssColor;
            lastEmittedColorRef.current = null;
            try {
                event.currentTarget.setPointerCapture(event.pointerId);
            } catch {
                // jsdom does not implement pointer capture
            }
            event.currentTarget.focus();
            updateFromPointer(event);
        },
        [cssColor, disabled, onPointerDown, readOnly, updateFromPointer]
    );

    const handlePointerMove = useCallback(
        (event: React.PointerEvent<HTMLDivElement>) => {
            onPointerMove?.(event);
            if (!draggingRef.current || disabled || readOnly) {
                return;
            }
            updateFromPointer(event);
        },
        [disabled, onPointerMove, readOnly, updateFromPointer]
    );

    const stopDragging = useCallback(
        (event: React.PointerEvent<HTMLDivElement>) => {
            if (!draggingRef.current) {
                return;
            }
            draggingRef.current = false;
            try {
                if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
                    event.currentTarget.releasePointerCapture(event.pointerId);
                }
            } catch {
                // jsdom safe
            }
            const committed = lastEmittedColorRef.current;
            const started = startColorRef.current;
            startColorRef.current = null;
            lastEmittedColorRef.current = null;
            if (committed && committed !== started) {
                onColorCommit?.(committed, "drag", event.nativeEvent);
            }
        },
        [onColorCommit]
    );

    const handlePointerUp = useCallback(
        (event: React.PointerEvent<HTMLDivElement>) => {
            onPointerUp?.(event);
            stopDragging(event);
        },
        [onPointerUp, stopDragging]
    );

    const handlePointerCancel = useCallback(
        (event: React.PointerEvent<HTMLDivElement>) => {
            onPointerCancel?.(event);
            stopDragging(event);
        },
        [onPointerCancel, stopDragging]
    );

    const handleKeyDown = useCallback(
        (event: React.KeyboardEvent<HTMLDivElement>) => {
            onKeyDown?.(event);
            if (event.defaultPrevented || disabled || readOnly) {
                return;
            }
            const step = event.shiftKey ? 10 : 1;
            let handled = true;
            switch (event.key) {
                case "ArrowRight":
                    emitFromHueSat(hue + step, saturation);
                    break;
                case "ArrowLeft":
                    emitFromHueSat(hue - step, saturation);
                    break;
                case "ArrowUp":
                    emitFromHueSat(hue, saturation + step);
                    break;
                case "ArrowDown":
                    emitFromHueSat(hue, saturation - step);
                    break;
                case "Home":
                    emitFromHueSat(0, saturation);
                    break;
                case "End":
                    emitFromHueSat(359, saturation);
                    break;
                default:
                    handled = false;
            }
            if (handled) {
                event.preventDefault();
                pendingKeyCommitRef.current = true;
                if (lastEmittedColorRef.current && lastEmittedColorRef.current !== cssColor) {
                    const committed = lastEmittedColorRef.current;
                    lastEmittedColorRef.current = null;
                    pendingKeyCommitRef.current = false;
                    onColorCommit?.(committed, "step-key", event.nativeEvent);
                }
            }
        },
        [cssColor, disabled, emitFromHueSat, hue, onColorCommit, onKeyDown, readOnly, saturation]
    );

    const handleKeyUp = useCallback(
        (event: React.KeyboardEvent<HTMLDivElement>) => {
            onKeyUp?.(event);
            if (!pendingKeyCommitRef.current) {
                return;
            }
            pendingKeyCommitRef.current = false;
            const committed = lastEmittedColorRef.current;
            lastEmittedColorRef.current = null;
            if (committed) {
                onColorCommit?.(committed, "step-key", event.nativeEvent);
            }
        },
        [onColorCommit, onKeyUp]
    );

    const rad = (hue * Math.PI) / 180;
    const distanceRatio = saturation / 100;
    const thumbLeft = 50 + Math.cos(rad) * distanceRatio * 50;
    const thumbTop = 50 + Math.sin(rad) * distanceRatio * 50;

    return (
        <div
            {...rest}
            aria-disabled={disabled ? true : undefined}
            aria-label={ariaLabel}
            aria-readonly={readOnly ? true : undefined}
            aria-roledescription="color wheel"
            aria-valuemax={360}
            aria-valuemin={0}
            aria-valuenow={Math.round(hue)}
            aria-valuetext={`Hue ${Math.round(hue)}°, Saturation ${Math.round(saturation)}%`}
            data-disabled={dataAttr(disabled)}
            data-readonly={dataAttr(readOnly)}
            data-slot="color-picker-wheel"
            onKeyDown={handleKeyDown}
            onKeyUp={handleKeyUp}
            onPointerCancel={handlePointerCancel}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            role="slider"
            style={
                {
                    "--color-picker-color": cssColor,
                    ...style
                } as React.CSSProperties
            }
            tabIndex={disabled ? -1 : 0}
        >
            {renderThumb ? (
                renderThumb({ left: `${thumbLeft}%`, top: `${thumbTop}%` })
            ) : (
                <div
                    aria-hidden="true"
                    data-slot="color-picker-wheel-thumb"
                    style={{
                        left: `${thumbLeft}%`,
                        top: `${thumbTop}%`
                    }}
                />
            )}
        </div>
    );
}
