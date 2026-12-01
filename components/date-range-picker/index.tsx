"use client";

import {
    CalendarIcon,
    type PositioningProps,
    ariaAttr,
    createContext,
    dataAttr,
    useControllableState,
    useFieldContext,
    useFieldProps
} from "@dreamy-ui/react";
import type { ChangeDetails } from "@ui-sdk/core";
import {
    type CalendarAnchorChangeReason,
    type CalendarController,
    type CalendarDayState,
    type CalendarFocusedChangeReason,
    type CalendarMonthChangeReason,
    type CalendarOptions,
    type CalendarWeekdayState,
    type DateMatcher,
    type DateMatchers,
    type ISOMonth,
    Calendar as UiSdkCalendar,
    CalendarHeading as UiSdkCalendarHeading,
    CalendarNext as UiSdkCalendarNext,
    CalendarPrevious as UiSdkCalendarPrevious,
    createCalendarController
} from "@ui-sdk/react/calendar";
import dayjs from "dayjs";
import type React from "react";
import {
    type CSSProperties,
    type ComponentProps,
    type ReactNode,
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
    combineRefs,
    isPresetRangeAllowed,
    isoRangeToRange,
    jsDateToIsoDate,
    rangeToIsoRange
} from "../date-picker/date-adapters";
import {
    DatePickerUiProvider,
    type WeekStartsOn,
    useDatePickerUi
} from "../date-picker/date-picker-ui-context";
import {
    type PickerSelectProps,
    UiSdkPickerCalendar,
    UiSdkPickerHeader,
    type UiSdkPickerHeaderProps,
    UiSdkPickerMonthSelect,
    UiSdkPickerYearSelect
} from "../date-picker/ui-sdk-calendar";
import { Flex, type FlexProps } from "../flex";
import {
    Input as InputComponent,
    type InputEndAddonProps,
    type InputGroupProps,
    type InputProps
} from "../input";
import * as Popover from "../popover";

export { createCalendarController };
export type {
    CalendarAnchorChangeReason,
    CalendarController,
    CalendarDayState,
    CalendarFocusedChangeReason,
    CalendarMonthChangeReason,
    CalendarWeekdayState,
    DateMatcher,
    DateMatchers,
    DreamyDateRange,
    ISOMonth,
    WeekStartsOn
};

const { withProvider, withContext } = createStyleContext(dateRangePicker);

const HIDDEN_INPUT_STYLE: CSSProperties = {
    position: "absolute",
    width: "1px",
    height: "1px",
    margin: "-1px",
    padding: 0,
    border: 0,
    overflow: "hidden",
    clipPath: "inset(50%)",
    whiteSpace: "nowrap",
    opacity: 0,
    pointerEvents: "none"
};

function getInheritedButtonSize(
    size: DateRangePickerVariantProps["size"]
): "sm" | "md" | "lg" | undefined {
    if (typeof size === "string") {
        return size as "sm" | "md" | "lg";
    }
    if (typeof size === "object" && size && "base" in size) {
        return (size.base as "sm" | "md" | "lg" | undefined) ?? undefined;
    }
    return undefined;
}

interface DateRangePickerUiExtras {
    rangeValue: DreamyDateRange | null;
    setRangeValue: (range: DreamyDateRange | null) => void;
    showFooter: boolean;
    closeOnSelect?: boolean;
    presets?: Record<string, { label: string; value: DreamyDateRange }>;
    closePopover: () => void;
    closeOnCompleteSelection: () => void;
    minDays?: number;
    maxDays?: number;
    allowUnavailable?: boolean;
    onAnchorChange?: CalendarOptions["onAnchorChange"];
}

const [DateRangePickerUiProvider, useDateRangePickerUi] = createContext<DateRangePickerUiExtras>({
    strict: true,
    name: "DateRangePickerUiContext"
});

type PopoverOpenChangeHandler = NonNullable<Popover.PopoverProps["onOpenChange"]>;

type UiSdkForwardedRangeCalendarOptions = Pick<
    CalendarOptions,
    | "minDays"
    | "maxDays"
    | "allowUnavailable"
    | "unavailable"
    | "onAnchorChange"
    | "onFocusedChange"
    | "months"
    | "pageBy"
    | "month"
    | "defaultMonth"
    | "onMonthChange"
    | "locale"
    | "weekdayFormat"
    | "monthFormat"
    | "fixedWeeks"
    | "showOutsideDays"
    | "today"
    | "timeZone"
    | "controller"
    | "debug"
>;

type PopoverForwardedOptions = Pick<
    Popover.PopoverProps,
    "dismissible" | "onDismissAttempt" | "onOpenChangeComplete" | "presentation" | "container"
>;

export interface DateRangePickerRootProps
    extends Omit<BoxProps, "defaultValue" | "onChange" | "value" | "container" | "debug">,
        DateRangePickerVariantProps,
        UiSdkForwardedRangeCalendarOptions,
        PopoverForwardedOptions {
    value?: DreamyDateRange | null;
    defaultValue?: DreamyDateRange | null;
    onValueChange?: (range: DreamyDateRange | null) => void;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: PopoverOpenChangeHandler;
    closeOnSelect?: boolean;
    disabled?: boolean;
    readOnly?: boolean;
    required?: boolean;
    invalid?: boolean;
    name?: string;
    startName?: string;
    endName?: string;
    form?: string;
    onApply?: () => void;
    onCancel?: () => void;
    dateFormat?: string;
    placeholder?: string;
    minDate?: Date;
    maxDate?: Date;
    weekStartsOn?: WeekStartsOn;
    showFooter?: boolean;
    presets?: Record<string, { label: string; value: DreamyDateRange }>;
    positioning?: PositioningProps;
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
        name,
        startName,
        endName,
        form,
        onApply,
        onCancel,
        dateFormat = "MMM D, YYYY",
        placeholder = "Select date range",
        minDate,
        maxDate,
        minDays,
        maxDays,
        allowUnavailable,
        unavailable,
        onAnchorChange,
        onFocusedChange,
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
        reduceMotion,
        children,
        size,
        ...rest
    } = props;

    const id = useId();
    const inputRef = useRef<HTMLInputElement | null>(null);
    const hiddenStartInputRef = useRef<HTMLInputElement | null>(null);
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

    const focusCalendar = useCallback(() => {
        const grid = document.getElementById(`${id}-calendar-grid`);
        const activeCell = grid?.querySelector<HTMLElement>(
            '[role="gridcell"][tabindex="0"]'
        );
        activeCell?.focus({ preventScroll: true });
    }, [id]);

    const [value, setValue] = useControllableState<DreamyDateRange | null>({
        value: valueProp,
        defaultValue: defaultValue ?? null,
        onChange: onValueChange
    });

    const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen ?? false);
    const open = openProp ?? uncontrolledOpen;

    const closePopover = useCallback(() => {
        if (openProp === undefined) {
            setUncontrolledOpen(false);
        }
        onOpenChange?.(false, {
            reason: "imperative",
            source: "programmatic",
            cancel: () => {},
            canceled: false
        } as Parameters<PopoverOpenChangeHandler>[1]);
        queueMicrotask(() => {
            closingActionRef.current = null;
        });
    }, [onOpenChange, openProp]);

    const closeOnCompleteSelection = useCallback(() => {
        closingActionRef.current = "select";
        closePopover();
    }, [closePopover]);

    const handleOpenChange = useCallback<PopoverOpenChangeHandler>(
        (nextOpen, details) => {
            if (nextOpen) {
                closingActionRef.current = null;
            }
            if (openProp === undefined) {
                setUncontrolledOpen(nextOpen);
            }
            onOpenChange?.(nextOpen, details);
            if (!nextOpen) {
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
        [onCancel, onOpenChange, openProp]
    );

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

    useEffect(() => {
        const inputEl = hiddenStartInputRef.current;
        const formEl = inputEl?.form;
        if (!inputEl || !formEl) return;

        const handleReset = (event: Event) => {
            setTimeout(() => {
                if (event.defaultPrevented) return;
                if (valueProp !== undefined && defaultValue === undefined) return;
                setValue(defaultValue ?? null);
            }, 0);
        };

        inputEl.ownerDocument.addEventListener("reset", handleReset, true);
        return () => {
            inputEl.ownerDocument.removeEventListener("reset", handleReset, true);
        };
    }, [defaultValue, setValue, valueProp]);

    const isoRange = useMemo(() => rangeToIsoRange(value), [value]);
    const resolvedStartName = startName ?? name;
    const resolvedEndName = endName ?? name;

    const pickerUi = useMemo(
        () => ({
            id,
            value: value?.start ?? null,
            setValue: () => {},
            dateFormat,
            placeholder,
            size,
            minDate,
            maxDate,
            weekStartsOn,
            disabled: resolvedDisabled,
            readOnly: resolvedReadOnly,
            required: resolvedRequired,
            invalid: resolvedInvalid,
            hasFooter: showFooter,
            setHasFooter: () => {},
            closeOnSelect,
            onApply: handleApply,
            onCancel: handleCancel,
            focusCalendar,
            closePopover,
            inputRef,
            container,
            month,
            defaultMonth,
            onMonthChange,
            unavailable,
            onFocusedChange:
                onFocusedChange as ((date: string, details: ChangeDetails<CalendarFocusedChangeReason>) => void) | undefined,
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
            debug
        }),
        [
            closeOnSelect,
            closePopover,
            container,
            controller,
            dateFormat,
            debug,
            defaultMonth,
            fixedWeeks,
            focusCalendar,
            handleApply,
            handleCancel,
            id,
            locale,
            maxDate,
            minDate,
            month,
            monthFormat,
            months,
            onFocusedChange,
            onMonthChange,
            pageBy,
            placeholder,
            resolvedDisabled,
            resolvedInvalid,
            resolvedReadOnly,
            resolvedRequired,
            showFooter,
            showOutsideDays,
            size,
            timeZone,
            today,
            unavailable,
            value?.start,
            weekStartsOn,
            weekdayFormat
        ]
    );

    const rangeUi = useMemo(
        () => ({
            rangeValue: value,
            setRangeValue: setValue,
            showFooter,
            closeOnSelect,
            presets,
            closePopover,
            closeOnCompleteSelection,
            minDays,
            maxDays,
            allowUnavailable,
            onAnchorChange
        }),
        [
            allowUnavailable,
            closeOnCompleteSelection,
            closeOnSelect,
            closePopover,
            maxDays,
            minDays,
            onAnchorChange,
            presets,
            setValue,
            showFooter,
            value
        ]
    );

    return (
        <DatePickerUiProvider value={pickerUi}>
            <DateRangePickerUiProvider value={rangeUi}>
                <Popover.Root
                    container={container}
                    dismissible={dismissible}
                    onDismissAttempt={onDismissAttempt}
                    onOpenChange={handleOpenChange}
                    onOpenChangeComplete={onOpenChangeComplete}
                    open={open}
                    positioning={positioning}
                    presentation={presentation}
                    reduceMotion={reduceMotion}
                >
                    <Box
                        data-disabled={dataAttr(resolvedDisabled)}
                        data-invalid={dataAttr(resolvedInvalid)}
                        data-open={dataAttr(open)}
                        data-readonly={dataAttr(resolvedReadOnly)}
                        {...rest}
                    >
                        {children}
                        {resolvedStartName || resolvedEndName || form || resolvedRequired ? (
                            <>
                                <input
                                    aria-hidden="true"
                                    disabled={resolvedDisabled}
                                    form={form}
                                    name={resolvedStartName}
                                    onChange={() => {}}
                                    ref={hiddenStartInputRef}
                                    required={resolvedRequired}
                                    style={HIDDEN_INPUT_STYLE}
                                    tabIndex={-1}
                                    type="text"
                                    value={isoRange?.[0] ?? ""}
                                />
                                {resolvedEndName ? (
                                    <input
                                        aria-hidden="true"
                                        disabled={resolvedDisabled}
                                        form={form}
                                        name={resolvedEndName}
                                        onChange={() => {}}
                                        required={resolvedRequired}
                                        style={HIDDEN_INPUT_STYLE}
                                        tabIndex={-1}
                                        type="text"
                                        value={isoRange?.[1] ?? ""}
                                    />
                                ) : null}
                            </>
                        ) : null}
                    </Box>
                </Popover.Root>
            </DateRangePickerUiProvider>
        </DatePickerUiProvider>
    );
}

/**
 * Date Range Picker component — calendar popover for selecting a start and end date range.
 *
 * @see Docs https://dreamy-ui.com/docs/components/date-range-picker
 */
export const Root = withProvider(DateRangePickerRoot, "root");

export interface DateRangePickerTriggerProps extends ButtonProps {}

export const Trigger = withContext(function DateRangePickerTrigger(
    props: DateRangePickerTriggerProps
) {
    const { size: ctxSize, disabled } = useDatePickerUi();
    const size = getInheritedButtonSize(ctxSize);

    return (
        <Popover.Trigger>
            <Button
                disabled={disabled}
                size={size}
                variant="outline"
                {...props}
            />
        </Popover.Trigger>
    );
}, "trigger");

export interface DateRangePickerInputProps extends InputProps {
    inputGroupProps?: InputGroupProps;
    endAddonProps?: InputEndAddonProps;
}

export const Input = withContext(function DateRangePickerInput(props: DateRangePickerInputProps) {
    const { ref, inputGroupProps, endAddonProps, ...inputProps } = props;
    const context = useDatePickerUi();
    const { rangeValue } = useDateRangePickerUi();
    const fieldContext = useFieldContext();

    const fieldProps = useFieldProps({
        id: inputProps.id as string | undefined,
        disabled: inputProps.disabled ?? context.disabled,
        readOnly: inputProps.readOnly ?? context.readOnly,
        required: inputProps.required ?? context.required,
        isInvalid: Boolean(inputProps["aria-invalid"]) || context.invalid,
        onFocus: inputProps.onFocus,
        onBlur: inputProps.onBlur,
        "aria-describedby": inputProps["aria-describedby"]
    });

    const formattedRange =
        rangeValue?.start && rangeValue?.end
            ? `${dayjs(rangeValue.start).format(context.dateFormat)} – ${dayjs(rangeValue.end).format(context.dateFormat)}`
            : "";

    const size = getInheritedButtonSize(context.size);
    const { children: endAddonChildren, ...restEndAddonProps } = endAddonProps ?? {};

    return (
        <InputComponent.Group
            size={size}
            {...inputGroupProps}
        >
            <Popover.Trigger>
                <InputComponent
                    aria-describedby={fieldProps["aria-describedby"]}
                    aria-invalid={ariaAttr(fieldProps.isInvalid)}
                    aria-labelledby={fieldContext?.labelId}
                    aria-readonly={ariaAttr(context.readOnly)}
                    aria-required={ariaAttr(fieldProps.isRequired)}
                    cursor="pointer"
                    data-invalid={dataAttr(fieldProps.isInvalid)}
                    data-readonly={dataAttr(context.readOnly)}
                    data-required={dataAttr(fieldProps.isRequired)}
                    disabled={fieldProps.isDisabled}
                    id={fieldProps.id}
                    onBlur={fieldProps.onBlur}
                    onFocus={fieldProps.onFocus}
                    placeholder={context.placeholder}
                    readOnly
                    ref={combineRefs(ref, context.inputRef)}
                    required={fieldProps.isRequired}
                    type="text"
                    value={formattedRange}
                    {...inputProps}
                />
            </Popover.Trigger>
            <InputComponent.EndAddon {...restEndAddonProps}>
                {endAddonChildren ?? <CalendarIcon aria-hidden="true" />}
            </InputComponent.EndAddon>
        </InputComponent.Group>
    );
}, "trigger");

export interface DateRangePickerPopoverProps extends Omit<Popover.PopoverContentProps, "children"> {
    children?: ReactNode;
}
export type DateRangePickerContentProps = DateRangePickerPopoverProps;

export const PopoverContent: (props: DateRangePickerPopoverProps) => React.JSX.Element = withContext(
    function DateRangePickerPopover(
        props: DateRangePickerPopoverProps
    ) {
    const { children, onAnimationComplete, container, ...rest } = props;
    const ui = useDatePickerUi();
    const {
        rangeValue,
        setRangeValue,
        showFooter,
        closeOnSelect,
        closeOnCompleteSelection,
        minDays,
        maxDays,
        allowUnavailable,
        onAnchorChange
    } = useDateRangePickerUi();
    const isoRange = useMemo(() => rangeToIsoRange(rangeValue), [rangeValue]);
    const minIso = useMemo(() => jsDateToIsoDate(ui.minDate) ?? undefined, [ui.minDate]);
    const maxIso = useMemo(() => jsDateToIsoDate(ui.maxDate) ?? undefined, [ui.maxDate]);
    const monthCount = Math.max(1, Math.floor(ui.months ?? 1) || 1);

    return (
        <Popover.Content
            container={container ?? ui.container}
            data-months={monthCount > 1 ? monthCount : undefined}
            role="dialog"
            {...rest}
            onAnimationComplete={(definition) => {
                ui.focusCalendar();
                onAnimationComplete?.(definition);
            }}
        >
            <UiSdkCalendar
                allowUnavailable={allowUnavailable}
                controller={ui.controller}
                debug={ui.debug}
                defaultMonth={ui.defaultMonth}
                disabled={ui.disabled}
                fixedWeeks={ui.fixedWeeks}
                locale={ui.locale}
                max={maxIso}
                maxDays={maxDays}
                min={minIso}
                minDays={minDays}
                mode="range"
                month={ui.month}
                monthFormat={ui.monthFormat}
                months={ui.months}
                onAnchorChange={onAnchorChange}
                onFocusedChange={ui.onFocusedChange}
                onMonthChange={ui.onMonthChange}
                onValueChange={(next) => {
                    const mapped = Array.isArray(next)
                        ? isoRangeToRange(next as [string, string])
                        : null;
                    setRangeValue(mapped);
                    if ((closeOnSelect ?? !showFooter) && mapped?.start && mapped?.end) {
                        closeOnCompleteSelection();
                    }
                }}
                pageBy={ui.pageBy}
                readOnly={ui.readOnly}
                showOutsideDays={ui.showOutsideDays}
                timeZone={ui.timeZone}
                today={ui.today}
                unavailable={ui.unavailable}
                value={isoRange}
                weekStartsOn={ui.weekStartsOn}
                weekdayFormat={ui.weekdayFormat}
            >
                {children}
            </UiSdkCalendar>
        </Popover.Content>
    );
}, "popover", { forwardProps: ["container"] } as never) as (
    props: DateRangePickerPopoverProps
) => React.JSX.Element;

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

export function Header(props: DateRangePickerHeaderProps) {
    return (
        <CalendarHeader>
            <UiSdkPickerHeader {...props} />
        </CalendarHeader>
    );
}

export interface DateRangePickerMonthSelectProps extends PickerSelectProps {}

export function MonthSelect(props: DateRangePickerMonthSelectProps) {
    return <UiSdkPickerMonthSelect {...props} />;
}

export interface DateRangePickerYearSelectProps extends PickerSelectProps {}

export function YearSelect(props: DateRangePickerYearSelectProps) {
    return <UiSdkPickerYearSelect {...props} />;
}

export interface DateRangePickerPreviousProps
    extends Omit<HTMLDreamyProps<"button">, "children">,
        Pick<ComponentProps<typeof UiSdkCalendarPrevious>, "children" | "render"> {}

export function Previous(props: DateRangePickerPreviousProps) {
    const { className, style, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkCalendarPrevious
            {...(domProps as unknown as ComponentProps<typeof UiSdkCalendarPrevious>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}

export interface DateRangePickerNextProps
    extends Omit<HTMLDreamyProps<"button">, "children">,
        Pick<ComponentProps<typeof UiSdkCalendarNext>, "children" | "render"> {}

export function Next(props: DateRangePickerNextProps) {
    const { className, style, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkCalendarNext
            {...(domProps as unknown as ComponentProps<typeof UiSdkCalendarNext>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}

export interface DateRangePickerHeadingProps
    extends Omit<HTMLDreamyProps<"h2">, "children">,
        Pick<ComponentProps<typeof UiSdkCalendarHeading>, "children" | "render"> {}

export function Heading(props: DateRangePickerHeadingProps) {
    const { className, style, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkCalendarHeading
            {...(domProps as unknown as ComponentProps<typeof UiSdkCalendarHeading>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}

export interface DateRangePickerClearProps extends ButtonProps {}

export function Clear(props: DateRangePickerClearProps) {
    const { onClick, disabled, children = "Clear", ...rest } = props;
    const ui = useDatePickerUi();
    const { rangeValue, setRangeValue } = useDateRangePickerUi();
    const inheritedSize = getInheritedButtonSize(ui.size);
    const isEmpty = !rangeValue?.start && !rangeValue?.end;

    return (
        <Button
            data-empty={dataAttr(isEmpty)}
            data-slot="date-range-picker-clear"
            disabled={disabled ?? Boolean(ui.disabled || ui.readOnly)}
            onClick={(event, details) => {
                onClick?.(event, details);
                if (event.defaultPrevented || ui.disabled || ui.readOnly) return;
                setRangeValue(null);
                ui.inputRef?.current?.focus();
            }}
            size={inheritedSize}
            type="button"
            variant="ghost"
            {...rest}
        >
            {children}
        </Button>
    );
}

export interface DateRangePickerCalendarProps extends BoxProps {
    offset?: number;
    renderDay?: (state: CalendarDayState) => ReactNode;
    headerProps?: UiSdkPickerHeaderProps;
}

export const Calendar = withContext(function DateRangePickerCalendar(
    props: DateRangePickerCalendarProps
) {
    const { offset, renderDay, headerProps, ...boxProps } = props;
    const ui = useDatePickerUi();
    const monthCount = Math.max(1, Math.floor(ui.months ?? 1) || 1);

    return (
        <Box
            data-months={monthCount > 1 ? monthCount : undefined}
            data-readonly={dataAttr(ui.readOnly)}
            {...boxProps}
        >
            <CalendarHeader>
                <UiSdkPickerHeader {...headerProps} />
            </CalendarHeader>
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
    const {
        rangeValue,
        setRangeValue,
        showFooter,
        closeOnSelect,
        closeOnCompleteSelection,
        minDays,
        maxDays,
        allowUnavailable
    } = useDateRangePickerUi();
    const { value: dateRangeValue, onClick, disabled, ...restProps } = props;

    const isSelected = Boolean(
        rangeValue?.start &&
            rangeValue?.end &&
            dateRangeValue.start &&
            dateRangeValue.end &&
            dayjs(rangeValue.start).isSame(dayjs(dateRangeValue.start), "day") &&
            dayjs(rangeValue.end).isSame(dayjs(dateRangeValue.end), "day")
    );

    const isAllowed = isPresetRangeAllowed(dateRangeValue, {
        minDate: ui.minDate,
        maxDate: ui.maxDate,
        minDays,
        maxDays,
        unavailable: ui.unavailable,
        allowUnavailable
    });

    const isDisabled = disabled ?? (Boolean(ui.disabled || ui.readOnly) || !isAllowed);

    return (
        <Button
            aria-pressed={isSelected}
            data-selected={dataAttr(isSelected)}
            data-slot="date-range-picker-preset"
            disabled={isDisabled}
            onClick={(event, details) => {
                onClick?.(event, details);
                if (event.defaultPrevented || isDisabled) return;
                setRangeValue(dateRangeValue);
                if (
                    (closeOnSelect ?? !showFooter) &&
                    dateRangeValue.start &&
                    dateRangeValue.end
                ) {
                    closeOnCompleteSelection();
                }
            }}
            size="sm"
            type="button"
            variant={isSelected ? "solid" : "outline"}
            {...restProps}
        />
    );
}, "rangePresetButton");

export interface DateRangePickerFooterProps extends FlexProps {
    cancelButtonProps?: ButtonProps;
    submitButtonProps?: ButtonProps;
}

export const Footer = withContext(function DateRangePickerFooter(
    props: DateRangePickerFooterProps
) {
    const { cancelButtonProps, submitButtonProps, ...rest } = props;
    const { showFooter } = useDateRangePickerUi();
    const { onApply, onCancel, size } = useDatePickerUi();

    if (!showFooter) return null;

    const inheritedSize = getInheritedButtonSize(size);

    return (
        <Flex {...rest}>
            <FooterButton
                onClick={onCancel}
                size={inheritedSize}
                variant="outline"
                {...cancelButtonProps}
            >
                {cancelButtonProps?.children ?? "Cancel"}
            </FooterButton>
            <FooterButton
                onClick={onApply}
                size={inheritedSize}
                variant="solid"
                {...submitButtonProps}
            >
                {submitButtonProps?.children ?? "Apply"}
            </FooterButton>
        </Flex>
    );
}, "footer");

export const FooterButton = withContext(Button, "footerButton");
