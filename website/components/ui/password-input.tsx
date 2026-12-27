"use client";

import { type DreamyHostProps, dataAttr, useFieldProps } from "@dreamy-ui/react";
import {
    type InputValueChangeReason,
    type PasswordInputController,
    type PasswordInputOptions,
    type PasswordInputPrimitive,
    type PasswordInputState,
    type PasswordInputVisibleChangeReason,
    PasswordInput as UiSdkPasswordInput,
    PasswordInputControl as UiSdkPasswordInputControl,
    PasswordInputToggle as UiSdkPasswordInputToggle,
    createPasswordInputController
} from "@ui-sdk/react/password-input";
import {
    type ComponentProps,
    type SVGProps,
    createContext,
    useContext,
    useMemo
} from "react";
import { type HTMLDreamyProps, createStyleContext } from "styled-system/jsx";
import { type PasswordInputVariantProps, passwordInput } from "styled-system/recipes";

export { createPasswordInputController };
export type {
    InputValueChangeReason,
    PasswordInputController,
    PasswordInputOptions,
    PasswordInputPrimitive,
    PasswordInputState,
    PasswordInputVisibleChangeReason
};

const { withProvider, withContext } = createStyleContext(passwordInput);

function EyeIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <svg
            aria-hidden="true"
            fill="none"
            height="1em"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
            width="1em"
            {...props}
        >
            <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
            <circle
                cx="12"
                cy="12"
                r="3"
            />
        </svg>
    );
}

function EyeOffIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <svg
            aria-hidden="true"
            fill="none"
            height="1em"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
            width="1em"
            {...props}
        >
            <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
            <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
            <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
            <path d="m2 2 20 20" />
        </svg>
    );
}

interface PasswordInputUiContextValue {
    invalid: boolean;
    explicitId?: string;
    ariaDescribedBy?: string;
}

const PasswordInputUiContext = createContext<PasswordInputUiContextValue>({
    invalid: false
});

function usePasswordInputUi() {
    return useContext(PasswordInputUiContext);
}

type UiSdkPasswordInputProps = ComponentProps<typeof UiSdkPasswordInput>;
type UiSdkPasswordInputControlProps = ComponentProps<typeof UiSdkPasswordInputControl>;
type UiSdkPasswordInputToggleProps = ComponentProps<typeof UiSdkPasswordInputToggle>;

export interface PasswordInputProps
    extends PasswordInputOptions,
        PasswordInputVariantProps,
        DreamyHostProps<
            HTMLDreamyProps<"div">,
            PasswordInputOptions,
            "defaultValue" | "onChange" | "onSelect" | "size" | "children"
        > {
    /**
     * Marks the password input as invalid for styling and accessibility.
     */
    invalid?: boolean;
    /**
     * Render function to override the root element.
     */
    render?: UiSdkPasswordInputProps["render"];
    /**
     * Compound sub-components (`PasswordInput.Input`, `PasswordInput.Toggle`) or a state render function.
     * When omitted, renders `Input` and `Toggle`.
     */
    children?: UiSdkPasswordInputProps["children"];
}

/**
 * Password Input component — native password field with visibility toggle, Caps Lock state, and form integration powered by UI SDK.
 *
 * @see Docs https://dreamy-ui.com/docs/components/password-input
 *
 * @example
 * ```tsx
 * <PasswordInput.Root name="password" />
 * ```
 */
export const Root = withProvider(function PasswordInputRoot(props: PasswordInputProps) {
    const {
        value,
        defaultValue,
        onValueChange,
        visible,
        defaultVisible,
        onVisibleChange,
        autoComplete,
        name,
        form,
        required,
        disabled,
        readOnly,
        invalid,
        controller,
        debug,
        id,
        children,
        "aria-describedby": ariaDescribedByProp,
        "aria-invalid": ariaInvalidProp,
        "data-slot": _dataSlot,
        ...rest
    } = props as PasswordInputProps & { "data-slot"?: string };

    const explicitInvalid =
        invalid ??
        (ariaInvalidProp === true || ariaInvalidProp === "true"
            ? true
            : ariaInvalidProp === false || ariaInvalidProp === "false"
              ? false
              : undefined);

    const {
        isDisabled: isDisabledField,
        isReadOnly: isReadOnlyField,
        isRequired: isRequiredField,
        isInvalid: isInvalidField,
        id: fieldId,
        "aria-describedby": ariaDescribedBy
    } = useFieldProps({
        isDisabled: disabled,
        isReadOnly: readOnly,
        isRequired: required,
        isInvalid: explicitInvalid,
        id,
        "aria-describedby": ariaDescribedByProp
    });

    const resolvedDisabled = disabled ?? isDisabledField;
    const resolvedReadOnly = readOnly ?? isReadOnlyField;
    const resolvedRequired = required ?? isRequiredField;
    const resolvedInvalid = Boolean(explicitInvalid ?? isInvalidField);
    const resolvedControlId = id ?? fieldId;
    const resolvedAriaDescribedBy = ariaDescribedBy ?? ariaDescribedByProp;

    const uiValue = useMemo<PasswordInputUiContextValue>(
        () => ({
            invalid: resolvedInvalid,
            explicitId: resolvedControlId,
            ariaDescribedBy: resolvedAriaDescribedBy
        }),
        [resolvedAriaDescribedBy, resolvedControlId, resolvedInvalid]
    );

    return (
        <PasswordInputUiContext.Provider value={uiValue}>
            <UiSdkPasswordInput
                {...(rest as unknown as UiSdkPasswordInputProps)}
                autoComplete={autoComplete}
                // @ui-sdk/core supports controlId at runtime so <input id> matches toggle aria-controls
                {...({ controlId: resolvedControlId } as Partial<UiSdkPasswordInputProps>)}
                controller={controller}
                data-invalid={dataAttr(resolvedInvalid)}
                debug={debug}
                defaultValue={defaultValue}
                defaultVisible={defaultVisible}
                disabled={resolvedDisabled}
                form={form}
                name={name}
                onValueChange={onValueChange}
                onVisibleChange={onVisibleChange}
                readOnly={resolvedReadOnly}
                required={resolvedRequired}
                value={value}
                visible={visible}
            >
                {children === undefined ? (
                    <>
                        <Input />
                        <Toggle />
                    </>
                ) : (
                    children
                )}
            </UiSdkPasswordInput>
        </PasswordInputUiContext.Provider>
    );
}, "root");

export interface PasswordInputControlProps
    extends DreamyHostProps<
        HTMLDreamyProps<"input">,
        Pick<UiSdkPasswordInputControlProps, "render">,
        | "value"
        | "defaultValue"
        | "children"
        | "type"
        | "name"
        | "form"
        | "required"
        | "disabled"
        | "readOnly"
        | "autoComplete"
        | "size"
    > {
    render?: UiSdkPasswordInputControlProps["render"];
}

/**
 * Password Input Input — native `<input>` whose `type` switches between `"password"` and `"text"`.
 */
export const Input = withContext(function PasswordInputControlSlot(
    props: PasswordInputControlProps
) {
    const {
        id,
        "aria-describedby": ariaDescribedByProp,
        "aria-invalid": ariaInvalidProp,
        "data-slot": _dataSlot,
        ...rest
    } = props as PasswordInputControlProps & { "data-slot"?: string };
    const ui = usePasswordInputUi();

    return (
        <UiSdkPasswordInputControl
            {...(rest as unknown as UiSdkPasswordInputControlProps)}
            aria-describedby={ariaDescribedByProp ?? ui.ariaDescribedBy}
            aria-invalid={ariaInvalidProp ?? (ui.invalid || undefined)}
            data-invalid={dataAttr(ui.invalid)}
            id={id ?? ui.explicitId}
        />
    );
}, "input");

export interface PasswordInputToggleProps
    extends DreamyHostProps<
        HTMLDreamyProps<"button">,
        Pick<UiSdkPasswordInputToggleProps, "render" | "children">,
        "children"
    > {
    render?: UiSdkPasswordInputToggleProps["render"];
    children?: UiSdkPasswordInputToggleProps["children"];
}

/**
 * Password Input Toggle — accessible toggle button that reveals or hides the password while preserving caret position.
 */
export const Toggle = withContext(function PasswordInputToggleSlot(
    props: PasswordInputToggleProps
) {
    const {
        children,
        "aria-label": ariaLabel,
        "aria-labelledby": ariaLabelledBy,
        "data-slot": _dataSlot,
        ...rest
    } = props as PasswordInputToggleProps & { "data-slot"?: string };

    return (
        <UiSdkPasswordInputToggle
            {...(rest as unknown as UiSdkPasswordInputToggleProps)}
            aria-label={ariaLabel ?? (ariaLabelledBy ? undefined : "Show password")}
            aria-labelledby={ariaLabelledBy}
        >
            {children ??
                ((state) => (state.visible ? <EyeOffIcon /> : <EyeIcon />))}
        </UiSdkPasswordInputToggle>
    );
}, "toggle");
