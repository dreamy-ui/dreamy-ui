"use client";

import { type IRipple, clampValue } from "@dreamy-ui/react";
import type { HTMLMotionProps } from "motion/react";
import { AnimatePresence } from "motion/react";
import type React from "react";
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

/**
 * Ripple component — animated touch feedback used with `useRipple`.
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

    return (
        <AnimatePresence>
            {ripples.map((ripple) => {
                const isEdgingThisRipple =
                    !!currentRipple && ripples.at(-1)?.key === ripple.key;
                const duration = clampValue(
                    0.004 * ripple.size,
                    isEdgingThisRipple ? 0.5 : 0.35,
                    isEdgingThisRipple ? 0.8 : 0.55
                );

                return (
                    <MotionBox
                        animate={{
                            scale: isEdgingThisRipple ? 1.8 : 2,
                            opacity: isEdgingThisRipple ? 0.18 : 0
                        }}
                        exit={{
                            opacity: 0,
                            transition: { duration: 0.15, ease: "easeOut" }
                        }}
                        initial={{
                            scale: 0,
                            opacity: 0.25
                        }}
                        key={ripple.key}
                        onAnimationComplete={() => {
                            if (isEdgingThisRipple) return;
                            onClear(ripple.key);
                        }}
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
                            willChange: "transform, opacity",
                            ...style
                        }}
                        transition={{
                            duration,
                            ease: "easeOut"
                        }}
                        {...motionProps}
                        aria-hidden="true"
                        data-part="ripple"
                    />
                );
            })}
        </AnimatePresence>
    );
}
