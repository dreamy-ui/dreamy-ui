import type { CSSProperties } from "react";
import { dreamy } from "styled-system/jsx";
import { type SpinnerVariantProps, spinner } from "styled-system/recipes";
import { Box, type BoxProps } from "../box";

export interface SpinnerProps extends BoxProps, SpinnerVariantProps {
    /**
     * Speed of the spinner animation.
     * @default "0.8s"
     */
    speed?: `${number}s` | `${number}ms`;
    /**
     * The label of the spinner
     */
    label?: string;
    /**
     * Props to be forwarded to the label
     * Alternatively, you can use `css` prop in the `Spinner` component
     * to style the label like:
     * ```ts
     * <Spinner
     *   label={"Loading"}
     *   css={{
     *     "& [data-part=label]": {
     *       color: "fg"
     *     }
     *   }}
     * />
     * ```
     */
    labelProps?: BoxProps;
}

const StyledSpinner = dreamy("div", spinner);

/**
 * Spinner component — indicates a loading state.
 *
 * @see Docs https://dreamy-ui.com/docs/components/spinner
 *
 * @example
 * ```tsx
 * <Spinner label="Loading" />
 * ```
 */
export function Spinner(props: SpinnerProps) {
    const { label, labelProps, speed, style, role, ...rest } = props;
    const isHidden =
        rest["aria-hidden"] === true || rest["aria-hidden"] === "true";

    return (
        <StyledSpinner
            {...rest}
            data-part="root"
            role={role ?? (isHidden ? undefined : "status")}
            style={
                {
                    "--spinner-speed": speed,
                    ...style
                } as CSSProperties
            }
        >
            <div data-part="wrapper">
                <i data-part="circle1" />
                <i data-part="circle2" />
            </div>
            {label && (
                <Box
                    render={<span />}
                    {...labelProps}
                    data-part="label"
                >
                    {label}
                </Box>
            )}
        </StyledSpinner>
    );
}
