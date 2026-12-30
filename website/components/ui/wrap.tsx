import { splitProps } from "@dreamy-ui/react/rsc";

import { cx } from "styled-system/css";
import { type HTMLDreamyProps, dreamy } from "styled-system/jsx";
import { type WrapProperties, wrap } from "styled-system/patterns";

export interface WrapProps
    extends Omit<HTMLDreamyProps<"div">, keyof WrapProperties | "render">,
        WrapProperties {}

/**
 * Wrap component — flex container that wraps children.
 *
 * @see Docs https://dreamy-ui.com/docs/components/wrap
 *
 * @example
 * ```tsx
 * <Wrap gap="2">
 *   <Badge>One</Badge>
 *   <Badge>Two</Badge>
 * </Wrap>
 * ```
 */
export function Wrap(props: WrapProps) {
    const [patternProps, { className, ...restProps }] = splitProps(props, [
        "gap",
        "rowGap",
        "columnGap",
        "align",
        "justify"
    ]);

    return (
        <dreamy.div
            className={cx(wrap(patternProps), className as string | undefined)}
            {...restProps}
        />
    );
}
