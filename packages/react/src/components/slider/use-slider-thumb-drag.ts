"use client";

import type * as React from "react";
import { useEffect, useRef } from "react";
import { mergeMotionRefs } from "../../hooks/use-ui-sdk-motion";

interface ActiveThumbDrag {
    pointerId: number | undefined;
    prop: "clientX" | "clientY";
    offsetPx: number;
}

const adjustedEvents = new WeakSet<Event>();

function defineEventCoord(event: PointerEvent, prop: "clientX" | "clientY", value: number) {
    try {
        Object.defineProperty(event, prop, {
            configurable: true,
            get: () => value
        });
        adjustedEvents.add(event);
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
    const controlRef = useRef<T | null>(null);

    useEffect(() => {
        const controlEl = controlRef.current;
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
            const adjusted = event[activeDrag.prop] - activeDrag.offsetPx;
            defineEventCoord(event, activeDrag.prop, adjusted);
        };

        const cleanupGlobal = () => {
            win.removeEventListener("pointermove", onPointerMove, true);
            win.removeEventListener("pointerup", onPointerEnd, true);
            win.removeEventListener("pointercancel", onPointerEnd, true);
        };

        const onPointerEnd = (event: PointerEvent) => {
            if (!activeDrag || event.pointerId !== activeDrag.pointerId) {
                return;
            }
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
            if (thumbSize === 0) {
                return;
            }

            const prop: "clientX" | "clientY" = isVertical ? "clientY" : "clientX";
            const thumbCenter = isVertical
                ? thumbRect.top + thumbRect.height / 2
                : thumbRect.left + thumbRect.width / 2;
            const offsetPx = event[prop] - thumbCenter;

            if (Math.abs(offsetPx) <= 0.01) {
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

            defineEventCoord(event, prop, thumbCenter);
        };

        controlEl.addEventListener("pointerdown", onPointerDown, true);

        return () => {
            controlEl.removeEventListener("pointerdown", onPointerDown, true);
            activeDrag = null;
            cleanupGlobal();
        };
    }, []);

    return mergeMotionRefs(externalRef, controlRef);
}
