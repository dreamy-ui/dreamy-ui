"use client";

import { createContext, dataAttr } from "@dreamy-ui/react";
import { useEffect, useId, useMemo, useState } from "react";
import { type HTMLDreamyProps, createStyleContext, dreamy } from "styled-system/jsx";
import { fieldset } from "styled-system/recipes";

const { withProvider, withContext } = createStyleContext(fieldset);

interface FieldsetContextValue {
    legendId: string;
    disabled: boolean;
    setHasLegend: (hasLegend: boolean) => void;
}

const [FieldsetProvider, useFieldsetContext] = createContext<FieldsetContextValue>({
    strict: false,
    name: "FieldsetContext"
});

export interface FieldsetRootProps extends HTMLDreamyProps<"fieldset"> {
    /**
     * If `true`, the fieldset will be disabled.
     */
    disabled?: boolean;
    /**
     * If `true`, the fieldset will be marked as invalid.
     */
    invalid?: boolean;
}

/**
 * Fieldset component — groups related form controls under a shared legend.
 *
 * @see Docs https://dreamy-ui.com/docs/components/fieldset
 *
 * @example
 * ```tsx
 * <Fieldset.Root>
 *   <Fieldset.Legend>Contact details</Fieldset.Legend>
 *   <Fieldset.Content>
 *     <Input />
 *   </Fieldset.Content>
 * </Fieldset.Root>
 * ```
 */
export const Root = withProvider(function FieldsetRoot(props: FieldsetRootProps) {
    const {
        disabled,
        invalid,
        "aria-invalid": ariaInvalidProp,
        "aria-labelledby": ariaLabelledByProp,
        ...rest
    } = props;
    const legendId = useId();
    const [hasLegend, setHasLegend] = useState(false);

    const contextValue = useMemo<FieldsetContextValue>(
        () => ({
            legendId,
            disabled: Boolean(disabled),
            setHasLegend
        }),
        [disabled, legendId]
    );

    return (
        <FieldsetProvider value={contextValue}>
            <dreamy.fieldset
                data-disabled={dataAttr(disabled)}
                data-invalid={dataAttr(invalid)}
                disabled={disabled}
                {...rest}
                aria-invalid={ariaInvalidProp ?? (invalid ? true : undefined)}
                aria-labelledby={ariaLabelledByProp ?? (hasLegend ? legendId : undefined)}
            />
        </FieldsetProvider>
    );
}, "root");

export interface FieldsetLegendProps extends HTMLDreamyProps<"legend"> {}

/**
 * Fieldset Legend — caption describing the grouped controls.
 */
export const Legend = withContext(function FieldsetLegend(props: FieldsetLegendProps) {
    const { id, ...rest } = props;
    const fieldsetCtx = useFieldsetContext();
    const setHasLegend = fieldsetCtx?.setHasLegend;

    useEffect(() => {
        if (!setHasLegend) return;
        setHasLegend(true);
        return () => setHasLegend(false);
    }, [setHasLegend]);

    return (
        <dreamy.legend
            data-disabled={dataAttr(fieldsetCtx?.disabled)}
            {...rest}
            id={id ?? fieldsetCtx?.legendId}
        />
    );
}, "legend");

export interface FieldsetHelperTextProps extends HTMLDreamyProps<"div"> {}

/**
 * Fieldset Helper Text — additional context for the fieldset.
 */
export const HelperText = withContext(dreamy.div, "helperText");

export interface FieldsetErrorTextProps extends HTMLDreamyProps<"div"> {}

/**
 * Fieldset Error Text — error message for the fieldset.
 */
export const ErrorText = withContext(dreamy.div, "errorText");

export interface FieldsetHeaderProps extends HTMLDreamyProps<"div"> {}

/**
 * Fieldset Header — wraps the legend and helper text.
 */
export const Header = withContext(dreamy.div, "header");

export interface FieldsetContentProps extends HTMLDreamyProps<"div"> {}

/**
 * Fieldset Content — container for the grouped form controls.
 */
export const Content = withContext(dreamy.div, "content");

export interface FieldsetFooterProps extends HTMLDreamyProps<"div"> {}

/**
 * Fieldset Footer — container for actions such as submit buttons.
 */
export const Footer = withContext(dreamy.div, "footer");
