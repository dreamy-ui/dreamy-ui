import type { ChangeDetails } from "@ui-sdk/core";
import type { ReactNode } from "react";
import { assertType } from "vitest";
import type {
    HourCycle,
    TimeInputChangeOptions,
    TimeInputController,
    TimeInputGranularity,
    TimeInputOptions,
    TimeInputProps,
    TimeInputSegmentData,
    TimeInputSegmentProps,
    TimeInputSegmentState,
    TimeInputState,
    TimeInputTriggerProps,
    TimeInputValueChangeReason
} from "./index";
import { createTimeInputController } from "./index";

type ExpectTrue<T extends true> = T;
type KnownKeys<T> = keyof {
    [K in keyof T as string extends K ? never : number extends K ? never : K]: K;
};

assertType<
    ((value: string | null, details: ChangeDetails<TimeInputValueChangeReason>) => void) | undefined
>({} as TimeInputProps["onValueChange"]);
assertType<string | null | undefined>({} as TimeInputProps["value"]);
assertType<string | null | undefined>({} as TimeInputProps["defaultValue"]);
assertType<HourCycle | undefined>({} as TimeInputProps["hourCycle"]);
assertType<TimeInputGranularity | undefined>({} as TimeInputProps["granularity"]);
assertType<boolean | undefined>({} as TimeInputProps["disabled"]);
assertType<boolean | undefined>({} as TimeInputProps["readOnly"]);
assertType<boolean | undefined>({} as TimeInputProps["invalid"]);
assertType<boolean | undefined>({} as TimeInputProps["required"]);
assertType<boolean | undefined>({} as TimeInputProps["clearable"]);
assertType<TimeInputController | undefined>({} as TimeInputProps["controller"]);

const _size: TimeInputProps["size"] = "md";
const _variant: TimeInputProps["variant"] = "outline";
const _controller: TimeInputController = createTimeInputController();
const _changeOpts: TimeInputChangeOptions = { reason: "imperative" };

assertType<ReactNode | null | undefined>({} as TimeInputTriggerProps["icon"]);
assertType<ReactNode | ((state: TimeInputState) => ReactNode) | undefined>(
    {} as TimeInputTriggerProps["children"]
);

const _segmentData: TimeInputSegmentData = {
    type: "hour",
    key: "hour",
    text: "09",
    editable: true,
    empty: false,
    label: "Hour",
    value: 9,
    min: 0,
    max: 23
};

assertType<TimeInputSegmentProps>({ segment: _segmentData });
assertType<TimeInputSegmentState["empty"]>(false);
assertType<TimeInputOptions["granularity"]>("minute");

type _HasCallbackProps = ExpectTrue<
    "onValueChange" extends KnownKeys<TimeInputProps>
        ? "hourCycle" extends KnownKeys<TimeInputProps>
            ? "granularity" extends KnownKeys<TimeInputProps>
                ? true
                : false
            : false
        : false
>;

type _NoLegacyProps = ExpectTrue<
    "onChange" extends KnownKeys<TimeInputProps>
        ? false
        : "isDisabled" extends KnownKeys<TimeInputProps>
          ? false
          : "hour12" extends KnownKeys<TimeInputProps>
            ? false
            : "popoverProps" extends KnownKeys<TimeInputProps>
              ? false
              : "minuteStep" extends KnownKeys<TimeInputProps>
                ? false
                : true
>;

type _HasRecipeProps = ExpectTrue<
    "size" extends KnownKeys<TimeInputProps>
        ? "variant" extends KnownKeys<TimeInputProps>
            ? true
            : false
        : false
>;

const _callbackProps: _HasCallbackProps = true;
const _noLegacyProps: _NoLegacyProps = true;
const _recipeProps: _HasRecipeProps = true;

void (
    _callbackProps &&
    _noLegacyProps &&
    _recipeProps &&
    _size &&
    _variant &&
    _controller &&
    _changeOpts
);

assertType<TimeInputProps>({
    // @ts-expect-error invalid size
    size: "3xl"
});
