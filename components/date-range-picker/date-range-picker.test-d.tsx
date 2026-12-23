import type { ChangeDetails } from "@ui-sdk/core";
import { assertType } from "vitest";
import type {
    CalendarController,
    CalendarDayState,
    CalendarMonthChangeReason,
    DateMatcher,
    DateMatchers,
    DatePickerController,
    DatePickerValueChangeReason,
    DateRangePickerCalendarProps,
    DateRangePickerContentProps,
    DateRangePickerInputProps,
    DateRangePickerRootProps,
    DreamyDateRange,
    ISOMonth,
    WeekStartsOn
} from "./index";
import { createCalendarController, createDatePickerController } from "./index";

type ExpectTrue<T extends true> = T;
type KnownKeys<T> = keyof {
    [K in keyof T as string extends K ? never : number extends K ? never : K]: K;
};

interface DateRange {
    start: Date | null;
    end: Date | null;
}

assertType<DateRange | null | undefined>({} as DateRangePickerRootProps["value"]);
assertType<DreamyDateRange | null | undefined>({} as DateRangePickerRootProps["value"]);
assertType<DateRange | null | undefined>({} as DateRangePickerRootProps["defaultValue"]);
assertType<((range: DateRange | null) => void) | undefined>(
    {} as DateRangePickerRootProps["onValueChange"]
);
assertType<
    | ((range: DateRange | null, details?: ChangeDetails<DatePickerValueChangeReason>) => void)
    | undefined
>({} as DateRangePickerRootProps["onValueChange"]);
assertType<string | undefined>({} as DateRangePickerRootProps["startPlaceholder"]);
assertType<string | undefined>({} as DateRangePickerRootProps["endPlaceholder"]);
assertType<Date | undefined>({} as DateRangePickerRootProps["minDate"]);
assertType<Date | undefined>({} as DateRangePickerRootProps["maxDate"]);
assertType<boolean | undefined>({} as DateRangePickerRootProps["showFooter"]);
assertType<boolean | undefined>({} as DateRangePickerRootProps["clearable"]);
assertType<number | undefined>({} as DateRangePickerRootProps["minDays"]);
assertType<number | undefined>({} as DateRangePickerRootProps["maxDays"]);
assertType<boolean | undefined>({} as DateRangePickerRootProps["allowUnavailable"]);
assertType<DateMatchers | undefined>({} as DateRangePickerRootProps["unavailable"]);
assertType<ISOMonth | undefined>({} as DateRangePickerRootProps["month"]);
assertType<ISOMonth | undefined>({} as DateRangePickerRootProps["defaultMonth"]);
assertType<
    | ((
          month: ISOMonth,
          details: ChangeDetails<
              DateRangePickerRootProps["onMonthChange"] extends
                  | ((m: ISOMonth, d: ChangeDetails<infer R>) => void)
                  | undefined
                  ? R
                  : never
          >
      ) => void)
    | undefined
>({} as DateRangePickerRootProps["onMonthChange"]);
assertType<WeekStartsOn | undefined>({} as DateRangePickerRootProps["weekStartsOn"]);
assertType<DatePickerController | CalendarController | undefined>(
    {} as DateRangePickerRootProps["controller"]
);
assertType<string | undefined>({} as DateRangePickerRootProps["startName"]);
assertType<string | undefined>({} as DateRangePickerRootProps["endName"]);

const _controller: DatePickerController = createDatePickerController();
const _calController: CalendarController = createCalendarController();
const _matcher: DateMatcher = { from: "2026-10-10", to: "2026-10-12" };
const _size: DateRangePickerRootProps["size"] = "md";
const _variant: DateRangePickerRootProps["variant"] = "outline";

type _HasValueProps = ExpectTrue<
    "value" extends KnownKeys<DateRangePickerRootProps>
        ? "onValueChange" extends KnownKeys<DateRangePickerRootProps>
            ? "showFooter" extends KnownKeys<DateRangePickerRootProps>
                ? "presets" extends KnownKeys<DateRangePickerRootProps>
                    ? true
                    : false
                : false
            : false
        : false
>;

type _NoLegacyProps = ExpectTrue<
    "onChange" extends KnownKeys<DateRangePickerRootProps>
        ? false
        : "popoverProps" extends KnownKeys<DateRangePickerRootProps>
          ? false
          : true
>;

type _HasRecipeProps = ExpectTrue<
    "size" extends KnownKeys<DateRangePickerRootProps>
        ? "variant" extends KnownKeys<DateRangePickerRootProps>
            ? true
            : false
        : false
>;

type _HasInputControlProps = ExpectTrue<
    "clearable" extends KnownKeys<DateRangePickerInputProps>
        ? "startInputProps" extends KnownKeys<DateRangePickerInputProps>
            ? "endInputProps" extends KnownKeys<DateRangePickerInputProps>
                ? "triggerProps" extends KnownKeys<DateRangePickerInputProps>
                    ? true
                    : false
                : false
            : false
        : false
>;

const _valueProps: _HasValueProps = true;
const _noLegacyProps: _NoLegacyProps = true;
const _recipeProps: _HasRecipeProps = true;
const _inputControlProps: _HasInputControlProps = true;

assertType<DateRangePickerInputProps>({
    clearable: true,
    startInputProps: { "aria-label": "Check in" },
    endInputProps: { "aria-label": "Check out" }
});

void (
    _valueProps &&
    _noLegacyProps &&
    _recipeProps &&
    _size &&
    _variant &&
    _inputControlProps &&
    _controller &&
    _calController &&
    _matcher
);

assertType<DateRangePickerRootProps>({
    value: { start: new Date(2026, 0, 1), end: new Date(2026, 0, 7) },
    defaultValue: null,
    onValueChange: () => {},
    open: true,
    onOpenChange: () => {},
    startPlaceholder: "Check in",
    endPlaceholder: "Check out",
    minDate: new Date(2020, 0, 1),
    maxDate: new Date(2030, 0, 1),
    minDays: 2,
    maxDays: 14,
    allowUnavailable: true,
    unavailable: [{ weekday: [0, 6] }],
    months: 2,
    pageBy: "page",
    month: "2026-10",
    defaultMonth: "2026-10",
    onMonthChange: () => {},
    locale: "en-US",
    weekdayFormat: "short",
    monthFormat: "short",
    fixedWeeks: true,
    showOutsideDays: false,
    today: "2026-10-16",
    timeZone: "UTC",
    controller: _controller,
    debug: false,
    closeOnSelect: false,
    dismissible: true,
    onDismissAttempt: () => {},
    onOpenChangeComplete: () => {},
    presentation: "popover",
    container: null,
    name: "dates",
    startName: "start",
    endName: "end",
    form: "booking-form",
    required: true,
    clearable: true,
    showFooter: true,
    size: "md",
    variant: "outline",
    bg: "transparent",
    color: "fg",
    p: 2,
    m: 1,
    w: "full",
    h: "auto"
});

assertType<DateRangePickerContentProps>({});
assertType<DateRangePickerCalendarProps>({
    offset: 1,
    renderDay: (state: CalendarDayState) => state.label
});
assertType<CalendarMonthChangeReason>("next-press");

assertType<DateRangePickerRootProps>({
    // @ts-expect-error invalid size
    size: "3xl"
});

assertType<DateRangePickerRootProps>({
    // @ts-expect-error showFooter must be boolean
    showFooter: "yes"
});

assertType<DateRangePickerRootProps>({
    // @ts-expect-error onValueChange receives a range, not a single Date
    onValueChange: (_value: Date) => {}
});
