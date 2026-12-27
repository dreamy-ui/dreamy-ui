"use client";

import {
    TRANSITION_DEFAULTS,
    type WithTransitionConfig,
    transformReducedMotion,
    useMotionVariants,
    useReducedMotion
} from "@dreamy-ui/react";
import {
    AnimatePresence,
    type AnimatePresenceProps,
    type Variants,
    isValidMotionProp,
    m
} from "motion/react";
import { useMemo } from "react";
import { dreamy, isCssProperty } from "styled-system/jsx";
import { collapse } from "styled-system/recipes";
import { MotionBox, type MotionBoxProps } from "../motion";

const CollapseMotion = m.create(
    dreamy("div", collapse, {
        shouldForwardProp: (prop, variantKeys) =>
            isValidMotionProp(prop) || (!variantKeys.includes(prop) && !isCssProperty(prop))
    })
);

export interface CollapseOptions {
    /**
     * If `true`, the opacity of the content will be animated
     * @default true
     */
    animateOpacity?: boolean;
    /**
     * The height you want the content in its collapsed state.
     * @default 0
     */
    startingHeight?: number | string;
    /**
     * The height you want the content in its expanded state.
     * @default "auto"
     */
    endingHeight?: number | string;
    /**
     * Props to pass to the AnimatePresence component
     */
    animatePresenceProps?: AnimatePresenceProps;
}

export interface CollapseProps extends WithTransitionConfig<MotionBoxProps>, CollapseOptions {}

/**
 * Collapse component — animates height open/closed.
 *
 * @see Docs https://dreamy-ui.com/docs/components/transitions
 *
 * @example
 * ```tsx
 * <Collapse open={open}>Expanded content</Collapse>
 * ```
 */
export function Collapse(props: CollapseProps) {
    const {
        open,
        unmountOnExit,
        animateOpacity = true,
        startingHeight = 0,
        endingHeight = "auto",
        style,
        className,
        transition,
        transitionEnd,
        animatePresenceProps,
        ...rest
    } = props;

    const custom = useMemo(
        () => ({
            startingHeight,
            endingHeight,
            animateOpacity,
            transition,
            transitionEnd: {
                enter: transitionEnd?.enter,
                exit: transitionEnd?.exit
            }
        }),
        [startingHeight, endingHeight, animateOpacity, transition, transitionEnd]
    );

    const { collapse: variants } = useMotionVariants();

    const show = useMemo(() => (unmountOnExit ? open : true), [unmountOnExit, open]);
    const animate = useMemo(
        () => (open || unmountOnExit ? "initial" : "exit"),
        [open, unmountOnExit]
    );

    const reducedMotion = useReducedMotion();

    return (
        <AnimatePresence
            custom={custom}
            initial={false}
            {...animatePresenceProps}
        >
            {show && (
                <CollapseMotion
                    animate={animate}
                    custom={custom}
                    exit="exit"
                    initial={unmountOnExit ? "exit" : false}
                    variants={transformReducedMotion(variants, reducedMotion)}
                    {...rest}
                    className={className}
                    style={style}
                />
            )}
        </AnimatePresence>
    );
}

interface ScaleOptions {
    /**
     * The initial scale of the element
     * @default 0.95
     */
    initialScale?: number;
    /**
     * If `true`, the element will transition back to exit state
     * @default true
     */
    reverse?: boolean;
    /**
     * Props to pass to the AnimatePresence component
     */
    animatePresenceProps?: AnimatePresenceProps;
}

const variants: Variants = {
    exit: ({ reverse, initialScale, transition, transitionEnd, delay }) => ({
        opacity: 0,
        ...(reverse
            ? { scale: initialScale, transitionEnd: transitionEnd?.exit }
            : { transitionEnd: { scale: initialScale, ...transitionEnd?.exit } }),
        transition: transition?.exit ?? {
            ...TRANSITION_DEFAULTS.exit,
            delay: typeof delay === "number" ? delay : delay?.exit
        }
    }),
    enter: ({ transitionEnd, transition, delay }) => ({
        opacity: 1,
        scale: 1,
        transition: transition?.enter ?? {
            ...TRANSITION_DEFAULTS.enter,
            delay: typeof delay === "number" ? delay : delay?.enter
        },
        transitionEnd: {
            ...transitionEnd?.enter
        }
    })
};

export interface ScaleProps extends ScaleOptions, WithTransitionConfig<MotionBoxProps> {}

/**
 * Scale component — animates scale and opacity open/closed.
 *
 * @see Docs https://dreamy-ui.com/docs/components/transitions
 *
 * @example
 * ```tsx
 * <Scale open={open}>Scaled content</Scale>
 * ```
 */
export function Scale(props: ScaleProps) {
    const {
        unmountOnExit,
        open,
        reverse = true,
        initialScale = 0.95,
        transition,
        transitionEnd,
        delay,
        animatePresenceProps,
        ...rest
    } = props;

    const show = unmountOnExit ? open : true;
    const animate = open || unmountOnExit ? "enter" : "exit";

    const custom = { initialScale, reverse, transition, transitionEnd, delay };

    const reducedMotion = useReducedMotion();

    return (
        <AnimatePresence
            {...animatePresenceProps}
            custom={custom}
        >
            {show && (
                <MotionBox
                    animate={animate}
                    custom={custom}
                    exit="exit"
                    initial={unmountOnExit || !open ? "exit" : false}
                    variants={transformReducedMotion(variants, reducedMotion)}
                    {...rest}
                />
            )}
        </AnimatePresence>
    );
}
