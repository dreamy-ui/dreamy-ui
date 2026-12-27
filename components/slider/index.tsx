"use client";

import {
    Slider as UiSdkSlider,
    SliderControl as UiSdkSliderControl,
    SliderIndicator as UiSdkSliderIndicator,
    SliderThumb as UiSdkSliderThumb,
    SliderTrack as UiSdkSliderTrack,
    SliderValue as UiSdkSliderValue,
    createSliderController,
    type SliderController,
    type SliderOptions,
    type SliderThumbState,
    type SliderValueChangeDetails,
    type SliderValueCommitDetails,
    type SliderValueState
} from "@ui-sdk/react/slider";
import { dataAttr, useFieldContext, useFieldProps, useSliderThumbDrag } from "@dreamy-ui/react";
import { type CSSProperties, Children, createContext, isValidElement, useContext } from "react";
import { css, cx } from "styled-system/css";
import { type HTMLDreamyProps, createStyleContext, dreamy, splitCssProps } from "styled-system/jsx";
import { slider } from "styled-system/recipes";

const SLIDER_THUMB_TYPE = Symbol.for("dreamy.slider.thumb");

interface SliderThumbAria {
    label?: string;
    labelledby?: string;
    describedby?: string;
}

interface SliderControlState {
    isInvalid?: boolean;
    isReadOnly?: boolean;
    thumbAria?: SliderThumbAria;
    onFieldFocus?: (event: React.FocusEvent<HTMLElement>) => void;
    onFieldBlur?: (event: React.FocusEvent<HTMLElement>) => void;
}

const SliderControlContext = createContext<SliderControlState>({});

interface SliderMarkContextValue {
    min: number;
    max: number;
    orientation: "horizontal" | "vertical";
    reversed: boolean;
}

const SliderMarkContext = createContext<SliderMarkContextValue>({
    min: 0,
    max: 100,
    orientation: "horizontal",
    reversed: false
});

const { withProvider, withContext } = createStyleContext(slider);

export { createSliderController };
export type { SliderThumbState, SliderValueState };

type UiSdkSliderProps = SliderOptions<number> &
    Omit<
        React.ComponentProps<typeof UiSdkSlider>,
        "value" | "defaultValue" | "onValueChange" | "onValueCommit"
    >;

export interface SliderProps
    extends Omit<
        UiSdkSliderProps,
        | "value"
        | "defaultValue"
        | "onValueChange"
        | "onValueCommit"
        | "min"
        | "max"
        | "orientation"
        | "disabled"
        | "readOnly"
        | "required"
        | "isDisabled"
        | "isInvalid"
        | "isReadOnly"
        | "isRequired"
    > {
    /**
     * Size preset controlling track thickness and default thumb diameter.
     * @default "md"
     */
    size?: "sm" | "md" | "lg";
    /**
     * Hides the draggable thumb visually for a bar-style slider.
     * @default false
     */
    hideThumb?: boolean;
    /**
     * Thumb diameter in pixels. Overrides the thumb size of the `size` variant.
     */
    thumbSize?: number;
    /**
     * Places the minimum value on the right. Only applies to horizontal sliders.
     */
    isReversed?: boolean;
    /**
     * Marks the slider as invalid for styling purposes.
     */
    invalid?: boolean;
    /**
     * Disables the thumb and omits the value from form submission.
     */
    disabled?: boolean;
    /**
     * Keeps the thumb focusable and submitted while preventing value changes.
     */
    readOnly?: boolean;
    /**
     * Marks the slider as required via `data-required`.
     */
    required?: boolean;
    /**
     * Controlled numeric value.
     */
    value?: number;
    /**
     * Initial uncontrolled value (also restored on form reset).
     */
    defaultValue?: number;
    /**
     * Called on every change step during drags, track presses, or key navigation.
     */
    onValueChange?: (value: number, details: SliderValueChangeDetails) => void;
    /**
     * Called once when an interaction that changed the value ends.
     */
    onValueCommit?: (value: number, details: SliderValueCommitDetails) => void;
    /**
     * Minimum slider bound.
     * @default 0
     */
    min?: number;
    /**
     * Maximum slider bound.
     * @default 100
     */
    max?: number;
    /**
     * Orientation axis of the slider. Vertical sliders grow upward.
     * @default "horizontal"
     */
    orientation?: "horizontal" | "vertical";
    /**
     * Imperative controller from `Slider.createSliderController()`.
     */
    controller?: SliderController<number>;
}

const SIZE_CONFIG = {
    sm: { thumbSize: 20, trackSize: "8px" },
    md: { thumbSize: 22, trackSize: "16px" },
    lg: { thumbSize: 24, trackSize: "24px" }
} as const;

/**
 * Slider component — single-thumb numeric slider powered by UI SDK `Slider`.
 *
 * @see Docs https://dreamy-ui.com/docs/components/slider
 */
export const Root = withProvider(function Component(props: SliderProps) {
    const fieldContext = useFieldContext();
    const field = useFieldProps({
        ...props,
        isInvalid: props.invalid
    });

    const {
        size = "md",
        orientation = "horizontal",
        hideThumb = false,
        thumbSize: thumbSizeProp,
        isReversed = false,
        dir,
        "aria-label": ariaLabel,
        "aria-labelledby": ariaLabelledby,
        "aria-describedby": _ariaDescribedby,
        value,
        defaultValue,
        onValueChange,
        onValueCommit,
        ref,
        className,
        style,
        children,
        invalid: invalidProp,
        disabled: disabledProp,
        readOnly: readOnlyProp,
        required: requiredProp,
        min = 0,
        max = 100,
        ...rest
    } = props;

    const config = SIZE_CONFIG[size];
    const thumbSize = hideThumb ? 0 : (thumbSizeProp ?? config.thumbSize);
    const isInvalid = Boolean(invalidProp ?? field.isInvalid);
    const isDisabled = Boolean(disabledProp ?? field.isDisabled);
    const isReadOnly = Boolean(readOnlyProp ?? field.isReadOnly);
    const isRequired = Boolean(requiredProp ?? field.isRequired);
    const reversed = isReversed && orientation === "horizontal";
    const resolvedDir = reversed ? (dir === "rtl" ? "ltr" : "rtl") : dir;

    const controlState: SliderControlState = {
        isInvalid,
        isReadOnly,
        thumbAria: {
            label: ariaLabel,
            labelledby:
                ariaLabelledby ??
                (ariaLabel || !fieldContext?.id ? undefined : `${fieldContext.id}-label`),
            describedby: field["aria-describedby"]
        },
        onFieldFocus: field.onFocus as ((event: React.FocusEvent<HTMLElement>) => void) | undefined,
        onFieldBlur: field.onBlur as ((event: React.FocusEvent<HTMLElement>) => void) | undefined
    };

    const markContext: SliderMarkContextValue = {
        min,
        max,
        orientation,
        reversed: isReversed && orientation === "horizontal"
    };

    return (
        <UiSdkSlider
            {...rest}
            ref={ref}
            className={className}
            data-hide-thumb={hideThumb ? "" : undefined}
            data-invalid={dataAttr(isInvalid)}
            defaultValue={defaultValue}
            dir={resolvedDir}
            disabled={isDisabled}
            id={field.id}
            max={max}
            min={min}
            onValueChange={(next, details) => {
                onValueChange?.(next as number, details);
            }}
            onValueCommit={(next, details) => {
                onValueCommit?.(next as number, details);
            }}
            orientation={orientation}
            readOnly={isReadOnly}
            required={isRequired}
            style={
                {
                    ...style,
                    "--slider-thumb-size": `${thumbSize}px`,
                    "--slider-track-size": config.trackSize
                } as unknown as React.CSSProperties
            }
            value={value}
        >
            <SliderControlContext.Provider value={controlState}>
                <SliderMarkContext.Provider value={markContext}>
                    {children as React.ReactNode}
                </SliderMarkContext.Provider>
            </SliderControlContext.Provider>
        </UiSdkSlider>
    );
}, "root");

export interface SliderTrackProps extends HTMLDreamyProps<"div"> {}

function splitTrackChildren(children: React.ReactNode) {
    const trackChildren: React.ReactNode[] = [];
    const thumbs: React.ReactNode[] = [];

    Children.forEach(children, (child) => {
        if (
            isValidElement(child) &&
            (child.type as { thumbType?: symbol }).thumbType === SLIDER_THUMB_TYPE
        ) {
            thumbs.push(child);
            return;
        }
        trackChildren.push(child);
    });

    return { trackChildren, thumbs };
}

const TrackBar = withContext(UiSdkSliderTrack, "track");

/**
 * Layout props (e.g. `maxW`) land on the UI SDK control, so thumb positioning
 * and pointer hit-testing always match the visible track.
 */
export const Track = withContext(function Component(props: SliderTrackProps) {
    const { children, className, style, ref, ...rest } = props;
    const { trackChildren, thumbs } = splitTrackChildren(children as React.ReactNode);
    const [cssProps, domProps] = splitCssProps(rest);
    const controlRef = useSliderThumbDrag(ref);

    return (
        <UiSdkSliderControl
            {...(domProps as unknown as React.ComponentProps<typeof UiSdkSliderControl>)}
            className={cx(className as string | undefined, css(cssProps))}
            ref={controlRef}
            style={style as CSSProperties | undefined}
        >
            <TrackBar>
                {trackChildren}
                {thumbs}
            </TrackBar>
        </UiSdkSliderControl>
    );
}, "control");

export interface SliderFilledTrackProps extends HTMLDreamyProps<"div"> {}

/**
 * Filled track segment extending from the start of the track to the thumb.
 */
export const FilledTrack = withContext(function Component(props: SliderFilledTrackProps) {
    const { className, style, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkSliderIndicator
            {...(domProps as unknown as React.ComponentProps<typeof UiSdkSliderIndicator>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}, "trackFilled");

export interface SliderThumbProps
    extends Omit<HTMLDreamyProps<"div">, "children" | "render">,
        Pick<React.ComponentProps<typeof UiSdkSliderThumb>, "children" | "render"> {}

function SliderThumbComponent(props: SliderThumbProps) {
    const control = useContext(SliderControlContext);
    const {
        "aria-readonly": ariaReadonly,
        "aria-label": ariaLabel,
        "aria-labelledby": ariaLabelledby,
        "aria-describedby": ariaDescribedby,
        "aria-invalid": ariaInvalid,
        onFocus,
        onBlur,
        children,
        render,
        className,
        style,
        ...rest
    } = props;
    const [cssProps, domProps] = splitCssProps(rest);
    const thumbAria = control.thumbAria;

    return (
        <UiSdkSliderThumb
            aria-describedby={ariaDescribedby ?? thumbAria?.describedby}
            aria-invalid={ariaInvalid ?? (control.isInvalid ? true : undefined)}
            aria-label={ariaLabel ?? thumbAria?.label}
            aria-labelledby={ariaLabelledby ?? thumbAria?.labelledby}
            aria-readonly={ariaReadonly ?? (control.isReadOnly || undefined)}
            className={cx(className as string | undefined, css(cssProps))}
            data-invalid={dataAttr(control.isInvalid)}
            index={0}
            onBlur={(event) => {
                control.onFieldBlur?.(event as unknown as React.FocusEvent<HTMLElement>);
                (onBlur as React.FocusEventHandler<HTMLDivElement> | undefined)?.(
                    event as unknown as React.FocusEvent<HTMLDivElement>
                );
            }}
            onFocus={(event) => {
                control.onFieldFocus?.(event as unknown as React.FocusEvent<HTMLElement>);
                (onFocus as React.FocusEventHandler<HTMLDivElement> | undefined)?.(
                    event as unknown as React.FocusEvent<HTMLDivElement>
                );
            }}
            render={render}
            style={style as CSSProperties | undefined}
            {...(domProps as unknown as Omit<
                React.ComponentProps<typeof UiSdkSliderThumb>,
                "index" | "children" | "render"
            >)}
        >
            {children}
        </UiSdkSliderThumb>
    );
}

SliderThumbComponent.thumbType = SLIDER_THUMB_TYPE;

/**
 * Draggable thumb wrapping a visually hidden native `<input type="range">`.
 */
export const Thumb = withContext(SliderThumbComponent, "thumb");

(Thumb as { thumbType?: symbol }).thumbType = SLIDER_THUMB_TYPE;

export interface SliderValueProps
    extends Omit<HTMLDreamyProps<"output">, "children" | "render">,
        Pick<React.ComponentProps<typeof UiSdkSliderValue>, "children" | "render"> {}

/**
 * Displays the formatted slider value inside an `<output>` element.
 */
export function Value(props: SliderValueProps) {
    const { children, render, className, style, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkSliderValue
            {...(domProps as unknown as Omit<
                React.ComponentProps<typeof UiSdkSliderValue>,
                "children" | "render"
            >)}
            className={cx(className as string | undefined, css(cssProps))}
            render={render}
            style={style as CSSProperties | undefined}
        >
            {children}
        </UiSdkSliderValue>
    );
}

export interface SliderMarkProps extends HTMLDreamyProps<"div"> {
    value: number;
}

/**
 * Reference marker positioned at a specific numeric `value` along the track.
 */
export const Mark = withContext(function Component(props: SliderMarkProps) {
    const { value, children, style, ...rest } = props;
    const { min, max, orientation, reversed } = useContext(SliderMarkContext);
    const range = max - min;
    const percent = range === 0 ? 0 : ((value - min) / range) * 100;
    const position = reversed ? 100 - percent : percent;
    const horizontal = orientation === "horizontal";

    return (
        <dreamy.div
            data-part="marker"
            {...rest}
            style={{
                position: "absolute",
                ...(horizontal
                    ? {
                          insetInlineStart: `${position}%`,
                          top: "50%",
                          translate: "var(--slider-mark-x, -50%) -50%"
                      }
                    : {
                          bottom: `${position}%`,
                          left: "50%",
                          translate: "-50% 50%"
                      }),
                ...(style as React.CSSProperties)
            }}
        >
            {children as React.ReactNode}
        </dreamy.div>
    );
}, "marker");
