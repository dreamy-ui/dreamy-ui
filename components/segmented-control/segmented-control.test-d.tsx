import type { ChangeDetails } from "@ui-sdk/core";
import { assertType } from "vitest";
import type {
    SegmentedControlChangeOptions,
    SegmentedControlController,
    SegmentedControlDirection,
    SegmentedControlIndicatorProps,
    SegmentedControlIndicatorState,
    SegmentedControlItemProps,
    SegmentedControlItemState,
    SegmentedControlOrientation,
    SegmentedControlProps,
    SegmentedControlRootProps,
    SegmentedControlState,
    SegmentedControlValueChangeReason
} from "./index";

type ExpectTrue<T extends true> = T;
type KnownKeys<T> = keyof {
    [K in keyof T as string extends K ? never : number extends K ? never : K]: K;
};

type View = "list" | "grid" | "board";

assertType<View | null | undefined>({} as SegmentedControlRootProps<View>["value"]);
assertType<View | null | undefined>({} as SegmentedControlRootProps<View>["defaultValue"]);
assertType<
    | ((value: View | null, details: ChangeDetails<SegmentedControlValueChangeReason>) => void)
    | undefined
>({} as SegmentedControlRootProps<View>["onValueChange"]);
assertType<SegmentedControlOrientation | undefined>(
    {} as SegmentedControlRootProps<View>["orientation"]
);
assertType<boolean | undefined>({} as SegmentedControlRootProps<View>["disabled"]);
assertType<boolean | undefined>({} as SegmentedControlRootProps<View>["readOnly"]);
assertType<boolean | undefined>({} as SegmentedControlRootProps<View>["required"]);
assertType<boolean | undefined>({} as SegmentedControlItemProps["disabled"]);
assertType<boolean | undefined>({} as SegmentedControlIndicatorProps["followHover"]);

type _HasCoreProps = ExpectTrue<
    "value" extends KnownKeys<SegmentedControlRootProps>
        ? "defaultValue" extends KnownKeys<SegmentedControlRootProps>
            ? "onValueChange" extends KnownKeys<SegmentedControlRootProps>
                ? "orientation" extends KnownKeys<SegmentedControlRootProps>
                    ? "loop" extends KnownKeys<SegmentedControlRootProps>
                        ? "disabled" extends KnownKeys<SegmentedControlRootProps>
                            ? "readOnly" extends KnownKeys<SegmentedControlRootProps>
                                ? "required" extends KnownKeys<SegmentedControlRootProps>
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
    "isDisabled" extends KnownKeys<SegmentedControlRootProps>
        ? false
        : "isReadOnly" extends KnownKeys<SegmentedControlRootProps>
          ? false
          : "isRequired" extends KnownKeys<SegmentedControlRootProps>
            ? false
            : "isDisabled" extends KnownKeys<SegmentedControlItemProps>
              ? false
              : true
>;

const _coreProps: _HasCoreProps = true;
const _noLegacyProps: _NoLegacyProps = true;
void (_coreProps && _noLegacyProps);

assertType<SegmentedControlProps<View>>({
    defaultValue: "list",
    orientation: "vertical",
    controller: {} as SegmentedControlController<View>,
    render: (props, state: SegmentedControlState) => (
        <div
            {...props}
            data-orientation={state.orientation}
        />
    )
});

assertType<SegmentedControlItemProps>({
    value: "list",
    disabled: false,
    children: (state: SegmentedControlItemState) => (state.checked ? "On" : "Off"),
    render: (props, state) => (
        <button
            {...props}
            data-checked={state.checked}
        />
    )
});

assertType<SegmentedControlIndicatorProps>({
    followHover: true,
    render: (props, state: SegmentedControlIndicatorState) => (
        <span
            {...props}
            data-direction={state.direction}
        />
    )
});

type _Extras = SegmentedControlChangeOptions | SegmentedControlDirection;
void (undefined as unknown as _Extras);
