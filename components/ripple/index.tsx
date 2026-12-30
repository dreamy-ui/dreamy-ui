"use client";

import {
    type IRipple,
    RIPPLE_INITIAL_SCALE,
    cancelRippleAnimations,
    prefersReducedMotion,
    startRippleHoldAnimation,
    startRippleReleaseAnimation,
    useReducedMotion
} from "@dreamy-ui/react";
import type { HTMLMotionProps } from "motion/react";
import type React from "react";
import { useEffect, useRef } from "react";
import { MotionBox } from "../motion";

export interface RippleProps {
    /**
     * Active ripple items produced by `useRipple`.
     */
    ripples: IRipple[];
    /**
     * Key of the ripple currently held down, or `null`.
     */
    currentRipple: string | null;
    /**
     * Ripple fill color.
     * @default "currentColor"
     */
    color?: string;
    /**
     * Motion props forwarded to each animated ripple element.
     */
    motionProps?: HTMLMotionProps<"div">;
    /**
     * Inline style overrides merged onto each ripple element.
     */
    style?: React.CSSProperties;
    /**
     * Callback invoked to remove a ripple after its animation completes.
     */
    onClear: (key: React.Key) => void;
}

interface RippleItemProps {
    ripple: IRipple;
    isHeld: boolean;
    color: string;
    motionProps?: HTMLMotionProps<"div">;
    style?: React.CSSProperties;
    onClear: (key: React.Key) => void;
}

function RippleItem(props: RippleItemProps) {
    const { ripple, isHeld, color, motionProps, style, onClear } = props;
    const elementRef = useRef<HTMLDivElement>(null);
    const animationsRef = useRef<Animation[]>([]);
    const cancelReleaseRef = useRef<(() => void) | null>(null);
    const phaseRef = useRef<"idle" | "holding" | "releasing">("idle");
    const mountedRef = useRef(true);
    const clearedRef = useRef(false);
    const onClearRef = useRef(onClear);
    const rippleKeyRef = useRef(ripple.key);

    onClearRef.current = onClear;
    rippleKeyRef.current = ripple.key;

    useEffect(() => {
        mountedRef.current = true;
        return () => {
            mountedRef.current = false;
            if (cancelReleaseRef.current) {
                cancelReleaseRef.current();
                cancelReleaseRef.current = null;
            } else {
                cancelRippleAnimations(animationsRef.current);
            }
            animationsRef.current = [];
            phaseRef.current = "idle";
        };
    }, []);

    useEffect(() => {
        const element = elementRef.current;
        if (!element || clearedRef.current) return;

        if (isHeld) {
            if (phaseRef.current !== "idle") return;
            phaseRef.current = "holding";
            animationsRef.current = startRippleHoldAnimation(element, ripple.size);
            return;
        }

        if (phaseRef.current === "releasing") return;

        const wasHolding = phaseRef.current === "holding";
        phaseRef.current = "releasing";

        const release = startRippleReleaseAnimation({
            element,
            size: ripple.size,
            wasHolding,
            previousAnimations: animationsRef.current,
            onComplete: () => {
                if (!mountedRef.current || clearedRef.current) return;
                clearedRef.current = true;
                onClearRef.current(rippleKeyRef.current);
            }
        });

        animationsRef.current = release.animations;
        cancelReleaseRef.current = release.cancel;
    }, [isHeld, ripple.size]);

    return (
        <MotionBox
            {...motionProps}
            aria-hidden="true"
            data-part="ripple"
            data-phase={isHeld ? "holding" : "releasing"}
            ref={elementRef}
            style={{
                position: "absolute",
                backgroundColor: color,
                borderRadius: "100%",
                transformOrigin: "center",
                pointerEvents: "none",
                overflow: "hidden",
                zIndex: 0,
                top: ripple.y,
                left: ripple.x,
                width: `${ripple.size}px`,
                height: `${ripple.size}px`,
                transform: `scale(${RIPPLE_INITIAL_SCALE})`,
                opacity: 0,
                willChange: "transform, opacity",
                ...style
            }}
        />
    );
}

/**
 * Ripple component — smooth two-phase touch feedback used with `useRipple`.
 *
 * Expands slowly while held down and smoothly accelerates to fill the host
 * element and fade out on release, maintaining exact visual continuity.
 *
 * @see Docs https://dreamy-ui.com/docs/components/button
 *
 * @example
 * ```tsx
 * const { ripples, currentRipple, onClear } = useRipple();
 *
 * <Ripple
 *   ripples={ripples}
 *   currentRipple={currentRipple}
 *   onClear={onClear}
 * />
 * ```
 */
export function Ripple(props: RippleProps) {
    const {
        ripples = [],
        currentRipple,
        motionProps,
        color = "currentColor",
        style,
        onClear
    } = props;
    const isReducedMotion = useReducedMotion() ?? false;

    if (isReducedMotion || prefersReducedMotion() || ripples.length === 0) return null;

    const latestKey = ripples.at(-1)?.key;

    return (
        <>
            {ripples.map((ripple) => (
                <RippleItem
                    color={color}
                    isHeld={Boolean(currentRipple) && latestKey === ripple.key}
                    key={ripple.key}
                    motionProps={motionProps}
                    onClear={onClear}
                    ripple={ripple}
                    style={style}
                />
            ))}
        </>
    );
}
