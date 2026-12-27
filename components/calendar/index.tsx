"use client";

import {
    ChevronLeftIcon,
    ChevronRightIcon,
    createContext,
    dataAttr,
    useControllableState,
    useFieldProps
} from "@dreamy-ui/react";
import type { ChangeDetails } from "@ui-sdk/core";
import {
    type CalendarAnchorChangeReason,
    type CalendarController,
    type CalendarDayState,
    type CalendarFocusedChangeReason,
    type CalendarMode,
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
    type CalendarValue as UiSdkCalendarValue,
    createCalendarController
} from "@ui-sdk/react/calendar";
import type React from "react";
import {
    type CSSProperties,
    type ComponentProps,
    type ReactNode,
    useCallback,
    useEffect,
    useId,
    useMemo,
    useState
} from "react";
import { css, cx } from "styled-system/css";
import { type HTMLDreamyProps, createStyleContext, splitCssProps } from "styled-system/jsx";
import { type CalendarVariantProps, calendar } from "styled-system/recipes";
import { Box, type BoxProps } from "../box";
import { Button, type ButtonProps } from "../button";
import {
    type DreamyDateRange,
    getTodayIso,
    isIsoDateWithinBounds,
    isoDateToJsDate,
    isoRangeToRange,
    jsDateToIsoDate,
    matchesDateMatchers,
    rangeToIsoRange
} from "../date-picker/date-adapters";
import type { WeekStartsOn } from "../date-picker/date-picker-ui-context";
import {
    type PickerSelectProps,
    UiSdkCalendarMonths,
    UiSdkPickerHeader,
    type UiSdkPickerHeaderProps,
    UiSdkPickerMonthSelect,
    UiSdkPickerYearSelect
} from "../date-picker/ui-sdk-calendar";
import { Flex, type FlexProps } from "../flex";
import { Icon } from "../icon";
import { IconButton, type IconButtonProps } from "../icon-button";

export { createCalendarController };
export type {
    CalendarAnchorChangeReason,
    CalendarController,
    CalendarDayState,
    CalendarFocusedChangeReason,
    CalendarMode,
    CalendarMonthChangeReason,
    CalendarValueChangeReason,
    CalendarWeekdayState,
    DateMatcher,
    DateMatchers,
    DreamyDateRange,
    ISOMonth,
    WeekStartsOn
};

export type CalendarSize = CalendarVariantProps["size"] | "xs" | "xl" | "2xl";
export type CalendarVariant = "outline" | "elevated" | "plain";

const { withProvider, withContext } = createStyleContext(calendar, {
    forwardVariants: ["size", "variant"]
});

function getInheritedButtonSize(size: CalendarSize | undefined): "sm" | "md" | "lg" | undefined {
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

function composeCalendarControllers(
    internalController: CalendarController,
    externalController?: CalendarController
): CalendarController {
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

type CalendarInternalValue = Date | null | Date[] | DreamyDateRange;

function convertValueToIso(
    mode: CalendarMode,
    value: CalendarInternalValue | undefined
): UiSdkCalendarValue | undefined {
    if (value === undefined) return undefined;
    if (mode === "range") {
        return rangeToIsoRange(value as DreamyDateRange | null);
    }
    if (mode === "multiple") {
        if (!Array.isArray(value)) return [];
        return value
            .map((date) => jsDateToIsoDate(date))
            .filter((iso): iso is string => iso !== null);
    }
    return jsDateToIsoDate(value as Date | null);
}

function convertIsoToValue(mode: CalendarMode, iso: UiSdkCalendarValue): CalendarInternalValue {
    if (mode === "range") {
        return Array.isArray(iso) && iso.length === 2
            ? isoRangeToRange(iso as [string, string])
            : null;
    }
    if (mode === "multiple") {
        if (!Array.isArray(iso)) return [];
        return iso.map((item) => isoDateToJsDate(item)).filter((date): date is Date => date !== null);
    }
    return typeof iso === "string" ? isoDateToJsDate(iso) : null;
}

function isCalendarValueEmpty(mode: CalendarMode, value: CalendarInternalValue): boolean {
    if (mode === "multiple") {
        return !Array.isArray(value) || value.length === 0;
    }
    if (mode === "range") {
        const range = value as DreamyDateRange | null;
        return !range?.start && !range?.end;
    }
    return value === null;
}

interface CalendarUiContextValue {
    id: string;
    mode: CalendarMode;
    value: CalendarInternalValue;
    size?: CalendarSize;
    variant?: CalendarVariant;
    minDate?: Date;
    maxDate?: Date;
    min?: string;
    max?: string;
    unavailable?: DateMatchers;
    today?: string;
    timeZone?: string;
    disabled?: boolean;
    readOnly?: boolean;
    months?: number;
    hasFooter: boolean;
    setHasFooter: React.Dispatch<React.SetStateAction<boolean>>;
    controller: CalendarController;
}

const [CalendarUiProvider, useCalendarUi] = createContext<CalendarUiContextValue>({
    strict: true,
    name: "CalendarUiContext"
});

type UiSdkForwardedCalendarOptions = Pick<
    CalendarOptions,
    | "month"
    | "defaultMonth"
    | "onMonthChange"
    | "min"
    | "max"
    | "unavailable"
    | "disabled"
    | "readOnly"
    | "deselectable"
    | "onFocusedChange"
    | "onAnchorChange"
    | "months"
    | "pageBy"
    | "locale"
    | "weekdayFormat"
    | "monthFormat"
    | "fixedWeeks"
    | "showOutsideDays"
    | "today"
    | "timeZone"
    | "minDays"
    | "maxDays"
    | "allowUnavailable"
    | "controller"
    | "debug"
>;

interface CalendarRootBaseProps
    extends Omit<BoxProps, "defaultValue" | "onChange" | "value" | "debug" | "size">,
        Omit<CalendarVariantProps, "size">,
        UiSdkForwardedCalendarOptions {
    /**
     * Visual variant of the standalone calendar surface.
     * @default "outline"
     */
    variant?: CalendarVariant;
    /**
     * Size scaling calendar width, padding, heading, and day typography.
     * @default "md"
     */
    size?: CalendarSize;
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
}

export interface SingleCalendarRootProps extends CalendarRootBaseProps {
    /**
     * Selection mode.
     * @default "single"
     */
    mode?: "single";
    /**
     * Controlled selected date.
     */
    value?: Date | null;
    /**
     * Initial selected date when uncontrolled.
     */
    defaultValue?: Date | null;
    /**
     * Runs when the selected date changes.
     */
    onValueChange?: (
        value: Date | null,
        details?: ChangeDetails<CalendarValueChangeReason>
    ) => void;
}

export interface RangeCalendarRootProps extends CalendarRootBaseProps {
    /**
     * Selection mode for picking a start and end date range.
     */
    mode: "range";
    /**
     * Controlled selected date range.
     */
    value?: DreamyDateRange | null;
    /**
     * Initial selected date range when uncontrolled.
     */
    defaultValue?: DreamyDateRange | null;
    /**
     * Runs when a complete date range is selected or cleared.
     */
    onValueChange?: (
        value: DreamyDateRange | null,
        details?: ChangeDetails<CalendarValueChangeReason>
    ) => void;
}

export interface MultipleCalendarRootProps extends CalendarRootBaseProps {
    /**
     * Selection mode for toggling multiple independent dates.
     */
    mode: "multiple";
    /**
     * Controlled list of selected dates.
     */
    value?: Date[];
    /**
     * Initial list of selected dates when uncontrolled.
     */
    defaultValue?: Date[];
    /**
     * Runs when the list of selected dates changes.
     */
    onValueChange?: (
        value: Date[],
        details?: ChangeDetails<CalendarValueChangeReason>
    ) => void;
}

export type CalendarRootProps =
    | SingleCalendarRootProps
    | RangeCalendarRootProps
    | MultipleCalendarRootProps;

function CalendarRoot(props: CalendarRootProps) {
    const {
        mode = "single",
        value: valueProp,
        defaultValue,
        onValueChange,
        month,
        defaultMonth,
        onMonthChange,
        minDate,
        maxDate,
        min,
        max,
        unavailable,
        disabled,
        readOnly,
        deselectable,
        onFocusedChange,
        onAnchorChange,
        months,
        pageBy,
        locale,
        weekStartsOn = 1,
        weekdayFormat,
        monthFormat,
        fixedWeeks,
        showOutsideDays,
        today,
        timeZone,
        minDays,
        maxDays,
        allowUnavailable,
        controller,
        debug,
        children,
        size = "md",
        variant = "outline",
        "data-slot": _dataSlot,
        ...rest
    } = props as CalendarRootBaseProps & {
        mode?: CalendarMode;
        value?: CalendarInternalValue;
        defaultValue?: CalendarInternalValue;
        onValueChange?: (
            value: CalendarInternalValue,
            details?: ChangeDetails<CalendarValueChangeReason>
        ) => void;
        "data-slot"?: string;
    };

    const id = useId();
    const fieldProps = useFieldProps({
        isDisabled: disabled,
        isReadOnly: readOnly
    });

    const resolvedDisabled = Boolean(disabled ?? fieldProps.isDisabled);
    const resolvedReadOnly = Boolean(readOnly ?? fieldProps.isReadOnly);

    const [hasFooter, setHasFooter] = useState(false);

    const internalController = useMemo(() => createCalendarController(), []);
    const compositeController = useMemo(
        () => composeCalendarControllers(internalController, controller),
        [controller, internalController]
    );

    const fallbackDefault = useMemo<CalendarInternalValue>(
        () => (mode === "multiple" ? [] : null),
        [mode]
    );

    const [value, setInternalValue] = useControllableState<CalendarInternalValue>({
        value: valueProp,
        defaultValue: defaultValue ?? fallbackDefault
    });

    const handleValueChange = useCallback(
        (next: UiSdkCalendarValue, details: ChangeDetails<CalendarValueChangeReason>) => {
            const converted = convertIsoToValue(mode, next);
            onValueChange?.(converted, details);
            if (!details.canceled) {
                setInternalValue(converted);
            }
        },
        [mode, onValueChange, setInternalValue]
    );

    const isoValue = useMemo(() => convertValueToIso(mode, valueProp), [mode, valueProp]);
    const isoDefaultValue = useMemo(
        () => convertValueToIso(mode, defaultValue),
        [defaultValue, mode]
    );
    const resolvedMin = useMemo(() => min ?? jsDateToIsoDate(minDate) ?? undefined, [min, minDate]);
    const resolvedMax = useMemo(() => max ?? jsDateToIsoDate(maxDate) ?? undefined, [max, maxDate]);
    const monthCount = Math.max(1, Math.floor(months ?? 1) || 1);

    const uiValue = useMemo<CalendarUiContextValue>(
        () => ({
            id,
            mode,
            value,
            size,
            variant,
            minDate,
            maxDate,
            min: resolvedMin,
            max: resolvedMax,
            unavailable,
            today,
            timeZone,
            disabled: resolvedDisabled,
            readOnly: resolvedReadOnly,
            months,
            hasFooter,
            setHasFooter,
            controller: internalController
        }),
        [
            hasFooter,
            id,
            internalController,
            maxDate,
            minDate,
            mode,
            months,
            resolvedDisabled,
            resolvedMax,
            resolvedMin,
            resolvedReadOnly,
            size,
            timeZone,
            today,
            unavailable,
            value,
            variant
        ]
    );

    return (
        <CalendarUiProvider value={uiValue}>
            <UiSdkCalendar
                allowUnavailable={allowUnavailable}
                controller={compositeController}
                debug={debug}
                defaultMonth={defaultMonth}
                defaultValue={isoDefaultValue}
                deselectable={deselectable}
                disabled={resolvedDisabled}
                fixedWeeks={fixedWeeks}
                locale={locale}
                max={resolvedMax}
                maxDays={maxDays}
                min={resolvedMin}
                minDays={minDays}
                mode={mode}
                month={month}
                monthFormat={monthFormat}
                months={months}
                onAnchorChange={onAnchorChange}
                onFocusedChange={onFocusedChange}
                onMonthChange={onMonthChange}
                onValueChange={handleValueChange}
                pageBy={pageBy}
                readOnly={resolvedReadOnly}
                render={
                    <Box
                        data-disabled={dataAttr(resolvedDisabled)}
                        data-mode={mode}
                        data-months={monthCount > 1 ? monthCount : undefined}
                        data-readonly={dataAttr(resolvedReadOnly)}
                        data-size={typeof size === "string" ? size : undefined}
                        data-variant={variant}
                        {...rest}
                    />
                }
                showOutsideDays={showOutsideDays}
                timeZone={timeZone}
                today={today}
                unavailable={unavailable}
                value={isoValue}
                weekStartsOn={weekStartsOn}
                weekdayFormat={weekdayFormat}
            >
                {children ?? (
                    <>
                        <Header />
                        <Grid />
                    </>
                )}
            </UiSdkCalendar>
        </CalendarUiProvider>
    );
}

/**
 * Standalone Calendar component — inline month grid supporting single, multiple, and range selection.
 *
 * @see Docs https://dreamy-ui.com/docs/components/calendar
 */
export const Root: (props: CalendarRootProps) => React.JSX.Element = withProvider(
    CalendarRoot,
    "root",
    { forwardProps: ["debug"] } as never
) as unknown as (props: CalendarRootProps) => React.JSX.Element;

export interface CalendarHeaderProps extends UiSdkPickerHeaderProps {}

export const Header = withContext(function CalendarHeader(props: CalendarHeaderProps) {
    return <UiSdkPickerHeader {...props} />;
}, "header");

export interface CalendarMonthSelectProps extends PickerSelectProps {}

export function MonthSelect(props: CalendarMonthSelectProps) {
    return <UiSdkPickerMonthSelect {...props} />;
}

export interface CalendarYearSelectProps extends PickerSelectProps {}

export function YearSelect(props: CalendarYearSelectProps) {
    return <UiSdkPickerYearSelect {...props} />;
}

export interface CalendarPreviousProps
    extends Omit<IconButtonProps, "children" | "render" | "aria-label">,
        Pick<ComponentProps<typeof UiSdkCalendarPrevious>, "children" | "render"> {
    "aria-label"?: string;
}

export const Previous = withContext(function CalendarPrevious(props: CalendarPreviousProps) {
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
    } = props as CalendarPreviousProps & { "data-slot"?: string };
    const ui = useCalendarUi();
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
}, "navButton");

export interface CalendarNextProps
    extends Omit<IconButtonProps, "children" | "render" | "aria-label">,
        Pick<ComponentProps<typeof UiSdkCalendarNext>, "children" | "render"> {
    "aria-label"?: string;
}

export const Next = withContext(function CalendarNext(props: CalendarNextProps) {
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
    } = props as CalendarNextProps & { "data-slot"?: string };
    const ui = useCalendarUi();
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
}, "navButton");

export interface CalendarHeadingProps
    extends Omit<HTMLDreamyProps<"h2">, "children" | "render">,
        Pick<ComponentProps<typeof UiSdkCalendarHeading>, "children" | "render"> {}

export const Heading = withContext(function CalendarHeading(props: CalendarHeadingProps) {
    const {
        className,
        style,
        "data-slot": _dataSlot,
        ...rest
    } = props as CalendarHeadingProps & {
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
}, "heading");

export interface CalendarGridProps extends BoxProps {
    /**
     * Month offset relative to the first displayed month (for custom multi-month layouts).
     */
    offset?: number;
    /**
     * Custom day cell renderer receiving `CalendarDayState`.
     */
    renderDay?: (state: CalendarDayState) => ReactNode;
    /**
     * Whether to render an inner indicator element inside selected days (defaults to `true` in single/multiple modes and `false` in range mode).
     */
    showSelectionIndicator?: boolean;
}

export const Grid = withContext(function CalendarGrid(props: CalendarGridProps) {
    const ui = useCalendarUi();
    const { showSelectionIndicator, ...rest } = props;

    return (
        <UiSdkCalendarMonths
            data-readonly={dataAttr(ui.readOnly)}
            gridId={`${ui.id}-calendar-grid`}
            hasFooter={ui.hasFooter}
            months={ui.months}
            showSelectionIndicator={showSelectionIndicator ?? ui.mode !== "range"}
            {...rest}
        />
    );
}, "grid", { forwardProps: ["offset"] } as never);

export interface CalendarFooterProps extends Omit<FlexProps, "direction"> {}

export const Footer = withContext(function CalendarFooter(props: CalendarFooterProps) {
    const ui = useCalendarUi();

    useEffect(() => {
        ui.setHasFooter(true);
        return () => {
            ui.setHasFooter(false);
        };
    }, [ui.setHasFooter]);

    return <Flex {...props} />;
}, "footer");

export interface CalendarTodayButtonProps extends ButtonProps {}

/**
 * Jumps the calendar to today's month and focuses today. In `"single"` mode it also selects today when selectable.
 */
export const TodayButton = withContext(function CalendarTodayButton(
    props: CalendarTodayButtonProps
) {
    const {
        children = "Today",
        disabled,
        onClick,
        size,
        variant = "outline",
        type = "button",
        ...rest
    } = props;
    const ui = useCalendarUi();

    const todayIso = getTodayIso(ui.today, ui.timeZone);
    const isTodaySelectable = useMemo(() => {
        if (!todayIso) return false;
        if (
            !isIsoDateWithinBounds(todayIso, {
                minDate: ui.minDate,
                maxDate: ui.maxDate,
                min: ui.min,
                max: ui.max
            })
        ) {
            return false;
        }
        if (matchesDateMatchers(todayIso, ui.unavailable)) return false;
        return true;
    }, [todayIso, ui.max, ui.maxDate, ui.min, ui.minDate, ui.unavailable]);

    const handlePressToday = useCallback(() => {
        if (!todayIso || ui.disabled || ui.readOnly) return;
        ui.controller.setMonth(todayIso.slice(0, 7) as ISOMonth, { reason: "imperative" });
        if (ui.mode === "single" && isTodaySelectable) {
            ui.controller.setValue(todayIso, { reason: "imperative" });
        }
        ui.controller.focus(todayIso);
    }, [isTodaySelectable, todayIso, ui.controller, ui.disabled, ui.mode, ui.readOnly]);

    const isDisabled =
        disabled ??
        (Boolean(ui.disabled || ui.readOnly) ||
            (ui.mode === "single" ? !isTodaySelectable : !todayIso));
    const inheritedSize = size ?? getInheritedButtonSize(ui.size);

    return (
        <Button
            disabled={isDisabled}
            onClick={(event, details) => {
                onClick?.(event, details);
                if (!event.defaultPrevented) {
                    handlePressToday();
                }
            }}
            size={inheritedSize}
            type={type}
            variant={variant}
            {...rest}
        >
            {children}
        </Button>
    );
}, "footerButton");

export interface CalendarClearProps extends ButtonProps {}

/**
 * Clears the current calendar selection (`null` in single/range mode, `[]` in multiple mode).
 */
export const Clear = withContext(function CalendarClear(props: CalendarClearProps) {
    const {
        children = "Clear",
        disabled,
        onClick,
        size,
        variant = "ghost",
        type = "button",
        ...rest
    } = props;
    const ui = useCalendarUi();
    const isEmpty = isCalendarValueEmpty(ui.mode, ui.value);
    const inheritedSize = size ?? getInheritedButtonSize(ui.size);

    return (
        <Button
            data-empty={dataAttr(isEmpty)}
            disabled={disabled ?? (Boolean(ui.disabled || ui.readOnly) || isEmpty)}
            onClick={(event, details) => {
                onClick?.(event, details);
                if (!event.defaultPrevented) {
                    ui.controller.setValue(ui.mode === "multiple" ? [] : null, {
                        reason: "imperative"
                    });
                }
            }}
            size={inheritedSize}
            type={type}
            variant={variant}
            {...rest}
        >
            {children}
        </Button>
    );
}, "footerButton");
