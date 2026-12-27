import { assertType } from "vitest";
import type {
    InputClearProps,
    InputController,
    InputGroupOptions,
    InputGroupProps,
    InputGroupState,
    InputOptions,
    InputProps,
    InputState,
    InputValueChangeReason
} from "./index";
import { createInputController } from "./index";

type ExpectTrue<T extends true> = T;
type KnownKeys<T> = keyof {
    [K in keyof T as string extends K ? never : number extends K ? never : K]: K;
};

const _size: InputProps["size"] = "md";
const _variant: InputProps["variant"] = "outline";

type _HasRecipeProps = ExpectTrue<
    "size" extends keyof InputProps ? ("variant" extends keyof InputProps ? true : false) : false
>;

type _HasStyleProps = ExpectTrue<
    "bg" extends keyof InputProps
        ? "color" extends keyof InputProps
            ? "p" extends keyof InputProps
                ? "m" extends keyof InputProps
                    ? "w" extends keyof InputProps
                        ? "h" extends keyof InputProps
                            ? true
                            : false
                        : false
                    : false
                : false
            : false
        : false
>;

type _HasGroupParts = ExpectTrue<"children" extends keyof InputGroupProps ? true : false>;

const _recipeProps: _HasRecipeProps = true;
const _styleProps: _HasStyleProps = true;
const _groupParts: _HasGroupParts = true;

void (_recipeProps && _styleProps && _groupParts && _size && _variant);

assertType<InputProps>({
    onChange: () => {},
    onValueChange: () => {},
    size: "md",
    variant: "filled",
    name: "email",
    type: "email",
    autoComplete: "email",
    "aria-invalid": true,
    disabled: false,
    readOnly: false,
    required: false,
    className: "custom-input",
    bg: "transparent",
    color: "fg",
    p: 2,
    m: 1,
    w: "full",
    h: "auto",
    render: (props, _state: InputState) => <input {...props} />
});

assertType<InputGroupProps>({
    size: "md",
    variant: "outline",
    disabled: false,
    invalid: false,
    readOnly: false,
    required: false
});

type _HasNoLegacyGroupProps = ExpectTrue<
    "isDisabled" extends KnownKeys<InputGroupProps>
        ? false
        : "isInvalid" extends KnownKeys<InputGroupProps>
          ? false
          : "isReadOnly" extends KnownKeys<InputGroupProps>
            ? false
            : "isRequired" extends KnownKeys<InputGroupProps>
              ? false
              : true
>;
const _noLegacyGroupProps: _HasNoLegacyGroupProps = true;
void _noLegacyGroupProps;

const _controller: InputController = createInputController();
assertType<InputValueChangeReason>("clear-press");
assertType<InputOptions>({ debug: false });
assertType<InputGroupOptions>({ debug: false });
assertType<InputGroupState>({ filled: false, disabled: false, readOnly: false });
assertType<InputClearProps>({ "aria-label": "Clear", color: "fg.medium" });
void _controller;
