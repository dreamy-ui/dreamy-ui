import { assertType } from "vitest";
import {
    type RadioGroupChangeOptions,
    type RadioGroupController,
    type RadioGroupProps,
    type RadioGroupState,
    type RadioGroupValueChangeReason,
    type RadioProps,
    type RadioState,
    createRadioGroupController
} from "./index";

type ExpectTrue<T extends true> = T;

assertType<string>({} as RadioProps["value"]);
assertType<boolean | undefined>({} as RadioProps["checked"]);
assertType<boolean | undefined>({} as RadioProps["defaultChecked"]);
assertType<((checked: boolean, details: never) => void) | undefined>(
    {} as RadioProps["onCheckedChange"]
);
assertType<boolean | undefined>({} as RadioProps["disabled"]);
assertType<boolean | undefined>({} as RadioProps["readOnly"]);
assertType<boolean | undefined>({} as RadioProps["required"]);
assertType<boolean | undefined>({} as RadioProps["invalid"]);
assertType<boolean | undefined>({} as RadioGroupProps["invalid"]);
assertType<string | undefined>({} as RadioProps["name"]);

const _scheme: RadioProps["scheme"] = "primary";
const _size: RadioProps["size"] = "md";
const _variant: RadioProps["variant"] = "solid";

type _HasRecipeProps = ExpectTrue<
    "scheme" extends keyof RadioProps
        ? "size" extends keyof RadioProps
            ? "variant" extends keyof RadioProps
                ? true
                : false
            : false
        : false
>;

type _HasStyleProps = ExpectTrue<
    "bg" extends keyof RadioProps
        ? "color" extends keyof RadioProps
            ? "p" extends keyof RadioProps
                ? "m" extends keyof RadioProps
                    ? "w" extends keyof RadioProps
                        ? "h" extends keyof RadioProps
                            ? true
                            : false
                        : false
                    : false
                : false
            : false
        : false
>;

type _HasGroupProps = ExpectTrue<
    "value" extends keyof RadioGroupProps
        ? "defaultValue" extends keyof RadioGroupProps
            ? "onValueChange" extends keyof RadioGroupProps
                ? true
                : false
            : false
        : false
>;

const _recipeProps: _HasRecipeProps = true;
const _styleProps: _HasStyleProps = true;
const _groupProps: _HasGroupProps = true;

void (_recipeProps && _styleProps && _groupProps && _scheme && _size && _variant);

assertType<RadioProps>({
    value: "a",
    checked: true,
    defaultChecked: false,
    onCheckedChange: () => {},
    disabled: false,
    readOnly: false,
    required: false,
    invalid: false,
    name: "choice",
    variant: "solid",
    size: "md",
    scheme: "primary"
});

assertType<RadioGroupProps>({
    value: "a",
    defaultValue: null,
    onValueChange: () => {},
    disabled: false,
    readOnly: false,
    required: false,
    invalid: false,
    name: "choice",
    form: "my-form",
    loop: true,
    variant: "solid",
    size: "sm",
    scheme: "primary"
});

type KnownKeys<T> = keyof {
    [K in keyof T as string extends K ? never : number extends K ? never : K]: K;
};
type _HasNoLegacyProps = ExpectTrue<
    "isInvalid" extends KnownKeys<RadioProps>
        ? false
        : "isInvalid" extends KnownKeys<RadioGroupProps>
          ? false
          : true
>;
const _noLegacyProps: _HasNoLegacyProps = true;
void _noLegacyProps;

const _controller = createRadioGroupController<"a" | "b">();
assertType<RadioGroupController<"a" | "b">>(_controller);
assertType<RadioGroupValueChangeReason>("item-press");
assertType<RadioGroupChangeOptions>({ reason: "imperative" });
assertType<RadioGroupState>({
    value: "a",
    disabled: false,
    readOnly: false,
    required: false
});
assertType<RadioState>({
    checked: true,
    disabled: false,
    readOnly: false,
    required: false
});
assertType<string | undefined>({} as RadioProps["form"]);
assertType<RadioProps["render"]>({} as RadioProps["render"]);
assertType<RadioGroupProps["render"]>({} as RadioGroupProps["render"]);
