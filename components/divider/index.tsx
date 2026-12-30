import { splitProps } from "@dreamy-ui/react/rsc";

import { cx } from "styled-system/css";
import { type HTMLDreamyProps, dreamy } from "styled-system/jsx";
import { type DividerProperties, divider } from "styled-system/patterns";

export interface DividerProps
    extends Omit<HTMLDreamyProps<"hr">, keyof DividerProperties | "render">,
        DividerProperties {}

/**
 * Divider component — visual separator between content.
 *
 * @see Docs https://dreamy-ui.com/docs/components/divider
 *
 * @example
 * ```tsx
 * <Divider />
 * ```
 */
export function Divider(props: DividerProps) {
    const [patternProps, { className, ...restProps }] = splitProps(props, [
        "orientation",
        "thickness",
        "color"
    ]);
    const ariaOrientation =
        patternProps.orientation === "vertical" ? "vertical" : undefined;

    return (
        <dreamy.hr
            aria-orientation={ariaOrientation}
            {...restProps}
            className={cx(divider(patternProps), className as string | undefined)}
        />
    );
}
