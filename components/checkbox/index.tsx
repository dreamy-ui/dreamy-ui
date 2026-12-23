"use client";

import {
    type DreamyHostProps,
    TRANSITION_EASINGS,
    type UserFeedbackProps,
    createContext,
    dataAttr,
    useFieldProps,
    useMotionVariants,
    useReducedMotion
} from "@dreamy-ui/react";
import { splitProps } from "@dreamy-ui/react/rsc";
import type { ChangeDetails } from "@ui-sdk/core";
import { mergeProps } from "@ui-sdk/react/primitive";
import {
    type CheckboxCheckedChangeReason,
    type CheckboxController,
    type CheckboxGroupController,
    type CheckboxGroupState,
    type CheckboxGroupValueChangeReason,
    type CheckboxState,
    type CheckedState,
    Checkbox as UiSdkCheckbox,
    CheckboxGroup as UiSdkCheckboxGroup,
    CheckboxIndicator as UiSdkCheckboxIndicator,
    createCheckboxController,
    createCheckboxGroupController
} from "@ui-sdk/react/checkbox";
import { type SVGMotionProps, m } from "motion/react";
import {
    type ComponentProps,
    type FocusEvent,
    type PointerEvent,
    type ReactElement,
    type ReactNode,
    cloneElement,
    useCallback,
    useMemo,
    useState
} from "react";
import { css, cx } from "styled-system/css";
import { type HTMLDreamyProps, dreamy, splitCssProps } from "styled-system/jsx";
import { flex } from "styled-system/patterns";
import { type CheckboxVariantProps, checkbox } from "styled-system/recipes";
import { Flex, type FlexProps } from "../flex";

export { createCheckboxController, createCheckboxGroupController };
export type {
    CheckboxCheckedChangeReason,
    CheckboxController,
    CheckboxGroupController,
    CheckboxGroupState,
    CheckboxGroupValueChangeReason,
    CheckboxState,
    CheckedState
};

const StyledCheckbox = dreamy("label", checkbox);

interface CheckboxGroupContextValue extends CheckboxVariantProps, UserFeedbackProps {
    reduceMotion?: boolean;
}

export const [CheckboxGroupProvider, useCheckboxGroupContext] =
    createContext<CheckboxGroupContextValue>({
        strict: false,
        name: "CheckboxGroupContext"
    });

export interface CheckboxProps
    extends CheckboxVariantProps,
        Omit<
            HTMLDreamyProps<"label">,
            | "defaultValue"
            | "onChange"
            | "onChangeValue"
            | "isChecked"
            | "defaultChecked"
            | "isDisabled"
            | "isInvalid"
            | "isReadOnly"
            | "isRequired"
            | "isIndeterminate"
            | "children"
        > {
    /**
     * Whether the checkbox is checked. Pass `"indeterminate"` for a partly
     * checked state. Pass it to control the checkbox.
     */
    checked?: CheckedState;
    /**
     * Whether the checkbox is checked at first. A form reset returns to it.
     */
    defaultChecked?: CheckedState;
    /**
     * Runs when a user or a form reset wants to change the checked state.
     * `details.reason` says why, and `details.cancel()` stops it.
     */
    onCheckedChange?: (
        checked: CheckedState,
        details: ChangeDetails<CheckboxCheckedChangeReason>
    ) => void;
    /**
     * Disables the checkbox like a native control: it can't be focused or
     * changed, and isn't submitted.
     */
    disabled?: boolean;
    /**
     * Keeps the checkbox focusable and submitted, but stops changes.
     */
    readOnly?: boolean;
    /**
     * Blocks form submission until the checkbox is checked.
     */
    required?: boolean;
    /**
     * Marks the checkbox as invalid for styling purposes.
     */
    isInvalid?: boolean;
    /**
     * The name the checkbox submits under.
     */
    name?: string;
    /**
     * The value submitted while checked. Defaults to `"on"`.
     */
    value?: string;
    /**
     * The id of a form to belong to, when it isn't inside that form.
     */
    form?: string;
    /**
     * Makes it the parent of its group: it checks or unchecks every checkbox
     * in the group, and shows checked, unchecked or indeterminate from them.
     */
    parent?: boolean;
    /**
     * Checks it from anywhere. Create one with `createCheckboxController()`.
     */
    controller?: CheckboxController;
    debug?: boolean;
    /**
     * Renders the checkbox as a custom element, or a function receiving the part's props and state.
     */
    render?: ComponentProps<typeof UiSdkCheckbox>["render"];
    /**
     * Label content, or a function of checkbox state when `render` is used.
     */
    children?: ComponentProps<typeof UiSdkCheckbox>["children"];
    icon?: React.ReactNode | ((props: CheckboxIconProps) => React.ReactNode);
    reduceMotion?: boolean;
    animationTime?: number;
    pathProps?: SVGMotionProps<SVGPathElement>;
}

/**
 * Checkbox component — toggles a single boolean option.
 *
 * @see Docs https://dreamy-ui.com/docs/components/checkbox
 */
export function Checkbox(props: CheckboxProps) {
    const reduceMotionGlobal = useReducedMotion();
    const groupContext = useCheckboxGroupContext();
    const {
        children,
        icon = <CheckboxIcon />,
        checked,
        defaultChecked,
        onCheckedChange,
        disabled: disabledProp,
        readOnly: readOnlyProp,
        required: requiredProp,
        isInvalid: isInvalidProp,
        reduceMotion: reduceMotionProp,
        animationTime,
        pathProps,
        scheme,
        size,
        variant,
        className,
        id: idProp,
        "aria-label": ariaLabel,
        "aria-labelledby": ariaLabelledby,
        "aria-describedby": ariaDescribedbyProp,
        name,
        value,
        form,
        parent,
        controller,
        debug,
        render,
        onPointerDown,
        onPointerUp,
        onPointerLeave,
        ...rest
    } = props;

    const rawField = useFieldProps(props);
    const field = groupContext ? undefined : rawField;
    const ariaInvalid = rest["aria-invalid"];
    const dataInvalid = (rest as Record<string, unknown>)["data-invalid"];
    const hasExplicitInvalid = ariaInvalid !== undefined || dataInvalid !== undefined;
    const invalidFromAttributes =
        dataInvalid !== undefined ||
        (ariaInvalid !== undefined && ariaInvalid !== false && ariaInvalid !== "false");

    const isDisabled = disabledProp ?? field?.isDisabled ?? groupContext?.isDisabled;
    const isReadOnly = readOnlyProp ?? field?.isReadOnly ?? groupContext?.isReadOnly;
    const isRequired = requiredProp ?? field?.isRequired;
    const isInvalid =
        isInvalidProp ??
        (hasExplicitInvalid ? invalidFromAttributes : undefined) ??
        groupContext?.isInvalid ??
        field?.isInvalid;
    const ariaDescribedBy =
        (ariaDescribedbyProp as string | undefined) ?? field?.["aria-describedby"];
    const reduceMotion = reduceMotionProp ?? groupContext?.reduceMotion ?? reduceMotionGlobal ?? false;
    const isInteractionDisabled = isDisabled || isReadOnly;

    const [isActive, setIsActive] = useState(false);
    const active = isActive && !isInteractionDisabled;

    const resolvedScheme = scheme ?? groupContext?.scheme;
    const resolvedSize = size ?? groupContext?.size;
    const resolvedVariant = variant ?? groupContext?.variant;

    const handleCheckedChange = useCallback(
        (next: CheckedState, details: ChangeDetails<CheckboxCheckedChangeReason>) => {
            onCheckedChange?.(next, details);
        },
        [onCheckedChange]
    );

    const renderIcon = useCallback(
        (state: { checked: boolean; indeterminate: boolean }) => {
            const iconProps: CheckboxIconProps = {
                isChecked: state.checked,
                isIndeterminate: state.indeterminate,
                active,
                reduceMotion,
                animationTime,
                pathProps,
                "data-part": "icon"
            };

            return typeof icon === "function"
                ? icon(iconProps)
                : cloneElement(icon as ReactElement, iconProps);
        },
        [icon, active, reduceMotion, animationTime, pathProps]
    );

    if (render) {
        const [cssProps, domProps] = splitCssProps(rest);
        return (
            <UiSdkCheckbox
                {...(domProps as Record<string, unknown>)}
                aria-describedby={ariaDescribedBy}
                aria-invalid={isInvalid ? true : undefined}
                aria-label={ariaLabel as string | undefined}
                aria-labelledby={ariaLabelledby as string | undefined}
                checked={checked}
                className={cx(className as string | undefined, css(cssProps))}
                controller={controller}
                data-invalid={dataAttr(isInvalid)}
                debug={debug}
                defaultChecked={defaultChecked}
                disabled={isDisabled}
                form={form}
                id={(idProp ?? field?.id) as string | undefined}
                name={name}
                onCheckedChange={handleCheckedChange}
                parent={parent}
                readOnly={isReadOnly}
                render={render}
                required={isRequired}
                value={value}
            >
                {children}
            </UiSdkCheckbox>
        );
    }

    return (
        <StyledCheckbox
            {...rest}
            scheme={resolvedScheme}
            size={resolvedSize}
            variant={resolvedVariant}
            className={cx("group", className as string)}
            data-active={active ? "" : undefined}
            data-disabled={dataAttr(isDisabled)}
            data-invalid={dataAttr(isInvalid)}
            data-readonly={dataAttr(isReadOnly)}
            data-required={dataAttr(isRequired)}
            onPointerDown={(event: PointerEvent<HTMLLabelElement>) => {
                (onPointerDown as ((e: PointerEvent<HTMLLabelElement>) => void) | undefined)?.(
                    event
                );
                if (!isInteractionDisabled) {
                    setIsActive(true);
                }
            }}
            onPointerLeave={(event: PointerEvent<HTMLLabelElement>) => {
                (
                    onPointerLeave as ((e: PointerEvent<HTMLLabelElement>) => void) | undefined
                )?.(event);
                setIsActive(false);
            }}
            onPointerUp={(event: PointerEvent<HTMLLabelElement>) => {
                (onPointerUp as ((e: PointerEvent<HTMLLabelElement>) => void) | undefined)?.(event);
                setIsActive(false);
            }}
        >
            <UiSdkCheckbox
                aria-describedby={ariaDescribedBy}
                aria-invalid={isInvalid ? true : undefined}
                aria-label={ariaLabel as string | undefined}
                aria-labelledby={ariaLabelledby as string | undefined}
                checked={checked}
                controller={controller}
                data-part="control"
                data-invalid={dataAttr(isInvalid)}
                debug={debug}
                defaultChecked={defaultChecked}
                disabled={isDisabled}
                form={form}
                id={(idProp ?? field?.id) as string | undefined}
                name={name}
                onBlur={(event: FocusEvent<HTMLButtonElement>) => {
                    field?.onBlur?.(event as unknown as FocusEvent<HTMLLabelElement>);
                }}
                onCheckedChange={handleCheckedChange}
                onFocus={(event: FocusEvent<HTMLButtonElement>) => {
                    field?.onFocus?.(event as unknown as FocusEvent<HTMLLabelElement>);
                }}
                parent={parent}
                readOnly={isReadOnly}
                required={isRequired}
                value={value}
            >
                <UiSdkCheckboxIndicator
                    aria-hidden="true"
                    data-part="icon"
                    keepMounted
                >
                    {renderIcon}
                </UiSdkCheckboxIndicator>
            </UiSdkCheckbox>
            {typeof children === "function" ? null : children ? (
                <span data-part="label">{children as ReactNode}</span>
            ) : null}
        </StyledCheckbox>
    );
}

export interface IconCustomProps {
    animationTime?: number;
    pathProps?: SVGMotionProps<SVGPathElement>;
}

type CheckboxIconProps = Partial<{
    isChecked: boolean;
    isIndeterminate: boolean;
    active: boolean;
    reduceMotion: boolean;
    "data-part": string;
}> &
    IconCustomProps;

function CheckIcon(props: CheckboxIconProps) {
    const {
        isChecked,
        active,
        reduceMotion,
        animationTime = 200,
        pathProps,
        ...otherProps
    } = props;

    const variants = useMotionVariants();

    return (
        <svg
            aria-hidden="true"
            fill="none"
            height="16"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
            width="16"
            {...otherProps}
        >
            <m.path
                animate={"animate"}
                custom={{ isChecked, active, animationTime }}
                d="M20 6 9 17l-5-5"
                initial={false}
                variants={variants.checkboxCheckIcon}
                {...pathProps}
            />
        </svg>
    );
}

function IndeterminateIcon(props: CheckboxIconProps) {
    const {
        isChecked,
        active: _active,
        pathProps: _pathProps,
        reduceMotion,
        animationTime = 200,
        ...otherProps
    } = props;

    return (
        <svg
            aria-hidden="true"
            height="16"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
            width="16"
            {...otherProps}
        >
            <m.line
                animate={{ pathOffset: 0, pathLength: 1, pathSpacing: 1 }}
                exit={{
                    pathOffset: 1,
                    pathLength: 1,
                    pathSpacing: 1
                }}
                initial={{
                    pathOffset: 1,
                    pathLength: 1,
                    pathSpacing: 1
                }}
                transition={{
                    duration: !reduceMotion ? animationTime / 1000 : 0,
                    ease: TRANSITION_EASINGS.easeInOut
                }}
                x1="21"
                x2="3"
                y1="12"
                y2="12"
            />
        </svg>
    );
}

export function CheckboxIcon(props: CheckboxIconProps) {
    const { isIndeterminate, ...otherProps } = props;
    const BaseIcon = useMemo(
        () => (isIndeterminate ? IndeterminateIcon : CheckIcon),
        [isIndeterminate]
    );

    return <BaseIcon {...otherProps} />;
}

type UiSdkCheckboxGroupPickedProps = Pick<
    React.ComponentProps<typeof UiSdkCheckboxGroup>,
    | "value"
    | "defaultValue"
    | "onValueChange"
    | "allValues"
    | "disabled"
    | "readOnly"
    | "required"
    | "name"
    | "form"
    | "controller"
    | "debug"
    | "render"
>;

export interface CheckboxGroupProps
    extends CheckboxVariantProps,
        UiSdkCheckboxGroupPickedProps,
        DreamyHostProps<FlexProps, UiSdkCheckboxGroupPickedProps, "onChange" | "children"> {
    isInvalid?: boolean;
    reduceMotion?: boolean;
    children?: ComponentProps<typeof UiSdkCheckboxGroup>["children"];
}

export function CheckboxGroup(props: CheckboxGroupProps) {
    const {
        scheme,
        size,
        variant,
        children,
        isInvalid,
        reduceMotion,
        className,
        value,
        defaultValue,
        onValueChange,
        allValues,
        disabled,
        readOnly,
        required,
        name,
        form,
        controller,
        debug,
        render,
        id: idProp,
        "aria-describedby": ariaDescribedbyProp,
        ...rest
    } = props;

    const field = useFieldProps({
        isDisabled: disabled,
        isInvalid,
        isReadOnly: readOnly,
        isRequired: required,
        id: idProp as string | undefined,
        "aria-describedby": ariaDescribedbyProp as string | undefined
    });

    const resolvedDisabled = disabled ?? field.isDisabled;
    const resolvedReadOnly = readOnly ?? field.isReadOnly;
    const resolvedRequired = required ?? field.isRequired;
    const resolvedInvalid = isInvalid ?? field.isInvalid;
    const resolvedAriaDescribedBy = field["aria-describedby"];

    const providerValue = useMemo<CheckboxGroupContextValue>(
        () => ({
            size,
            scheme,
            variant,
            isInvalid: resolvedInvalid,
            isDisabled: resolvedDisabled,
            isReadOnly: resolvedReadOnly,
            reduceMotion
        }),
        [size, scheme, variant, resolvedInvalid, resolvedDisabled, resolvedReadOnly, reduceMotion]
    );

    const [flexPatternProps, flexRest] = splitProps(rest, [
        "align",
        "justify",
        "direction",
        "wrap",
        "basis",
        "grow",
        "shrink"
    ]);

    const renderGroup = (): ComponentProps<typeof UiSdkCheckboxGroup>["render"] => {
        if (!render) {
            return (
                <Flex
                    {...flexRest}
                    className={cx(
                        "dreamy-checkbox-group",
                        flex(flexPatternProps),
                        className as string | undefined
                    )}
                />
            );
        }
        const [cssProps, domProps] = splitCssProps(rest);
        const extraProps = {
            ...domProps,
            className: cx("dreamy-checkbox-group", className as string | undefined, css(cssProps))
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
        <CheckboxGroupProvider value={providerValue}>
            <UiSdkCheckboxGroup
                allValues={allValues}
                aria-describedby={resolvedAriaDescribedBy}
                aria-invalid={resolvedInvalid ? true : undefined}
                controller={controller}
                data-invalid={dataAttr(resolvedInvalid)}
                debug={debug}
                defaultValue={defaultValue}
                disabled={resolvedDisabled}
                form={form}
                id={idProp as string | undefined}
                name={name}
                onValueChange={onValueChange}
                readOnly={resolvedReadOnly}
                render={renderGroup()}
                required={resolvedRequired}
                value={value}
            >
                {children}
            </UiSdkCheckboxGroup>
        </CheckboxGroupProvider>
    );
}
