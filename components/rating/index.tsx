"use client";

import { type DreamyHostProps, dataAttr, useFieldContext, useFieldProps } from "@dreamy-ui/react";
import { type RenderProp } from "@ui-sdk/react/primitive";
import {
    Rating as UiSdkRating,
    type RatingChangeOptions,
    type RatingController,
    RatingItem as UiSdkRatingItem,
    type RatingItemState,
    type RatingOptions,
    type RatingState,
    type RatingValueChangeReason,
    createRatingController
} from "@ui-sdk/react/rating";
import type React from "react";
import { type CSSProperties, type ReactNode, createContext, useContext, useMemo } from "react";
import { css, cx } from "styled-system/css";
import {
    type HTMLDreamyProps,
    createStyleContext,
    dreamy,
    splitCssProps
} from "styled-system/jsx";
import { type RatingVariantProps, rating } from "styled-system/recipes";

const { withProvider, withContext } = createStyleContext(rating);

export { createRatingController };
export type {
    RatingChangeOptions,
    RatingController,
    RatingItemState,
    RatingState,
    RatingValueChangeReason
};

interface RatingUiContextValue {
    icon?: ReactNode;
}

const RatingUiContext = createContext<RatingUiContextValue>({});

function DefaultStarIcon() {
    return (
        <svg
            aria-hidden="true"
            fill="currentColor"
            viewBox="0 0 24 24"
        >
            <path d="M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z" />
        </svg>
    );
}

export interface RatingRootProps
    extends RatingOptions,
        RatingVariantProps,
        DreamyHostProps<
            HTMLDreamyProps<"div">,
            RatingOptions,
            "onChange" | "size" | "children" | "render" | "defaultValue"
        > {
    /**
     * Custom icon rendered in each star's empty and clipped-fill layers when no `Rating.Item` children are provided.
     */
    icon?: ReactNode;
    /**
     * Marks the rating control as invalid for styling and ARIA purposes.
     */
    invalid?: boolean;
    /**
     * Renders the root element as a custom element or render function.
     */
    render?: RenderProp<RatingState>;
    /**
     * Optional `Rating.Item` child rendered once per star. Defaults to a dual-layer star icon.
     */
    children?: ReactNode;
}

/**
 * Alias of `RatingRootProps` for convenience.
 */
export type RatingProps = RatingRootProps;

function RatingRootImpl(props: RatingRootProps) {
    const {
        value,
        defaultValue,
        onValueChange,
        max = 5,
        step = 1,
        deselectable,
        disabled,
        readOnly,
        required,
        invalid,
        name,
        form,
        loop,
        previewOnHover,
        getValueLabel,
        controller,
        debug,
        icon,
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
    const safeStep = step > 0 ? step : 1;
    const resolvedLabelledby =
        (ariaLabelledby as string | undefined) ??
        (ariaLabel || resolvedReadOnly || !fieldContext?.id
            ? undefined
            : `${fieldContext.id}-label`);
    const [cssProps, domProps] = splitCssProps(rest);
    const uiValue = useMemo<RatingUiContextValue>(() => ({ icon }), [icon]);

    return (
        <RatingUiContext.Provider value={uiValue}>
            <UiSdkRating
                {...(domProps as unknown as React.ComponentProps<typeof UiSdkRating>)}
                aria-describedby={field["aria-describedby"]}
                aria-invalid={resolvedInvalid ? true : undefined}
                aria-label={ariaLabel as string | undefined}
                aria-labelledby={resolvedLabelledby}
                className={cx(className as string | undefined, css(cssProps))}
                controller={controller}
                data-invalid={dataAttr(resolvedInvalid)}
                debug={debug}
                defaultValue={defaultValue}
                deselectable={deselectable}
                disabled={resolvedDisabled}
                form={form}
                getValueLabel={getValueLabel}
                id={(idProp as string | undefined) ?? field.id}
                loop={loop}
                max={max}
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
                previewOnHover={previewOnHover}
                readOnly={resolvedReadOnly}
                render={render}
                required={resolvedRequired}
                step={safeStep}
                style={style as CSSProperties | undefined}
                value={value}
            >
                {children ?? <Item />}
            </UiSdkRating>
        </RatingUiContext.Provider>
    );
}

/**
 * Rating component — pick or display a whole or fractional score with hover preview powered by UI SDK `Rating`.
 *
 * @see Docs https://dreamy-ui.com/docs/components/rating
 */
export const Root: (props: RatingRootProps) => React.JSX.Element = withProvider(
    RatingRootImpl,
    "root"
) as (props: RatingRootProps) => React.JSX.Element;

export interface RatingItemProps
    extends Omit<HTMLDreamyProps<"span">, "children" | "render"> {
    /**
     * Renders the item as a custom element or render function.
     */
    render?: RenderProp<RatingItemState>;
    /**
     * Custom icon content or render function receiving `{ index, fill, checked, highlighted, disabled, readOnly }`.
     * Defaults to `Rating.Icon`.
     */
    children?: ReactNode | ((state: RatingItemState) => ReactNode);
}

/**
 * One star item inside `Rating.Root`. Put custom icons or a state render function inside.
 */
export const Item = withContext(function RatingItemPart(props: RatingItemProps) {
    const { children, render, className, style, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkRatingItem
            {...(domProps as unknown as React.ComponentProps<typeof UiSdkRatingItem>)}
            className={cx(className as string | undefined, css(cssProps))}
            render={render}
            style={style as CSSProperties | undefined}
        >
            {children === undefined ? <Icon /> : children}
        </UiSdkRatingItem>
    );
}, "item");

export interface RatingIconProps extends Omit<HTMLDreamyProps<"span">, "children"> {
    /**
     * Icon rendered in both the empty base and clipped-fill overlay layers. Defaults to `Rating.Root`'s `icon` prop or a star icon.
     */
    children?: ReactNode;
}

/**
 * Dual-layer empty + clipped-fill icon stack that tracks `--rating-fill` for whole, half, and fractional scores.
 */
export const Icon = withContext(function RatingIconPart(props: RatingIconProps) {
    const { children, ...rest } = props;
    const { icon } = useContext(RatingUiContext);
    const resolvedIcon = children ?? icon ?? <DefaultStarIcon />;

    return (
        <dreamy.span
            aria-hidden="true"
            data-part="icon-stack"
            {...rest}
        >
            <span
                aria-hidden="true"
                data-part="icon-empty"
            >
                {resolvedIcon}
            </span>
            <span
                aria-hidden="true"
                data-part="icon-filled"
            >
                {resolvedIcon}
            </span>
        </dreamy.span>
    );
}, "icon");
