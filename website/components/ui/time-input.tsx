"use client";

import {
    ClockIcon,
    type DreamyHostProps,
    dataAttr,
    useControllableState,
    useFieldProps
} from "@dreamy-ui/react";
import type { ChangeDetails } from "@ui-sdk/core";
import {
    type HourCycle,
    type TimeInputChangeOptions,
    type TimeInputController,
    type TimeInputGranularity,
    type TimeInputOptions,
    type TimeInputSegmentData,
    type TimeInputSegmentProps,
    type TimeInputSegmentState,
    type TimeInputState,
    type TimeInputValueChangeReason,
    TimeInput as UiSdkTimeInput,
    TimeInputSegment as UiSdkTimeInputSegment,
    createTimeInputController
} from "@ui-sdk/react/time-input";
import type React from "react";
import {
    type CSSProperties,
    type ReactNode,
    type SVGProps,
    createContext,
    useCallback,
    useContext,
    useMemo
} from "react";
import { css, cx } from "styled-system/css";
import { type HTMLDreamyProps, createStyleContext, dreamy, splitCssProps } from "styled-system/jsx";
import { type TimeInputVariantProps, timeInput } from "styled-system/recipes";

export { createTimeInputController };
export type {
    HourCycle,
    TimeInputChangeOptions,
    TimeInputController,
    TimeInputGranularity,
    TimeInputOptions,
    TimeInputSegmentData,
    TimeInputSegmentProps,
    TimeInputSegmentState,
    TimeInputState,
    TimeInputValueChangeReason
};

const { withProvider, withContext } = createStyleContext(timeInput, {
    forwardVariants: ["size", "variant"]
});

export type TimeInputSize = TimeInputVariantProps["size"] | "xs" | "xl" | "2xl";

function ClearXIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <svg
            aria-hidden="true"
            fill="none"
            height="1em"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
            width="1em"
            {...props}
        >
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
        </svg>
    );
}

function composeTimeInputControllers(
    internalController: TimeInputController,
    externalController?: TimeInputController
): TimeInputController {
    const attachSym = Symbol.for("ui-sdk.controller.attach");
    const detachSym = Symbol.for("ui-sdk.controller.detach");

    return new Proxy(internalController, {
        get(target, key, receiver) {
            if (key === attachSym || key === detachSym) {
                return (api: unknown) => {
                    (target as unknown as Record<symbol, (a: unknown) => void>)[key]?.(api);
                    if (externalController) {
                        (externalController as unknown as Record<symbol, (a: unknown) => void>)[
                            key
                        ]?.(api);
                    }
                };
            }
            return Reflect.get(target, key, receiver);
        }
    });
}

interface TimeInputUiContextValue {
    value: string | null;
    defaultValue?: string | null;
    isControlled: boolean;
    onValueChange: (
        next: string | null,
        details: ChangeDetails<TimeInputValueChangeReason>
    ) => void;
    granularity?: TimeInputGranularity;
    hourCycle?: HourCycle;
    min?: string;
    max?: string;
    locale?: string;
    disabled: boolean;
    readOnly: boolean;
    required: boolean;
    invalid: boolean;
    clearable: boolean;
    icon?: ReactNode | null;
    name?: string;
    form?: string;
    controller: TimeInputController;
    debug?: boolean;
    explicitId?: string;
    ariaDescribedBy?: string;
}

const TimeInputUiContext = createContext<TimeInputUiContextValue | null>(null);

function useTimeInputUi() {
    const ctx = useContext(TimeInputUiContext);
    if (!ctx) {
        throw new Error("TimeInput sub-components must be used within TimeInput.Root");
    }
    return ctx;
}

export interface TimeInputProps
    extends TimeInputOptions,
        Omit<TimeInputVariantProps, "size">,
        DreamyHostProps<
            HTMLDreamyProps<"div">,
            TimeInputOptions,
            "onChange" | "size" | "children"
        > {
    /**
     * Size of the time input control.
     */
    size?: TimeInputSize;
    /**
     * Marks the time input as invalid for styling and accessibility.
     */
    invalid?: boolean;
    /**
     * Whether to render an inline clear button when a time is set.
     * @default false
     */
    clearable?: boolean;
    /**
     * Custom trailing icon, or `null` to hide the default clock icon.
     */
    icon?: ReactNode | null;
    /**
     * Custom sub-components (`TimeInput.Trigger`) or a segment render function.
     * When omitted, renders the segmented trigger automatically.
     */
    children?: ReactNode | ((state: TimeInputState) => ReactNode);
}

/**
 * Time Input component — segmented time input powered by UI SDK.
 *
 * @see Docs https://dreamy-ui.com/docs/components/time-input
 */
export const Root = withProvider(function TimeInputRoot(props: TimeInputProps) {
    const {
        value: valueProp,
        defaultValue,
        onValueChange,
        granularity = "minute",
        hourCycle,
        min,
        max,
        locale,
        disabled,
        readOnly,
        required,
        invalid,
        clearable = false,
        icon,
        name,
        form,
        controller,
        debug,
        children,
        id,
        className,
        size,
        variant,
        "data-slot": _dataSlot,
        ...rest
    } = props as TimeInputProps & { "data-slot"?: string };

    const [cssProps, domProps] = splitCssProps(rest);

    const {
        isDisabled: isDisabledField = false,
        isRequired: isRequiredField = false,
        isInvalid: isInvalidField = false,
        isReadOnly: isReadOnlyField = false,
        "aria-describedby": ariaDescribedBy
    } = useFieldProps({
        isDisabled: disabled,
        isInvalid: invalid,
        isRequired: required,
        isReadOnly: readOnly,
        id
    });

    const resolvedDisabled = disabled ?? isDisabledField;
    const resolvedRequired = required ?? isRequiredField;
    const resolvedInvalid = invalid ?? isInvalidField;
    const resolvedReadOnly = readOnly ?? isReadOnlyField;
    const isControlled = valueProp !== undefined;

    const internalController = useMemo(() => createTimeInputController(), []);
    const compositeController = useMemo(
        () => composeTimeInputControllers(internalController, controller),
        [controller, internalController]
    );

    const [value, setInternalValue] = useControllableState<string | null>({
        value: valueProp,
        defaultValue: defaultValue ?? null
    });

    const handleValueChange = useCallback(
        (next: string | null, details: ChangeDetails<TimeInputValueChangeReason>) => {
            onValueChange?.(next, details);
            if (!details.canceled) {
                setInternalValue(next);
            }
        },
        [onValueChange, setInternalValue]
    );

    const uiValue = useMemo<TimeInputUiContextValue>(
        () => ({
            value,
            defaultValue,
            isControlled,
            onValueChange: handleValueChange,
            granularity,
            hourCycle,
            min,
            max,
            locale,
            disabled: resolvedDisabled,
            readOnly: resolvedReadOnly,
            required: resolvedRequired,
            invalid: resolvedInvalid,
            clearable,
            icon,
            name,
            form,
            controller: compositeController,
            debug,
            explicitId: id,
            ariaDescribedBy
        }),
        [
            ariaDescribedBy,
            clearable,
            compositeController,
            debug,
            defaultValue,
            form,
            granularity,
            handleValueChange,
            hourCycle,
            icon,
            id,
            isControlled,
            locale,
            max,
            min,
            name,
            resolvedDisabled,
            resolvedInvalid,
            resolvedReadOnly,
            resolvedRequired,
            value
        ]
    );

    const resolvedChildren =
        children === undefined ? (
            <Trigger
                clearable={clearable}
                icon={icon}
            />
        ) : typeof children === "function" ? (
            <Trigger
                clearable={clearable}
                icon={icon}
            >
                {children}
            </Trigger>
        ) : (
            children
        );

    return (
        <dreamy.div
            {...domProps}
            className={cx(className as string | undefined, css(cssProps))}
            data-disabled={dataAttr(resolvedDisabled)}
            data-invalid={dataAttr(resolvedInvalid)}
            data-readonly={dataAttr(resolvedReadOnly)}
            data-size={typeof size === "string" ? size : undefined}
            data-variant={typeof variant === "string" ? variant : undefined}
        >
            <TimeInputUiContext.Provider value={uiValue}>
                {resolvedChildren}
            </TimeInputUiContext.Provider>
        </dreamy.div>
    );
}, "root");

export type TimeInputDreamySegmentProps = React.ComponentProps<typeof UiSdkTimeInputSegment>;

/**
 * Time Input Segment — individual editable segment (`hour`, `minute`, `second`, `dayPeriod`).
 */
export const Segment = withContext(function TimeInputSegmentSlot(
    props: TimeInputDreamySegmentProps
) {
    const { "data-slot": _dataSlot, ...rest } = props as TimeInputDreamySegmentProps & {
        "data-slot"?: string;
    };
    return <UiSdkTimeInputSegment {...rest} />;
}, "segment");

export interface TimeInputSeparatorProps extends Omit<HTMLDreamyProps<"span">, "children"> {
    segment?: TimeInputSegmentData;
    children?: ReactNode;
}

/**
 * Time Input Separator — literal divider rendered between segments.
 */
export const Separator = withContext(function TimeInputSeparatorSlot(
    props: TimeInputSeparatorProps
) {
    const {
        segment,
        children,
        "data-slot": _dataSlot,
        ...rest
    } = props as TimeInputSeparatorProps & {
        "data-slot"?: string;
    };
    if (segment) {
        return (
            <UiSdkTimeInputSegment
                segment={segment}
                {...(rest as unknown as Omit<TimeInputDreamySegmentProps, "segment">)}
            >
                {children}
            </UiSdkTimeInputSegment>
        );
    }

    return (
        <dreamy.span
            aria-hidden="true"
            data-slot="time-input-segment"
            data-type="literal"
            {...rest}
        >
            {children ?? ":"}
        </dreamy.span>
    );
}, "separator");

export interface TimeInputIndicatorProps extends HTMLDreamyProps<"span"> {}

/**
 * Time Input Indicator — trailing icon slot inside the time input control.
 */
export const Indicator = withContext(dreamy.span, "indicator");

export interface TimeInputClearProps extends Omit<HTMLDreamyProps<"button">, "children"> {
    children?: ReactNode;
}

/**
 * Time Input Clear — clears all time segments and focuses the first segment.
 */
export function Clear(props: TimeInputClearProps) {
    const { onClick, disabled, children, className, style, ...rest } = props;
    const ui = useTimeInputUi();
    const [cssProps, domProps] = splitCssProps(rest);
    const isEmpty = ui.value === null;
    const isDisabled = disabled ?? Boolean(ui.disabled || ui.readOnly);

    return (
        <dreamy.button
            aria-label="Clear time"
            {...domProps}
            className={cx(className as string | undefined, css(cssProps))}
            data-empty={dataAttr(isEmpty)}
            data-slot="time-input-clear"
            disabled={isDisabled}
            onClick={(event) => {
                onClick?.(event);
                if (event.defaultPrevented || isDisabled) return;
                ui.controller.clear();
                ui.controller.focus();
            }}
            style={style as CSSProperties | undefined}
            type="button"
        >
            {children ?? <ClearXIcon />}
        </dreamy.button>
    );
}

export interface TimeInputTriggerProps extends Omit<HTMLDreamyProps<"div">, "children"> {
    icon?: ReactNode | null;
    clearable?: boolean;
    children?: ReactNode | ((state: TimeInputState) => ReactNode);
}

/**
 * Time Input Trigger — segmented input group backed by UI SDK `TimeInput`.
 */
export const Trigger = withContext(function TimeInputTrigger(props: TimeInputTriggerProps) {
    const {
        icon: iconProp,
        clearable: clearableProp,
        children,
        className,
        style,
        "data-slot": _dataSlot,
        ...rest
    } = props as TimeInputTriggerProps & { "data-slot"?: string };
    const ui = useTimeInputUi();
    const [cssProps, domProps] = splitCssProps(rest);
    const mergedClassName = cx(className as string | undefined, css(cssProps));

    const resolvedClearable = clearableProp ?? ui.clearable;
    const resolvedIcon = iconProp !== undefined ? iconProp : ui.icon;

    return (
        <UiSdkTimeInput
            {...(domProps as unknown as React.ComponentProps<typeof UiSdkTimeInput>)}
            aria-describedby={ui.ariaDescribedBy}
            aria-invalid={ui.invalid || undefined}
            className={mergedClassName}
            controller={ui.controller}
            data-invalid={dataAttr(ui.invalid)}
            debug={ui.debug}
            defaultValue={ui.isControlled ? undefined : (ui.defaultValue ?? null)}
            disabled={ui.disabled}
            form={ui.form}
            granularity={ui.granularity}
            hourCycle={ui.hourCycle}
            id={ui.explicitId}
            locale={ui.locale}
            max={ui.max}
            min={ui.min}
            name={ui.name}
            onValueChange={ui.onValueChange}
            readOnly={ui.readOnly}
            required={ui.required}
            style={style as CSSProperties | undefined}
            value={ui.isControlled ? ui.value : undefined}
        >
            {(state) =>
                typeof children === "function"
                    ? children(state)
                    : (children ?? (
                          <>
                              {state.segments.map((segment) =>
                                  segment.type === "literal" ? (
                                      <Separator
                                          key={segment.key}
                                          segment={segment}
                                      />
                                  ) : (
                                      <Segment
                                          key={segment.key}
                                          segment={segment}
                                      />
                                  )
                              )}
                              {resolvedClearable ? <Clear /> : null}
                              {resolvedIcon !== null ? (
                                  <Indicator aria-hidden="true">
                                      {resolvedIcon ?? <ClockIcon />}
                                  </Indicator>
                              ) : null}
                          </>
                      ))
            }
        </UiSdkTimeInput>
    );
}, "trigger");

export interface TimeInputAIOProps extends TimeInputProps {
    triggerProps?: TimeInputTriggerProps;
}

/**
 * All-in-one Time Input component.
 */
export function AIO(props: TimeInputAIOProps) {
    const { triggerProps, ...rootProps } = props;

    return (
        <Root {...rootProps}>
            <Trigger {...triggerProps} />
        </Root>
    );
}
