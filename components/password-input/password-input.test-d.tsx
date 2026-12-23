import type { ChangeDetails } from "@ui-sdk/core";
import { assertType } from "vitest";
import type {
    InputValueChangeReason,
    PasswordInputControlProps,
    PasswordInputController,
    PasswordInputOptions,
    PasswordInputProps,
    PasswordInputToggleProps,
    PasswordInputVisibleChangeReason
} from "./index";
import { createPasswordInputController } from "./index";

type ExpectTrue<T extends true> = T;
type KnownKeys<T> = keyof {
    [K in keyof T as string extends K ? never : number extends K ? never : K]: K;
};

assertType<string | undefined>({} as PasswordInputProps["value"]);
assertType<string | undefined>({} as PasswordInputProps["defaultValue"]);
assertType<
    ((value: string, details: ChangeDetails<InputValueChangeReason>) => void) | undefined
>({} as PasswordInputProps["onValueChange"]);
assertType<boolean | undefined>({} as PasswordInputProps["visible"]);
assertType<boolean | undefined>({} as PasswordInputProps["defaultVisible"]);
assertType<
    ((visible: boolean, details: ChangeDetails<PasswordInputVisibleChangeReason>) => void) | undefined
>({} as PasswordInputProps["onVisibleChange"]);
assertType<boolean | undefined>({} as PasswordInputProps["disabled"]);
assertType<boolean | undefined>({} as PasswordInputProps["readOnly"]);
assertType<boolean | undefined>({} as PasswordInputProps["required"]);
assertType<boolean | undefined>({} as PasswordInputProps["invalid"]);
assertType<PasswordInputController | undefined>({} as PasswordInputProps["controller"]);

const _controller: PasswordInputController = createPasswordInputController();
const _options: PasswordInputOptions = { autoComplete: "new-password", required: true };

assertType<PasswordInputControlProps>({ placeholder: "Enter password" });
assertType<PasswordInputToggleProps>({ "aria-label": "Show password" });

type _NoLegacyProps = ExpectTrue<
    "isDisabled" extends KnownKeys<PasswordInputProps>
        ? false
        : "isReadOnly" extends KnownKeys<PasswordInputProps>
          ? false
          : "isRequired" extends KnownKeys<PasswordInputProps>
            ? false
            : "isInvalid" extends KnownKeys<PasswordInputProps>
              ? false
              : "onChange" extends KnownKeys<PasswordInputProps>
                ? false
                : true
>;

const _noLegacyProps: _NoLegacyProps = true;
void (_controller && _options && _noLegacyProps);

assertType<PasswordInputProps>({
    // @ts-expect-error legacy isDisabled prop must not be accepted
    isDisabled: true
});

assertType<PasswordInputProps>({
    // @ts-expect-error legacy isReadOnly prop must not be accepted
    isReadOnly: true
});

assertType<PasswordInputProps>({
    // @ts-expect-error legacy isRequired prop must not be accepted
    isRequired: true
});

assertType<PasswordInputProps>({
    // @ts-expect-error legacy isInvalid prop must not be accepted
    isInvalid: true
});

assertType<PasswordInputProps>({
    // @ts-expect-error invalid variant
    variant: "solid"
});

assertType<PasswordInputProps>({
    // @ts-expect-error invalid size
    size: "3xl"
});
