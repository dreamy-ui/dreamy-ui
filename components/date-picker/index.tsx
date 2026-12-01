"use client";

import {
    CalendarIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    type PositioningProps,
    ariaAttr,
    dataAttr,
    useControllableState,
    useFieldContext,
    useFieldProps,
    useUpdateEffect
} from "@dreamy-ui/react";
import type { ChangeDetails } from "@ui-sdk/core";
import {
    type CalendarController,
    type CalendarDayState,
    type CalendarFocusedChangeReason,
    type CalendarMonthChangeReason,
    type CalendarOptions,
    type CalendarValueChangeReason,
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
import dayjs, { type Dayjs } from "dayjs";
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
import { type HTMLDreamyProps, createStyleContext, dreamy, splitCssProps } from "styled-system/jsx";
import { type DatePickerVariantProps, datePicker } from "styled-system/recipes";
import { Box, type BoxProps } from "../box";
import { Button, type ButtonProps } from "../button";
import { Flex, type FlexProps } from "../flex";
import { Icon } from "../icon";
import { IconButton, type IconButtonProps } from "../icon-button";
import {
    Input as InputComponent,
    type InputEndAddonProps,
    type InputGroupProps,
    type InputProps
} from "../input";
import * as Popover from "../popover";
import {
    combineRefs,
    isPresetDateAllowed,
    isoDateToJsDate,
    jsDateToIsoDate,
    matchesDateMatchers
} from "./date-adapters";
import {
    DatePickerUiProvider,
    type WeekStartsOn,
    useDatePickerUi
} from "./date-picker-ui-context";
import {
    type PickerSelectProps,
    UiSdkPickerCalendar,
    UiSdkPickerMonthSelect,
    UiSdkPickerYearSelect
} from "./ui-sdk-calendar";

export { createCalendarController };
export type {
    CalendarController,
    CalendarDayState,
    CalendarFocusedChangeReason,
    CalendarMonthChangeReason,
    CalendarValueChangeReason,
    CalendarWeekdayState,
    DateMatcher,
    DateMatchers,
    ISOMonth,
    WeekStartsOn
};

const { withProvider, withContext } = createStyleContext(datePicker, { forwardVariants: ["size"] });

const DatePickerCalendarIcon = withContext(CalendarIcon, "calendarIcon");

type PopoverOpenChangeHandler = NonNullable<Popover.PopoverProps["onOpenChange"]>;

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
    size: DatePickerVariantProps["size"]
): "sm" | "md" | "lg" | undefined {
    if (typeof size === "string") {
        return size as "sm" | "md" | "lg";
    }
    if (typeof size === "object" && size && "base" in size) {
        return (size.base as "sm" | "md" | "lg" | undefined) ?? undefined;
    }
    return undefined;
}

function formatDateForInput(date: Date | null): string {
    if (!date) return "";
    return dayjs(date).format("YYYY-MM-DD");
}

function isDateWithinBounds(date: Dayjs, minDate?: Date, maxDate?: Date): boolean {
    if (minDate && date.isBefore(dayjs(minDate), "day")) return false;
    if (maxDate && date.isAfter(dayjs(maxDate), "day")) return false;
    return true;
}

type UiSdkForwardedCalendarOptions = Pick<
    CalendarOptions,
    | "month"
    | "defaultMonth"
    | "onMonthChange"
    | "unavailable"
    | "deselectable"
    | "onFocusedChange"
    | "months"
    | "pageBy"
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

export interface DatePickerRootProps
    extends Omit<BoxProps, "defaultValue" | "onChange" | "value" | "container" | "debug">,
        DatePickerVariantProps,
        UiSdkForwardedCalendarOptions,
        PopoverForwardedOptions {
    value?: Date | null;
    defaultValue?: Date | null;
    onValueChange?: (date: Date | null) => void;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: PopoverOpenChangeHandler;
    closeOnSelect?: boolean;
    disabled?: boolean;
    readOnly?: boolean;
    required?: boolean;
    invalid?: boolean;
    name?: string;
    form?: string;
    onApply?: () => void;
    onCancel?: () => void;
    dateFormat?: string;
    placeholder?: string;
    minDate?: Date;
    maxDate?: Date;
    weekStartsOn?: WeekStartsOn;
    positioning?: PositioningProps;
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
        name,
        form,
        onApply,
        onCancel,
        dateFormat = "MMM D, YYYY",
        placeholder = "Select date",
        minDate,
        maxDate,
        weekStartsOn = 1,
        month,
        defaultMonth,
        onMonthChange,
        unavailable,
        deselectable,
        onFocusedChange,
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
        reduceMotion,
        size,
        ...rest
    } = props;

    const id = useId();
    const inputRef = useRef<HTMLInputElement | null>(null);
    const hiddenInputRef = useRef<HTMLInputElement | null>(null);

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

    const [value, setValue] = useControllableState<Date | null>({
        value: valueProp,
        defaultValue: defaultValue ?? null,
        onChange: onValueChange
    });

    const [hasFooter, setHasFooter] = useState(false);
    const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen ?? false);
    const open = openProp ?? uncontrolledOpen;

    const handleOpenChange = useCallback<PopoverOpenChangeHandler>(
        (nextOpen, details) => {
            if (openProp === undefined) {
                setUncontrolledOpen(nextOpen);
            }
            onOpenChange?.(nextOpen, details);
        },
        [onOpenChange, openProp]
    );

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
    }, [onOpenChange, openProp]);

    const handleApply = useCallback(() => {
        onApply?.();
        closePopover();
    }, [closePopover, onApply]);

    const handleCancel = useCallback(() => {
        onCancel?.();
        closePopover();
    }, [closePopover, onCancel]);

    useEffect(() => {
        const inputEl = hiddenInputRef.current;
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

    const isoValue = useMemo(() => jsDateToIsoDate(value), [value]);

    const uiValue = useMemo(
        () => ({
            id,
            value,
            setValue,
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
            hasFooter,
            setHasFooter,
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
            deselectable,
            onFocusedChange,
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
            deselectable,
            fixedWeeks,
            focusCalendar,
            handleApply,
            handleCancel,
            hasFooter,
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
            setValue,
            showOutsideDays,
            size,
            timeZone,
            today,
            unavailable,
            value,
            weekStartsOn,
            weekdayFormat
        ]
    );

    return (
        <DatePickerUiProvider value={uiValue}>
            <Popover.Root
                autoFocus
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
                    {name || form || resolvedRequired ? (
                        <input
                            aria-hidden="true"
                            disabled={resolvedDisabled}
                            form={form}
                            name={name}
                            onChange={() => {}}
                            ref={hiddenInputRef}
                            required={resolvedRequired}
                            style={HIDDEN_INPUT_STYLE}
                            tabIndex={-1}
                            type="text"
                            value={isoValue ?? ""}
                        />
                    ) : null}
                </Box>
            </Popover.Root>
        </DatePickerUiProvider>
    );
}

/**
 * Date Picker component — calendar popover for selecting a single date.
 *
 * @see Docs https://dreamy-ui.com/docs/components/date-picker
 */
export const Root: (props: DatePickerRootProps) => React.JSX.Element = withProvider(
    DatePickerRoot,
    "root",
    { forwardProps: ["container", "debug"] } as never
) as (props: DatePickerRootProps) => React.JSX.Element;

export interface DatePickerTriggerProps extends ButtonProps {}

export const Trigger = withContext(function DatePickerTrigger(props: DatePickerTriggerProps) {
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

export interface DatePickerInputProps extends InputProps {
    inputGroupProps?: InputGroupProps;
    endAddonProps?: InputEndAddonProps;
}

export const Input = withContext(function DatePickerInput(props: DatePickerInputProps) {
    const { ref, inputGroupProps, endAddonProps, ...inputProps } = props;
    const ui = useDatePickerUi();
    const fieldContext = useFieldContext();

    const fieldProps = useFieldProps({
        id: inputProps.id as string | undefined,
        disabled: inputProps.disabled ?? ui.disabled,
        readOnly: inputProps.readOnly ?? ui.readOnly,
        required: inputProps.required ?? ui.required,
        isInvalid: Boolean(inputProps["aria-invalid"]) || ui.invalid,
        onFocus: inputProps.onFocus,
        onBlur: inputProps.onBlur,
        "aria-describedby": inputProps["aria-describedby"]
    });

    const formattedDate = useMemo(
        () => (ui.value ? dayjs(ui.value).format(ui.dateFormat) : ""),
        [ui.value, ui.dateFormat]
    );

    const size = getInheritedButtonSize(ui.size);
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
                    aria-readonly={ariaAttr(ui.readOnly)}
                    aria-required={ariaAttr(fieldProps.isRequired)}
                    cursor="pointer"
                    data-invalid={dataAttr(fieldProps.isInvalid)}
                    data-readonly={dataAttr(ui.readOnly)}
                    data-required={dataAttr(fieldProps.isRequired)}
                    disabled={fieldProps.isDisabled}
                    id={fieldProps.id}
                    onBlur={fieldProps.onBlur}
                    onFocus={fieldProps.onFocus}
                    placeholder={ui.placeholder}
                    readOnly
                    ref={combineRefs(ref, ui.inputRef)}
                    required={fieldProps.isRequired}
                    type="text"
                    value={formattedDate}
                    {...inputProps}
                />
            </Popover.Trigger>
            <InputComponent.EndAddon {...restEndAddonProps}>
                {endAddonChildren ?? <DatePickerCalendarIcon />}
            </InputComponent.EndAddon>
        </InputComponent.Group>
    );
}, "trigger");

export interface DatePickerContentProps extends Omit<Popover.PopoverContentProps, "children"> {
    children?: ReactNode;
}

export const Content: (props: DatePickerContentProps) => React.JSX.Element = withContext(
    function DatePickerContent(props: DatePickerContentProps) {
    const { onAnimationComplete, container, children, ...rest } = props;
    const ui = useDatePickerUi();
    const isoValue = useMemo(() => jsDateToIsoDate(ui.value), [ui.value]);
    const minIso = useMemo(() => jsDateToIsoDate(ui.minDate) ?? undefined, [ui.minDate]);
    const maxIso = useMemo(() => jsDateToIsoDate(ui.maxDate) ?? undefined, [ui.maxDate]);
    const monthCount = Math.max(1, Math.floor(ui.months ?? 1) || 1);

    return (
        <Popover.Content
            container={container ?? ui.container}
            data-months={monthCount > 1 ? monthCount : undefined}
            {...rest}
            onAnimationComplete={(definition) => {
                ui.focusCalendar();
                onAnimationComplete?.(definition);
            }}
        >
            <UiSdkCalendar
                controller={ui.controller}
                debug={ui.debug}
                defaultMonth={ui.defaultMonth}
                deselectable={ui.deselectable}
                disabled={ui.disabled}
                fixedWeeks={ui.fixedWeeks}
                locale={ui.locale}
                max={maxIso}
                min={minIso}
                mode="single"
                month={ui.month}
                monthFormat={ui.monthFormat}
                months={ui.months}
                onFocusedChange={
                    ui.onFocusedChange as ((date: string, details: ChangeDetails<CalendarFocusedChangeReason>) => void) | undefined
                }
                onMonthChange={ui.onMonthChange}
                onValueChange={(next) => {
                    const nextDate = typeof next === "string" ? isoDateToJsDate(next) : null;
                    ui.setValue(nextDate);
                    if ((ui.closeOnSelect ?? !ui.hasFooter) && nextDate) {
                        ui.closePopover();
                    }
                }}
                pageBy={ui.pageBy}
                readOnly={ui.readOnly}
                showOutsideDays={ui.showOutsideDays}
                timeZone={ui.timeZone}
                today={ui.today}
                unavailable={ui.unavailable}
                value={isoValue}
                weekStartsOn={ui.weekStartsOn}
                weekdayFormat={ui.weekdayFormat}
            >
                {children}
            </UiSdkCalendar>
        </Popover.Content>
    );
}, "popover", { forwardProps: ["container"] } as never) as (
    props: DatePickerContentProps
) => React.JSX.Element;

export interface DatePickerControlProps extends FlexProps {}

export const Control = withContext(function DatePickerControl(props: DatePickerControlProps) {
    return <Flex {...props} />;
}, "control");

export interface DatePickerDateInputProps extends InputProps {}

export function DateInput(props: DatePickerDateInputProps) {
    const { onBlur, onKeyDown, onValueChange, size, ...rest } = props;
    const context = useDatePickerUi();
    const minValue = useMemo(
        () => formatDateForInput(context.minDate ?? null),
        [context.minDate]
    );
    const maxValue = useMemo(
        () => formatDateForInput(context.maxDate ?? null),
        [context.maxDate]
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
            const nextDate = dayjs(nextValue);
            const nextIso = nextDate.isValid() ? jsDateToIsoDate(nextDate.toDate()) : null;
            if (
                !nextDate.isValid() ||
                !isDateWithinBounds(nextDate, context.minDate, context.maxDate) ||
                matchesDateMatchers(nextIso, context.unavailable)
            ) {
                return;
            }
            context.setValue(nextDate.toDate());
            setInputValue(nextValue);
        },
        [context]
    );

    useUpdateEffect(() => {
        setInputValue(formatDateForInput(context.value));
    }, [context.value]);

    const inheritedSize = size ?? getInheritedButtonSize(context.size);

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
            size={inheritedSize}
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
        const today = dayjs();
        const todayIso = jsDateToIsoDate(today.toDate());
        if (
            !isDateWithinBounds(today, context.minDate, context.maxDate) ||
            matchesDateMatchers(todayIso, context.unavailable)
        ) {
            return;
        }
        context.setValue(today.toDate());
    }, [context]);

    const isTodayDisabled = useMemo(() => {
        const now = dayjs();
        const nowIso = jsDateToIsoDate(now.toDate());
        return (
            Boolean(context.disabled || context.readOnly) ||
            !isDateWithinBounds(now, context.minDate, context.maxDate) ||
            matchesDateMatchers(nowIso, context.unavailable)
        );
    }, [context.disabled, context.maxDate, context.minDate, context.readOnly, context.unavailable]);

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

export interface DatePickerHeaderProps extends Omit<FlexProps, "direction"> {}

export const Header = withContext(function DatePickerHeader(props: DatePickerHeaderProps) {
    return <Flex {...props} />;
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
        ...rest
    } = props;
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
        ...rest
    } = props;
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

export interface DatePickerHeadingProps
    extends Omit<HTMLDreamyProps<"h2">, "children">,
        Pick<ComponentProps<typeof UiSdkCalendarHeading>, "children" | "render"> {}

export const Heading = withContext(function DatePickerHeading(props: DatePickerHeadingProps) {
    const { className, style, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkCalendarHeading
            {...(domProps as unknown as ComponentProps<typeof UiSdkCalendarHeading>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}, "calendarTitle");

export interface DatePickerClearProps extends ButtonProps {}

export function Clear(props: DatePickerClearProps) {
    const { onClick, disabled, children = "Clear", ...rest } = props;
    const ui = useDatePickerUi();
    const inheritedSize = getInheritedButtonSize(ui.size);
    const isEmpty = ui.value === null;

    return (
        <Button
            data-empty={dataAttr(isEmpty)}
            data-slot="date-picker-clear"
            disabled={disabled ?? Boolean(ui.disabled || ui.readOnly)}
            onClick={(event, details) => {
                onClick?.(event, details);
                if (event.defaultPrevented || ui.disabled || ui.readOnly) return;
                ui.setValue(null);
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

export interface DatePickerPresetProps extends Omit<ButtonProps, "value"> {
    value: Date;
}

export function Preset(props: DatePickerPresetProps) {
    const { value: presetValue, onClick, disabled, ...rest } = props;
    const ui = useDatePickerUi();
    const inheritedSize = getInheritedButtonSize(ui.size);

    const isSelected = Boolean(ui.value && dayjs(ui.value).isSame(dayjs(presetValue), "day"));
    const isAllowed = isPresetDateAllowed(presetValue, {
        minDate: ui.minDate,
        maxDate: ui.maxDate,
        unavailable: ui.unavailable
    });

    return (
        <Button
            aria-pressed={isSelected}
            data-selected={dataAttr(isSelected)}
            data-slot="date-picker-preset"
            disabled={disabled ?? (Boolean(ui.disabled || ui.readOnly) || !isAllowed)}
            onClick={(event, details) => {
                onClick?.(event, details);
                if (event.defaultPrevented || ui.disabled || ui.readOnly || !isAllowed) return;
                ui.setValue(presetValue);
                if (ui.closeOnSelect ?? !ui.hasFooter) {
                    ui.closePopover();
                }
            }}
            size={inheritedSize}
            type="button"
            variant={isSelected ? "solid" : "outline"}
            {...rest}
        />
    );
}

export interface DatePickerCalendarProps extends BoxProps {
    offset?: number;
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
}, "calendar");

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
    inputProps?: DatePickerInputProps;
    contentProps?: DatePickerContentProps;
    headerProps?: DatePickerHeaderProps;
    calendarProps?: DatePickerCalendarProps;
    footerProps?: DatePickerFooterProps;
    dateInputProps?: DatePickerDateInputProps;
    todayButtonProps?: DatePickerTodayButtonProps;
    cancelButtonProps?: DatePickerCancelButtonProps;
    applyButtonProps?: DatePickerApplyButtonProps;
    previousButtonProps?: DatePickerPreviousProps;
    nextButtonProps?: DatePickerNextProps;
}

export function AIO(props: DatePickerAIOProps) {
    const {
        inputProps,
        contentProps,
        headerProps,
        calendarProps,
        footerProps,
        dateInputProps,
        todayButtonProps,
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
                    <Previous {...previousButtonProps} />
                    <Heading />
                    <Next {...nextButtonProps} />
                </Header>
                <Control>
                    <DateInput {...dateInputProps} />
                    <TodayButton {...todayButtonProps}>
                        {todayButtonProps?.children ?? "Today"}
                    </TodayButton>
                </Control>
                <Calendar {...calendarProps} />
                <Footer {...footerProps}>
                    <CancelButton {...cancelButtonProps}>
                        {cancelButtonProps?.children ?? "Cancel"}
                    </CancelButton>
                    <ApplyButton {...applyButtonProps}>
                        {applyButtonProps?.children ?? "Apply"}
                    </ApplyButton>
                </Footer>
            </Content>
        </Root>
    );
}
