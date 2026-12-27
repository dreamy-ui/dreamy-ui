import type { ChangeDetails } from "@ui-sdk/core";
import { assertType } from "vitest";
import type {
    CalendarController,
    CalendarDayState,
    CalendarGridProps,
    CalendarMonthChangeReason,
    CalendarRootProps,
    CalendarSize,
    CalendarValueChangeReason,
    CalendarVariant,
    DateMatcher,
    DreamyDateRange,
    MultipleCalendarRootProps,
    RangeCalendarRootProps,
    SingleCalendarRootProps,
    WeekStartsOn
} from "./index";
import { createCalendarController } from "./index";

const _controller: CalendarController = createCalendarController();
const _matcher: DateMatcher = { weekday: [0, 6] };
const _size: CalendarSize = "md";
const _variant: CalendarVariant = "outline";

assertType<Date | null | undefined>({} as SingleCalendarRootProps["value"]);
assertType<Date | null | undefined>({} as SingleCalendarRootProps["defaultValue"]);
assertType<
    | ((value: Date | null, details?: ChangeDetails<CalendarValueChangeReason>) => void)
    | undefined
>({} as SingleCalendarRootProps["onValueChange"]);

assertType<DreamyDateRange | null | undefined>({} as RangeCalendarRootProps["value"]);
assertType<DreamyDateRange | null | undefined>({} as RangeCalendarRootProps["defaultValue"]);
assertType<
    | ((value: DreamyDateRange | null, details?: ChangeDetails<CalendarValueChangeReason>) => void)
    | undefined
>({} as RangeCalendarRootProps["onValueChange"]);

assertType<Date[] | undefined>({} as MultipleCalendarRootProps["value"]);
assertType<Date[] | undefined>({} as MultipleCalendarRootProps["defaultValue"]);
assertType<
    ((value: Date[], details?: ChangeDetails<CalendarValueChangeReason>) => void) | undefined
>({} as MultipleCalendarRootProps["onValueChange"]);

assertType<CalendarRootProps>({
    value: new Date(2026, 9, 16),
    defaultValue: null,
    onValueChange: (_d: Date | null) => {},
    minDate: new Date(2020, 0, 1),
    maxDate: new Date(2030, 0, 1),
    weekStartsOn: 1 as WeekStartsOn,
    month: "2026-10",
    defaultMonth: "2026-10",
    onMonthChange: (_m, _details: ChangeDetails<CalendarMonthChangeReason>) => {},
    unavailable: [_matcher],
    months: 2,
    pageBy: "page",
    locale: "en-US",
    weekdayFormat: "short",
    monthFormat: "long",
    fixedWeeks: true,
    showOutsideDays: false,
    deselectable: true,
    today: "2026-10-16",
    timeZone: "UTC",
    controller: _controller,
    size: _size,
    variant: _variant
});

assertType<CalendarRootProps>({
    mode: "range",
    value: { start: new Date(2026, 9, 12), end: new Date(2026, 9, 16) },
    onValueChange: (_r: DreamyDateRange | null) => {},
    minDays: 2,
    maxDays: 14,
    allowUnavailable: true
});

assertType<CalendarRootProps>({
    mode: "multiple",
    value: [new Date(2026, 9, 7), new Date(2026, 9, 16)],
    onValueChange: (_dates: Date[]) => {}
});

assertType<CalendarGridProps>({
    offset: 1,
    showSelectionIndicator: false,
    renderDay: (state: CalendarDayState) => state.label
});

assertType<CalendarRootProps>({
    // @ts-expect-error invalid size
    size: "3xl"
});

assertType<CalendarRootProps>({
    // @ts-expect-error invalid variant
    variant: "glass"
});

// @ts-expect-error range mode expects DreamyDateRange | null, not a single Date
assertType<CalendarRootProps>({
    mode: "range",
    value: new Date(2026, 9, 16)
});

// @ts-expect-error multiple mode expects Date[], not a single Date
assertType<CalendarRootProps>({
    mode: "multiple",
    value: new Date(2026, 9, 16)
});
