"use client";

import {
    type DreamyHostProps,
    type StyleContextSlotProps,
    UiSdkMotionSync,
    dataAttr,
    mergeMotionRefs,
    transformReducedMotion,
    useControllableState,
    useFieldProps,
    useMotionVariants,
    useReducedMotion,
    useUiSdkMotion
} from "@dreamy-ui/react";
import {
    type Color,
    type ColorFormat,
    contrastRatio,
    convertColor,
    formatColor,
    parseColor
} from "@ui-sdk/react/color";
import {
    type ColorChannel,
    type ColorGamut,
    type ColorPickerApi,
    type ColorPickerAreaProps as UiSdkColorPickerAreaProps,
    type ColorPickerChangeOptions,
    type ColorPickerChannelInputProps as UiSdkColorPickerChannelInputProps,
    type ColorPickerController,
    type ColorPickerOptions,
    type ColorPickerPrimitive,
    type ColorPickerSliderProps as UiSdkColorPickerSliderProps,
    type ColorPickerSliderState,
    type ColorPickerSpace,
    type ColorPickerState,
    type ColorPickerSwatchItemProps as UiSdkColorPickerSwatchItemProps,
    type ColorPickerSwatchItemState,
    type ColorPickerValueChangeDetails,
    type ColorPickerValueChangeReason,
    type ColorPickerValueCommitDetails,
    ColorPicker as UiSdkColorPicker,
    ColorPickerArea as UiSdkColorPickerArea,
    ColorPickerAreaCanvas as UiSdkColorPickerAreaCanvas,
    ColorPickerAreaThumb as UiSdkColorPickerAreaThumb,
    ColorPickerChannelInput as UiSdkColorPickerChannelInput,
    ColorPickerEyeDropper as UiSdkColorPickerEyeDropper,
    ColorPickerInput as UiSdkColorPickerInput,
    ColorPickerSlider as UiSdkColorPickerSlider,
    ColorPickerSliderThumb as UiSdkColorPickerSliderThumb,
    ColorPickerSwatch as UiSdkColorPickerSwatch,
    ColorPickerSwatchItem as UiSdkColorPickerSwatchItem,
    ColorPickerSwatches as UiSdkColorPickerSwatches,
    createColorPickerController
} from "@ui-sdk/react/color-picker";
import {
    Popover as UiSdkPopover,
    PopoverContent as UiSdkPopoverContent,
    PopoverTrigger as UiSdkPopoverTrigger,
    type PopoverContentState,
    type PopoverOpenChangeReason,
    type PopoverProps as UiSdkPopoverProps
} from "@ui-sdk/react/popover";
import type React from "react";
import {
    type ComponentProps,
    type ReactNode,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState
} from "react";
import { type HTMLDreamyProps, createStyleContext, dreamy } from "styled-system/jsx";
import { type ColorPickerVariantProps, colorPicker } from "styled-system/recipes";
import { MotionBox, type MotionBoxProps } from "../motion";
import {
    ColorPickerUiProvider,
    type ColorPickerView,
    useColorPickerUi
} from "./color-picker-ui-context";
import { ColorWheelControl } from "./color-wheel";

const { withProvider, withContext } = createStyleContext(colorPicker);

export { createColorPickerController };
export type {
    Color,
    ColorChannel,
    ColorFormat,
    ColorGamut,
    ColorPickerApi,
    ColorPickerChangeOptions,
    ColorPickerController,
    ColorPickerOptions,
    ColorPickerPrimitive,
    ColorPickerSliderState,
    ColorPickerSpace,
    ColorPickerState,
    ColorPickerSwatchItemState,
    ColorPickerValueChangeDetails,
    ColorPickerValueChangeReason,
    ColorPickerValueCommitDetails,
    ColorPickerView,
    PopoverOpenChangeReason
};

const WHITE_COLOR: Color = { space: "srgb", coords: [1, 1, 1], alpha: 1 };
const DARK_COLOR: Color = { space: "srgb", coords: [0.06, 0.09, 0.16], alpha: 1 };
const FALLBACK_COLOR: Color = { space: "srgb", coords: [0, 0, 0], alpha: 1 };
const DEFAULT_FORMAT_BY_SPACE: Record<ColorPickerSpace, ColorFormat> = {
    hsv: "hex",
    hsl: "hsl",
    srgb: "srgb",
    oklch: "oklch"
};

function getFormatLabel(format: ColorFormat): string {
    if (format === "srgb") {
        return "RGB";
    }
    return format.toUpperCase();
}

function getFormattedDisplayValue(color: Color, format: ColorFormat): string {
    const formatted = formatColor(color, format, { precision: 3 });
    return format === "hex" ? formatted.toUpperCase() : formatted;
}

function getContrastTone(color: Color): "light" | "dark" {
    const opaque = { ...convertColor(color, "srgb"), alpha: 1 };
    const whiteContrast = contrastRatio(opaque, WHITE_COLOR);
    const darkContrast = contrastRatio(opaque, DARK_COLOR);
    return whiteContrast >= darkContrast ? "light" : "dark";
}

function safeParseColor(value: string | undefined, space: ColorPickerSpace): Color {
    if (!value) {
        return convertColor(FALLBACK_COLOR, space);
    }
    const parsed = parseColor(value);
    if (!parsed) {
        return convertColor(FALLBACK_COLOR, space);
    }
    return convertColor(parsed, space);
}

function CheckMarkIcon() {
    return (
        <svg
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.5"
            viewBox="0 0 24 24"
        >
            <path d="M20 6 9 17l-5-5" />
        </svg>
    );
}

export interface ColorPickerRootProps
    extends ColorPickerVariantProps,
        Omit<ColorPickerOptions, "space" | "format">,
        DreamyHostProps<
            HTMLDreamyProps<"div">,
            Omit<ColorPickerOptions, "space" | "format">,
            "defaultValue" | "value" | "onChange" | "children"
        >,
        StyleContextSlotProps {
    children?: ReactNode | ((state: ColorPickerState) => ReactNode);
    /**
     * Color editing space for areas and sliders.
     * @default "hsv"
     */
    space?: ColorPickerSpace;
    /**
     * Output color format (e.g. "hex", "hsl", "srgb", "oklch").
     */
    format?: ColorFormat;
    /**
     * Default output format when `format` is uncontrolled.
     */
    defaultFormat?: ColorFormat;
    /**
     * Called when the user changes format via `ColorPicker.FormatSelect`.
     */
    onFormatChange?: (format: ColorFormat) => void;
    /**
     * Controlled picker body view (`"area"` for 2D gradient + hue slider, `"wheel"` for color wheel).
     */
    view?: ColorPickerView;
    /**
     * Initial picker body view when uncontrolled.
     * @default "area"
     */
    defaultView?: ColorPickerView;
    /**
     * Called when the user toggles between area and wheel views.
     */
    onViewChange?: (view: ColorPickerView) => void;
    /**
     * Controlled open state for popup mode (`ColorPicker.Trigger` + `ColorPicker.Content`).
     */
    open?: boolean;
    /**
     * Initial open state for popup mode.
     */
    defaultOpen?: boolean;
    /**
     * Called when popup open state changes.
     */
    onOpenChange?: UiSdkPopoverProps["onOpenChange"];
    /**
     * Disables popup enter/exit animations.
     */
    reduceMotion?: boolean;
    /**
     * Renders without the internal Popover context (used automatically by `ColorPicker.Inline`).
     */
    inline?: boolean;
    /**
     * Marks the color picker as invalid for styling and accessibility.
     */
    invalid?: boolean;
}

function ColorPickerRootImpl(props: ColorPickerRootProps) {
    const {
        children,
        value: valueProp,
        defaultValue = "#6885DA",
        onValueChange,
        onValueCommit,
        space = "hsv",
        format: formatProp,
        defaultFormat,
        onFormatChange,
        gamut,
        disabled: disabledProp,
        readOnly: readOnlyProp,
        required: requiredProp,
        invalid: invalidProp,
        id: idProp,
        "aria-describedby": ariaDescribedByProp,
        name,
        form,
        controller: externalController,
        debug,
        view: viewProp,
        defaultView = "area",
        onViewChange,
        open,
        defaultOpen,
        onOpenChange,
        reduceMotion: reduceMotionProp,
        inline = false,
        "data-slot": _dataSlot,
        ...rest
    } = props;

    const field = useFieldProps({
        id: idProp as string | undefined,
        isDisabled: disabledProp,
        isReadOnly: readOnlyProp,
        isRequired: requiredProp,
        isInvalid: invalidProp,
        "aria-describedby": ariaDescribedByProp as string | undefined
    });

    const disabled = Boolean(disabledProp ?? field.isDisabled);
    const readOnly = Boolean(readOnlyProp ?? field.isReadOnly);
    const required = requiredProp ?? field.isRequired;
    const invalid = Boolean(invalidProp ?? field.isInvalid);
    const fieldId = field.id;
    const ariaDescribedBy = field["aria-describedby"];

    const [fallbackController] = useState(() => createColorPickerController());
    const activeController = externalController ?? fallbackController;
    const rootElementRef = useRef<HTMLElement | null>(null);

    const [activeFormat, setActiveFormat] = useControllableState<ColorFormat>({
        value: formatProp,
        defaultValue: defaultFormat ?? DEFAULT_FORMAT_BY_SPACE[space],
        onChange: onFormatChange
    });

    const [activeView, setActiveView] = useControllableState<ColorPickerView>({
        value: viewProp,
        defaultValue: defaultView,
        onChange: onViewChange
    });

    const [uncontrolledValue, setUncontrolledValue] = useState<string>(defaultValue);
    const currentValue = valueProp ?? uncontrolledValue;

    const handleValueChange = useCallback(
        (nextValue: string, details: ColorPickerValueChangeDetails) => {
            if (valueProp === undefined) {
                setUncontrolledValue(nextValue);
            }
            onValueChange?.(nextValue, details);
        },
        [onValueChange, valueProp]
    );

    const parsedColor = useMemo(
        () => safeParseColor(currentValue, space),
        [currentValue, space]
    );

    const formattedValue = useMemo(
        () => getFormattedDisplayValue(parsedColor, activeFormat),
        [activeFormat, parsedColor]
    );

    const formatLabel = useMemo(() => getFormatLabel(activeFormat), [activeFormat]);
    const contrastTone = useMemo(() => getContrastTone(parsedColor), [parsedColor]);

    const toggleView = useCallback(() => {
        setActiveView(activeView === "area" ? "wheel" : "area");
    }, [activeView, setActiveView]);

    const setColorValue = useCallback(
        (nextValue: string) => {
            if (disabled || readOnly) {
                return;
            }
            activeController.setValue(nextValue, { reason: "drag" });
            const hiddenInput = rootElementRef.current?.querySelector('input[type="hidden"]');
            if (hiddenInput) {
                hiddenInput.dispatchEvent(new Event("input", { bubbles: true }));
            }
        },
        [activeController, disabled, readOnly]
    );

    const commitColorValue = useCallback(
        (nextValue: string, reason: "drag" | "step-key", event?: Event) => {
            if (disabled || readOnly) {
                return;
            }
            const hiddenInput = rootElementRef.current?.querySelector('input[type="hidden"]');
            if (hiddenInput) {
                hiddenInput.dispatchEvent(new Event("change", { bubbles: true }));
            }
            const committedColor = safeParseColor(nextValue, space);
            onValueCommit?.(nextValue, {
                reason,
                event,
                color: committedColor
            } as ColorPickerValueCommitDetails);
        },
        [disabled, onValueCommit, readOnly, space]
    );

    const globalReduceMotion = useReducedMotion();
    const reduceMotion = reduceMotionProp ?? globalReduceMotion ?? false;
    const motion = useUiSdkMotion({
        open,
        defaultOpen,
        reduceMotion
    });
    const handleOpenChange = motion.wrapOnOpenChange(onOpenChange);

    const uiValue = useMemo(
        () => ({
            value: currentValue,
            color: parsedColor,
            formattedValue,
            formatLabel,
            space,
            format: activeFormat,
            setFormat: setActiveFormat,
            view: activeView,
            setView: setActiveView,
            toggleView,
            disabled,
            readOnly,
            contrastTone,
            controller: activeController,
            setColorValue,
            commitColorValue,
            fieldId,
            ariaDescribedBy,
            invalid,
            reduceMotion,
            motion
        }),
        [
            activeController,
            activeFormat,
            activeView,
            ariaDescribedBy,
            commitColorValue,
            contrastTone,
            currentValue,
            disabled,
            fieldId,
            formatLabel,
            formattedValue,
            invalid,
            motion,
            parsedColor,
            readOnly,
            reduceMotion,
            setActiveFormat,
            setActiveView,
            setColorValue,
            space,
            toggleView
        ]
    );

    const renderInnerContent = (content: ReactNode) =>
        inline ? (
            content
        ) : (
            <UiSdkPopover
                defaultOpen={defaultOpen}
                onOpenChange={handleOpenChange}
                open={open}
            >
                <UiSdkMotionSync
                    controller={motion}
                    open={open}
                />
                {content}
            </UiSdkPopover>
        );

    const restRef = (rest as { ref?: React.Ref<HTMLDivElement> }).ref;

    return (
        <ColorPickerUiProvider value={uiValue}>
            <UiSdkColorPicker
                {...(rest as unknown as Omit<ComponentProps<typeof UiSdkColorPicker>, "children">)}
                aria-describedby={inline ? ariaDescribedBy : undefined}
                aria-invalid={invalid ? true : undefined}
                controller={activeController}
                data-invalid={dataAttr(invalid)}
                debug={debug}
                defaultValue={defaultValue}
                disabled={disabled}
                form={form}
                format={activeFormat}
                gamut={gamut}
                id={inline ? fieldId : undefined}
                name={name}
                onValueChange={handleValueChange}
                onValueCommit={onValueCommit}
                readOnly={readOnly}
                ref={mergeMotionRefs(restRef, (el) => {
                    rootElementRef.current = el as HTMLElement | null;
                })}
                required={required}
                space={space}
                value={valueProp}
            >
                {typeof children === "function"
                    ? (state: ColorPickerState) => renderInnerContent(children(state))
                    : renderInnerContent(children)}
            </UiSdkColorPicker>
        </ColorPickerUiProvider>
    );
}

/**
 * ColorPicker Root — manages color state, view mode (`area` | `wheel`), and optional popup state.
 *
 * @see Docs https://dreamy-ui.com/docs/components/color-picker
 */
export const Root = withProvider(ColorPickerRootImpl, "root", {
    forwardProps: ["inline", "debug"]
} as never);

export interface ColorPickerTriggerProps
    extends Omit<HTMLDreamyProps<"button">, "children">,
        StyleContextSlotProps {
    children?: ReactNode;
}

/**
 * ColorPicker Trigger — button that opens the floating color picker popup.
 */
export const Trigger = withContext(function ColorPickerTrigger(props: ColorPickerTriggerProps) {
    const {
        children,
        disabled: disabledProp,
        id,
        "aria-describedby": ariaDescribedByProp,
        "aria-invalid": ariaInvalidProp,
        "data-slot": _dataSlot,
        ...rest
    } = props;
    const { ariaDescribedBy, disabled, fieldId, formattedValue, invalid } = useColorPickerUi();
    const resolvedDisabled = disabledProp ?? disabled;

    return (
        <UiSdkPopoverTrigger
            {...(rest as unknown as ComponentProps<typeof UiSdkPopoverTrigger>)}
            aria-describedby={ariaDescribedByProp ?? ariaDescribedBy}
            aria-invalid={ariaInvalidProp ?? (invalid ? true : undefined)}
            data-disabled={dataAttr(resolvedDisabled)}
            data-invalid={dataAttr(invalid)}
            disabled={resolvedDisabled}
            id={id ?? fieldId}
            type="button"
        >
            {children ?? (
                <>
                    <TriggerSwatch />
                    <TriggerValue>{formattedValue}</TriggerValue>
                </>
            )}
        </UiSdkPopoverTrigger>
    );
}, "trigger");

export interface ColorPickerTriggerSwatchProps extends HTMLDreamyProps<"span"> {}

/**
 * Small circular preview swatch inside `ColorPicker.Trigger`.
 */
export const TriggerSwatch = withContext(function ColorPickerTriggerSwatch(
    props: ColorPickerTriggerSwatchProps
) {
    return (
        <dreamy.span
            aria-hidden="true"
            data-slot="color-picker-trigger-swatch"
            {...props}
        />
    );
}, "triggerSwatch");

export interface ColorPickerTriggerValueProps extends HTMLDreamyProps<"span"> {}

/**
 * Formatted color text readout inside `ColorPicker.Trigger`.
 */
export const TriggerValue = withContext(function ColorPickerTriggerValue(
    props: ColorPickerTriggerValueProps
) {
    return (
        <dreamy.span
            data-slot="color-picker-trigger-value"
            {...props}
        />
    );
}, "triggerValue");

export interface ColorPickerSwatchButtonProps
    extends HTMLDreamyProps<"button">,
        StyleContextSlotProps {
    /**
     * Optional custom click handler. When omitted, clicking copies the formatted color to the clipboard.
     */
    onSwatchClick?: (value: string) => void;
    /**
     * Optional custom icon inside the circular swatch button.
     */
    icon?: ReactNode;
}

/**
 * Circular active-color swatch button with an auto-contrasting checkmark icon.
 */
export const SwatchButton = withContext(function ColorPickerSwatchButton(
    props: ColorPickerSwatchButtonProps
) {
    const {
        onSwatchClick,
        onClick,
        icon,
        "aria-label": ariaLabel,
        "data-slot": _dataSlot,
        ...rest
    } = props;
    const { contrastTone, disabled, formattedValue } = useColorPickerUi();
    const [copied, setCopied] = useState(false);
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const isMountedRef = useRef(true);

    useEffect(() => {
        isMountedRef.current = true;
        return () => {
            isMountedRef.current = false;
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, []);

    const handleClick = useCallback(
        (event: React.MouseEvent<HTMLButtonElement>) => {
            onClick?.(event);
            if (event.defaultPrevented || disabled) {
                return;
            }
            if (onSwatchClick) {
                onSwatchClick(formattedValue);
                return;
            }
            if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
                navigator.clipboard
                    .writeText(formattedValue)
                    .then(() => {
                        if (!isMountedRef.current) return;
                        setCopied(true);
                        if (timeoutRef.current) {
                            clearTimeout(timeoutRef.current);
                        }
                        timeoutRef.current = setTimeout(() => {
                            if (isMountedRef.current) {
                                setCopied(false);
                            }
                        }, 1200);
                    })
                    .catch(() => {});
            }
        },
        [disabled, formattedValue, onClick, onSwatchClick]
    );

    return (
        <dreamy.button
            {...rest}
            aria-label={ariaLabel ?? (copied ? `Copied ${formattedValue}` : `Copy color ${formattedValue}`)}
            data-contrast={contrastTone}
            data-copied={dataAttr(copied)}
            data-slot="color-picker-swatch-button"
            disabled={disabled}
            onClick={handleClick}
            type="button"
        >
            {icon ?? <CheckMarkIcon />}
        </dreamy.button>
    );
}, "swatchButton");

export interface ColorPickerFormatLabelProps extends HTMLDreamyProps<"span"> {}

/**
 * Muted uppercase format label (`HEX`, `RGB`, `HSL`, `OKLCH`) beside the swatch button.
 */
export const FormatLabel = withContext(function ColorPickerFormatLabel(
    props: ColorPickerFormatLabelProps
) {
    const { children, ...rest } = props;
    const { formatLabel } = useColorPickerUi();

    return (
        <dreamy.span
            data-slot="color-picker-format-label"
            {...rest}
        >
            {children ?? formatLabel}
        </dreamy.span>
    );
}, "formatLabel");

export interface ColorPickerValueTextProps extends HTMLDreamyProps<"span"> {}

/**
 * Formatted active color value readout (`#6885DA`) shown in the picker header.
 */
export const ValueText = withContext(function ColorPickerValueText(
    props: ColorPickerValueTextProps
) {
    const { children, ...rest } = props;
    const { formattedValue } = useColorPickerUi();

    return (
        <dreamy.span
            data-slot="color-picker-value-text"
            {...rest}
        >
            {children ?? formattedValue}
        </dreamy.span>
    );
}, "valueText");

const HeaderMeta = withContext(dreamy.div, "headerMeta");

export interface ColorPickerViewToggleProps
    extends HTMLDreamyProps<"button">,
        StyleContextSlotProps {}

/**
 * Circular rainbow wheel button that toggles between the 2D gradient area and the color wheel.
 */
export const ViewToggle = withContext(function ColorPickerViewToggle(
    props: ColorPickerViewToggleProps
) {
    const { onClick, "aria-label": ariaLabel, "data-slot": _dataSlot, ...rest } = props;
    const { disabled, toggleView, view } = useColorPickerUi();

    const handleClick = useCallback(
        (event: React.MouseEvent<HTMLButtonElement>) => {
            onClick?.(event);
            if (!event.defaultPrevented && !disabled) {
                toggleView();
            }
        },
        [disabled, onClick, toggleView]
    );

    const isWheel = view === "wheel";

    return (
        <dreamy.button
            {...rest}
            aria-label={ariaLabel ?? (isWheel ? "Switch to area picker" : "Switch to color wheel")}
            aria-pressed={isWheel}
            data-slot="color-picker-view-toggle"
            data-view={view}
            disabled={disabled}
            onClick={handleClick}
            type="button"
        />
    );
}, "viewToggle");

export interface ColorPickerHeaderProps extends HTMLDreamyProps<"div"> {
    /**
     * Optional custom swatch click handler forwarded to the default `SwatchButton`.
     */
    onSwatchClick?: (value: string) => void;
}

/**
 * Default top row with circular swatch checkmark button, format label, value readout, and wheel toggle.
 */
export const Header = withContext(function ColorPickerHeader(props: ColorPickerHeaderProps) {
    const { children, onSwatchClick, ...rest } = props;

    return (
        <dreamy.div
            data-slot="color-picker-header"
            {...rest}
        >
            {children ?? (
                <>
                    <HeaderMeta>
                        <SwatchButton onSwatchClick={onSwatchClick} />
                        <FormatLabel />
                        <ValueText />
                    </HeaderMeta>
                    <ViewToggle />
                </>
            )}
        </dreamy.div>
    );
}, "header");

export interface ColorPickerAreaProps
    extends DreamyHostProps<HTMLDreamyProps<"div">, UiSdkColorPickerAreaProps, "children">,
        UiSdkColorPickerAreaProps,
        StyleContextSlotProps {
    children?: ReactNode;
}

/**
 * 2D color selection surface editing two channels (`saturation` and `brightness` by default).
 */
export const Area = withContext(
    function ColorPickerArea(props: ColorPickerAreaProps) {
        const { children, "data-slot": _dataSlot, ...rest } = props;

        return (
            <UiSdkColorPickerArea
                {...(rest as unknown as ComponentProps<typeof UiSdkColorPickerArea>)}
            >
                {children ?? <AreaThumb />}
            </UiSdkColorPickerArea>
        );
    },
    "area",
    { forwardProps: ["x", "y"] } as never
);

export interface ColorPickerAreaCanvasProps
    extends HTMLDreamyProps<"canvas">,
        StyleContextSlotProps {}

/**
 * Pixel-painted canvas for non-gradient color spaces such as OKLCH.
 */
export const AreaCanvas = withContext(
    function ColorPickerAreaCanvas(props: ColorPickerAreaCanvasProps) {
        const { "data-slot": _dataSlot, ...rest } = props;

        return (
            <UiSdkColorPickerAreaCanvas
                {...(rest as unknown as ComponentProps<typeof UiSdkColorPickerAreaCanvas>)}
            />
        );
    },
    "areaCanvas",
    { forwardProps: ["x", "y"] } as never
);

export interface ColorPickerAreaThumbProps
    extends HTMLDreamyProps<"div">,
        StyleContextSlotProps {}

/**
 * Draggable circular thumb inside `ColorPicker.Area`.
 */
export const AreaThumb = withContext(function ColorPickerAreaThumb(
    props: ColorPickerAreaThumbProps
) {
    const { "data-slot": _dataSlot, ...rest } = props;

    return (
        <UiSdkColorPickerAreaThumb
            {...(rest as unknown as ComponentProps<typeof UiSdkColorPickerAreaThumb>)}
        />
    );
}, "areaThumb");

export interface ColorPickerSliderThumbProps
    extends HTMLDreamyProps<"div">,
        StyleContextSlotProps {}

/**
 * Draggable thumb inside `ColorPicker.Slider`, `ColorPicker.HueSlider`, or `ColorPicker.AlphaSlider`.
 */
export const SliderThumb = withContext(function ColorPickerSliderThumb(
    props: ColorPickerSliderThumbProps
) {
    const { "data-slot": _dataSlot, ...rest } = props;

    return (
        <UiSdkColorPickerSliderThumb
            {...(rest as unknown as ComponentProps<typeof UiSdkColorPickerSliderThumb>)}
        />
    );
}, "sliderThumb");

export interface ColorPickerSliderProps
    extends Omit<HTMLDreamyProps<"div">, "children">,
        UiSdkColorPickerSliderProps,
        StyleContextSlotProps {
    children?: ReactNode;
}

/**
 * Single-channel slider track (with checkered transparency backdrop for alpha).
 */
export const Slider = withContext(
    function ColorPickerSlider(props: ColorPickerSliderProps) {
        const { children, "data-slot": _dataSlot, ...rest } = props;

        return (
            <UiSdkColorPickerSlider
                {...(rest as unknown as ComponentProps<typeof UiSdkColorPickerSlider>)}
            >
                {children ?? <SliderThumb />}
            </UiSdkColorPickerSlider>
        );
    },
    "slider",
    { forwardProps: ["channel", "orientation"] } as never
);

/**
 * Rainbow hue slider bar (vertical by default to match the reference picker layout).
 */
export const HueSlider = withContext(
    function ColorPickerHueSlider(props: Omit<ColorPickerSliderProps, "channel">) {
        const { children, orientation = "vertical", "data-slot": _dataSlot, ...rest } = props;
        const { space } = useColorPickerUi();
        const channel = space === "srgb" ? "blue" : "hue";

        return (
            <UiSdkColorPickerSlider
                {...(rest as unknown as ComponentProps<typeof UiSdkColorPickerSlider>)}
                channel={channel}
                orientation={orientation}
            >
                {children ?? <SliderThumb />}
            </UiSdkColorPickerSlider>
        );
    },
    "hueSlider",
    { forwardProps: ["channel", "orientation"] } as never
);

/**
 * Alpha / opacity slider bar with checkered transparency backdrop.
 */
export function AlphaSlider(props: Omit<ColorPickerSliderProps, "channel">) {
    const { orientation = "horizontal", ...rest } = props;

    return (
        <Slider
            channel="alpha"
            orientation={orientation}
            {...rest}
        />
    );
}

const WheelWrapper = withContext(dreamy.div, "wheelWrapper");
const WheelThumb = withContext(dreamy.div, "wheelThumb");

export interface ColorPickerWheelProps
    extends Omit<HTMLDreamyProps<"div">, "onChange" | "children">,
        StyleContextSlotProps {}

/**
 * Interactive HSL/HSV color wheel synchronized with the picker value.
 */
export const Wheel = withContext(function ColorPickerWheel(props: ColorPickerWheelProps) {
    const { "data-slot": _dataSlot, ...rest } = props;
    const { color, commitColorValue, disabled, readOnly, setColorValue } = useColorPickerUi();
    const cssColor = useMemo(
        () => formatColor(color, color.alpha < 1 ? "hsl" : "hex"),
        [color]
    );

    return (
        <ColorWheelControl
            {...(rest as unknown as ComponentProps<typeof ColorWheelControl>)}
            color={color}
            cssColor={cssColor}
            disabled={disabled}
            onColorChange={setColorValue}
            onColorCommit={commitColorValue}
            readOnly={readOnly}
            renderThumb={(thumbStyle) => (
                <WheelThumb
                    aria-hidden="true"
                    data-slot="color-picker-wheel-thumb"
                    style={thumbStyle}
                />
            )}
        />
    );
}, "wheel");

const AreaRow = withContext(dreamy.div, "areaRow");

export interface ColorPickerBodyProps extends HTMLDreamyProps<"div"> {}

/**
 * Switches cleanly between the 2D gradient area + vertical hue slider (`view="area"`)
 * and the large interactive color wheel (`view="wheel"`).
 */
export const Body = withContext(function ColorPickerBody(props: ColorPickerBodyProps) {
    const { children, ...rest } = props;
    const { view } = useColorPickerUi();

    return (
        <dreamy.div
            data-slot="color-picker-body"
            data-view={view}
            {...rest}
        >
            {children ??
                (view === "wheel" ? (
                    <WheelWrapper>
                        <Wheel />
                    </WheelWrapper>
                ) : (
                    <AreaRow>
                        <Area>
                            <AreaThumb />
                        </Area>
                        <HueSlider orientation="vertical">
                            <SliderThumb />
                        </HueSlider>
                    </AreaRow>
                ))}
        </dreamy.div>
    );
}, "body");

export interface ColorPickerControlsProps extends HTMLDreamyProps<"div"> {}

/**
 * Horizontal row wrapper for inputs, format selector, and eyedropper controls.
 */
export const Controls = withContext(dreamy.div, "controls");

export interface ColorPickerInputProps
    extends Omit<HTMLDreamyProps<"input">, "value" | "defaultValue" | "children">,
        StyleContextSlotProps {}

/**
 * Text input that parses any valid CSS color on Enter or blur.
 */
export const Input = withContext(function ColorPickerInput(props: ColorPickerInputProps) {
    const { "data-slot": _dataSlot, ...rest } = props;

    return (
        <UiSdkColorPickerInput
            {...(rest as unknown as ComponentProps<typeof UiSdkColorPickerInput>)}
        />
    );
}, "input");

export interface ColorPickerChannelInputProps
    extends Omit<HTMLDreamyProps<"input">, "value" | "defaultValue" | "children">,
        UiSdkColorPickerChannelInputProps,
        StyleContextSlotProps {}

/**
 * Numeric input for editing a single color channel in human-readable units.
 */
export const ChannelInput = withContext(
    function ColorPickerChannelInput(props: ColorPickerChannelInputProps) {
        const { "data-slot": _dataSlot, ...rest } = props;

        return (
            <UiSdkColorPickerChannelInput
                {...(rest as unknown as ComponentProps<typeof UiSdkColorPickerChannelInput>)}
            />
        );
    },
    "channelInput",
    { forwardProps: ["channel"] } as never
);

export interface ColorPickerFormatSelectProps
    extends Omit<HTMLDreamyProps<"select">, "value" | "defaultValue" | "onChange">,
        StyleContextSlotProps {
    /**
     * Color formats listed in the dropdown.
     * @default ["hex", "srgb", "hsl", "oklch"]
     */
    formats?: ColorFormat[];
}

/**
 * Format selector switching between `HEX`, `RGB`, `HSL`, `OKLCH` output representations.
 */
export const FormatSelect = withContext(function ColorPickerFormatSelect(
    props: ColorPickerFormatSelectProps
) {
    const {
        formats = ["hex", "srgb", "hsl", "oklch"],
        "aria-label": ariaLabel = "Color format",
        disabled: disabledProp,
        "data-slot": _dataSlot,
        ...rest
    } = props;
    const { disabled, format, readOnly, setFormat } = useColorPickerUi();
    const isDisabled = Boolean(disabledProp ?? disabled);

    return (
        <dreamy.select
            {...rest}
            aria-label={ariaLabel}
            aria-readonly={readOnly ? true : undefined}
            data-readonly={dataAttr(readOnly)}
            data-slot="color-picker-format-select"
            disabled={isDisabled || readOnly}
            onChange={(event) => {
                if (isDisabled || readOnly) return;
                setFormat(event.currentTarget.value as ColorFormat);
            }}
            value={format}
        >
            {formats.map((item) => (
                <option
                    key={item}
                    value={item}
                >
                    {getFormatLabel(item)}
                </option>
            ))}
        </dreamy.select>
    );
}, "formatSelect");

export interface ColorPickerEyeDropperProps
    extends HTMLDreamyProps<"button">,
        StyleContextSlotProps {}

/**
 * Button to sample a color from anywhere on the screen using the browser EyeDropper API.
 */
export const EyeDropper = withContext(function ColorPickerEyeDropper(
    props: ColorPickerEyeDropperProps
) {
    const { "data-slot": _dataSlot, ...rest } = props;

    return (
        <UiSdkColorPickerEyeDropper
            {...(rest as unknown as ComponentProps<typeof UiSdkColorPickerEyeDropper>)}
        />
    );
}, "eyeDropper");

export interface ColorPickerSwatchProps
    extends HTMLDreamyProps<"div">,
        StyleContextSlotProps {}

/**
 * Read-only swatch filled with the active color (`--color-picker-color`).
 */
export const Swatch = withContext(function ColorPickerSwatch(props: ColorPickerSwatchProps) {
    const { "data-slot": _dataSlot, ...rest } = props;

    return (
        <UiSdkColorPickerSwatch
            {...(rest as unknown as ComponentProps<typeof UiSdkColorPickerSwatch>)}
        />
    );
}, "swatch");

export interface ColorPickerSwatchesProps
    extends HTMLDreamyProps<"div">,
        StyleContextSlotProps {}

/**
 * Accessible listbox of preset color swatches with arrow-key navigation.
 */
export const Swatches = withContext(function ColorPickerSwatches(props: ColorPickerSwatchesProps) {
    const { "data-slot": _dataSlot, ...rest } = props;

    return (
        <UiSdkColorPickerSwatches
            {...(rest as unknown as ComponentProps<typeof UiSdkColorPickerSwatches>)}
        />
    );
}, "swatches");

export interface ColorPickerSwatchItemProps
    extends Omit<HTMLDreamyProps<"button">, "value">,
        UiSdkColorPickerSwatchItemProps,
        StyleContextSlotProps {}

/**
 * Selectable preset color swatch button inside `ColorPicker.Swatches`.
 */
export const SwatchItem = withContext(
    function ColorPickerSwatchItem(props: ColorPickerSwatchItemProps) {
        const { "data-slot": _dataSlot, ...rest } = props;

        return (
            <UiSdkColorPickerSwatchItem
                {...(rest as unknown as ComponentProps<typeof UiSdkColorPickerSwatchItem>)}
            />
        );
    },
    "swatchItem",
    { forwardProps: ["value"] } as never
);

type UiSdkPopoverContentComponentProps = ComponentProps<typeof UiSdkPopoverContent>;
type PickedPopupProps = Pick<
    UiSdkPopoverContentComponentProps,
    | "side"
    | "align"
    | "sideOffset"
    | "alignOffset"
    | "collisionPadding"
    | "container"
    | "initialFocus"
    | "finalFocus"
    | "keepMounted"
>;

export interface ColorPickerContentProps
    extends DreamyHostProps<HTMLDreamyProps<"div">, PickedPopupProps, "children">,
        PickedPopupProps,
        StyleContextSlotProps {
    children?: ReactNode;
    /**
     * Optional custom click handler forwarded to the default header `SwatchButton`.
     */
    onSwatchClick?: (value: string) => void;
    /**
     * Props forwarded to the internal MotionBox animation wrapper.
     */
    motionProps?: Omit<MotionBoxProps, "children">;
}

/**
 * Floating popup panel for `ColorPicker` (uses `bg.panel` and top-layer popover + Motion transitions).
 * Renders the default header + area/wheel layout when `children` are omitted.
 */
export const Content = withContext(
    function ColorPickerContent(props: ColorPickerContentProps) {
        const {
            children,
            onSwatchClick,
            motionProps,
            side = "bottom",
            align = "start",
            sideOffset = 8,
            alignOffset,
            collisionPadding,
            container,
            initialFocus,
            finalFocus,
            keepMounted,
            style,
            "data-slot": _dataSlot,
            ...rest
        } = props;

        const { color, motion, reduceMotion } = useColorPickerUi();
        const { popover: popoverVariants } = useMotionVariants();
        const cssColor = useMemo(
            () => formatColor(color, color.alpha < 1 ? "hsl" : "hex"),
            [color]
        );

        const renderContent: UiSdkPopoverContentComponentProps["render"] = (partProps, state) => {
            const {
                ref: partRef,
                style: partStyle,
                children: partChildren,
                ...restPartProps
            } = partProps as React.ComponentPropsWithRef<"div">;
            const contentState = state as PopoverContentState | undefined;
            const isOpen = contentState?.open ?? motion.isOpen;

            if (contentState?.presentation === "sheet") {
                return (
                    <div
                        {...(restPartProps as React.ComponentProps<"div">)}
                        ref={partRef}
                        style={partStyle as React.CSSProperties | undefined}
                    >
                        {partChildren}
                    </div>
                );
            }

            return (
                <MotionBox
                    {...(restPartProps as Record<string, unknown>)}
                    animate={isOpen ? "initial" : "exit"}
                    initial={reduceMotion ? false : "exit"}
                    ref={mergeMotionRefs(partRef, (el) => {
                        motion.register("content", el as HTMLElement | null);
                    })}
                    style={partStyle as React.CSSProperties | undefined}
                    variants={transformReducedMotion(popoverVariants, reduceMotion)}
                    {...motionProps}
                    onAnimationComplete={(definition) => {
                        if (!isOpen) {
                            motion.notifyAnimationComplete("content");
                        }
                        motionProps?.onAnimationComplete?.(definition);
                    }}
                >
                    {partChildren}
                </MotionBox>
            );
        };

        return (
            <UiSdkPopoverContent
                {...(rest as unknown as UiSdkPopoverContentComponentProps)}
                align={align}
                alignOffset={alignOffset}
                collisionPadding={collisionPadding}
                container={container}
                data-slot="color-picker-content"
                finalFocus={finalFocus}
                initialFocus={initialFocus}
                keepMounted={keepMounted}
                render={renderContent}
                side={side}
                sideOffset={sideOffset}
                style={
                    {
                        "--color-picker-color": cssColor,
                        ...(style as React.CSSProperties | undefined)
                    } as React.CSSProperties
                }
            >
                {children ?? (
                    <>
                        <Header onSwatchClick={onSwatchClick} />
                        <Body />
                    </>
                )}
            </UiSdkPopoverContent>
        );
    },
    "content",
    { forwardProps: ["container", "align"] } as never
);

export interface ColorPickerPanelProps extends HTMLDreamyProps<"div"> {
    /**
     * Optional custom click handler forwarded to the default header `SwatchButton`.
     */
    onSwatchClick?: (value: string) => void;
}

/**
 * Standalone inline panel container (uses `bg.surface`, never renders a popup or trigger).
 * Renders the default header + area/wheel layout when `children` are omitted.
 */
export const Panel = withContext(function ColorPickerPanel(props: ColorPickerPanelProps) {
    const { children, onSwatchClick, ...rest } = props;

    return (
        <dreamy.div
            data-slot="color-picker-panel"
            {...rest}
        >
            {children ?? (
                <>
                    <Header onSwatchClick={onSwatchClick} />
                    <Body />
                </>
            )}
        </dreamy.div>
    );
}, "panel");

export interface ColorPickerInlineProps extends Omit<ColorPickerRootProps, "inline" | "open" | "defaultOpen" | "onOpenChange"> {
    /**
     * Optional custom click handler forwarded to the default header `SwatchButton`.
     */
    onSwatchClick?: (value: string) => void;
}

/**
 * Standalone inline ColorPicker without any trigger or popup (`bg.surface`).
 * Renders the full reference-image picker directly in the page layout.
 */
export function Inline(props: ColorPickerInlineProps) {
    const { children, onSwatchClick, ...rootProps } = props;

    return (
        <Root
            {...rootProps}
            inline
        >
            {typeof children === "function" ? (
                (state: ColorPickerState) => (
                    <Panel onSwatchClick={onSwatchClick}>{children(state)}</Panel>
                )
            ) : (
                <Panel onSwatchClick={onSwatchClick}>{children}</Panel>
            )}
        </Root>
    );
}
