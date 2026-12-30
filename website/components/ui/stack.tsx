import { splitProps } from "@dreamy-ui/react/rsc";
import React from "react";
import { cx } from "styled-system/css";
import { type HTMLDreamyProps, dreamy } from "styled-system/jsx";
import {
    type HstackProperties,
    type StackProperties,
    type VstackProperties,
    hstack,
    stack,
    vstack
} from "styled-system/patterns";

interface WithSeparator {
    /**
     * The separator to be rendered between the children.
     */
    separator?: React.ReactNode;
}

function renderSeparator(separator: React.ReactNode, children: React.ReactNode) {
    if (!separator) return children;

    const childArray = React.Children.toArray(children);

    return childArray.map((child, index) => (
        <React.Fragment key={React.isValidElement(child) && child.key != null ? child.key : index}>
            {child}
            {index < childArray.length - 1 ? separator : null}
        </React.Fragment>
    ));
}

export interface StackProps
    extends Omit<HTMLDreamyProps<"div">, keyof StackProperties | "render">,
        StackProperties,
        WithSeparator {}

/**
 * Stack component — stacks children vertically or horizontally.
 *
 * @see Docs https://dreamy-ui.com/docs/components/stack
 *
 * @example
 * ```tsx
 * <Stack gap="4">
 *   <Box>First</Box>
 *   <Box>Second</Box>
 * </Stack>
 * ```
 */
export function Stack({ separator, children, className, ...props }: StackProps) {
    const [patternProps, restProps] = splitProps(props, ["direction", "gap", "align", "justify"]);

    return (
        <dreamy.div
            className={cx(stack(patternProps), className as string | undefined)}
            {...restProps}
        >
            {renderSeparator(separator, children)}
        </dreamy.div>
    );
}

export interface HStackProps
    extends Omit<HTMLDreamyProps<"div">, keyof HstackProperties | "render">,
        HstackProperties,
        WithSeparator {}
/**
 * HStack component — horizontal stack layout.
 *
 * @see Docs https://dreamy-ui.com/docs/components/stack
 *
 * @example
 * ```tsx
 * <HStack gap="4">
 *   <Button>Cancel</Button>
 *   <Button>Save</Button>
 * </HStack>
 * ```
 */
export function HStack({ children, separator, className, ...props }: HStackProps) {
    const [patternProps, restProps] = splitProps(props, ["gap", "justify", "align"]);

    return (
        <dreamy.div
            className={cx(hstack(patternProps), className as string | undefined)}
            {...restProps}
        >
            {renderSeparator(separator, children)}
        </dreamy.div>
    );
}

export interface VStackProps
    extends Omit<HTMLDreamyProps<"div">, keyof VstackProperties | "render">,
        VstackProperties,
        WithSeparator {}

/**
 * VStack component — vertical stack layout.
 *
 * @see Docs https://dreamy-ui.com/docs/components/stack
 *
 * @example
 * ```tsx
 * <VStack gap="4" align="start">
 *   <Heading>Title</Heading>
 *   <Text>Description</Text>
 * </VStack>
 * ```
 */
export function VStack({ children, separator, className, ...props }: VStackProps) {
    const [patternProps, restProps] = splitProps(props, ["gap", "justify", "align"]);

    return (
        <dreamy.div
            className={cx(vstack(patternProps), className as string | undefined)}
            {...restProps}
        >
            {renderSeparator(separator, children)}
        </dreamy.div>
    );
}
