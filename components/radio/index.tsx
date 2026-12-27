"use client";

import type { ChangeDetails } from "@ui-sdk/core";
import { mergeProps } from "@ui-sdk/react/primitive";
import {
    Radio as UiSdkRadio,
    RadioGroup as UiSdkRadioGroup,
    RadioIndicator as UiSdkRadioIndicator,
    createRadioGroupController,
    type RadioGroupChangeOptions,
    type RadioGroupController,
    type RadioGroupState,
    type RadioGroupValueChangeReason,
    type RadioState
} from "@ui-sdk/react/radio";
import {
    type DreamyHostProps,
    createContext,
    dataAttr,
    useFieldContext,
    useFieldProps
} from "@dreamy-ui/react";
import {
    type ComponentProps,
    type FocusEvent,
    type KeyboardEvent,
    type PointerEvent,
    type ReactNode,
    cloneElement,
    useMemo,
    useRef,
    useState
} from "react";
import { css, cx } from "styled-system/css";
import { type HTMLDreamyProps, dreamy, splitCssProps } from "styled-system/jsx";
import { type RadioVariantProps, radio } from "styled-system/recipes";
import { Flex, type FlexProps } from "../flex";

export {
    createRadioGroupController,
    type RadioGroupChangeOptions,
    type RadioGroupController,
    type RadioGroupState,
    type RadioGroupValueChangeReason,
    type RadioState
};

const StyledRadioItem = dreamy("label", radio);

interface RadioGroupContextValue extends RadioVariantProps {
    invalid?: boolean;
    disabled?: boolean;
    readOnly?: boolean;
    required?: boolean;
    name?: string;
    fieldId?: string;
    ariaDescribedBy?: string;
}

export const [RadioGroupProvider, useRadioGroupContext] =
    createContext<RadioGroupContextValue>({
        strict: false,
        name: "RadioGroupContext"
    });

export interface RadioProps
    extends RadioVariantProps,
        Omit<
            HTMLDreamyProps<"label">,
            | "value"
            | "onChange"
            | "defaultValue"
            | "onValueChange"
            | "isChecked"
            | "defaultChecked"
            | "form"
            | "render"
            | "children"
        > {
    /**
     * The value this radio submits when checked. Inside a `RadioGroup` it joins
     * the group's value.
     */
    value: string;
    /**
     * Whether this radio is checked. Only used outside a `RadioGroup`.
     */
    checked?: boolean;
    /**
     * Whether this radio is checked at first. Only used outside a `RadioGroup`.
     */
    defaultChecked?: boolean;
    /**
     * Runs when this radio wants to change its checked state. Only used
     * outside a `RadioGroup`; inside one use the group's `onValueChange`.
     */
    onCheckedChange?: (
        checked: boolean,
        details: ChangeDetails<RadioGroupValueChangeReason>
    ) => void;
    /**
     * Disables this radio. Inside a `RadioGroup`, prefer the group's `disabled`.
     */
    disabled?: boolean;
    /**
     * Keeps the radio focusable and submitted, but stops changes. Only used
     * outside a `RadioGroup`.
     */
    readOnly?: boolean;
    /**
     * Blocks form submission until the radio is checked. Only used outside a
     * `RadioGroup`.
     */
    required?: boolean;
    /**
     * The name the value submits under. Only used outside a `RadioGroup`.
     */
    name?: string;
    /**
     * The id of a form to belong to, when used standalone outside that form.
     */
    form?: string;
    /**
     * Marks the radio as invalid for styling purposes.
     */
    invalid?: boolean;
    /**
     * Renders the radio as a custom element, or a function receiving the part's props and state.
     */
    render?: ComponentProps<typeof UiSdkRadio>["render"];
    /**
     * Radio label content, or a function of the radio's state when `render` is used.
     */
    children?: ReactNode | ((state: RadioState) => ReactNode);
}

function RadioItem(props: RadioProps) {
    const {
        children,
        value,
        className,
        scheme,
        size,
        variant,
        disabled: disabledProp,
        readOnly: readOnlyProp,
        required: requiredProp,
        invalid: invalidProp,
        id: idProp,
        render,
        tabIndex,
        autoFocus,
        onFocus,
        onBlur,
        "aria-label": ariaLabel,
        "aria-labelledby": ariaLabelledby,
        "aria-describedby": ariaDescribedbyProp,
        onPointerCancel,
        onPointerDown,
        onPointerUp,
        onPointerLeave,
        onKeyDown,
        onKeyUp,
        ...rest
    } = props;
    const groupContext = useRadioGroupContext();
    const fieldContext = useFieldContext();
    const hasOwnField = Boolean(
        fieldContext && (!groupContext || fieldContext.id !== groupContext.fieldId)
    );
    const field = useFieldProps({
        isDisabled: disabledProp,
        isInvalid: invalidProp,
        isReadOnly: readOnlyProp,
        isRequired: requiredProp,
        id: idProp as string | undefined,
        "aria-describedby": ariaDescribedbyProp as string | undefined
    });
    const isDisabled =
        Boolean(disabledProp) ||
        (hasOwnField && Boolean(field.isDisabled)) ||
        groupContext?.disabled === true;
    const isReadOnly =
        Boolean(readOnlyProp) ||
        (hasOwnField && Boolean(field.isReadOnly)) ||
        groupContext?.readOnly === true;
    const isRequired =
        Boolean(requiredProp) ||
        (hasOwnField && Boolean(field.isRequired)) ||
        groupContext?.required === true;
    const isInvalid =
        invalidProp ?? (hasOwnField ? field.isInvalid : undefined) ?? groupContext?.invalid;
    const ariaDescribedBy =
        (ariaDescribedbyProp as string | undefined) ??
        (hasOwnField ? field["aria-describedby"] : groupContext?.ariaDescribedBy);
    const resolvedId = (idProp as string | undefined) ?? (hasOwnField ? field.id : undefined);
    const isInteractionDisabled = isDisabled || isReadOnly;
    const [isActive, setIsActive] = useState(false);
    const active = isActive && !isInteractionDisabled;

    if (render) {
        const [cssProps, domProps] = splitCssProps(rest);
        return (
            <UiSdkRadio
                {...(domProps as Record<string, unknown>)}
                aria-describedby={ariaDescribedBy}
                aria-invalid={isInvalid ? true : undefined}
                aria-label={ariaLabel as string | undefined}
                aria-labelledby={ariaLabelledby as string | undefined}
                autoFocus={autoFocus}
                className={cx(className as string | undefined, css(cssProps))}
                data-invalid={dataAttr(isInvalid)}
                disabled={isDisabled}
                id={resolvedId}
                onBlur={(event: FocusEvent<HTMLButtonElement>) => {
                    if (hasOwnField) {
                        field.onBlur?.(event as unknown as FocusEvent<HTMLLabelElement>);
                    }
                    (onBlur as ((e: FocusEvent<HTMLLabelElement>) => void) | undefined)?.(
                        event as unknown as FocusEvent<HTMLLabelElement>
                    );
                }}
                onFocus={(event: FocusEvent<HTMLButtonElement>) => {
                    if (hasOwnField) {
                        field.onFocus?.(event as unknown as FocusEvent<HTMLLabelElement>);
                    }
                    (onFocus as ((e: FocusEvent<HTMLLabelElement>) => void) | undefined)?.(
                        event as unknown as FocusEvent<HTMLLabelElement>
                    );
                }}
                render={render}
                tabIndex={tabIndex as number | undefined}
                value={value}
            >
                {children}
            </UiSdkRadio>
        );
    }

    return (
        <StyledRadioItem
            {...rest}
            className={cx("group", className as string)}
            scheme={scheme ?? groupContext?.scheme}
            size={size ?? groupContext?.size}
            variant={variant ?? groupContext?.variant}
            data-active={active ? "" : undefined}
            data-disabled={dataAttr(isDisabled)}
            data-invalid={dataAttr(isInvalid)}
            data-readonly={dataAttr(isReadOnly)}
            data-required={dataAttr(isRequired)}
            onPointerCancel={(event: PointerEvent<HTMLLabelElement>) => {
                (
                    onPointerCancel as ((e: PointerEvent<HTMLLabelElement>) => void) | undefined
                )?.(event);
                setIsActive(false);
            }}
            onPointerDown={(event: PointerEvent<HTMLLabelElement>) => {
                (onPointerDown as ((e: PointerEvent<HTMLLabelElement>) => void) | undefined)?.(
                    event
                );
                if (!isInteractionDisabled && (event.button == null || event.button === 0)) {
                    setIsActive(true);
                }
            }}
            onPointerUp={(event: PointerEvent<HTMLLabelElement>) => {
                (onPointerUp as ((e: PointerEvent<HTMLLabelElement>) => void) | undefined)?.(event);
                setIsActive(false);
            }}
            onPointerLeave={(event: PointerEvent<HTMLLabelElement>) => {
                (
                    onPointerLeave as ((e: PointerEvent<HTMLLabelElement>) => void) | undefined
                )?.(event);
                setIsActive(false);
            }}
            onKeyDown={(event: KeyboardEvent<HTMLLabelElement>) => {
                (onKeyDown as ((e: KeyboardEvent<HTMLLabelElement>) => void) | undefined)?.(event);
                if (event.key === " " && !isInteractionDisabled) {
                    setIsActive(true);
                }
            }}
            onKeyUp={(event: KeyboardEvent<HTMLLabelElement>) => {
                (onKeyUp as ((e: KeyboardEvent<HTMLLabelElement>) => void) | undefined)?.(event);
                if (event.key === " ") {
                    setIsActive(false);
                }
            }}
        >
            <UiSdkRadio
                aria-describedby={ariaDescribedBy}
                aria-invalid={isInvalid ? true : undefined}
                aria-label={ariaLabel as string | undefined}
                aria-labelledby={ariaLabelledby as string | undefined}
                autoFocus={autoFocus}
                data-part="wrapper"
                data-invalid={dataAttr(isInvalid)}
                disabled={isDisabled}
                id={resolvedId}
                onBlur={(event: FocusEvent<HTMLButtonElement>) => {
                    if (hasOwnField) {
                        field.onBlur?.(event as unknown as FocusEvent<HTMLLabelElement>);
                    }
                    (onBlur as ((e: FocusEvent<HTMLLabelElement>) => void) | undefined)?.(
                        event as unknown as FocusEvent<HTMLLabelElement>
                    );
                    setIsActive(false);
                }}
                onFocus={(event: FocusEvent<HTMLButtonElement>) => {
                    if (hasOwnField) {
                        field.onFocus?.(event as unknown as FocusEvent<HTMLLabelElement>);
                    }
                    (onFocus as ((e: FocusEvent<HTMLLabelElement>) => void) | undefined)?.(
                        event as unknown as FocusEvent<HTMLLabelElement>
                    );
                }}
                tabIndex={tabIndex as number | undefined}
                value={value}
            >
                <UiSdkRadioIndicator
                    aria-hidden="true"
                    data-part="control"
                    keepMounted
                />
            </UiSdkRadio>
            {typeof children === "function" ? null : children ? (
                <span data-part="label">{children as ReactNode}</span>
            ) : null}
        </StyledRadioItem>
    );
}

/**
 * Radio component — selects one option from a group.
 *
 * @see Docs https://dreamy-ui.com/docs/components/radio
 */
export function Radio(props: RadioProps) {
    const {
        checked,
        defaultChecked,
        onCheckedChange,
        disabled,
        readOnly,
        required,
        name,
        form,
        ...rest
    } = props;
    const groupContext = useRadioGroupContext();
    const stringValue = String(props.value ?? "");

    if (groupContext) {
        return (
            <RadioItem
                {...rest}
                disabled={disabled}
                readOnly={readOnly}
                required={required}
                value={stringValue}
            />
        );
    }

    return (
        <UiSdkRadioGroup
            defaultValue={defaultChecked ? stringValue : null}
            disabled={disabled}
            form={form}
            name={name}
            onValueChange={(next, details) => {
                onCheckedChange?.(next === stringValue, details);
            }}
            readOnly={readOnly}
            required={required}
            value={checked === undefined ? undefined : checked ? stringValue : null}
        >
            <RadioItem
                {...rest}
                disabled={disabled}
                readOnly={readOnly}
                required={required}
                value={stringValue}
            />
        </UiSdkRadioGroup>
    );
}

type UiSdkRadioGroupPickedProps = Pick<
    React.ComponentProps<typeof UiSdkRadioGroup>,
    | "value"
    | "defaultValue"
    | "onValueChange"
    | "disabled"
    | "readOnly"
    | "required"
    | "name"
    | "form"
    | "loop"
    | "controller"
    | "debug"
    | "render"
>;

export interface RadioGroupProps
    extends RadioVariantProps,
        UiSdkRadioGroupPickedProps,
        DreamyHostProps<FlexProps, UiSdkRadioGroupPickedProps, "onChange" | "children"> {
    invalid?: boolean;
    children?: ComponentProps<typeof UiSdkRadioGroup>["children"];
}

export function RadioGroup(props: RadioGroupProps) {
    const {
        scheme,
        size,
        variant,
        children,
        invalid,
        className,
        value,
        defaultValue,
        onValueChange,
        disabled,
        readOnly,
        required,
        name,
        form,
        loop,
        controller,
        debug,
        render,
        id: idProp,
        "aria-label": ariaLabel,
        "aria-labelledby": ariaLabelledby,
        "aria-describedby": ariaDescribedbyProp,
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

    const resolvedDisabled = Boolean(disabled) || Boolean(field.isDisabled);
    const resolvedReadOnly = Boolean(readOnly) || Boolean(field.isReadOnly);
    const resolvedRequired = Boolean(required) || Boolean(field.isRequired);
    const resolvedInvalid = invalid ?? field.isInvalid;
    const resolvedAriaDescribedBy = field["aria-describedby"];
    const resolvedId = (idProp as string | undefined) ?? field.id;

    const internalControllerRef = useRef<RadioGroupController<string> | null>(null);
    if (internalControllerRef.current === null) {
        internalControllerRef.current = createRadioGroupController<string>();
    }
    const activeController = controller ?? internalControllerRef.current;
    const handleValueChange = (
        next: string | null,
        details: ChangeDetails<RadioGroupValueChangeReason>
    ) => {
        onValueChange?.(next, details);
    };

    const providerValue = useMemo<RadioGroupContextValue>(
        () => ({
            size,
            scheme,
            variant,
            invalid: resolvedInvalid,
            disabled: resolvedDisabled,
            readOnly: resolvedReadOnly,
            required: resolvedRequired,
            name,
            fieldId: field.id,
            ariaDescribedBy: resolvedAriaDescribedBy
        }),
        [
            size,
            scheme,
            variant,
            resolvedInvalid,
            resolvedDisabled,
            resolvedReadOnly,
            resolvedRequired,
            name,
            field.id,
            resolvedAriaDescribedBy
        ]
    );

    const renderGroup = (): ComponentProps<typeof UiSdkRadioGroup>["render"] => {
        if (!render) {
            return (
                <Flex
                    direction="column"
                    gap={0.5}
                    {...rest}
                    className={cx("dreamy-radio-group", className as string)}
                />
            );
        }
        const [cssProps, domProps] = splitCssProps(rest);
        const extraProps = {
            ...domProps,
            className: cx("dreamy-radio-group", className as string, css(cssProps))
        };
        if (typeof render === "function") {
            return (groupProps, state) => render(mergeProps(groupProps, extraProps), state);
        }
        return cloneElement(
            render,
            mergeProps(extraProps, render.props as Record<string, unknown>)
        );
    };

    return (
        <RadioGroupProvider value={providerValue}>
            <UiSdkRadioGroup
                aria-describedby={resolvedAriaDescribedBy}
                aria-invalid={resolvedInvalid ? true : undefined}
                aria-label={ariaLabel as string | undefined}
                aria-labelledby={
                    (ariaLabelledby as string | undefined) ??
                    (ariaLabel || !fieldContext?.id ? undefined : `${fieldContext.id}-label`)
                }
                controller={activeController}
                data-invalid={dataAttr(resolvedInvalid)}
                debug={debug}
                defaultValue={defaultValue}
                disabled={resolvedDisabled}
                form={form}
                id={resolvedId}
                loop={loop}
                name={name}
                onValueChange={handleValueChange}
                readOnly={resolvedReadOnly}
                render={renderGroup()}
                required={resolvedRequired}
                value={value}
            >
                {children}
            </UiSdkRadioGroup>
        </RadioGroupProvider>
    );
}
