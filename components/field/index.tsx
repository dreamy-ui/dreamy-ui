"use client";

import {
    type DreamyHostProps,
    FieldProvider,
    useFieldContext,
    useFieldProvider
} from "@dreamy-ui/react";
import {
    type FieldDescriptionState,
    type FieldOptions,
    type FieldSetOptions,
    type FieldSetState,
    type FieldState,
    type FieldErrorState,
    type ValidityKey,
    Field as UiSdkField,
    FieldControl as UiSdkFieldControl,
    FieldDescription as UiSdkFieldDescription,
    FieldError as UiSdkFieldError,
    type FieldErrorProps as UiSdkFieldErrorProps,
    FieldGroup as UiSdkFieldGroup,
    FieldLabel as UiSdkFieldLabel,
    FieldLegend as UiSdkFieldLegend,
    FieldSet as UiSdkFieldSet,
    useFieldControl
} from "@ui-sdk/react/field";
import type React from "react";
import { mergeProps } from "@ui-sdk/react/primitive";
import {
    type CSSProperties,
    type ComponentProps,
    type ReactElement,
    type ReactNode,
    cloneElement,
    createContext,
    isValidElement,
    useContext,
    useEffect
} from "react";
import { css, cx } from "styled-system/css";
import { type HTMLDreamyProps, dreamy, splitCssProps } from "styled-system/jsx";
import { type FieldVariantProps, field } from "styled-system/recipes";
import { Icon, type IconProps } from "../icon";

export { useFieldControl };
export type {
    FieldDescriptionState,
    FieldErrorState,
    FieldOptions,
    FieldSetOptions,
    FieldSetState,
    FieldState,
    ValidityKey
};

const FieldExplicitIdContext = createContext<string | undefined>(undefined);

export interface FieldSetProps
    extends FieldSetOptions,
        DreamyHostProps<HTMLDreamyProps<"fieldset">, FieldSetOptions, "children" | "disabled"> {
    disabled?: boolean;
    render?: ComponentProps<typeof UiSdkFieldSet>["render"];
    children?: ComponentProps<typeof UiSdkFieldSet>["children"];
}

/**
 * Field Set — native `<fieldset>` that groups related fields and disables them together.
 */
export function Set(props: FieldSetProps) {
    const { className, style, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkFieldSet
            {...(domProps as unknown as ComponentProps<typeof UiSdkFieldSet>)}
            className={cx(field(), className as string | undefined, css(cssProps))}
            data-part="set"
            style={style as CSSProperties | undefined}
        />
    );
}

export interface FieldLegendProps extends Omit<HTMLDreamyProps<"legend">, "children"> {
    render?: ComponentProps<typeof UiSdkFieldLegend>["render"];
    children?: ComponentProps<typeof UiSdkFieldLegend>["children"];
}

/**
 * Field Legend — accessible caption naming a `Field.Set`.
 */
export function Legend(props: FieldLegendProps) {
    const { className, style, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkFieldLegend
            {...(domProps as unknown as ComponentProps<typeof UiSdkFieldLegend>)}
            className={cx(className as string | undefined, css(cssProps))}
            data-part="legend"
            style={style as CSSProperties | undefined}
        />
    );
}

export interface FieldGroupProps extends Omit<HTMLDreamyProps<"div">, "children"> {
    render?: ComponentProps<typeof UiSdkFieldGroup>["render"];
    children?: ComponentProps<typeof UiSdkFieldGroup>["children"];
}

/**
 * Field Group — layout container stacking fields inside a `Field.Set`.
 */
export function Group(props: FieldGroupProps) {
    const { className, style, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkFieldGroup
            {...(domProps as unknown as ComponentProps<typeof UiSdkFieldGroup>)}
            className={cx(className as string | undefined, css(cssProps))}
            data-part="group"
            style={style as CSSProperties | undefined}
        />
    );
}

export interface FieldControlProps extends Omit<HTMLDreamyProps<"input">, "children"> {
    render?: ComponentProps<typeof UiSdkFieldControl>["render"];
    children?: ComponentProps<typeof UiSdkFieldControl>["children"];
}

/**
 * Field Control — connects a native `<input>` or custom `render` element (like `<select>`) to `Field.Root`.
 */
export function Control(props: FieldControlProps) {
    const {
        className,
        style,
        required,
        readOnly,
        disabled,
        "aria-required": ariaRequired,
        "aria-readonly": ariaReadOnly,
        ...rest
    } = props;
    const fieldCtx = useFieldContext();
    const [cssProps, domProps] = splitCssProps(rest);
    const resolvedRequired = required ?? (fieldCtx?.isRequired || undefined);
    const resolvedReadOnly = readOnly ?? (fieldCtx?.isReadOnly || undefined);
    const resolvedDisabled = disabled ?? (fieldCtx?.isDisabled || undefined);

    return (
        <UiSdkFieldControl
            {...(domProps as unknown as ComponentProps<typeof UiSdkFieldControl>)}
            aria-readonly={ariaReadOnly ?? resolvedReadOnly}
            aria-required={ariaRequired ?? resolvedRequired}
            className={cx(className as string | undefined, css(cssProps))}
            data-part="control"
            disabled={resolvedDisabled}
            readOnly={resolvedReadOnly}
            required={resolvedRequired}
            style={style as CSSProperties | undefined}
        />
    );
}

export interface FieldLabelProps extends Omit<HTMLDreamyProps<"label">, "children"> {
    requiredIndicator?: ReactNode;
    optionalIndicator?: ReactNode;
    render?: ComponentProps<typeof UiSdkFieldLabel>["render"];
    children?: ComponentProps<typeof UiSdkFieldLabel>["children"];
}

/**
 * Field Label — accessible label for the form control powered by UI SDK `FieldLabel`.
 */
export function Label(props: FieldLabelProps) {
    const {
        children,
        requiredIndicator = <RequiredIndicator />,
        optionalIndicator = null,
        id,
        className,
        style,
        htmlFor,
        render,
        ...rest
    } = props;

    const fieldCtx = useFieldContext();
    const explicitId = useContext(FieldExplicitIdContext);
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkFieldLabel
            {...(domProps as unknown as React.ComponentProps<typeof UiSdkFieldLabel>)}
            className={cx(className as string | undefined, css(cssProps))}
            data-part="label"
            id={(id as string | undefined) ?? fieldCtx?.labelId}
            render={(labelProps, state) => {
                const resolvedHtmlFor =
                    (htmlFor as string | undefined) ?? labelProps.htmlFor ?? explicitId;
                const resolvedProps =
                    resolvedHtmlFor !== undefined
                        ? { ...labelProps, htmlFor: resolvedHtmlFor }
                        : labelProps;

                if (typeof render === "function") {
                    return render(resolvedProps, state);
                }
                if (isValidElement(render)) {
                    const elProps = render.props as Record<string, unknown>;
                    const merged = mergeProps(resolvedProps, elProps);
                    return cloneElement(render as ReactElement<Record<string, unknown>>, {
                        ...merged,
                        children: elProps.children ?? resolvedProps.children
                    });
                }

                return <label {...resolvedProps} />;
            }}
            style={style as CSSProperties | undefined}
        >
            {(state) => (
                <>
                    {typeof children === "function" ? children(state) : children}
                    {fieldCtx?.isRequired || state.required ? requiredIndicator : optionalIndicator}
                </>
            )}
        </UiSdkFieldLabel>
    );
}

export interface RequiredIndicatorProps extends HTMLDreamyProps<"span"> {}

/**
 * Field Required Indicator — marks the field as required.
 */
export function RequiredIndicator(props: RequiredIndicatorProps) {
    const { children = "*", ...rest } = props;

    return (
        <dreamy.span
            aria-hidden="true"
            data-part="requiredIndicator"
            role="presentation"
            {...rest}
        >
            {children}
        </dreamy.span>
    );
}

export interface FieldErrorProps
    extends Omit<HTMLDreamyProps<"div">, "children">,
        Pick<UiSdkFieldErrorProps, "match"> {
    render?: ComponentProps<typeof UiSdkFieldError>["render"];
    children?: ComponentProps<typeof UiSdkFieldError>["children"];
}

/**
 * Field Error — validation message shown when the field is invalid powered by UI SDK `FieldError`.
 */
export function Error(props: FieldErrorProps) {
    const { match, children, id, className, style, render, ...rest } = props;
    const fieldCtx = useFieldContext();
    const [cssProps, domProps] = splitCssProps(rest);
    const isExternallyInvalid = Boolean(fieldCtx?.isInvalid);

    const setHasFeedbackText = fieldCtx?.setHasFeedbackText;
    useEffect(() => {
        if (!setHasFeedbackText) return;
        setHasFeedbackText(isExternallyInvalid);
        return () => setHasFeedbackText(false);
    }, [setHasFeedbackText, isExternallyInvalid]);

    return (
        <UiSdkFieldError
            {...(domProps as unknown as React.ComponentProps<typeof UiSdkFieldError>)}
            className={cx(className as string | undefined, css(cssProps))}
            data-part="error"
            id={(id as string | undefined) ?? fieldCtx?.feedbackId}
            match={match ?? (isExternallyInvalid ? true : undefined)}
            render={render}
            style={style as CSSProperties | undefined}
        >
            {children}
        </UiSdkFieldError>
    );
}

/**
 * Field Error Icon — visual indicator that the field is invalid.
 */
export function ErrorIcon(props: IconProps) {
    return (
        <Icon
            aria-hidden="true"
            data-part="errorIcon"
            size={"sm"}
            {...props}
        >
            <svg
                aria-hidden="true"
                fill="currentColor"
                viewBox="0 0 24 24"
            >
                <path
                    d="M11.983,0a12.206,12.206,0,0,0-8.51,3.653A11.8,11.8,0,0,0,0,12.207,11.779,11.779,0,0,0,11.8,24h.214A12.111,12.111,0,0,0,24,11.791h0A11.766,11.766,0,0,0,11.983,0ZM10.5,16.542a1.476,1.476,0,0,1,1.449-1.53h.027a1.527,1.527,0,0,1,1.523,1.47,1.475,1.475,0,0,1-1.449,1.53h-.027A1.529,1.529,0,0,1,10.5,16.542ZM11,12.5v-6a1,1,0,0,1,2,0v6a1,1,0,1,1-2,0Z"
                    fill="currentColor"
                />
            </svg>
        </Icon>
    );
}

export interface FieldHintProps extends Omit<HTMLDreamyProps<"p">, "children"> {
    render?: ComponentProps<typeof UiSdkFieldDescription>["render"];
    children?: ComponentProps<typeof UiSdkFieldDescription>["children"];
}

/**
 * Field Hint — helper text shown when the field is valid powered by UI SDK `FieldDescription`.
 */
export function Hint(props: FieldHintProps) {
    const { children, id, className, style, render, ...rest } = props;
    const fieldCtx = useFieldContext();
    const [cssProps, domProps] = splitCssProps(rest);
    const isHidden = Boolean(fieldCtx?.isInvalid);

    const setHasHint = fieldCtx?.setHasHint;
    useEffect(() => {
        if (!setHasHint) return;
        setHasHint(!isHidden);
        return () => setHasHint(false);
    }, [setHasHint, isHidden]);

    if (isHidden) {
        return null;
    }

    return (
        <UiSdkFieldDescription
            {...(domProps as unknown as React.ComponentProps<typeof UiSdkFieldDescription>)}
            className={cx(className as string | undefined, css(cssProps))}
            data-part="hint"
            id={(id as string | undefined) ?? fieldCtx?.hintId}
            render={render}
            style={style as CSSProperties | undefined}
        >
            {children}
        </UiSdkFieldDescription>
    );
}

export interface FieldProps
    extends FieldOptions,
        FieldVariantProps,
        DreamyHostProps<
            HTMLDreamyProps<"div">,
            FieldOptions,
            "id" | "isDisabled" | "isInvalid" | "isRequired" | "isReadOnly"
        > {
    /**
     * Marks the field as required.
     */
    required?: boolean;
    /**
     * Marks the field as read-only.
     */
    readOnly?: boolean;
    /**
     * Custom `id` propagated to the form control and used to derive label/hint/error IDs.
     */
    id?: string;
    /**
     * Shorthand label text rendered via `Field.Label`.
     */
    label?: string;
    /**
     * Shorthand helper text rendered via `Field.Hint`.
     */
    hint?: string;
    /**
     * Shorthand error text rendered via `Field.Error`.
     */
    error?: string;
    children?: ReactNode;
}

const StyledField = dreamy("div", field);

/**
 * Field component — wraps a control with label, hint, and error messaging powered by UI SDK `Field`.
 *
 * @see Docs https://dreamy-ui.com/docs/components/field
 *
 * @example
 * ```tsx
 * <Field.Root label="Email">
 *   <Input type="email" />
 * </Field.Root>
 * ```
 */
export function Root(props: FieldProps) {
    const {
        children,
        label,
        hint,
        error,
        name,
        disabled,
        invalid,
        required,
        readOnly,
        debug,
        id,
        orientation,
        className,
        ...rest
    } = props;

    const { getRootProps: _, htmlProps: __, ...context } = useFieldProvider({
        id,
        isDisabled: disabled,
        isInvalid: invalid,
        isRequired: required,
        isReadOnly: readOnly
    });

    return (
        <FieldExplicitIdContext.Provider value={id}>
            <FieldProvider value={context}>
                <UiSdkField
                    debug={debug}
                    disabled={disabled}
                    invalid={invalid}
                    name={name}
                    render={
                        <StyledField
                            className={className}
                            orientation={orientation}
                            {...rest}
                        />
                    }
                >
                    {label ? <Label>{label}</Label> : null}
                    {children}
                    {hint ? <Hint>{hint}</Hint> : null}
                    {error ? <Error>{error}</Error> : null}
                </UiSdkField>
            </FieldProvider>
        </FieldExplicitIdContext.Provider>
    );
}
