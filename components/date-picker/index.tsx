"use client";

import {
    CalendarIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    type PositioningProps,
    type UiSdkMotionController,
    UiSdkMotionSync,
    dataAttr,
    mergeMotionRefs,
    transformReducedMotion,
    useControllableState,
    useFieldContext,
    useFieldProps,
    useMotionVariants,
    useReducedMotion,
    useUiSdkMotion
} from "@dreamy-ui/react";
import type { ChangeDetails } from "@ui-sdk/core";
import {
    type CalendarController,
    type CalendarDayState,
    type CalendarFocusedChangeReason,
    type CalendarMonthChangeReason,
    type CalendarValueChangeReason,
    type CalendarWeekdayState,
    type DateMatcher,
    type DateMatchers,
    type ISOMonth,
    CalendarHeading as UiSdkCalendarHeading,
    CalendarNext as UiSdkCalendarNext,
    CalendarPrevious as UiSdkCalendarPrevious,
    createCalendarController
} from "@ui-sdk/react/calendar";
import {
    type DatePickerChangeOptions,
    type DatePickerController,
    type DatePickerDismissReason,
    type DatePickerMonthChangeReason,
    type DatePickerOpenChangeReason,
    type DatePickerOptions,
    type DatePickerValue,
    type DatePickerValueChangeReason,
    DatePicker as UiSdkDatePicker,
    DatePickerClear as UiSdkDatePickerClear,
    DatePickerContent as UiSdkDatePickerContent,
    DatePickerHint as UiSdkDatePickerHint,
    DatePickerPreset as UiSdkDatePickerPreset,
    DatePickerTrigger as UiSdkDatePickerTrigger,
    createDatePickerController
} from "@ui-sdk/react/date-picker";
import dayjs from "dayjs";
import type { Variants } from "motion/react";
import type React from "react";
import {
    type CSSProperties,
    type ComponentProps,
    type ReactNode,
    type SVGProps,
    useCallback,
    useEffect,
    useId,
    useMemo,
    useRef,
    useState
} from "react";
import { css, cx } from "styled-system/css";
import { type HTMLDreamyProps, createStyleContext, dreamy, splitCssProps } from "styled-system/jsx";
import { type DatePickerVariantProps, datePicker } from "styled-system/recipes";
import { Box, type BoxProps } from "../box";
import { Button, type ButtonProps } from "../button";
import { Flex, type FlexProps } from "../flex";
import { Icon } from "../icon";
import { IconButton, type IconButtonProps } from "../icon-button";
import { Input as InputComponent, type InputProps } from "../input";
import { MotionBox } from "../motion";
import { mapUiSdkPositioning } from "../popover/map-positioning";
import {
    getTodayIso,
    isIsoDateWithinBounds,
    isPresetDateAllowed,
    isoDateToJsDate,
    jsDateToIsoDate,
    matchesDateMatchers
} from "./date-adapters";
import {
    type DatePickerSize,
    DatePickerUiProvider,
    type DatePickerVariant,
    type WeekStartsOn,
    useDatePickerUi
} from "./date-picker-ui-context";
import {
    type PickerSelectProps,
    UiSdkPickerCalendar,
    UiSdkPickerHeader,
    type UiSdkPickerHeaderProps,
    UiSdkPickerMonthSelect,
    UiSdkPickerYearSelect
} from "./ui-sdk-calendar";
import {
    type DateInputController,
    type DateInputSegmentData,
    type DateInputSegmentProps,
    type DateInputState,
    type DateInputValueChangeReason,
    SegmentedDateField,
    createDateInputController
} from "./segmented-date-field";

export { createDateInputController };
export type {
    DateInputController,
    DateInputSegmentData,
    DateInputSegmentProps,
    DateInputState,
    DateInputValueChangeReason
};

export { createCalendarController, createDatePickerController };
export type {
    CalendarController,
    CalendarDayState,
    CalendarFocusedChangeReason,
    CalendarMonthChangeReason,
    CalendarValueChangeReason,
    CalendarWeekdayState,
    DateMatcher,
    DateMatchers,
    DatePickerChangeOptions,
    DatePickerController,
    DatePickerDismissReason,
    DatePickerMonthChangeReason,
    DatePickerOpenChangeReason,
    DatePickerSize,
    DatePickerValue,
    DatePickerValueChangeReason,
    DatePickerVariant,
    ISOMonth,
    WeekStartsOn
};

const { withProvider, withContext } = createStyleContext(datePicker, {
    forwardVariants: ["size", "variant"]
});

const DatePickerCalendarIcon = withContext(CalendarIcon, "calendarIcon");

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

function getInheritedButtonSize(size: DatePickerSize | undefined): "sm" | "md" | "lg" | undefined {
    const resolved =
        typeof size === "string"
            ? size
            : typeof size === "object" && size && "base" in size
              ? size.base
              : undefined;
    if (resolved === "xs") return "sm";
    if (resolved === "xl" || resolved === "2xl") return "lg";
    if (resolved === "sm" || resolved === "md" || resolved === "lg") return resolved;
    return undefined;
}

function composeDatePickerControllers(
    internalController: DatePickerController,
    externalController?: DatePickerController | CalendarController
): DatePickerController {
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

function renderDatePickerPopoverMotion(
    motion: UiSdkMotionController,
    popoverVariants: Variants,
    reduceMotion: boolean
): ComponentProps<typeof UiSdkDatePickerContent>["render"] {
    return (partProps, state) => {
        const {
            ref: partRef,
            style: partStyle,
            children: partChildren,
            ...restPartProps
        } = partProps as React.ComponentPropsWithRef<"div">;

        if (state?.presentation === "sheet") {
            return (
                <div
                    {...(restPartProps as React.ComponentProps<"div">)}
                    ref={partRef}
                    style={partStyle as CSSProperties | undefined}
                >
                    {partChildren}
                </div>
            );
        }

        const isOpen = state?.open ?? motion.isOpen;

        return (
            <MotionBox
                {...(restPartProps as Record<string, unknown>)}
                animate={isOpen ? "initial" : "exit"}
                initial={reduceMotion ? false : "exit"}
                onAnimationComplete={() => {
                    if (!isOpen) {
                        motion.notifyAnimationComplete("content");
                    }
                }}
                ref={mergeMotionRefs(partRef, (el) => {
                    motion.register("content", el as HTMLElement | null);
                })}
                style={partStyle as CSSProperties | undefined}
                variants={transformReducedMotion(popoverVariants, reduceMotion)}
            >
                {partChildren}
            </MotionBox>
        );
    };
}

function formatDateForInput(date: Date | null): string {
    if (!date) return "";
    return dayjs(date).format("YYYY-MM-DD");
}

type UiSdkForwardedDatePickerOptions = Pick<
    DatePickerOptions,
    | "month"
    | "defaultMonth"
    | "onMonthChange"
    | "min"
    | "max"
    | "unavailable"
    | "months"
    | "pageBy"
    | "locale"
    | "weekdayFormat"
    | "monthFormat"
    | "fixedWeeks"
    | "showOutsideDays"
    | "today"
    | "timeZone"
    | "open"
    | "defaultOpen"
    | "onOpenChange"
    | "onOpenChangeComplete"
    | "closeOnSelect"
    | "presentation"
    | "dismissible"
    | "onDismissAttempt"
    | "container"
    | "disabled"
    | "readOnly"
    | "required"
    | "name"
    | "form"
    | "debug"
>;

export interface DatePickerRootProps
    extends Omit<BoxProps, "defaultValue" | "onChange" | "value" | "container" | "debug" | "size">,
        Omit<DatePickerVariantProps, "size">,
        UiSdkForwardedDatePickerOptions {
    /**
     * Size of the date picker control and calendar popover.
     */
    size?: DatePickerSize;
    /**
     * Visual style of the input control.
     * @default "outline"
     */
    variant?: DatePickerVariant;
    /**
     * Whether to display an inline clear button inside `DatePicker.Input`.
     * @default false
     */
    clearable?: boolean;
    /**
     * Controlled selected date.
     */
    value?: Date | null;
    /**
     * Initial selected date when uncontrolled.
     */
    defaultValue?: Date | null;
    /**
     * Runs when the selected date changes or is cleared.
     */
    onValueChange?: (
        date: Date | null,
        details?: ChangeDetails<DatePickerValueChangeReason>
    ) => void;
    /**
     * Marks the input invalid.
     */
    invalid?: boolean;
    /**
     * Optional apply handler for `DatePicker.Footer`.
     */
    onApply?: () => void;
    /**
     * Optional cancel handler for `DatePicker.Footer`.
     */
    onCancel?: () => void;
    /**
     * Default placeholder for `DatePicker.Input`.
     */
    placeholder?: string;
    /**
     * Earliest selectable date.
     */
    minDate?: Date;
    /**
     * Latest selectable date.
     */
    maxDate?: Date;
    /**
     * First day of the week (0 = Sunday).
     * @default 1
     */
    weekStartsOn?: WeekStartsOn;
    /**
     * Imperative controller created with `createDatePickerController()`.
     */
    controller?: DatePickerController | CalendarController;
    /**
     * Popover positioning options.
     */
    positioning?: PositioningProps;
    /**
     * Disables popover open/close motion animations.
     */
    reduceMotion?: boolean;
}

function DatePickerRoot(props: DatePickerRootProps) {
    const {
        value: valueProp,
        defaultValue,
        onValueChange,
        open: openProp,
        defaultOpen,
        onOpenChange,
        onOpenChangeComplete,
        closeOnSelect,
        dismissible,
        onDismissAttempt,
        presentation,
        container,
        disabled,
        readOnly,
        required,
        invalid,
        clearable = false,
        name,
        form,
        onApply,
        onCancel,
        placeholder = "MM/DD/YYYY",
        minDate,
        maxDate,
        min,
        max,
        weekStartsOn = 1,
        month,
        defaultMonth,
        onMonthChange,
        unavailable,
        months,
        pageBy,
        locale,
        weekdayFormat,
        monthFormat,
        fixedWeeks,
        showOutsideDays,
        today,
        timeZone,
        controller,
        debug,
        children,
        positioning,
        reduceMotion: reduceMotionProp,
        size = "md",
        variant = "outline",
        "data-slot": _dataSlot,
        ...rest
    } = props as DatePickerRootProps & { "data-slot"?: string };

    const id = useId();
    const globalReduceMotion = useReducedMotion();
    const reduceMotion = reduceMotionProp ?? globalReduceMotion ?? false;
    const motion = useUiSdkMotion({ open: openProp, defaultOpen, reduceMotion });
    const handleOpenChange = motion.wrapOnOpenChange(onOpenChange);

    const fieldContext = useFieldContext();
    const fieldProps = useFieldProps({
        isDisabled: disabled,
        isReadOnly: readOnly,
        isRequired: required,
        isInvalid: invalid,
        "aria-describedby": (rest as { "aria-describedby"?: string })["aria-describedby"]
    });
    const ariaLabelledBy =
        (rest as { "aria-labelledby"?: string })["aria-labelledby"] ??
        (!(rest as { "aria-label"?: string })["aria-label"] && fieldContext
            ? fieldContext.labelId
            : undefined);

    const resolvedDisabled = Boolean(disabled ?? fieldProps.isDisabled);
    const resolvedReadOnly = Boolean(readOnly ?? fieldProps.isReadOnly);
    const resolvedRequired = Boolean(required ?? fieldProps.isRequired);
    const resolvedInvalid = Boolean(invalid ?? fieldProps.isInvalid);

    const [hasFooter, setHasFooter] = useState(false);
    const [controlEl, setControlEl] = useState<HTMLElement | null>(null);
    const clearCallbacksRef = useRef(new Set<() => void>());
    const focusCallbacksRef = useRef(new Set<() => void>());
    const lastValueChangeCanceledRef = useRef(false);

    const registerClearSegments = useCallback((fn: () => void) => {
        clearCallbacksRef.current.add(fn);
        return () => {
            clearCallbacksRef.current.delete(fn);
        };
    }, []);

    const clearSegments = useCallback(() => {
        for (const fn of clearCallbacksRef.current) {
            fn();
        }
    }, []);

    const registerFocusInput = useCallback((fn: () => void) => {
        focusCallbacksRef.current.add(fn);
        return () => {
            focusCallbacksRef.current.delete(fn);
        };
    }, []);

    const focusInput = useCallback(() => {
        const first = focusCallbacksRef.current.values().next().value;
        first?.();
    }, []);

    const internalController = useMemo(() => createDatePickerController(), []);
    const compositeController = useMemo(
        () => composeDatePickerControllers(internalController, controller),
        [controller, internalController]
    );

    const [value, setInternalValue] = useControllableState<Date | null>({
        value: valueProp,
        defaultValue: defaultValue ?? null
    });

    const handleValueChange = useCallback(
        (next: DatePickerValue, details: ChangeDetails<DatePickerValueChangeReason>) => {
            const nextDate = typeof next === "string" ? isoDateToJsDate(next) : null;
            onValueChange?.(nextDate, details);
            lastValueChangeCanceledRef.current = Boolean(details.canceled);
            if (!details.canceled) {
                setInternalValue(nextDate);
                if (
                    nextDate === null &&
                    (details.reason === "clear-press" || details.reason === "reset")
                ) {
                    clearSegments();
                }
            }
        },
        [clearSegments, onValueChange, setInternalValue]
    );

    const openPopover = useCallback(() => {
        internalController.open({ reason: "imperative" });
    }, [internalController]);

    const closePopover = useCallback(() => {
        internalController.close({ reason: "imperative" });
    }, [internalController]);

    const setValueFromUi = useCallback(
        (next: Date | null) => {
            const iso = jsDateToIsoDate(next);
            internalController.setValue(iso);
        },
        [internalController]
    );

    const setIsoValue = useCallback(
        (nextIso: string | null, details?: { reason?: string; event?: Event }) => {
            lastValueChangeCanceledRef.current = false;
            if (nextIso === null) {
                internalController.clear({
                    reason:
                        (details?.reason as DatePickerValueChangeReason | undefined) ?? "imperative",
                    event: details?.event
                });
                return !lastValueChangeCanceledRef.current;
            }
            internalController.setValue(nextIso, {
                reason:
                    (details?.reason as DatePickerValueChangeReason | undefined) ?? "input-commit",
                event: details?.event
            });
            return !lastValueChangeCanceledRef.current;
        },
        [internalController]
    );

    const handleApply = useCallback(() => {
        onApply?.();
        closePopover();
    }, [closePopover, onApply]);

    const handleCancel = useCallback(() => {
        onCancel?.();
        closePopover();
    }, [closePopover, onCancel]);

    const isoValue = useMemo(
        () => (valueProp !== undefined ? jsDateToIsoDate(valueProp) : undefined),
        [valueProp]
    );
    const isoDefaultValue = useMemo(
        () => (defaultValue !== undefined ? jsDateToIsoDate(defaultValue) : undefined),
        [defaultValue]
    );
    const resolvedMin = useMemo(() => min ?? jsDateToIsoDate(minDate) ?? undefined, [min, minDate]);
    const resolvedMax = useMemo(() => max ?? jsDateToIsoDate(maxDate) ?? undefined, [max, maxDate]);
    const resolvedCloseOnSelect = closeOnSelect ?? !hasFooter;

    const uiValue = useMemo(
        () => ({
            id,
            value,
            setValue: setValueFromUi,
            setIsoValue,
            placeholder,
            locale,
            form,
            size,
            variant,
            clearable,
            minDate,
            maxDate,
            min: resolvedMin,
            max: resolvedMax,
            today,
            timeZone,
            unavailable,
            ariaDescribedBy: fieldProps["aria-describedby"],
            ariaLabelledBy,
            fieldId: fieldContext?.id ?? fieldProps.id,
            disabled: resolvedDisabled,
            readOnly: resolvedReadOnly,
            required: resolvedRequired,
            invalid: resolvedInvalid,
            hasFooter,
            setHasFooter,
            closeOnSelect: resolvedCloseOnSelect,
            onApply: handleApply,
            onCancel: handleCancel,
            openPopover,
            closePopover,
            controlEl,
            setControlEl,
            container,
            months,
            controller: compositeController,
            positioning,
            reduceMotion,
            motion,
            registerClearSegments,
            clearSegments,
            registerFocusInput,
            focusInput
        }),
        [
            ariaLabelledBy,
            clearSegments,
            clearable,
            closePopover,
            compositeController,
            container,
            controlEl,
            fieldContext?.id,
            fieldProps,
            focusInput,
            form,
            handleApply,
            handleCancel,
            hasFooter,
            id,
            locale,
            maxDate,
            minDate,
            months,
            motion,
            openPopover,
            placeholder,
            positioning,
            reduceMotion,
            registerClearSegments,
            registerFocusInput,
            resolvedCloseOnSelect,
            resolvedDisabled,
            resolvedInvalid,
            resolvedMax,
            resolvedMin,
            resolvedReadOnly,
            resolvedRequired,
            setIsoValue,
            setValueFromUi,
            size,
            timeZone,
            today,
            unavailable,
            value,
            variant
        ]
    );

    return (
        <DatePickerUiProvider value={uiValue}>
            <UiSdkDatePicker
                closeOnSelect={resolvedCloseOnSelect}
                container={container}
                controller={compositeController}
                debug={debug}
                defaultMonth={defaultMonth}
                defaultOpen={defaultOpen}
                defaultValue={isoDefaultValue}
                disabled={resolvedDisabled}
                dismissible={dismissible}
                fixedWeeks={fixedWeeks}
                form={form}
                locale={locale}
                max={resolvedMax}
                min={resolvedMin}
                mode="single"
                month={month}
                monthFormat={monthFormat}
                months={months}
                name={name}
                onDismissAttempt={onDismissAttempt}
                onMonthChange={onMonthChange}
                onOpenChange={handleOpenChange}
                onOpenChangeComplete={onOpenChangeComplete}
                onValueChange={handleValueChange}
                open={openProp}
                pageBy={pageBy}
                presentation={presentation}
                readOnly={resolvedReadOnly}
                render={
                    <Box
                        data-disabled={dataAttr(resolvedDisabled)}
                        data-invalid={dataAttr(resolvedInvalid)}
                        data-readonly={dataAttr(resolvedReadOnly)}
                        data-size={typeof size === "string" ? size : undefined}
                        data-variant={variant}
                        {...rest}
                    />
                }
                required={resolvedRequired}
                showOutsideDays={showOutsideDays}
                timeZone={timeZone}
                today={today}
                unavailable={unavailable}
                value={isoValue}
                weekStartsOn={weekStartsOn}
                weekdayFormat={weekdayFormat}
            >
                <UiSdkMotionSync
                    controller={motion}
                    open={openProp}
                />
                {children}
            </UiSdkDatePicker>
        </DatePickerUiProvider>
    );
}

/**
 * Date Picker component — enterable date input with calendar trigger and popover.
 *
 * @see Docs https://dreamy-ui.com/docs/components/date-picker
 */
export const Root: (props: DatePickerRootProps) => React.JSX.Element = withProvider(
    DatePickerRoot,
    "root",
    { forwardProps: ["container", "debug"] } as never
) as (props: DatePickerRootProps) => React.JSX.Element;

export interface DatePickerTriggerProps
    extends Omit<ButtonProps, "children" | "render">,
        Pick<ComponentProps<typeof UiSdkDatePickerTrigger>, "children" | "render"> {}

export const Trigger = withContext(function DatePickerTrigger(props: DatePickerTriggerProps) {
    const {
        children,
        render,
        className,
        style,
        size,
        variant = "outline",
        "data-slot": _dataSlot,
        ...rest
    } = props as DatePickerTriggerProps & { "data-slot"?: string };
    const ui = useDatePickerUi();
    const resolvedSize = size ?? getInheritedButtonSize(ui.size);
    const [cssProps, domProps] = splitCssProps(rest);
    const mergedClassName = cx(className as string | undefined, css(cssProps));

    return (
        <UiSdkDatePickerTrigger
            className={mergedClassName}
            render={
                render ?? (
                    <Button
                        disabled={ui.disabled}
                        size={resolvedSize}
                        variant={variant}
                        {...domProps}
                    />
                )
            }
            style={style as CSSProperties | undefined}
        >
            {children ?? <DatePickerCalendarIcon />}
        </UiSdkDatePickerTrigger>
    );
}, "trigger");

export interface DatePickerInputProps
    extends Omit<
        HTMLDreamyProps<"div">,
        "value" | "defaultValue" | "onChange" | "size" | "children"
    > {
    /**
     * Optional format hint label (kept for compatibility; segments display locale placeholders).
     * @deprecated Segmented date fields render locale placeholders automatically.
     */
    placeholder?: string;
    /**
     * Whether to render an inline clear button inside the input control.
     */
    clearable?: boolean;
    /**
     * Props forwarded to the outer control wrapper.
     */
    controlProps?: BoxProps;
    /**
     * Props forwarded to the calendar trigger button.
     */
    triggerProps?: Omit<ComponentProps<typeof UiSdkDatePickerTrigger>, "children">;
    /**
     * Props forwarded to the inline clear button.
     */
    clearProps?: Omit<ComponentProps<typeof UiSdkDatePickerClear>, "children">;
    /**
     * Optional controller for driving the segmented date input imperatively.
     */
    dateInputController?: DateInputController;
    /**
     * Optional props forwarded to each editable date segment.
     */
    segmentProps?: Partial<Omit<DateInputSegmentProps, "segment">>;
    /**
     * Optional props forwarded to literal separator segments.
     */
    separatorProps?: Partial<Omit<DateInputSegmentProps, "segment">>;
    /**
     * Custom calendar icon inside the trigger button.
     */
    icon?: ReactNode;
    /**
     * Custom segment children or render function.
     */
    children?: ReactNode | ((state: DateInputState) => ReactNode);
}

export const Input = withContext(function DatePickerInput(props: DatePickerInputProps) {
    const {
        clearable: clearableProp,
        controlProps,
        triggerProps,
        clearProps,
        dateInputController,
        segmentProps,
        separatorProps,
        icon,
        placeholder: _placeholder,
        children,
        className,
        style,
        "data-slot": _dataSlot,
        ...inputProps
    } = props as DatePickerInputProps & { "data-slot"?: string };
    const ui = useDatePickerUi();
    const [cssProps, domProps] = splitCssProps(inputProps);
    const resolvedClearable = clearableProp ?? ui.clearable;
    const {
        className: controlClassName,
        ref: controlRefProp,
        ...restControlProps
    } = (controlProps ?? {}) as BoxProps & { ref?: React.Ref<HTMLDivElement> };
    const { className: triggerClassName, ...restTriggerProps } = triggerProps ?? {};
    const {
        className: clearClassName,
        onClick: clearOnClick,
        ...restClearProps
    } = clearProps ?? {};

    const isoValue = useMemo(() => jsDateToIsoDate(ui.value), [ui.value]);
    const [hasPartialInput, setHasPartialInput] = useState(isoValue !== null);

    const handleIsoChange = useCallback(
        (nextIso: string | null, details: ChangeDetails<DateInputValueChangeReason>) => {
            return ui.setIsoValue?.(nextIso, {
                reason: details.reason,
                event: details.event
            });
        },
        [ui.setIsoValue]
    );

    const mergedAriaDescribedBy =
        [ui.ariaDescribedBy, (domProps as { "aria-describedby"?: string })["aria-describedby"]]
            .filter(Boolean)
            .join(" ") || undefined;
    const resolvedAriaLabelledBy =
        (domProps as { "aria-labelledby"?: string })["aria-labelledby"] ??
        ((domProps as { "aria-label"?: string })["aria-label"] ? undefined : ui.ariaLabelledBy);

    const attachControlRef = useCallback(
        (node: HTMLDivElement | null) => {
            ui.setControlEl(node);
            if (typeof controlRefProp === "function") {
                controlRefProp(node);
            } else if (controlRefProp && "current" in controlRefProp) {
                (controlRefProp as React.MutableRefObject<HTMLDivElement | null>).current = node;
            }
        },
        [controlRefProp, ui.setControlEl]
    );

    return (
        <Box
            data-disabled={dataAttr(ui.disabled)}
            data-invalid={dataAttr(ui.invalid)}
            data-part="control"
            data-readonly={dataAttr(ui.readOnly)}
            data-size={typeof ui.size === "string" ? ui.size : undefined}
            data-variant={ui.variant}
            ref={attachControlRef}
            {...restControlProps}
            className={cx(
                className as string | undefined,
                controlClassName as string | undefined,
                css(cssProps)
            )}
            style={style as CSSProperties | undefined}
        >
            <SegmentedDateField
                {...(domProps as Record<string, unknown>)}
                aria-describedby={mergedAriaDescribedBy}
                aria-labelledby={resolvedAriaLabelledBy}
                controller={dateInputController}
                disabled={ui.disabled}
                form={ui.form}
                invalid={ui.invalid}
                locale={ui.locale}
                max={ui.max}
                min={ui.min}
                onHasInputChange={setHasPartialInput}
                onIsoChange={handleIsoChange}
                onOpenCalendar={ui.openPopover}
                onRegisterClear={ui.registerClearSegments}
                onRegisterFocus={ui.registerFocusInput}
                readOnly={ui.readOnly}
                required={ui.required}
                segmentProps={segmentProps}
                separatorProps={separatorProps}
                unavailable={ui.unavailable}
                value={isoValue}
            >
                {children}
            </SegmentedDateField>
            {resolvedClearable ? (
                <UiSdkDatePickerClear
                    aria-label="Clear date"
                    data-has-input={dataAttr(hasPartialInput)}
                    data-part="clear-button"
                    {...restClearProps}
                    className={
                        typeof clearClassName === "function"
                            ? clearClassName
                            : cx(clearClassName as string | undefined)
                    }
                    onClick={(event) => {
                        clearOnClick?.(event);
                        if (!event.defaultPrevented) {
                            setHasPartialInput(false);
                            ui.clearSegments?.();
                            ui.focusInput?.();
                        }
                    }}
                >
                    <ClearXIcon />
                </UiSdkDatePickerClear>
            ) : null}
            <UiSdkDatePickerTrigger
                data-part="trigger-button"
                {...restTriggerProps}
                className={
                    typeof triggerClassName === "function"
                        ? triggerClassName
                        : cx(triggerClassName as string | undefined)
                }
            >
                {icon ?? <DatePickerCalendarIcon />}
            </UiSdkDatePickerTrigger>
        </Box>
    );
}, "control");

type UiSdkDatePickerContentProps = ComponentProps<typeof UiSdkDatePickerContent>;

export interface DatePickerContentProps
    extends Omit<HTMLDreamyProps<"div">, "children" | "align" | "container" | "render">,
        Pick<
            UiSdkDatePickerContentProps,
            | "side"
            | "align"
            | "sideOffset"
            | "alignOffset"
            | "collisionPadding"
            | "arrowPadding"
            | "anchor"
            | "finalFocus"
            | "keepMounted"
            | "container"
            | "render"
        > {
    children?: ReactNode;
}

export const Content: (props: DatePickerContentProps) => React.JSX.Element = withContext(
    function DatePickerContent(props: DatePickerContentProps) {
        const {
            container,
            children,
            className,
            style,
            side,
            align,
            sideOffset,
            alignOffset,
            collisionPadding,
            arrowPadding,
            anchor,
            finalFocus,
            keepMounted,
            render,
            "data-slot": _dataSlot,
            ...rest
        } = props as DatePickerContentProps & { "data-slot"?: string };
        const ui = useDatePickerUi();
        const { popover: popoverVariants } = useMotionVariants();
        const mapped = mapUiSdkPositioning(ui.positioning);
        const [cssProps, domProps] = splitCssProps(rest);
        const monthCount = Math.max(1, Math.floor(ui.months ?? 1) || 1);
        const resolvedClassName = cx(className as string | undefined, css(cssProps));

        return (
            <UiSdkDatePickerContent
                {...(domProps as unknown as UiSdkDatePickerContentProps)}
                align={align ?? mapped.align ?? "start"}
                alignOffset={alignOffset ?? mapped.alignOffset}
                anchor={anchor ?? ui.controlEl ?? undefined}
                arrowPadding={arrowPadding ?? mapped.arrowPadding}
                className={resolvedClassName}
                collisionPadding={collisionPadding ?? mapped.collisionPadding}
                container={container ?? ui.container}
                data-months={monthCount > 1 ? monthCount : undefined}
                data-reduce-motion={ui.reduceMotion ? "" : undefined}
                finalFocus={finalFocus}
                keepMounted={keepMounted}
                render={
                    render ??
                    renderDatePickerPopoverMotion(ui.motion, popoverVariants, ui.reduceMotion)
                }
                side={side ?? mapped.side ?? "bottom"}
                sideOffset={sideOffset ?? mapped.sideOffset ?? 6}
                style={style as CSSProperties | undefined}
            >
                {children ?? (
                    <>
                        <Header />
                        <Calendar />
                    </>
                )}
            </UiSdkDatePickerContent>
        );
    },
    "popover",
    { forwardProps: ["container", "align"] } as never
) as (props: DatePickerContentProps) => React.JSX.Element;

export interface DatePickerControlProps extends FlexProps {}

export const Control = withContext(function DatePickerControl(props: DatePickerControlProps) {
    return <Flex {...props} />;
}, "control");

export interface DatePickerDateInputProps extends InputProps {}

export function DateInput(props: DatePickerDateInputProps) {
    const { onBlur, onKeyDown, onValueChange, size, ...rest } = props;
    const context = useDatePickerUi();
    const minValue = useMemo(
        () => context.min ?? formatDateForInput(context.minDate ?? null),
        [context.min, context.minDate]
    );
    const maxValue = useMemo(
        () => context.max ?? formatDateForInput(context.maxDate ?? null),
        [context.max, context.maxDate]
    );

    const [inputValue, setInputValue] = useState(formatDateForInput(context.value));

    const applyInputValue = useCallback(
        (nextValue: string) => {
            if (context.disabled || context.readOnly) return;
            if (!nextValue) {
                context.setValue(null);
                setInputValue("");
                return;
            }
            const nextDate = isoDateToJsDate(nextValue);
            const nextIso = nextDate ? jsDateToIsoDate(nextDate) : null;
            if (
                !nextDate ||
                !isIsoDateWithinBounds(nextIso, {
                    minDate: context.minDate,
                    maxDate: context.maxDate,
                    min: context.min,
                    max: context.max
                }) ||
                matchesDateMatchers(nextIso, context.unavailable)
            ) {
                return;
            }
            context.setValue(nextDate);
            setInputValue(nextValue);
        },
        [context]
    );

    useEffect(() => {
        setInputValue(formatDateForInput(context.value));
    }, [context.value]);

    const inheritedSize = getInheritedButtonSize(context.size);

    return (
        <InputComponent
            disabled={context.disabled}
            max={maxValue || undefined}
            min={minValue || undefined}
            onBlur={(event) => {
                applyInputValue(event.target.value);
                onBlur?.(event);
            }}
            onKeyDown={(event) => {
                if (event.key === "Enter") {
                    event.preventDefault();
                    applyInputValue(event.currentTarget.value);
                }
                onKeyDown?.(event);
            }}
            onValueChange={(next, details) => {
                setInputValue(next);
                onValueChange?.(next, details);
            }}
            readOnly={context.readOnly}
            size={size ?? inheritedSize}
            type="date"
            value={inputValue}
            {...rest}
        />
    );
}

export interface DatePickerTodayButtonProps extends ButtonProps {}

export function TodayButton(props: DatePickerTodayButtonProps) {
    const { disabled, onClick, size, variant = "outline", type = "button", ...rest } = props;
    const context = useDatePickerUi();

    const handleSetToday = useCallback(() => {
        if (context.disabled || context.readOnly) return;
        const todayIso = getTodayIso(context.today, context.timeZone);
        const todayDate = isoDateToJsDate(todayIso);
        if (
            !todayDate ||
            !isIsoDateWithinBounds(todayIso, {
                minDate: context.minDate,
                maxDate: context.maxDate,
                min: context.min,
                max: context.max
            }) ||
            matchesDateMatchers(todayIso, context.unavailable)
        ) {
            return;
        }
        context.setValue(todayDate);
    }, [context]);

    const isTodayDisabled = useMemo(() => {
        const nowIso = getTodayIso(context.today, context.timeZone);
        return (
            Boolean(context.disabled || context.readOnly) ||
            !isIsoDateWithinBounds(nowIso, {
                minDate: context.minDate,
                maxDate: context.maxDate,
                min: context.min,
                max: context.max
            }) ||
            matchesDateMatchers(nowIso, context.unavailable)
        );
    }, [
        context.disabled,
        context.max,
        context.maxDate,
        context.min,
        context.minDate,
        context.readOnly,
        context.timeZone,
        context.today,
        context.unavailable
    ]);

    const inheritedSize = size ?? getInheritedButtonSize(context.size);

    return (
        <Button
            disabled={disabled ?? isTodayDisabled}
            onClick={(event, details) => {
                onClick?.(event, details);
                if (!event.defaultPrevented) {
                    handleSetToday();
                }
            }}
            size={inheritedSize}
            type={type}
            variant={variant}
            {...rest}
        />
    );
}

export interface DatePickerHeaderProps extends UiSdkPickerHeaderProps {}

export const Header = withContext(function DatePickerHeader(props: DatePickerHeaderProps) {
    return <UiSdkPickerHeader {...props} />;
}, "calendarHeader");

export interface DatePickerMonthSelectProps extends PickerSelectProps {}

export function MonthSelect(props: DatePickerMonthSelectProps) {
    return <UiSdkPickerMonthSelect {...props} />;
}

export interface DatePickerYearSelectProps extends PickerSelectProps {}

export function YearSelect(props: DatePickerYearSelectProps) {
    return <UiSdkPickerYearSelect {...props} />;
}

export interface DatePickerPreviousProps
    extends Omit<IconButtonProps, "children" | "render" | "aria-label">,
        Pick<ComponentProps<typeof UiSdkCalendarPrevious>, "children" | "render"> {
    "aria-label"?: string;
}

export const Previous = withContext(function DatePickerPrevious(props: DatePickerPreviousProps) {
    const {
        children,
        render,
        "aria-label": ariaLabel = "Previous month",
        size,
        variant = "ghost",
        className,
        style,
        "data-slot": _dataSlot,
        ...rest
    } = props as DatePickerPreviousProps & { "data-slot"?: string };
    const ui = useDatePickerUi();
    const resolvedSize = size ?? getInheritedButtonSize(ui.size) ?? "sm";
    const resolvedChildren = children ?? <Icon render={<ChevronLeftIcon />} />;

    return (
        <UiSdkCalendarPrevious
            aria-label={ariaLabel}
            className={className as string | undefined}
            render={
                render ?? (
                    <IconButton
                        aria-label={ariaLabel}
                        size={resolvedSize}
                        type="button"
                        variant={variant}
                        {...rest}
                    />
                )
            }
            style={style as CSSProperties | undefined}
        >
            {resolvedChildren}
        </UiSdkCalendarPrevious>
    );
}, "calendarNavButton");

export interface DatePickerNextProps
    extends Omit<IconButtonProps, "children" | "render" | "aria-label">,
        Pick<ComponentProps<typeof UiSdkCalendarNext>, "children" | "render"> {
    "aria-label"?: string;
}

export const Next = withContext(function DatePickerNext(props: DatePickerNextProps) {
    const {
        children,
        render,
        "aria-label": ariaLabel = "Next month",
        size,
        variant = "ghost",
        className,
        style,
        "data-slot": _dataSlot,
        ...rest
    } = props as DatePickerNextProps & { "data-slot"?: string };
    const ui = useDatePickerUi();
    const resolvedSize = size ?? getInheritedButtonSize(ui.size) ?? "sm";
    const resolvedChildren = children ?? <Icon render={<ChevronRightIcon />} />;

    return (
        <UiSdkCalendarNext
            aria-label={ariaLabel}
            className={className as string | undefined}
            render={
                render ?? (
                    <IconButton
                        aria-label={ariaLabel}
                        size={resolvedSize}
                        type="button"
                        variant={variant}
                        {...rest}
                    />
                )
            }
            style={style as CSSProperties | undefined}
        >
            {resolvedChildren}
        </UiSdkCalendarNext>
    );
}, "calendarNavButton");

export interface DatePickerHeadingProps
    extends Omit<HTMLDreamyProps<"h2">, "children" | "render">,
        Pick<ComponentProps<typeof UiSdkCalendarHeading>, "children" | "render"> {}

export const Heading = withContext(function DatePickerHeading(props: DatePickerHeadingProps) {
    const {
        className,
        style,
        "data-slot": _dataSlot,
        ...rest
    } = props as DatePickerHeadingProps & {
        "data-slot"?: string;
    };
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkCalendarHeading
            {...(domProps as unknown as ComponentProps<typeof UiSdkCalendarHeading>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}, "calendarTitle");

export interface DatePickerClearProps extends Omit<ButtonProps, "children" | "onClick"> {
    /** Custom button content (defaults to `"Clear"`). */
    children?: ComponentProps<typeof UiSdkDatePickerClear>["children"];
    /** Click handler receiving the UI SDK button event. */
    onClick?: ComponentProps<typeof UiSdkDatePickerClear>["onClick"];
}

export function Clear(props: DatePickerClearProps) {
    const { children = "Clear", size, variant = "ghost", className, style, onClick, ...rest } =
        props;
    const ui = useDatePickerUi();
    const inheritedSize = size ?? getInheritedButtonSize(ui.size);
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkDatePickerClear
            className={cx(className as string | undefined, css(cssProps))}
            onClick={(event) => {
                onClick?.(event);
                if (!event.defaultPrevented) {
                    ui.clearSegments?.();
                    ui.focusInput?.();
                }
            }}
            render={
                <Button
                    size={inheritedSize}
                    type="button"
                    variant={variant}
                    {...domProps}
                />
            }
            style={style as CSSProperties | undefined}
        >
            {children}
        </UiSdkDatePickerClear>
    );
}

export interface DatePickerHintProps
    extends Omit<HTMLDreamyProps<"span">, "children" | "render">,
        Pick<ComponentProps<typeof UiSdkDatePickerHint>, "children" | "render"> {}

export function Hint(props: DatePickerHintProps) {
    const { className, style, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkDatePickerHint
            {...(domProps as unknown as ComponentProps<typeof UiSdkDatePickerHint>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}

export interface DatePickerPresetProps extends Omit<ButtonProps, "value"> {
    /** Date selected when the preset button is pressed. */
    value: Date;
}

export function Preset(props: DatePickerPresetProps) {
    const { value: presetValue, disabled, size, className, style, ...rest } = props;
    const ui = useDatePickerUi();
    const inheritedSize = size ?? getInheritedButtonSize(ui.size);

    const isoPreset = useMemo(() => jsDateToIsoDate(presetValue) ?? "", [presetValue]);
    const isAllowed = useMemo(
        () =>
            isPresetDateAllowed(presetValue, {
                minDate: ui.minDate,
                maxDate: ui.maxDate,
                min: ui.min,
                max: ui.max,
                unavailable: ui.unavailable
            }),
        [presetValue, ui.max, ui.maxDate, ui.min, ui.minDate, ui.unavailable]
    );

    const [cssProps, domProps] = splitCssProps(rest);
    const { onClick: userOnClick, ...restDomProps } = domProps as ButtonProps;

    return (
        <UiSdkDatePickerPreset
            className={cx(className as string | undefined, css(cssProps))}
            render={(presetProps, state) => (
                <Button
                    {...(presetProps as unknown as ButtonProps)}
                    {...restDomProps}
                    disabled={
                        disabled ??
                        (state.disabled || Boolean(ui.disabled || ui.readOnly) || !isAllowed)
                    }
                    onClick={(event, details) => {
                        userOnClick?.(event, details);
                        if (!event.defaultPrevented) {
                            (
                                presetProps.onClick as
                                    | ((e: typeof event) => void)
                                    | undefined
                            )?.(event);
                        }
                    }}
                    size={inheritedSize}
                    type="button"
                    variant={state.selected ? "solid" : "outline"}
                />
            )}
            style={style as CSSProperties | undefined}
            value={isoPreset}
        />
    );
}

export interface DatePickerCalendarProps extends BoxProps {
    /** Month offset relative to the first displayed month (for multi-month layouts). */
    offset?: number;
    /** Custom day cell renderer receiving `CalendarDayState`. */
    renderDay?: (state: CalendarDayState) => ReactNode;
}

export const Calendar = withContext(function DatePickerCalendar(props: DatePickerCalendarProps) {
    const ui = useDatePickerUi();

    return (
        <UiSdkPickerCalendar
            data-readonly={dataAttr(ui.readOnly)}
            gridId={`${ui.id}-calendar-grid`}
            {...props}
        />
    );
}, "calendar", { forwardProps: ["offset"] } as never);

export const CalendarHeader = withContext(Flex, "calendarHeader");
export const CalendarTitle = withContext(Box, "calendarTitle");
export const CalendarNav = withContext(Flex, "calendarNav");
export const CalendarNavButton = withContext(IconButton, "calendarNavButton");
export const CalendarGrid = withContext(Box, "calendarGrid");
export const CalendarGridHeader = withContext(Box, "calendarGridHeader");
export const CalendarGridHeaderCell = withContext(Box, "calendarGridHeaderCell");
export const CalendarGridBody = withContext(Box, "calendarGridBody");
export const SelectionGrid = withContext(dreamy.div, "selectionGrid");
export const CalendarCell = withContext(Box, "calendarCell");
export const CalendarCellButton = withContext(dreamy.button, "calendarCellButton");

export interface DatePickerFooterProps extends Omit<FlexProps, "direction"> {}

export const Footer = withContext(function DatePickerFooter(props: DatePickerFooterProps) {
    const ui = useDatePickerUi();

    useEffect(() => {
        ui.setHasFooter(true);
        return () => {
            ui.setHasFooter(false);
        };
    }, [ui.setHasFooter]);

    return <Flex {...props} />;
}, "footer");

export const FooterButton = withContext(Button, "footerButton");

export interface DatePickerCancelButtonProps extends ButtonProps {}

export const CancelButton = withContext(function DatePickerCancelButton(
    props: DatePickerCancelButtonProps
) {
    const { onClick, size, variant = "outline", type = "button", ...rest } = props;
    const ui = useDatePickerUi();
    const inheritedSize = size ?? getInheritedButtonSize(ui.size);

    return (
        <Button
            onClick={(event, details) => {
                onClick?.(event, details);
                if (!event.defaultPrevented) {
                    ui.onCancel?.();
                }
            }}
            size={inheritedSize}
            type={type}
            variant={variant}
            {...rest}
        />
    );
}, "footerButton");

export interface DatePickerApplyButtonProps extends ButtonProps {}

export const ApplyButton = withContext(function DatePickerApplyButton(
    props: DatePickerApplyButtonProps
) {
    const { onClick, size, variant = "primary", type = "button", ...rest } = props;
    const ui = useDatePickerUi();
    const inheritedSize = size ?? getInheritedButtonSize(ui.size);

    return (
        <Button
            onClick={(event, details) => {
                onClick?.(event, details);
                if (!event.defaultPrevented) {
                    ui.onApply?.();
                }
            }}
            size={inheritedSize}
            type={type}
            variant={variant}
            {...rest}
        />
    );
}, "footerButton");

export interface DatePickerAIOProps extends DatePickerRootProps {
    /** Props forwarded to `DatePicker.Input`. */
    inputProps?: DatePickerInputProps;
    /** Props forwarded to `DatePicker.Content`. */
    contentProps?: DatePickerContentProps;
    /** Props forwarded to `DatePicker.Header`. */
    headerProps?: DatePickerHeaderProps;
    /** Props forwarded to `DatePicker.Calendar`. */
    calendarProps?: DatePickerCalendarProps;
    /** Props forwarded to `DatePicker.Footer`. */
    footerProps?: DatePickerFooterProps;
    /** Whether to render the Apply / Cancel footer. @default false */
    showFooter?: boolean;
    /** Props forwarded to `DatePicker.CancelButton`. */
    cancelButtonProps?: DatePickerCancelButtonProps;
    /** Props forwarded to `DatePicker.ApplyButton`. */
    applyButtonProps?: DatePickerApplyButtonProps;
    /** Props forwarded to `DatePicker.Previous`. */
    previousButtonProps?: DatePickerPreviousProps;
    /** Props forwarded to `DatePicker.Next`. */
    nextButtonProps?: DatePickerNextProps;
}

export function AIO(props: DatePickerAIOProps) {
    const {
        inputProps,
        contentProps,
        headerProps,
        calendarProps,
        footerProps,
        showFooter = false,
        cancelButtonProps,
        applyButtonProps,
        previousButtonProps,
        nextButtonProps,
        ...rootProps
    } = props;

    return (
        <Root {...rootProps}>
            <Input {...inputProps} />
            <Content {...contentProps}>
                <Header {...headerProps}>
                    {headerProps?.children ?? (
                        <>
                            <Previous {...previousButtonProps} />
                            <Heading />
                            <Next {...nextButtonProps} />
                        </>
                    )}
                </Header>
                <Calendar {...calendarProps} />
                {showFooter || footerProps ? (
                    <Footer {...footerProps}>
                        <CancelButton {...cancelButtonProps}>
                            {cancelButtonProps?.children ?? "Cancel"}
                        </CancelButton>
                        <ApplyButton {...applyButtonProps}>
                            {applyButtonProps?.children ?? "Apply"}
                        </ApplyButton>
                    </Footer>
                ) : null}
            </Content>
        </Root>
    );
}
