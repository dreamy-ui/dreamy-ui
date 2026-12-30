import { splitProps } from "@dreamy-ui/react/rsc";

import { cx } from "styled-system/css";
import { type HTMLDreamyProps, dreamy } from "styled-system/jsx";
import { type TextProperties, text } from "styled-system/patterns";

export interface TextProps extends Omit<HTMLDreamyProps<"p">, "render">, TextProperties {}

/**
 * Text component — paragraph text with typographic styles.
 *
 * @see Docs https://dreamy-ui.com/docs/components/text
 *
 * @example
 * ```tsx
 * <Text>Body copy</Text>
 * ```
 */
export function Text(props: TextProps) {
    const [{ variant, size }, { className, ...restProps }] = splitProps(props, ["variant", "size"]);

    return (
        <dreamy.p
            className={cx(text({ variant, size }), className as string | undefined)}
            {...restProps}
        />
    );
}
