import { splitProps } from "@dreamy-ui/react/rsc";

import { cx } from "styled-system/css";
import { type HTMLDreamyProps, dreamy } from "styled-system/jsx";
import { type HeadingProperties, heading } from "styled-system/patterns";

export interface HeadingProps extends Omit<HTMLDreamyProps<"h3">, "render">, HeadingProperties {}

/**
 * Heading component — semantic heading with typographic styles.
 *
 * @see Docs https://dreamy-ui.com/docs/components/heading
 *
 * @example
 * ```tsx
 * <Heading size="lg">Title</Heading>
 * ```
 */
export function Heading(props: HeadingProps) {
    const [patternProps, { className, ...restProps }] = splitProps(props, ["variant", "size"]);

    return (
        <dreamy.h3
            className={cx(heading(patternProps), className as string | undefined)}
            {...restProps}
        />
    );
}
