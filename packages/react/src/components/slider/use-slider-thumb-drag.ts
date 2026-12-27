"use client";

import type * as React from "react";
import { useCallback, useEffect, useState } from "react";

interface ActiveThumbDrag {
    pointerId: number | undefined;
    prop: "clientX" | "clientY";
    offsetPx: number;
}

const adjustedEvents = new WeakSet<Event>();

/**
 * Temporarily shadows `event[prop]` for the synchronous dispatch so UI SDK's
 * capture/bubble listeners read the grab-offset-compensated coordinate, then
 * restores the original descriptor on a microtask so the native event object
 * is not left mutated for later consumers.
 */
function shadowEventCoord(event: PointerEvent, prop: "clientX" | "clientY", value: number) {
    if (!Number.isFinite(value)) return;
    try {
        const hadOwn = Object.prototype.hasOwnProperty.call(event, prop);
        const originalDescriptor = hadOwn ? Object.getOwnPropertyDescriptor(event, prop) : undefined;
        Object.defineProperty(event, prop, {
            configurable: true,
            get: () => value
        });
        adjustedEvents.add(event);
        queueMicrotask(() => {
            try {
                if (hadOwn && originalDescriptor) {
                    Object.defineProperty(event, prop, originalDescriptor);
                } else {
                    delete (event as unknown as Record<string, unknown>)[prop];
                }
            } catch {
                // Ignore events whose descriptors can no longer be restored
            }
        });
    } catch {
        // Ignore events whose coordinate properties cannot be shadowed
    }
}

/**
 * Compensates for UI SDK's premature clamping of pointer coordinates before
 * subtracting the thumb grab offset, so grabbing either edge of a thumb still
 * reaches `min` (0%) and `max` (100%) smoothly without jumping on pointerdown.
 */
export function useSliderThumbDrag<T extends HTMLElement = HTMLDivElement>(
    externalRef?: React.Ref<T>
): React.RefCallback<T> {
    // Store the DOM node in state so listener attachment works cleanly across
    // React >= 18 without relying on React 19-only callback-ref cleanups.
    const [controlEl, setControlEl] = useState<T | null>(null);

    useEffect(() => {
        if (!controlEl) {
            return;
        }

        const win = controlEl.ownerDocument.defaultView ?? window;
        let activeDrag: ActiveThumbDrag | null = null;

        const onPointerMove = (event: PointerEvent) => {
            if (
                !activeDrag ||
                event.pointerId !== activeDrag.pointerId ||
                adjustedEvents.has(event)
            ) {
                return;
            }
            const rawCoord = event[activeDrag.prop];
            if (!Number.isFinite(rawCoord)) {
                return;
            }
            const adjusted = rawCoord - activeDrag.offsetPx;
            shadowEventCoord(event, activeDrag.prop, adjusted);
        };

        const cleanupGlobal = () => {
            win.removeEventListener("pointermove", onPointerMove, true);
            win.removeEventListener("pointerup", onPointerEnd, true);
            win.removeEventListener("pointercancel", onPointerEnd, true);
            win.removeEventListener("blur", onWindowBlur);
        };

        const onPointerEnd = (event: PointerEvent) => {
            if (!activeDrag || event.pointerId !== activeDrag.pointerId) {
                return;
            }
            activeDrag = null;
            cleanupGlobal();
        };

        const onWindowBlur = () => {
            if (!activeDrag) return;
            activeDrag = null;
            cleanupGlobal();
        };

        const onPointerDown = (event: PointerEvent) => {
            if (adjustedEvents.has(event)) {
                return;
            }
            if (event.isPrimary === false) {
                return;
            }
            if (event.pointerType === "mouse" && event.button !== 0) {
                return;
            }
            if (controlEl.hasAttribute("data-disabled")) {
                return;
            }

            const target = event.target as Element | null;
            const thumb = target?.closest?.('[data-slot="slider-thumb"]') as HTMLElement | null;
            if (!thumb || !controlEl.contains(thumb)) {
                return;
            }

            const thumbInput = thumb.querySelector('input[type="range"]');
            if (thumbInput?.getAttribute("aria-readonly") === "true") {
                return;
            }

            const isVertical = controlEl.getAttribute("data-orientation") === "vertical";
            const thumbRect = thumb.getBoundingClientRect();
            const thumbSize = isVertical ? thumbRect.height : thumbRect.width;
            if (!Number.isFinite(thumbSize) || thumbSize === 0) {
                return;
            }

            const prop: "clientX" | "clientY" = isVertical ? "clientY" : "clientX";
            const thumbCenter = isVertical
                ? thumbRect.top + thumbRect.height / 2
                : thumbRect.left + thumbRect.width / 2;
            const rawCoord = event[prop];
            if (!Number.isFinite(thumbCenter) || !Number.isFinite(rawCoord)) {
                return;
            }
            const offsetPx = rawCoord - thumbCenter;

            if (!Number.isFinite(offsetPx) || Math.abs(offsetPx) <= 0.01) {
                return;
            }

            cleanupGlobal();
            activeDrag = {
                pointerId: event.pointerId,
                prop,
                offsetPx
            };

            win.addEventListener("pointermove", onPointerMove, true);
            win.addEventListener("pointerup", onPointerEnd, true);
            win.addEventListener("pointercancel", onPointerEnd, true);
            win.addEventListener("blur", onWindowBlur);

            shadowEventCoord(event, prop, thumbCenter);
        };

        controlEl.addEventListener("pointerdown", onPointerDown, true);

        return () => {
            controlEl.removeEventListener("pointerdown", onPointerDown, true);
            activeDrag = null;
            cleanupGlobal();
        };
    }, [controlEl]);

    return useCallback(
        (node: T | null) => {
            setControlEl(node);
            if (typeof externalRef === "function") {
                externalRef(node);
            } else if (externalRef && "current" in externalRef) {
                (externalRef as React.MutableRefObject<T | null>).current = node;
            }
        },
        [externalRef]
    );
}
