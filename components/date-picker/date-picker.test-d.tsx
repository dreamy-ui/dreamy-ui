import type { ChangeDetails } from "@ui-sdk/core";
import { assertType } from "vitest";
import type {
    CalendarController,
    CalendarDayState,
    CalendarFocusedChangeReason,
    CalendarMonthChangeReason,
    CalendarValueChangeReason,
    CalendarWeekdayState,
    DateMatcher,
    DateMatchers,
    DatePickerAIOProps,
    DatePickerCalendarProps,
    DatePickerContentProps,
    DatePickerInputProps,
    DatePickerPresetProps,
    DatePickerRootProps,
    ISOMonth,
    WeekStartsOn
} from "./index";
import { createCalendarController } from "./index";

type ExpectTrue<T extends true> = T;
type KnownKeys<T> = keyof {
    [K in keyof T as string extends K ? never : number extends K ? never : K]: K;
};

assertType<Date | null | undefined>({} as DatePickerRootProps["value"]);
assertType<Date | null | undefined>({} as DatePickerRootProps["defaultValue"]);
assertType<((date: Date | null) => void) | undefined>({} as DatePickerRootProps["onValueChange"]);
assertType<string | undefined>({} as DatePickerRootProps["dateFormat"]);
assertType<string | undefined>({} as DatePickerRootProps["placeholder"]);
assertType<Date | undefined>({} as DatePickerRootProps["minDate"]);
assertType<Date | undefined>({} as DatePickerRootProps["maxDate"]);
assertType<WeekStartsOn | undefined>({} as DatePickerRootProps["weekStartsOn"]);
assertType<ISOMonth | undefined>({} as DatePickerRootProps["month"]);
assertType<ISOMonth | undefined>({} as DatePickerRootProps["defaultMonth"]);
assertType<
    ((month: ISOMonth, details: ChangeDetails<CalendarMonthChangeReason>) => void) | undefined
>({} as DatePickerRootProps["onMonthChange"]);
assertType<DateMatchers | undefined>({} as DatePickerRootProps["unavailable"]);
assertType<boolean | undefined>({} as DatePickerRootProps["deselectable"]);
assertType<number | undefined>({} as DatePickerRootProps["months"]);
assertType<"month" | "page" | undefined>({} as DatePickerRootProps["pageBy"]);
assertType<CalendarController | undefined>({} as DatePickerRootProps["controller"]);
assertType<boolean | undefined>({} as DatePickerRootProps["closeOnSelect"]);
assertType<boolean | undefined>({} as DatePickerRootProps["dismissible"]);
assertType<string | undefined>({} as DatePickerRootProps["name"]);
assertType<string | undefined>({} as DatePickerRootProps["form"]);
assertType<boolean | undefined>({} as DatePickerRootProps["required"]);
assertType<Date>({} as DatePickerPresetProps["value"]);

const _controller: CalendarController = createCalendarController();
const _matcher: DateMatcher = { weekday: [0, 6] };
const _size: DatePickerRootProps["size"] = "md";

type _HasValueProps = ExpectTrue<
    "value" extends KnownKeys<DatePickerRootProps>
        ? "onValueChange" extends KnownKeys<DatePickerRootProps>
            ? "open" extends KnownKeys<DatePickerRootProps>
                ? "onOpenChange" extends KnownKeys<DatePickerRootProps>
                    ? true
                    : false
                : false
            : false
        : false
>;

type _NoLegacyProps = ExpectTrue<
    "onChange" extends KnownKeys<DatePickerRootProps>
        ? false
        : "popoverProps" extends KnownKeys<DatePickerRootProps>
          ? false
          : true
>;

type _HasRecipeProps = ExpectTrue<"size" extends KnownKeys<DatePickerRootProps> ? true : false>;

type _HasInputGroupProps = ExpectTrue<
    "inputGroupProps" extends KnownKeys<DatePickerInputProps>
        ? "endAddonProps" extends KnownKeys<DatePickerInputProps>
            ? true
            : false
        : false
>;

type _HasContentProps = ExpectTrue<
    "children" extends KnownKeys<DatePickerContentProps> ? true : false
>;

type _HasAIOContentProps = ExpectTrue<
    "contentProps" extends KnownKeys<DatePickerAIOProps> ? true : false
>;

const _valueProps: _HasValueProps = true;
const _noLegacyProps: _NoLegacyProps = true;
const _recipeProps: _HasRecipeProps = true;
const _inputGroupProps: _HasInputGroupProps = true;
const _contentProps: _HasContentProps = true;
const _aioContentProps: _HasAIOContentProps = true;

void (
    _valueProps &&
    _noLegacyProps &&
    _recipeProps &&
    _size &&
    _inputGroupProps &&
    _contentProps &&
    _aioContentProps &&
    _controller &&
    _matcher
);

assertType<DatePickerRootProps>({
    value: new Date(2026, 0, 1),
    defaultValue: null,
    onValueChange: () => {},
    open: true,
    onOpenChange: () => {},
    dateFormat: "MMM D, YYYY",
    placeholder: "Select date",
    minDate: new Date(2020, 0, 1),
    maxDate: new Date(2030, 0, 1),
    weekStartsOn: 1,
    month: "2026-10",
    defaultMonth: "2026-10",
    onMonthChange: () => {},
    unavailable: [{ weekday: [0, 6] }],
    deselectable: true,
    onFocusedChange: () => {},
    months: 2,
    pageBy: "page",
    locale: "en-US",
    weekdayFormat: "short",
    monthFormat: "long",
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
    name: "due",
    form: "my-form",
    required: true,
    size: "md",
    bg: "transparent",
    color: "fg",
    p: 2,
    m: 1,
    w: "full",
    h: "auto"
});

assertType<DatePickerCalendarProps>({
    offset: 1,
    renderDay: (state: CalendarDayState) => state.label
});

assertType<CalendarWeekdayState>({
    weekday: 0,
    label: "Sun",
    name: "Sunday"
});

assertType<CalendarFocusedChangeReason>("list-navigation");
assertType<CalendarValueChangeReason>("item-press");

assertType<DatePickerInputProps>({
    placeholder: "Pick a date",
    inputGroupProps: { w: "full" },
    endAddonProps: { "aria-hidden": true }
});

assertType<DatePickerAIOProps>({
    contentProps: {},
    inputProps: {
        inputGroupProps: { w: "full" }
    }
});

assertType<DatePickerRootProps>({
    // @ts-expect-error invalid size
    size: "xl"
});

assertType<DatePickerRootProps>({
    // @ts-expect-error weekStartsOn must be 0-6
    weekStartsOn: 7
});

assertType<DatePickerRootProps>({
    // @ts-expect-error onValueChange receives Date | null, not a string
    onValueChange: (_value: string) => {}
});
