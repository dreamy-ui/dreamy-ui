"use client";

import { type DreamyHostProps, dataAttr, useFieldContext, useFieldProps } from "@dreamy-ui/react";
import { type RenderProp } from "@ui-sdk/react/primitive";
import {
    SegmentedControl as UiSdkSegmentedControl,
    type SegmentedControlChangeOptions,
    type SegmentedControlController,
    type SegmentedControlDirection,
    SegmentedControlIndicator as UiSdkSegmentedControlIndicator,
    type SegmentedControlIndicatorProps as UiSdkSegmentedControlIndicatorProps,
    type SegmentedControlIndicatorState,
    SegmentedControlItem as UiSdkSegmentedControlItem,
    type SegmentedControlItemProps as UiSdkSegmentedControlItemProps,
    type SegmentedControlItemState,
    type SegmentedControlOptions,
    type SegmentedControlOrientation,
    type SegmentedControlState,
    type SegmentedControlValueChangeReason,
    createSegmentedControlController
} from "@ui-sdk/react/segmented-control";
import type React from "react";
import type { CSSProperties, ReactNode } from "react";
import { css, cx } from "styled-system/css";
import {
    type HTMLDreamyProps,
    createStyleContext,
    splitCssProps
} from "styled-system/jsx";
import {
    type SegmentedControlVariantProps,
    segmentedControl
} from "styled-system/recipes";

const { withProvider, withContext } = createStyleContext(segmentedControl);

export { createSegmentedControlController };
export type {
    SegmentedControlChangeOptions,
    SegmentedControlController,
    SegmentedControlDirection,
    SegmentedControlIndicatorState,
    SegmentedControlItemState,
    SegmentedControlOrientation,
    SegmentedControlState,
    SegmentedControlValueChangeReason
};

export interface SegmentedControlRootProps<T extends string = string>
    extends SegmentedControlOptions<T>,
        SegmentedControlVariantProps,
        DreamyHostProps<
            HTMLDreamyProps<"div">,
            SegmentedControlOptions<T>,
            "onChange" | "size" | "children" | "render" | "defaultValue"
        > {
    /**
     * Marks the segmented control as invalid for styling and ARIA purposes.
     */
    invalid?: boolean;
    /**
     * Renders the root element as a custom element or render function.
     */
    render?: RenderProp<SegmentedControlState>;
    /**
     * Content inside the control — typically `SegmentedControl.Indicator` and `SegmentedControl.Item` elements.
     */
    children?: ReactNode | ((state: SegmentedControlState) => ReactNode);
}

/**
 * Alias of `SegmentedControlRootProps` for convenience.
 */
export type SegmentedControlProps<T extends string = string> = SegmentedControlRootProps<T>;

function SegmentedControlRootImpl<T extends string = string>(
    props: SegmentedControlRootProps<T>
) {
    const {
        value,
        defaultValue,
        onValueChange,
        disabled,
        readOnly,
        required,
        invalid,
        name,
        form,
        loop,
        orientation = "horizontal",
        controller,
        debug,
        render,
        className,
        style,
        children,
        id: idProp,
        "aria-label": ariaLabel,
        "aria-labelledby": ariaLabelledby,
        "aria-describedby": ariaDescribedbyProp,
        onFocus,
        onBlur,
        ...rest
    } = props;

    const fieldContext = useFieldContext();
    const field = useFieldProps({
        isDisabled: disabled,
        isInvalid: invalid,
        isReadOnly: readOnly,
        isRequired: required,
        id: idProp as string | undefined,
        "aria-describedby": ariaDescribedbyProp as string | undefined
    });

    const resolvedDisabled = disabled ?? field.isDisabled;
    const resolvedReadOnly = readOnly ?? field.isReadOnly;
    const resolvedRequired = required ?? field.isRequired;
    const resolvedInvalid = invalid ?? field.isInvalid;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkSegmentedControl<T>
            {...(domProps as unknown as React.ComponentProps<typeof UiSdkSegmentedControl<T>>)}
            aria-describedby={field["aria-describedby"]}
            aria-invalid={resolvedInvalid ? true : undefined}
            aria-label={ariaLabel as string | undefined}
            aria-labelledby={
                (ariaLabelledby as string | undefined) ??
                (ariaLabel || !fieldContext?.id ? undefined : `${fieldContext.id}-label`)
            }
            className={cx(className as string | undefined, css(cssProps))}
            controller={controller}
            data-invalid={dataAttr(resolvedInvalid)}
            debug={debug}
            defaultValue={defaultValue}
            disabled={resolvedDisabled}
            form={form}
            id={(idProp as string | undefined) ?? field.id}
            loop={loop}
            name={name}
            onBlur={(event) => {
                field.onBlur?.(event as unknown as React.FocusEvent<HTMLElement>);
                (onBlur as React.FocusEventHandler<HTMLDivElement> | undefined)?.(
                    event as unknown as React.FocusEvent<HTMLDivElement>
                );
            }}
            onFocus={(event) => {
                field.onFocus?.(event as unknown as React.FocusEvent<HTMLElement>);
                (onFocus as React.FocusEventHandler<HTMLDivElement> | undefined)?.(
                    event as unknown as React.FocusEvent<HTMLDivElement>
                );
            }}
            onValueChange={onValueChange}
            orientation={orientation}
            readOnly={resolvedReadOnly}
            render={render}
            required={resolvedRequired}
            style={style as CSSProperties | undefined}
            value={value}
        >
            {children}
        </UiSdkSegmentedControl>
    );
}

/**
 * SegmentedControl component — single-choice row or column of buttons with an animated sliding indicator powered by UI SDK `SegmentedControl`.
 *
 * @see Docs https://dreamy-ui.com/docs/components/segmented-control
 */
export const Root: <T extends string = string>(
    props: SegmentedControlRootProps<T>
) => React.JSX.Element = withProvider(SegmentedControlRootImpl, "root") as <
    T extends string = string
>(
    props: SegmentedControlRootProps<T>
) => React.JSX.Element;

export interface SegmentedControlIndicatorProps
    extends UiSdkSegmentedControlIndicatorProps,
        DreamyHostProps<
            HTMLDreamyProps<"span">,
            UiSdkSegmentedControlIndicatorProps,
            "children" | "render"
        > {
    /**
     * Renders the indicator as a custom element or render function.
     */
    render?: RenderProp<SegmentedControlIndicatorState>;
    /**
     * Optional content or render function inside the indicator.
     */
    children?: ReactNode | ((state: SegmentedControlIndicatorState) => ReactNode);
}

/**
 * Sliding background indicator positioned behind the checked `SegmentedControl.Item`.
 */
export const Indicator = withContext(function SegmentedControlIndicatorPart(
    props: SegmentedControlIndicatorProps
) {
    const { followHover, render, className, style, children, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkSegmentedControlIndicator
            {...(domProps as unknown as React.ComponentProps<
                typeof UiSdkSegmentedControlIndicator
            >)}
            aria-hidden="true"
            className={cx(className as string | undefined, css(cssProps))}
            followHover={followHover}
            render={render}
            style={style as CSSProperties | undefined}
        >
            {children}
        </UiSdkSegmentedControlIndicator>
    );
}, "indicator");

export interface SegmentedControlItemProps
    extends UiSdkSegmentedControlItemProps,
        DreamyHostProps<
            HTMLDreamyProps<"button">,
            UiSdkSegmentedControlItemProps,
            "value" | "disabled" | "children" | "render" | "onSelect"
        > {
    /**
     * Renders the item as a custom element or render function.
     */
    render?: RenderProp<SegmentedControlItemState>;
    /**
     * Item label/icon content or render function receiving item state.
     */
    children?: ReactNode | ((state: SegmentedControlItemState) => ReactNode);
}

/**
 * One selectable option inside a `SegmentedControl.Root`.
 */
export const Item = withContext(function SegmentedControlItemPart(
    props: SegmentedControlItemProps
) {
    const { value, disabled, render, className, style, children, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkSegmentedControlItem
            {...(domProps as unknown as React.ComponentProps<typeof UiSdkSegmentedControlItem>)}
            className={cx(className as string | undefined, css(cssProps))}
            disabled={disabled}
            render={render}
            style={style as CSSProperties | undefined}
            value={value}
        >
            {children}
        </UiSdkSegmentedControlItem>
    );
}, "item");
