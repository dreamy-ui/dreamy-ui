"use client";

import { splitProps } from "@dreamy-ui/react";
import type { MotionProps } from "motion/react";
import * as m from "motion/react-m";

import { cx } from "styled-system/css";
import { type HTMLDreamyProps, dreamy } from "styled-system/jsx";
import { type FlexProperties, flex } from "styled-system/patterns";

const StyledMotionBox = m.create(dreamy.div);

export interface MotionBoxProps
    extends Omit<HTMLDreamyProps<"div">, keyof MotionProps>,
        MotionProps {}

/**
 * MotionBox component — animated `div` powered by Motion.
 *
 * @see Docs https://dreamy-ui.com/docs/components/motion
 *
 * @example
 * ```tsx
 * <MotionBox animate={{ opacity: 1 }} initial={{ opacity: 0 }} />
 * ```
 */
export function MotionBox(props: MotionBoxProps) {
    return <StyledMotionBox {...props} />;
}

export interface MotionFlexProps
    extends Omit<MotionBoxProps, "direction" | keyof FlexProperties>,
        FlexProperties {}

/**
 * MotionFlex component — animated flex container powered by Motion.
 *
 * @see Docs https://dreamy-ui.com/docs/components/motion
 *
 * @example
 * ```tsx
 * <MotionFlex animate={{ x: 0 }} initial={{ x: -8 }} gap="2" />
 * ```
 */
export function MotionFlex(props: MotionFlexProps) {
    const [patternProps, restProps] = splitProps(props, [
        "align",
        "justify",
        "direction",
        "wrap",
        "basis",
        "grow",
        "shrink"
    ]);

    const { className, ...rest } = restProps;

    return (
        <StyledMotionBox
            {...rest}
            className={cx(flex(patternProps), className)}
        />
    );
}
