"use client";

import { type IRipple } from "@dreamy-ui/react";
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
        <AnimatePresence mode="popLayout">
            {ripples.map((ripple) => {
                const isEdgingThisRipple =
                    !!currentRipple && ripples.at(-1)?.key === ripple.key;

                return (
                    <MotionBox
                        animate={{
                            scale: isEdgingThisRipple ? 1.8 : 2,
                            opacity: 0
                        }}
                        exit={{ opacity: 0 }}
                        initial={{
                            scale: 0,
                            opacity: 0.25
                        }}
                        key={ripple.key}
                        onAnimationComplete={() => {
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
                            type: "spring",
                            stiffness: isEdgingThisRipple ? 20 : 80,
                            damping: isEdgingThisRipple ? 25 : 20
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
