"use client";

import { type DreamyHostProps, dataAttr, useFieldProps } from "@dreamy-ui/react";
import {
    type NumberInputApi,
    type NumberInputButtonProps,
    type NumberInputButtonState,
    type NumberInputChangeOptions,
    type NumberInputController,
    type NumberInputOptions,
    type NumberInputPrimitive,
    type NumberInputScrubAreaProps,
    type NumberInputState,
    type NumberInputValueChangeReason,
    NumberInput as UiSdkNumberInput,
    NumberInputControl as UiSdkNumberInputControl,
    NumberInputDecrement as UiSdkNumberInputDecrement,
    NumberInputGroup as UiSdkNumberInputGroup,
    NumberInputIncrement as UiSdkNumberInputIncrement,
    NumberInputScrubArea as UiSdkNumberInputScrubArea,
    NumberInputScrubAreaCursor as UiSdkNumberInputScrubAreaCursor,
    createNumberInputController
} from "@ui-sdk/react/number-input";
import {
    type ComponentProps,
    type SVGProps,
    createContext,
    useContext,
    useMemo
} from "react";
import { type HTMLDreamyProps, createStyleContext } from "styled-system/jsx";
import { type NumberInputVariantProps, numberInput } from "styled-system/recipes";

export { createNumberInputController };
export type {
    NumberInputApi,
    NumberInputButtonProps,
    NumberInputButtonState,
    NumberInputChangeOptions,
    NumberInputController,
    NumberInputOptions,
    NumberInputPrimitive,
    NumberInputScrubAreaProps,
    NumberInputState,
    NumberInputValueChangeReason
};

const { withProvider, withContext } = createStyleContext(numberInput);

function MinusIcon(props: SVGProps<SVGSVGElement>) {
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
            <path d="M5 12h14" />
        </svg>
    );
}

function PlusIcon(props: SVGProps<SVGSVGElement>) {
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
            <path d="M5 12h14" />
            <path d="M12 5v14" />
        </svg>
    );
}

function MoveHorizontalIcon(props: SVGProps<SVGSVGElement>) {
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
            <path d="m18 8 4 4-4 4" />
            <path d="M2 12h20" />
            <path d="m6 8-4 4 4 4" />
        </svg>
    );
}

interface NumberInputUiContextValue {
    invalid: boolean;
    explicitId?: string;
    ariaDescribedBy?: string;
}

const NumberInputUiContext = createContext<NumberInputUiContextValue>({
    invalid: false
});

function useNumberInputUi() {
    return useContext(NumberInputUiContext);
}

type UiSdkNumberInputProps = ComponentProps<typeof UiSdkNumberInput>;
type UiSdkNumberInputGroupProps = ComponentProps<typeof UiSdkNumberInputGroup>;
type UiSdkNumberInputControlProps = ComponentProps<typeof UiSdkNumberInputControl>;
type UiSdkNumberInputDecrementProps = ComponentProps<typeof UiSdkNumberInputDecrement>;
type UiSdkNumberInputIncrementProps = ComponentProps<typeof UiSdkNumberInputIncrement>;
type UiSdkNumberInputScrubAreaComponentProps = ComponentProps<typeof UiSdkNumberInputScrubArea>;
type UiSdkNumberInputScrubAreaCursorProps = ComponentProps<
    typeof UiSdkNumberInputScrubAreaCursor
>;

export interface NumberInputProps
    extends NumberInputOptions,
        NumberInputVariantProps,
        DreamyHostProps<
            HTMLDreamyProps<"div">,
            NumberInputOptions,
            "defaultValue" | "onChange" | "onSelect" | "size" | "children"
        > {
    /**
     * Marks the number input as invalid for styling and accessibility.
     */
    invalid?: boolean;
    /**
     * Render function to override the root element.
     */
    render?: UiSdkNumberInputProps["render"];
    /**
     * Compound sub-components or a state render function.
     * When omitted, renders `Group` with `Decrement`, `Input`, and `Increment`.
     */
    children?: UiSdkNumberInputProps["children"];
}

/**
 * Number Input component — numeric entry with step buttons, formatting, and scrubbing powered by UI SDK.
 *
 * @see Docs https://dreamy-ui.com/docs/components/number-input
 *
 * @example
 * ```tsx
 * <NumberInput.Root defaultValue={1} min={0} max={10} />
 * ```
 */
export const Root = withProvider(function NumberInputRoot(props: NumberInputProps) {
    const {
        value,
        defaultValue,
        onValueChange,
        onValueCommit,
        min,
        max,
        step,
        largeStep,
        smallStep,
        format,
        locale,
        wheel,
        disabled,
        readOnly,
        required,
        invalid,
        name,
        form,
        controller,
        debug,
        id,
        children,
        "aria-describedby": ariaDescribedByProp,
        "aria-invalid": ariaInvalidProp,
        "data-slot": _dataSlot,
        ...rest
    } = props as NumberInputProps & { "data-slot"?: string };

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

    const uiValue = useMemo<NumberInputUiContextValue>(
        () => ({
            invalid: resolvedInvalid,
            explicitId: resolvedControlId,
            ariaDescribedBy: resolvedAriaDescribedBy
        }),
        [resolvedAriaDescribedBy, resolvedControlId, resolvedInvalid]
    );

    return (
        <NumberInputUiContext.Provider value={uiValue}>
            <UiSdkNumberInput
                {...(rest as unknown as UiSdkNumberInputProps)}
                // @ui-sdk/core supports controlId at runtime so <input id> matches button aria-controls
                {...({ controlId: resolvedControlId } as Partial<UiSdkNumberInputProps>)}
                controller={controller}
                data-invalid={dataAttr(resolvedInvalid)}
                debug={debug}
                defaultValue={defaultValue}
                disabled={resolvedDisabled}
                form={form}
                format={format}
                largeStep={largeStep}
                locale={locale}
                max={max}
                min={min}
                name={name}
                onValueChange={onValueChange}
                onValueCommit={onValueCommit}
                readOnly={resolvedReadOnly}
                required={resolvedRequired}
                smallStep={smallStep}
                step={step}
                value={value}
                wheel={wheel}
            >
                {children === undefined ? (
                    <Group>
                        <Decrement />
                        <Input />
                        <Increment />
                    </Group>
                ) : (
                    children
                )}
            </UiSdkNumberInput>
        </NumberInputUiContext.Provider>
    );
}, "root");

export interface NumberInputGroupProps
    extends DreamyHostProps<
        HTMLDreamyProps<"div">,
        Pick<UiSdkNumberInputGroupProps, "render" | "children">,
        "children"
    > {
    render?: UiSdkNumberInputGroupProps["render"];
    children?: UiSdkNumberInputGroupProps["children"];
}

/**
 * Number Input Group — bordered container wrapping the input and step buttons.
 */
export const Group = withContext(function NumberInputGroupSlot(props: NumberInputGroupProps) {
    const { "data-slot": _dataSlot, ...rest } = props as NumberInputGroupProps & {
        "data-slot"?: string;
    };
    const ui = useNumberInputUi();

    return (
        <UiSdkNumberInputGroup
            data-invalid={dataAttr(ui.invalid)}
            {...(rest as unknown as UiSdkNumberInputGroupProps)}
        />
    );
}, "group");

export interface NumberInputControlProps
    extends DreamyHostProps<
        HTMLDreamyProps<"input">,
        Pick<UiSdkNumberInputControlProps, "render">,
        "value" | "defaultValue" | "children" | "readOnly" | "size"
    > {
    render?: UiSdkNumberInputControlProps["render"];
}

/**
 * Number Input Input — native text input displaying the formatted number and accepting typing and arrow stepping.
 */
export const Input = withContext(function NumberInputControlSlot(props: NumberInputControlProps) {
    const {
        id,
        "aria-describedby": ariaDescribedByProp,
        "aria-invalid": ariaInvalidProp,
        "data-slot": _dataSlot,
        ...rest
    } = props as NumberInputControlProps & { "data-slot"?: string };
    const ui = useNumberInputUi();

    return (
        <UiSdkNumberInputControl
            {...(rest as unknown as UiSdkNumberInputControlProps)}
            aria-describedby={ariaDescribedByProp ?? ui.ariaDescribedBy}
            aria-invalid={ariaInvalidProp ?? (ui.invalid || undefined)}
            data-invalid={dataAttr(ui.invalid)}
            id={id ?? ui.explicitId}
        />
    );
}, "input");

export interface NumberInputDecrementProps
    extends DreamyHostProps<
        HTMLDreamyProps<"button">,
        Pick<UiSdkNumberInputDecrementProps, "render" | "children" | "disabled">,
        "children" | "disabled"
    > {
    disabled?: boolean;
    render?: UiSdkNumberInputDecrementProps["render"];
    children?: UiSdkNumberInputDecrementProps["children"];
}

/**
 * Number Input Decrement — steps down by `step` (or `largeStep` with Shift) and repeats while held.
 */
export const Decrement = withContext(function NumberInputDecrementSlot(
    props: NumberInputDecrementProps
) {
    const {
        children,
        "aria-label": ariaLabel,
        "aria-labelledby": ariaLabelledBy,
        "data-slot": _dataSlot,
        ...rest
    } = props as NumberInputDecrementProps & { "data-slot"?: string };

    return (
        <UiSdkNumberInputDecrement
            {...(rest as unknown as UiSdkNumberInputDecrementProps)}
            aria-label={ariaLabel ?? (ariaLabelledBy ? undefined : "Decrease")}
            aria-labelledby={ariaLabelledBy}
        >
            {children ?? <MinusIcon />}
        </UiSdkNumberInputDecrement>
    );
}, "decrement");

export interface NumberInputIncrementProps
    extends DreamyHostProps<
        HTMLDreamyProps<"button">,
        Pick<UiSdkNumberInputIncrementProps, "render" | "children" | "disabled">,
        "children" | "disabled"
    > {
    disabled?: boolean;
    render?: UiSdkNumberInputIncrementProps["render"];
    children?: UiSdkNumberInputIncrementProps["children"];
}

/**
 * Number Input Increment — steps up by `step` (or `largeStep` with Shift) and repeats while held.
 */
export const Increment = withContext(function NumberInputIncrementSlot(
    props: NumberInputIncrementProps
) {
    const {
        children,
        "aria-label": ariaLabel,
        "aria-labelledby": ariaLabelledBy,
        "data-slot": _dataSlot,
        ...rest
    } = props as NumberInputIncrementProps & { "data-slot"?: string };

    return (
        <UiSdkNumberInputIncrement
            {...(rest as unknown as UiSdkNumberInputIncrementProps)}
            aria-label={ariaLabel ?? (ariaLabelledBy ? undefined : "Increase")}
            aria-labelledby={ariaLabelledBy}
        >
            {children ?? <PlusIcon />}
        </UiSdkNumberInputIncrement>
    );
}, "increment");

export interface NumberInputScrubAreaComponentProps
    extends NumberInputScrubAreaProps,
        DreamyHostProps<
            HTMLDreamyProps<"span">,
            NumberInputScrubAreaProps,
            "children"
        > {
    render?: UiSdkNumberInputScrubAreaComponentProps["render"];
    children?: UiSdkNumberInputScrubAreaComponentProps["children"];
}

/**
 * Number Input ScrubArea — drag handle that adjusts the numeric value horizontally or vertically.
 */
export const ScrubArea = withContext(function NumberInputScrubAreaSlot(
    props: NumberInputScrubAreaComponentProps
) {
    const { "data-slot": _dataSlot, ...rest } = props as NumberInputScrubAreaComponentProps & {
        "data-slot"?: string;
    };

    return (
        <UiSdkNumberInputScrubArea
            {...(rest as unknown as UiSdkNumberInputScrubAreaComponentProps)}
        />
    );
}, "scrubArea");

export interface NumberInputScrubAreaCursorProps
    extends DreamyHostProps<
        HTMLDreamyProps<"span">,
        Pick<UiSdkNumberInputScrubAreaCursorProps, "render" | "children">,
        "children"
    > {
    render?: UiSdkNumberInputScrubAreaCursorProps["render"];
    children?: UiSdkNumberInputScrubAreaCursorProps["children"];
}

/**
 * Number Input ScrubAreaCursor — replacement cursor rendered while scrubbing with pointer lock.
 */
export const ScrubAreaCursor = withContext(function NumberInputScrubAreaCursorSlot(
    props: NumberInputScrubAreaCursorProps
) {
    const { children, "data-slot": _dataSlot, ...rest } =
        props as NumberInputScrubAreaCursorProps & { "data-slot"?: string };

    return (
        <UiSdkNumberInputScrubAreaCursor
            {...(rest as unknown as UiSdkNumberInputScrubAreaCursorProps)}
        >
            {children ?? <MoveHorizontalIcon />}
        </UiSdkNumberInputScrubAreaCursor>
    );
}, "scrubAreaCursor");
