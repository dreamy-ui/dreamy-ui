import type { ChangeDetails } from "@ui-sdk/core";
import { assertType } from "vitest";
import type {
    RatingChangeOptions,
    RatingController,
    RatingIconProps,
    RatingItemProps,
    RatingItemState,
    RatingProps,
    RatingRootProps,
    RatingState,
    RatingValueChangeReason
} from "./index";

type ExpectTrue<T extends true> = T;
type KnownKeys<T> = keyof {
    [K in keyof T as string extends K ? never : number extends K ? never : K]: K;
};

assertType<number | null | undefined>({} as RatingRootProps["value"]);
assertType<number | null | undefined>({} as RatingRootProps["defaultValue"]);
assertType<
    ((value: number | null, details: ChangeDetails<RatingValueChangeReason>) => void) | undefined
>({} as RatingRootProps["onValueChange"]);
assertType<number | undefined>({} as RatingRootProps["max"]);
assertType<number | undefined>({} as RatingRootProps["step"]);
assertType<boolean | undefined>({} as RatingRootProps["deselectable"]);
assertType<boolean | undefined>({} as RatingRootProps["disabled"]);
assertType<boolean | undefined>({} as RatingRootProps["readOnly"]);
assertType<boolean | undefined>({} as RatingRootProps["required"]);
assertType<boolean | undefined>({} as RatingRootProps["previewOnHover"]);

type _HasCoreProps = ExpectTrue<
    "value" extends KnownKeys<RatingRootProps>
        ? "defaultValue" extends KnownKeys<RatingRootProps>
            ? "onValueChange" extends KnownKeys<RatingRootProps>
                ? "step" extends KnownKeys<RatingRootProps>
                    ? "deselectable" extends KnownKeys<RatingRootProps>
                        ? "disabled" extends KnownKeys<RatingRootProps>
                            ? "readOnly" extends KnownKeys<RatingRootProps>
                                ? "required" extends KnownKeys<RatingRootProps>
                                    ? true
                                    : false
                                : false
                            : false
                        : false
                    : false
                : false
            : false
        : false
>;

type _NoLegacyProps = ExpectTrue<
    "isDisabled" extends KnownKeys<RatingRootProps>
        ? false
        : "isReadOnly" extends KnownKeys<RatingRootProps>
          ? false
          : "isRequired" extends KnownKeys<RatingRootProps>
            ? false
            : "allowClear" extends KnownKeys<RatingRootProps>
              ? false
              : true
>;

const _coreProps: _HasCoreProps = true;
const _noLegacyProps: _NoLegacyProps = true;
void (_coreProps && _noLegacyProps);

assertType<RatingProps>({
    defaultValue: 3.5,
    max: 5,
    step: 0.5,
    deselectable: true,
    controller: {} as RatingController,
    getValueLabel: (value, max) => `${value} / ${max}`,
    render: (props, state: RatingState) => (
        <div
            {...props}
            data-val={state.value ?? 0}
        />
    )
});

assertType<RatingItemProps>({
    children: (state: RatingItemState) => <span>{state.fill}</span>,
    render: (props, state) => (
        <span
            {...props}
            data-checked={state.checked}
        />
    )
});

assertType<RatingIconProps>({
    children: <svg />
});

type _RatingExtras = RatingChangeOptions | RatingItemState;
void (undefined as unknown as _RatingExtras);
