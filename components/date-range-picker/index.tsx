"use client";

import {
    CalendarIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    type PositioningProps,
    type UiSdkMotionController,
    UiSdkMotionSync,
    ariaAttr,
    createContext,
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
import { type HTMLDreamyProps, createStyleContext, splitCssProps } from "styled-system/jsx";
import { type DateRangePickerVariantProps, dateRangePicker } from "styled-system/recipes";
import { Box, type BoxProps } from "../box";
import { Button, type ButtonProps } from "../button";
import {
    type DreamyDateRange,
    isPresetRangeAllowed,
    isoRangeToRange,
    jsDateToIsoDate,
    rangeToIsoRange
} from "../date-picker/date-adapters";
import {
    type DatePickerSize,
    DatePickerUiProvider,
    type DatePickerVariant,
    type WeekStartsOn,
    useDatePickerUi
} from "../date-picker/date-picker-ui-context";
import {
    type DateInputController,
    type DateInputSegmentData,
    type DateInputSegmentProps,
    type DateInputState,
    type DateInputValueChangeReason,
    SegmentedDateField,
    createDateInputController
} from "../date-picker/segmented-date-field";
import {
    type PickerSelectProps,
    UiSdkPickerCalendar,
    UiSdkPickerHeader,
    type UiSdkPickerHeaderProps,
    UiSdkPickerMonthSelect,
    UiSdkPickerYearSelect
} from "../date-picker/ui-sdk-calendar";
import { Flex, type FlexProps } from "../flex";
import { Icon } from "../icon";
import { IconButton, type IconButtonProps } from "../icon-button";
import { MotionBox } from "../motion";
import { mapUiSdkPositioning } from "../popover/map-positioning";

export { createCalendarController, createDateInputController, createDatePickerController };
export type {
    CalendarController,
    CalendarDayState,
    CalendarFocusedChangeReason,
    CalendarMonthChangeReason,
    CalendarWeekdayState,
    DateInputController,
    DateInputSegmentData,
    DateInputSegmentProps,
    DateInputState,
    DateInputValueChangeReason,
    DateMatcher,
    DateMatchers,
    DatePickerChangeOptions,
    DatePickerController,
    DatePickerDismissReason,
    DatePickerMonthChangeReason,
    DatePickerOpenChangeReason,
    DatePickerValue,
    DatePickerValueChangeReason,
    DreamyDateRange,
    ISOMonth,
    WeekStartsOn
};

export type DateRangePickerSize = DateRangePickerVariantProps["size"] | "xs" | "xl" | "2xl";
export type DateRangePickerVariant = DatePickerVariant;

const { withProvider, withContext } = createStyleContext(dateRangePicker, {
    forwardVariants: ["size", "variant"]
});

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

function getInheritedButtonSize(
    size: DateRangePickerSize | undefined
): "sm" | "md" | "lg" | undefined {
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

function renderDateRangePopoverMotion(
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

interface DateRangePickerUiExtras {
    rangeValue: DreamyDateRange | null;
    showFooter: boolean;
    presets?: Record<string, { label: string; value: DreamyDateRange }>;
    minDays?: number;
    maxDays?: number;
    allowUnavailable?: boolean;
    startPlaceholder: string;
    endPlaceholder: string;
    setRangeIsoValue: (
        nextIso: [string, string] | null,
        details?: { reason?: string; event?: Event }
    ) => boolean;
}

const [DateRangePickerUiProvider, useDateRangePickerUi] = createContext<DateRangePickerUiExtras>({
    strict: true,
    name: "DateRangePickerUiContext"
});

type UiSdkForwardedRangeDatePickerOptions = Pick<
    DatePickerOptions,
    | "month"
    | "defaultMonth"
    | "onMonthChange"
    | "min"
    | "max"
    | "minDays"
    | "maxDays"
    | "allowUnavailable"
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
    | "startName"
    | "endName"
    | "form"
    | "debug"
>;

export interface DateRangePickerRootProps
    extends Omit<BoxProps, "defaultValue" | "onChange" | "value" | "container" | "debug" | "size">,
        Omit<DateRangePickerVariantProps, "size">,
        UiSdkForwardedRangeDatePickerOptions {
    /**
     * Size of the date range picker control and calendar popover.
     */
    size?: DateRangePickerSize;
    /**
     * Visual style of the input control.
     * @default "outline"
     */
    variant?: DateRangePickerVariant;
    /**
     * Whether to render an inline clear button inside `DateRangePicker.Input`.
     * @default false
     */
    clearable?: boolean;
    /**
     * Controlled date range value.
     */
    value?: DreamyDateRange | null;
    /**
     * Initial date range value when uncontrolled.
     */
    defaultValue?: DreamyDateRange | null;
    /**
     * Runs when a complete date range is selected, typed, or cleared.
     */
    onValueChange?: (
        range: DreamyDateRange | null,
        details?: ChangeDetails<DatePickerValueChangeReason>
    ) => void;
    /**
     * Marks the control invalid.
     */
    invalid?: boolean;
    /**
     * Optional apply handler for `DateRangePicker.Footer`.
     */
    onApply?: () => void;
    /**
     * Optional cancel handler for `DateRangePicker.Footer` and Escape/outside dismissal.
     */
    onCancel?: () => void;
    /**
     * Placeholder for the start date input.
     * @default "Start date"
     */
    startPlaceholder?: string;
    /**
     * Placeholder for the end date input.
     * @default "End date"
     */
    endPlaceholder?: string;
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
     * Whether to show the Apply / Cancel footer and keep the popover open until applied.
     * @default false
     */
    showFooter?: boolean;
    /**
     * Preset range map rendered by `DateRangePicker.RangePreset`.
     */
    presets?: Record<string, { label: string; value: DreamyDateRange }>;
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

function DateRangePickerRoot(props: DateRangePickerRootProps) {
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
        startName,
        endName,
        form,
        onApply,
        onCancel,
        startPlaceholder = "Start date",
        endPlaceholder = "End date",
        minDate,
        maxDate,
        min,
        max,
        minDays,
        maxDays,
        allowUnavailable,
        unavailable,
        months,
        pageBy,
        month,
        defaultMonth,
        onMonthChange,
        locale,
        weekdayFormat,
        monthFormat,
        fixedWeeks,
        showOutsideDays,
        today,
        timeZone,
        controller,
        debug,
        weekStartsOn = 1,
        showFooter = false,
        presets,
        positioning,
        reduceMotion: reduceMotionProp,
        children,
        size = "md",
        variant = "outline",
        "data-slot": _dataSlot,
        ...rest
    } = props as DateRangePickerRootProps & { "data-slot"?: string };

    const id = useId();
    const globalReduceMotion = useReducedMotion();
    const reduceMotion = reduceMotionProp ?? globalReduceMotion ?? false;
    const motion = useUiSdkMotion({ open: openProp, defaultOpen, reduceMotion });
    const closingActionRef = useRef<"apply" | "select" | "cancel" | null>(null);

    const fieldProps = useFieldProps({
        isDisabled: disabled,
        isReadOnly: readOnly,
        isRequired: required,
        isInvalid: invalid
    });

    const resolvedDisabled = Boolean(disabled ?? fieldProps.isDisabled);
    const resolvedReadOnly = Boolean(readOnly ?? fieldProps.isReadOnly);
    const resolvedRequired = Boolean(required ?? fieldProps.isRequired);
    const resolvedInvalid = Boolean(invalid ?? fieldProps.isInvalid);

    const [hasFooter, setHasFooter] = useState(showFooter);
    const [controlEl, setControlEl] = useState<HTMLElement | null>(null);
    const clearCallbacksRef = useRef(new Set<() => void>());
    const focusCallbacksRef = useRef(new Set<() => void>());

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

    useEffect(() => {
        setHasFooter(showFooter);
    }, [showFooter]);

    const internalController = useMemo(() => createDatePickerController(), []);
    const compositeController = useMemo(
        () => composeDatePickerControllers(internalController, controller),
        [controller, internalController]
    );

    const [value, setInternalValue] = useControllableState<DreamyDateRange | null>({
        value: valueProp,
        defaultValue: defaultValue ?? null
    });

    const handleValueChange = useCallback(
        (next: DatePickerValue, details: ChangeDetails<DatePickerValueChangeReason>) => {
            const mapped = Array.isArray(next) ? isoRangeToRange(next as [string, string]) : null;
            if (mapped && (details.reason === "item-press" || details.reason === "preset-press")) {
                closingActionRef.current = "select";
            }
            onValueChange?.(mapped, details);
            if (!details.canceled) {
                setInternalValue(mapped);
                if (
                    mapped === null &&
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
        queueMicrotask(() => {
            closingActionRef.current = null;
        });
    }, [internalController]);

    const setRangeIsoValue = useCallback(
        (nextIso: [string, string] | null) => {
            if (nextIso === null) {
                return internalController.clear({
                    reason: "imperative"
                });
            }
            return internalController.setValue(nextIso, {
                reason: "input-commit"
            });
        },
        [internalController]
    );

    const handleUserOpenChange = useCallback<NonNullable<DatePickerOptions["onOpenChange"]>>(
        (nextOpen, details) => {
            if (nextOpen) {
                closingActionRef.current = null;
            }
            onOpenChange?.(nextOpen, details);
            if (!nextOpen && !details.canceled) {
                const action = closingActionRef.current;
                closingActionRef.current = null;
                if (
                    action === null &&
                    (details.reason === "escape-key" || details.reason === "outside-press")
                ) {
                    onCancel?.();
                }
            }
        },
        [onCancel, onOpenChange]
    );

    const handleOpenChange = motion.wrapOnOpenChange(handleUserOpenChange);

    const handleApply = useCallback(() => {
        closingActionRef.current = "apply";
        onApply?.();
        closePopover();
    }, [closePopover, onApply]);

    const handleCancel = useCallback(() => {
        closingActionRef.current = "cancel";
        onCancel?.();
        closePopover();
    }, [closePopover, onCancel]);

    const isoValue = useMemo(
        () => (valueProp !== undefined ? rangeToIsoRange(valueProp) : undefined),
        [valueProp]
    );
    const isoDefaultValue = useMemo(
        () => (defaultValue !== undefined ? rangeToIsoRange(defaultValue) : undefined),
        [defaultValue]
    );
    const resolvedMin = useMemo(() => min ?? jsDateToIsoDate(minDate) ?? undefined, [min, minDate]);
    const resolvedMax = useMemo(() => max ?? jsDateToIsoDate(maxDate) ?? undefined, [max, maxDate]);
    const resolvedCloseOnSelect = closeOnSelect ?? !hasFooter;

    const pickerUi = useMemo(
        () => ({
            id,
            value: value?.start ?? null,
            setValue: () => {},
            placeholder: startPlaceholder,
            locale,
            form,
            size: size as DatePickerSize,
            variant,
            clearable,
            minDate,
            maxDate,
            min: resolvedMin,
            max: resolvedMax,
            unavailable,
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
            clearSegments,
            clearable,
            closePopover,
            compositeController,
            container,
            controlEl,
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
            size,
            startPlaceholder,
            unavailable,
            value?.start,
            variant
        ]
    );

    const rangeUi = useMemo<DateRangePickerUiExtras>(
        () => ({
            rangeValue: value,
            showFooter: hasFooter,
            presets,
            minDays,
            maxDays,
            allowUnavailable,
            startPlaceholder,
            endPlaceholder,
            setRangeIsoValue
        }),
        [
            allowUnavailable,
            endPlaceholder,
            hasFooter,
            maxDays,
            minDays,
            presets,
            setRangeIsoValue,
            startPlaceholder,
            value
        ]
    );

    return (
        <DatePickerUiProvider value={pickerUi}>
            <DateRangePickerUiProvider value={rangeUi}>
                <UiSdkDatePicker
                    allowUnavailable={allowUnavailable}
                    closeOnSelect={resolvedCloseOnSelect}
                    container={container}
                    controller={compositeController}
                    debug={debug}
                    defaultMonth={defaultMonth}
                    defaultOpen={defaultOpen}
                    defaultValue={isoDefaultValue}
                    disabled={resolvedDisabled}
                    dismissible={dismissible}
                    endName={endName}
                    fixedWeeks={fixedWeeks}
                    form={form}
                    locale={locale}
                    max={resolvedMax}
                    maxDays={maxDays}
                    min={resolvedMin}
                    minDays={minDays}
                    mode="range"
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
                    startName={startName}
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
            </DateRangePickerUiProvider>
        </DatePickerUiProvider>
    );
}

/**
 * Date Range Picker component — enterable start/end range inputs with calendar popover.
 *
 * @see Docs https://dreamy-ui.com/docs/components/date-range-picker
 */
export const Root: (props: DateRangePickerRootProps) => React.JSX.Element = withProvider(
    DateRangePickerRoot,
    "root",
    { forwardProps: ["container", "debug"] } as never
) as (props: DateRangePickerRootProps) => React.JSX.Element;

export interface DateRangePickerTriggerProps
    extends Omit<ButtonProps, "children" | "render">,
        Pick<ComponentProps<typeof UiSdkDatePickerTrigger>, "children" | "render"> {}

export const Trigger = withContext(function DateRangePickerTrigger(
    props: DateRangePickerTriggerProps
) {
    const {
        children,
        render,
        className,
        style,
        size,
        variant = "outline",
        "data-slot": _dataSlot,
        ...rest
    } = props as DateRangePickerTriggerProps & { "data-slot"?: string };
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
            {children ?? <CalendarIcon aria-hidden="true" />}
        </UiSdkDatePickerTrigger>
    );
}, "trigger");

export type DateRangePickerSegmentInputProps = Omit<
    ComponentProps<typeof SegmentedDateField>,
    "value" | "onIsoChange" | "onOpenCalendar" | "onRegisterClear" | "onRegisterFocus"
>;

export interface DateRangePickerInputProps
    extends Omit<
        HTMLDreamyProps<"div">,
        "value" | "defaultValue" | "onChange" | "size" | "children"
    > {
    /**
     * Whether to render an inline clear button inside the range control.
     */
    clearable?: boolean;
    /**
     * Separator rendered between start and end inputs.
     * @default "–"
     */
    separator?: ReactNode;
    /**
     * Optional label hint for the start date (kept for compatibility).
     */
    startPlaceholder?: string;
    /**
     * Optional label hint for the end date (kept for compatibility).
     */
    endPlaceholder?: string;
    /**
     * Props forwarded to the start segmented `DateInput`.
     */
    startInputProps?: DateRangePickerSegmentInputProps;
    /**
     * Props forwarded to the end segmented `DateInput`.
     */
    endInputProps?: DateRangePickerSegmentInputProps;
    /**
     * Props forwarded to the calendar trigger button.
     */
    triggerProps?: Omit<ComponentProps<typeof UiSdkDatePickerTrigger>, "children">;
    /**
     * Props forwarded to the inline clear button.
     */
    clearProps?: Omit<ComponentProps<typeof UiSdkDatePickerClear>, "children">;
    /**
     * Custom calendar icon inside the trigger button.
     */
    icon?: ReactNode;
}

export function Input(props: DateRangePickerInputProps) {
    const {
        clearable: clearableProp,
        separator = "–",
        startPlaceholder: _startPlaceholder,
        endPlaceholder: _endPlaceholder,
        startInputProps,
        endInputProps,
        triggerProps,
        clearProps,
        icon,
        className,
        ref: controlRefProp,
        ...restControlProps
    } = props as DateRangePickerInputProps & { ref?: React.Ref<HTMLDivElement> };
    const ui = useDatePickerUi();
    const rangeUi = useDateRangePickerUi();
    const fieldContext = useFieldContext();
    const resolvedClearable = clearableProp ?? ui.clearable;
    const { className: triggerClassName, ...restTriggerProps } = triggerProps ?? {};
    const {
        className: clearClassName,
        onClick: clearOnClick,
        ...restClearProps
    } = clearProps ?? {};

    const startIsoExternal = useMemo(
        () => jsDateToIsoDate(rangeUi.rangeValue?.start),
        [rangeUi.rangeValue?.start]
    );
    const endIsoExternal = useMemo(
        () => jsDateToIsoDate(rangeUi.rangeValue?.end),
        [rangeUi.rangeValue?.end]
    );

    const [draftStartIso, setDraftStartIso] = useState<string | null>(startIsoExternal);
    const [draftEndIso, setDraftEndIso] = useState<string | null>(endIsoExternal);
    const [rangeInvalid, setRangeInvalid] = useState(false);

    const draftStartRef = useRef<string | null>(startIsoExternal);
    const draftEndRef = useRef<string | null>(endIsoExternal);

    useEffect(() => {
        draftStartRef.current = startIsoExternal;
        draftEndRef.current = endIsoExternal;
        setDraftStartIso(startIsoExternal);
        setDraftEndIso(endIsoExternal);
        setRangeInvalid(false);
    }, [endIsoExternal, startIsoExternal]);

    useEffect(() => {
        if (!ui.registerClearSegments) return;
        return ui.registerClearSegments(() => {
            draftStartRef.current = null;
            draftEndRef.current = null;
            setDraftStartIso(null);
            setDraftEndIso(null);
            setRangeInvalid(false);
        });
    }, [ui.registerClearSegments]);

    const commitEndpoints = useCallback(
        (
            nextStart: string | null,
            nextEnd: string | null,
            details: ChangeDetails<DateInputValueChangeReason>
        ) => {
            if (nextStart && nextEnd) {
                if (nextStart > nextEnd) {
                    setRangeInvalid(true);
                    if (rangeUi.rangeValue !== null) {
                        rangeUi.setRangeIsoValue(null, {
                            reason: details.reason,
                            event: details.event
                        });
                    }
                    return;
                }
                const accepted = rangeUi.setRangeIsoValue([nextStart, nextEnd], {
                    reason: details.reason,
                    event: details.event
                });
                setRangeInvalid(!accepted);
                return;
            }

            setRangeInvalid(false);
            if (rangeUi.rangeValue !== null) {
                rangeUi.setRangeIsoValue(null, {
                    reason: details.reason,
                    event: details.event
                });
            }
        },
        [rangeUi.rangeValue, rangeUi.setRangeIsoValue]
    );

    const handleStartIsoChange = useCallback(
        (nextStart: string | null, details: ChangeDetails<DateInputValueChangeReason>) => {
            draftStartRef.current = nextStart;
            setDraftStartIso(nextStart);
            commitEndpoints(nextStart, draftEndRef.current, details);
        },
        [commitEndpoints]
    );

    const handleEndIsoChange = useCallback(
        (nextEnd: string | null, details: ChangeDetails<DateInputValueChangeReason>) => {
            draftEndRef.current = nextEnd;
            setDraftEndIso(nextEnd);
            commitEndpoints(draftStartRef.current, nextEnd, details);
        },
        [commitEndpoints]
    );

    const effectiveEndMin = useMemo(() => {
        if (draftStartIso && (!ui.min || draftStartIso > ui.min)) {
            return draftStartIso;
        }
        return ui.min;
    }, [draftStartIso, ui.min]);

    const effectiveStartMax = useMemo(() => {
        if (draftEndIso && (!ui.max || draftEndIso < ui.max)) {
            return draftEndIso;
        }
        return ui.max;
    }, [draftEndIso, ui.max]);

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

    const isEndInverted = Boolean(draftStartIso && draftEndIso && draftEndIso < draftStartIso);
    const isStartInvalid = Boolean(ui.invalid || rangeInvalid || startInputProps?.invalid);
    const isEndInvalid = Boolean(
        ui.invalid || rangeInvalid || isEndInverted || endInputProps?.invalid
    );

    return (
        <Box
            data-disabled={dataAttr(ui.disabled)}
            data-invalid={dataAttr(Boolean(ui.invalid || rangeInvalid || isEndInverted))}
            data-part="control"
            data-readonly={dataAttr(ui.readOnly)}
            data-size={typeof ui.size === "string" ? ui.size : undefined}
            data-variant={ui.variant}
            ref={attachControlRef}
            {...restControlProps}
            className={cx(className as string | undefined)}
        >
            <SegmentedDateField
                aria-label={fieldContext ? undefined : "Start date"}
                data-part="start-input"
                {...startInputProps}
                disabled={ui.disabled || startInputProps?.disabled}
                form={ui.form}
                invalid={isStartInvalid}
                locale={ui.locale}
                max={effectiveStartMax}
                min={ui.min}
                onIsoChange={handleStartIsoChange}
                onOpenCalendar={ui.openPopover}
                onRegisterClear={ui.registerClearSegments}
                onRegisterFocus={ui.registerFocusInput}
                readOnly={ui.readOnly || startInputProps?.readOnly}
                required={ui.required || startInputProps?.required}
                unavailable={ui.unavailable}
                value={startIsoExternal}
            />
            <span
                aria-hidden="true"
                data-part="separator"
            >
                {separator}
            </span>
            <SegmentedDateField
                aria-label="End date"
                data-part="end-input"
                id={`${ui.id}-end-input`}
                {...endInputProps}
                disabled={ui.disabled || endInputProps?.disabled}
                form={ui.form}
                invalid={isEndInvalid}
                locale={ui.locale}
                max={ui.max}
                min={effectiveEndMin}
                onIsoChange={handleEndIsoChange}
                onOpenCalendar={ui.openPopover}
                onRegisterClear={ui.registerClearSegments}
                readOnly={ui.readOnly || endInputProps?.readOnly}
                required={ui.required || endInputProps?.required}
                unavailable={ui.unavailable}
                value={endIsoExternal}
            />
            {resolvedClearable ? (
                <UiSdkDatePickerClear
                    aria-label="Clear range"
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
                {icon ?? <CalendarIcon aria-hidden="true" />}
            </UiSdkDatePickerTrigger>
        </Box>
    );
}

type UiSdkDatePickerContentProps = ComponentProps<typeof UiSdkDatePickerContent>;

export interface DateRangePickerPopoverProps
    extends Omit<HTMLDreamyProps<"div">, "children" | "align" | "container">,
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
export type DateRangePickerContentProps = DateRangePickerPopoverProps;

export const PopoverContent: (props: DateRangePickerPopoverProps) => React.JSX.Element =
    withContext(
        function DateRangePickerPopover(props: DateRangePickerPopoverProps) {
            const {
                children,
                container,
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
            } = props as DateRangePickerPopoverProps & { "data-slot"?: string };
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
                        renderDateRangePopoverMotion(ui.motion, popoverVariants, ui.reduceMotion)
                    }
                    side={side ?? mapped.side ?? "bottom"}
                    sideOffset={sideOffset ?? mapped.sideOffset ?? 6}
                    style={style as CSSProperties | undefined}
                >
                    {children ?? <Calendar />}
                </UiSdkDatePickerContent>
            );
        },
        "popover",
        { forwardProps: ["container"] } as never
    ) as (props: DateRangePickerPopoverProps) => React.JSX.Element;

export const Content = PopoverContent;

export const CalendarHeader = withContext(Flex, "calendarHeader");
export const CalendarTitle = withContext(Box, "calendarTitle");
export const CalendarNav = withContext(Flex, "calendarNav");
export const CalendarNavButton = withContext(Button, "calendarNavButton");
export const CalendarGrid = withContext(Box, "calendarGrid");
export const CalendarGridHeader = withContext(Box, "calendarGridHeader");
export const CalendarGridHeaderCell = withContext(Box, "calendarGridHeaderCell");
export const CalendarGridBody = withContext(Box, "calendarGridBody");
export const CalendarCell = withContext(Box, "calendarCell");
export const CalendarCellButton = withContext(Button, "calendarCellButton");

export interface DateRangePickerHeaderProps extends UiSdkPickerHeaderProps {}

export const Header: (props: DateRangePickerHeaderProps) => React.JSX.Element = withContext(
    function DateRangePickerHeader(props: DateRangePickerHeaderProps) {
        return <UiSdkPickerHeader {...props} />;
    },
    "calendarHeader"
) as (props: DateRangePickerHeaderProps) => React.JSX.Element;

export interface DateRangePickerMonthSelectProps extends PickerSelectProps {}

export function MonthSelect(props: DateRangePickerMonthSelectProps) {
    return <UiSdkPickerMonthSelect {...props} />;
}

export interface DateRangePickerYearSelectProps extends PickerSelectProps {}

export function YearSelect(props: DateRangePickerYearSelectProps) {
    return <UiSdkPickerYearSelect {...props} />;
}

export interface DateRangePickerPreviousProps
    extends Omit<IconButtonProps, "children" | "render" | "aria-label">,
        Pick<ComponentProps<typeof UiSdkCalendarPrevious>, "children" | "render"> {
    "aria-label"?: string;
}

export const Previous = withContext(function DateRangePickerPrevious(
    props: DateRangePickerPreviousProps
) {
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
    } = props as DateRangePickerPreviousProps & { "data-slot"?: string };
    const ui = useDatePickerUi();
    const resolvedSize = size ?? getInheritedButtonSize(ui.size) ?? "sm";
    const resolvedChildren = children ?? <Icon as={ChevronLeftIcon} />;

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

export interface DateRangePickerNextProps
    extends Omit<IconButtonProps, "children" | "render" | "aria-label">,
        Pick<ComponentProps<typeof UiSdkCalendarNext>, "children" | "render"> {
    "aria-label"?: string;
}

export const Next = withContext(function DateRangePickerNext(props: DateRangePickerNextProps) {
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
    } = props as DateRangePickerNextProps & { "data-slot"?: string };
    const ui = useDatePickerUi();
    const resolvedSize = size ?? getInheritedButtonSize(ui.size) ?? "sm";
    const resolvedChildren = children ?? <Icon as={ChevronRightIcon} />;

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

export interface DateRangePickerHeadingProps
    extends Omit<HTMLDreamyProps<"h2">, "children">,
        Pick<ComponentProps<typeof UiSdkCalendarHeading>, "children" | "render"> {}

export const Heading = withContext(function DateRangePickerHeading(
    props: DateRangePickerHeadingProps
) {
    const {
        className,
        style,
        "data-slot": _dataSlot,
        ...rest
    } = props as DateRangePickerHeadingProps & { "data-slot"?: string };
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkCalendarHeading
            {...(domProps as unknown as ComponentProps<typeof UiSdkCalendarHeading>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}, "calendarTitle");

export interface DateRangePickerClearProps extends Omit<ButtonProps, "children"> {
    children?: ComponentProps<typeof UiSdkDatePickerClear>["children"];
}

export function Clear(props: DateRangePickerClearProps) {
    const { children = "Clear", size, variant = "ghost", className, style, onClick, ...rest } =
        props;
    const ui = useDatePickerUi();
    const inheritedSize = size ?? getInheritedButtonSize(ui.size);
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkDatePickerClear
            className={cx(className as string | undefined, css(cssProps))}
            onClick={(event) => {
                onClick?.(event as never);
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

export interface DateRangePickerHintProps
    extends Omit<HTMLDreamyProps<"span">, "children">,
        Pick<ComponentProps<typeof UiSdkDatePickerHint>, "children" | "render"> {}

export function Hint(props: DateRangePickerHintProps) {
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

export interface DateRangePickerCalendarProps extends BoxProps {
    offset?: number;
    renderDay?: (state: CalendarDayState) => ReactNode;
    headerProps?: UiSdkPickerHeaderProps;
    showHeader?: boolean;
}

export const Calendar = withContext(function DateRangePickerCalendar(
    props: DateRangePickerCalendarProps
) {
    const { offset, renderDay, headerProps, showHeader = true, ...boxProps } = props;
    const ui = useDatePickerUi();
    const monthCount = Math.max(1, Math.floor(ui.months ?? 1) || 1);

    return (
        <Box
            data-months={monthCount > 1 ? monthCount : undefined}
            data-no-footer={dataAttr(!ui.hasFooter)}
            data-readonly={dataAttr(ui.readOnly)}
            {...boxProps}
        >
            {showHeader ? <Header {...headerProps} /> : null}
            <UiSdkPickerCalendar
                gridId={`${ui.id}-calendar-grid`}
                offset={offset}
                renderDay={renderDay}
                showSelectionIndicator={false}
            />
        </Box>
    );
}, "calendar");

export interface DateRangePickerRangePresetProps extends BoxProps {}

export const RangePreset = withContext(function DateRangePickerRangePreset(
    props: DateRangePickerRangePresetProps
) {
    const { presets } = useDateRangePickerUi();

    if (!presets) return null;

    return (
        <Box {...props}>
            {Object.values(presets).map((preset) => (
                <RangePresetButton
                    key={preset.label}
                    value={preset.value}
                >
                    {preset.label}
                </RangePresetButton>
            ))}
        </Box>
    );
}, "rangePreset");

export interface DateRangePickerRangePresetButtonProps extends Omit<ButtonProps, "value"> {
    value: DreamyDateRange;
}

export const RangePresetButton = withContext(function DateRangePickerRangePresetButton(
    props: DateRangePickerRangePresetButtonProps
) {
    const ui = useDatePickerUi();
    const { minDays, maxDays, allowUnavailable } = useDateRangePickerUi();
    const { value: dateRangeValue, disabled, size, className, style, ...restProps } = props;

    const isoPreset = useMemo(() => rangeToIsoRange(dateRangeValue), [dateRangeValue]);
    const isAllowed = isPresetRangeAllowed(dateRangeValue, {
        minDate: ui.minDate,
        maxDate: ui.maxDate,
        minDays,
        maxDays,
        unavailable: ui.unavailable,
        allowUnavailable
    });
    const [cssProps, domProps] = splitCssProps(restProps);

    if (!isoPreset) return null;

    return (
        <UiSdkDatePickerPreset
            className={cx(className as string | undefined, css(cssProps))}
            render={(presetProps, state) => (
                <Button
                    {...(presetProps as unknown as ButtonProps)}
                    {...domProps}
                    disabled={
                        disabled ??
                        (state.disabled || Boolean(ui.disabled || ui.readOnly) || !isAllowed)
                    }
                    size={size ?? "sm"}
                    type="button"
                    variant={state.selected ? "solid" : "outline"}
                />
            )}
            style={style as CSSProperties | undefined}
            value={isoPreset}
        />
    );
}, "rangePresetButton");

export const Preset = RangePresetButton;

export interface DateRangePickerFooterProps extends FlexProps {
    cancelButtonProps?: ButtonProps;
    submitButtonProps?: ButtonProps;
}

export const Footer = withContext(function DateRangePickerFooter(
    props: DateRangePickerFooterProps
) {
    const { cancelButtonProps, submitButtonProps, children, ...rest } = props;
    const { showFooter } = useDateRangePickerUi();
    const { onApply, onCancel, size, setHasFooter } = useDatePickerUi();

    useEffect(() => {
        setHasFooter(true);
        return () => {
            setHasFooter(showFooter);
        };
    }, [setHasFooter, showFooter]);

    if (!showFooter && !children) return null;

    const inheritedSize = getInheritedButtonSize(size);

    return (
        <Flex {...rest}>
            {children ?? (
                <>
                    <FooterButton
                        onClick={onCancel}
                        size={inheritedSize}
                        type="button"
                        variant="outline"
                        {...cancelButtonProps}
                    >
                        {cancelButtonProps?.children ?? "Cancel"}
                    </FooterButton>
                    <FooterButton
                        onClick={onApply}
                        size={inheritedSize}
                        type="button"
                        variant="solid"
                        {...submitButtonProps}
                    >
                        {submitButtonProps?.children ?? "Apply"}
                    </FooterButton>
                </>
            )}
        </Flex>
    );
}, "footer");

export const FooterButton = withContext(Button, "footerButton");

export interface DateRangePickerCancelButtonProps extends ButtonProps {}

export const CancelButton = withContext(function DateRangePickerCancelButton(
    props: DateRangePickerCancelButtonProps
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

export interface DateRangePickerApplyButtonProps extends ButtonProps {}

export const ApplyButton = withContext(function DateRangePickerApplyButton(
    props: DateRangePickerApplyButtonProps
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

export interface DateRangePickerAIOProps extends DateRangePickerRootProps {
    inputProps?: DateRangePickerInputProps;
    contentProps?: DateRangePickerContentProps;
    calendarProps?: DateRangePickerCalendarProps;
    footerProps?: DateRangePickerFooterProps;
}

export function AIO(props: DateRangePickerAIOProps) {
    const {
        inputProps,
        contentProps,
        calendarProps,
        footerProps,
        presets,
        showFooter,
        ...rootProps
    } = props;

    return (
        <Root
            presets={presets}
            showFooter={showFooter}
            {...rootProps}
        >
            <Input {...inputProps} />
            <Content {...contentProps}>
                {presets ? <RangePreset /> : null}
                <Calendar {...calendarProps} />
                {showFooter || footerProps ? <Footer {...footerProps} /> : null}
            </Content>
        </Root>
    );
}
