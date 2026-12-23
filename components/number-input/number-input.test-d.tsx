import type { ChangeDetails } from "@ui-sdk/core";
import { assertType } from "vitest";
import type {
    NumberInputChangeOptions,
    NumberInputControlProps,
    NumberInputController,
    NumberInputDecrementProps,
    NumberInputGroupProps,
    NumberInputIncrementProps,
    NumberInputOptions,
    NumberInputProps,
    NumberInputScrubAreaComponentProps,
    NumberInputScrubAreaCursorProps,
    NumberInputValueChangeReason
} from "./index";
import { createNumberInputController } from "./index";

type ExpectTrue<T extends true> = T;
type KnownKeys<T> = keyof {
    [K in keyof T as string extends K ? never : number extends K ? never : K]: K;
};

assertType<number | null | undefined>({} as NumberInputProps["value"]);
assertType<number | null | undefined>({} as NumberInputProps["defaultValue"]);
assertType<
    ((value: number | null, details: ChangeDetails<NumberInputValueChangeReason>) => void) | undefined
>({} as NumberInputProps["onValueChange"]);
assertType<number | undefined>({} as NumberInputProps["min"]);
assertType<number | undefined>({} as NumberInputProps["max"]);
assertType<number | undefined>({} as NumberInputProps["step"]);
assertType<number | undefined>({} as NumberInputProps["largeStep"]);
assertType<number | undefined>({} as NumberInputProps["smallStep"]);
assertType<Intl.NumberFormatOptions | undefined>({} as NumberInputProps["format"]);
assertType<string | undefined>({} as NumberInputProps["locale"]);
assertType<boolean | undefined>({} as NumberInputProps["wheel"]);
assertType<boolean | undefined>({} as NumberInputProps["disabled"]);
assertType<boolean | undefined>({} as NumberInputProps["readOnly"]);
assertType<boolean | undefined>({} as NumberInputProps["required"]);
assertType<boolean | undefined>({} as NumberInputProps["invalid"]);
assertType<NumberInputController | undefined>({} as NumberInputProps["controller"]);

const _controller: NumberInputController = createNumberInputController();
const _changeOpts: NumberInputChangeOptions = { reason: "imperative" };
const _options: NumberInputOptions = { min: 0, max: 100, step: 5 };

assertType<NumberInputGroupProps>({});
assertType<NumberInputControlProps>({ placeholder: "0" });
assertType<NumberInputDecrementProps>({ disabled: true });
assertType<NumberInputIncrementProps>({ disabled: false });
assertType<NumberInputScrubAreaComponentProps>({ orientation: "horizontal", pixelsPerStep: 4 });
assertType<NumberInputScrubAreaCursorProps>({});

type _NoLegacyProps = ExpectTrue<
    "isDisabled" extends KnownKeys<NumberInputProps>
        ? false
        : "isReadOnly" extends KnownKeys<NumberInputProps>
          ? false
          : "isRequired" extends KnownKeys<NumberInputProps>
            ? false
            : "isInvalid" extends KnownKeys<NumberInputProps>
              ? false
              : "onChange" extends KnownKeys<NumberInputProps>
                ? false
                : true
>;

const _noLegacyProps: _NoLegacyProps = true;
void (_controller && _changeOpts && _options && _noLegacyProps);

assertType<NumberInputProps>({
    // @ts-expect-error legacy isDisabled prop must not be accepted
    isDisabled: true
});

assertType<NumberInputProps>({
    // @ts-expect-error legacy isReadOnly prop must not be accepted
    isReadOnly: true
});

assertType<NumberInputProps>({
    // @ts-expect-error legacy isRequired prop must not be accepted
    isRequired: true
});

assertType<NumberInputProps>({
    // @ts-expect-error legacy isInvalid prop must not be accepted
    isInvalid: true
});

assertType<NumberInputProps>({
    // @ts-expect-error invalid variant
    variant: "solid"
});

assertType<NumberInputProps>({
    // @ts-expect-error invalid size
    size: "3xl"
});
