import type { ReactNode } from "react";
import { assertType } from "vitest";
import type { ButtonActionDetails, ButtonOptions, ButtonProps, ButtonState } from "./index";

type ExpectTrue<T extends true> = T;

assertType<
    ((event: React.MouseEvent<HTMLElement>, details: ButtonActionDetails) => unknown) | undefined
>({} as ButtonProps["onClick"]);
assertType<boolean | undefined>({} as ButtonProps["isLoading"]);
assertType<boolean | undefined>({} as ButtonProps["isSuccess"]);
assertType<boolean | undefined>({} as ButtonProps["isError"]);
assertType<ReactNode | undefined>({} as ButtonProps["loadingText"]);
assertType<ReactNode | undefined>({} as ButtonProps["successText"]);
assertType<ReactNode | undefined>({} as ButtonProps["successIcon"]);
assertType<ReactNode | undefined>({} as ButtonProps["errorText"]);
assertType<ReactNode | undefined>({} as ButtonProps["errorIcon"]);
assertType<ReactNode | undefined>({} as ButtonProps["leftIcon"]);
assertType<ReactNode | undefined>({} as ButtonProps["rightIcon"]);
assertType<"button" | "submit" | "reset" | undefined>({} as ButtonProps["type"]);
assertType<boolean | undefined>({} as ButtonProps["focusableWhenDisabled"]);

const _variant: ButtonProps["variant"] = "solid";
const _dangerVariant: ButtonProps["variant"] = "danger";
const _dangerSubtleVariant: ButtonProps["variant"] = "dangerSubtle";
const _size: ButtonProps["size"] = "md";
const _scheme: ButtonProps["scheme"] = "primary";

type _HasRecipeProps = ExpectTrue<
    "variant" extends keyof ButtonProps
        ? "size" extends keyof ButtonProps
            ? "scheme" extends keyof ButtonProps
                ? true
                : false
            : false
        : false
>;

type _HasStyleProps = ExpectTrue<
    "bg" extends keyof ButtonProps
        ? "color" extends keyof ButtonProps
            ? "p" extends keyof ButtonProps
                ? "m" extends keyof ButtonProps
                    ? "w" extends keyof ButtonProps
                        ? "h" extends keyof ButtonProps
                            ? true
                            : false
                        : false
                    : false
                : false
            : false
        : false
>;

const _recipeProps: _HasRecipeProps = true;
const _styleProps: _HasStyleProps = true;

void (
    _recipeProps &&
    _styleProps &&
    _variant &&
    _dangerVariant &&
    _dangerSubtleVariant &&
    _size &&
    _scheme
);

assertType<ButtonProps>({
    children: "Delete",
    variant: "danger",
    size: "md"
});

assertType<ButtonProps>({
    children: "Remove",
    variant: "dangerSubtle",
    size: "sm"
});

assertType<ButtonProps>({
    children: "Save",
    onClick: () => {},
    isLoading: false,
    isSuccess: false,
    isError: false,
    loadingText: "Saving",
    errorText: "Failed",
    errorIcon: null,
    leftIcon: null,
    rightIcon: null,
    type: "button",
    variant: "solid",
    size: "md",
    scheme: "primary"
});

assertType<ButtonProps>({
    children: (state: ButtonState) => (state.pending ? "Pending" : state.error ? "Retry" : "Save"),
    focusableWhenDisabled: true,
    pendingAnnouncement: "Saving",
    render: <a href="/home" />
});

type _ButtonOptions = ButtonOptions;
void (undefined as unknown as _ButtonOptions);
