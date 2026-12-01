"use client";

import {
    type DreamyHostProps,
    type UserFeedbackProps,
    createContext,
    useField
} from "@dreamy-ui/react";
import {
    type InputController,
    type InputGroupOptions,
    type InputGroupState,
    type InputOptions,
    type InputState,
    type InputValueChangeReason,
    Input as UiSdkInput,
    InputClear as UiSdkInputClear,
    InputGroup as UiSdkInputGroup,
    createInputController
} from "@ui-sdk/react/input";
import { type CSSProperties, type ComponentProps, useMemo } from "react";
import { css, cx } from "styled-system/css";
import { type HTMLDreamyProps, createStyleContext, dreamy, splitCssProps } from "styled-system/jsx";
import { type InputVariantProps, input } from "styled-system/recipes";
import { type InputGroupVariantProps, inputGroup } from "styled-system/recipes";

export { createInputController };
export type {
    InputController,
    InputGroupOptions,
    InputGroupState,
    InputOptions,
    InputState,
    InputValueChangeReason
};

const StyledInput = dreamy(UiSdkInput, input);
type UiSdkInputProps = ComponentProps<typeof UiSdkInput>;
const { withProvider, withContext } = createStyleContext(inputGroup);

const [InputGroupProvider, useInputGroup] = createContext<InputGroupProviderContext>({
    strict: false,
    name: "InputGroupContext"
});

interface InputGroupProviderContext extends InputVariantProps, UserFeedbackProps {}

type UiSdkPickedInputProps = Pick<
    UiSdkInputProps,
    "value" | "defaultValue" | "onValueChange" | "controller" | "debug" | "render"
>;

export interface InputProps
    extends DreamyHostProps<HTMLDreamyProps<"input">, UiSdkPickedInputProps, "size">,
        InputVariantProps,
        UiSdkPickedInputProps {}

export interface InputGroupProps
    extends InputGroupProviderContext,
        InputGroupOptions,
        DreamyHostProps<
            HTMLDreamyProps<"div">,
            InputGroupOptions,
            keyof InputGroupVariantProps | "children"
        > {
    render?: ComponentProps<typeof UiSdkInputGroup>["render"];
    children?: ComponentProps<typeof UiSdkInputGroup>["children"];
}

/**
 * Input Group — wrapper that groups input parts and addons.
 */
const Group = withProvider(function InputGroup(props: InputGroupProps) {
    const [cssProps, groupProps] = splitCssProps(props);
    const {
        children,
        debug,
        render,
        size,
        variant,
        isDisabled,
        isInvalid,
        isReadOnly,
        isRequired,
        className,
        style,
        "data-slot": _dataSlot,
        ...rest
    } = groupProps as InputGroupProps & { "data-slot"?: string };

    const providerValue = useMemo<InputGroupProviderContext>(
        () => ({ size, variant, isDisabled, isInvalid, isReadOnly, isRequired }),
        [size, variant, isDisabled, isInvalid, isReadOnly, isRequired]
    );

    return (
        <InputGroupProvider value={providerValue}>
            <UiSdkInputGroup
                {...(rest as unknown as ComponentProps<typeof UiSdkInputGroup>)}
                className={cx(className as string | undefined, css(cssProps))}
                data-input-group=""
                debug={debug}
                render={render}
                style={style as CSSProperties | undefined}
            >
                {children}
            </UiSdkInputGroup>
        </InputGroupProvider>
    );
}, "root");

export interface InputClearProps extends Omit<HTMLDreamyProps<"button">, "children"> {
    render?: ComponentProps<typeof UiSdkInputClear>["render"];
    children?: ComponentProps<typeof UiSdkInputClear>["children"];
}

/**
 * Input Clear — button that clears the input in its `Input.Group` and returns focus to it.
 */
function Clear(props: InputClearProps) {
    const { className, style, children, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkInputClear
            {...(domProps as unknown as ComponentProps<typeof UiSdkInputClear>)}
            className={cx(className as string | undefined, css(cssProps))}
            data-part="clear"
            style={style as CSSProperties | undefined}
        >
            {children}
        </UiSdkInputClear>
    );
}

export interface InputPrefixProps extends HTMLDreamyProps<"div"> {}

/**
 * Input Prefix — content placed before the input field.
 */
const Prefix = withContext(dreamy.div, "prefix", { defaultProps: { "data-part": "prefix" } });

export interface InputSuffixProps extends HTMLDreamyProps<"div"> {}

/**
 * Input Suffix — content placed after the input field.
 */
const Suffix = withContext(dreamy.div, "suffix", { defaultProps: { "data-part": "suffix" } });

export interface InputStartAddonProps extends HTMLDreamyProps<"div"> {}

/**
 * Input Start Addon — addon attached to the start of the input group.
 */
const StartAddon = withContext(dreamy.div, "startAddon", {
    defaultProps: { "data-part": "start-addon" }
});

export interface InputEndAddonProps extends HTMLDreamyProps<"div"> {}

/**
 * Input End Addon — addon attached to the end of the input group.
 */
const EndAddon = withContext(dreamy.div, "endAddon", {
    defaultProps: { "data-part": "end-addon" }
});

/**
 * Input component — text field for user input.
 *
 * @see Docs https://dreamy-ui.com/docs/components/input
 *
 * @example
 * ```tsx
 * <Input placeholder="Email" />
 * ```
 */
export function Input(props: InputProps) {
    const groupContext = useInputGroup();
    const field = useField({ ...groupContext, ...props });

    return <StyledInput {...field} />;
}

Input.Clear = Clear;
Input.Group = Group;
Input.Prefix = Prefix;
Input.Suffix = Suffix;
Input.StartAddon = StartAddon;
Input.EndAddon = EndAddon;
