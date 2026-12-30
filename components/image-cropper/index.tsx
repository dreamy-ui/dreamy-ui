"use client";

import { type DreamyHostProps, type StyleContextSlotProps, dataAttr } from "@dreamy-ui/react";
import {
    type ImageCrop,
    type ImageCropperApi,
    type ImageCropperChangeOptions,
    type ImageCropperController,
    type ImageCropperCropChangeDetails,
    type ImageCropperCropChangeReason,
    type ImageCropperCropCommitDetails,
    type ImageCropperFlipDirection,
    type ImageCropperFlipProps as UiSdkImageCropperFlipProps,
    type ImageCropperHandlePosition,
    type ImageCropperHandleProps as UiSdkImageCropperHandleProps,
    type ImageCropperHandleState,
    type ImageCropperMode,
    type ImageCropperOptions,
    type ImageCropperPrimitive,
    type ImageCropperShape,
    type ImageCropperState,
    type ImageRotation,
    ImageCropper as UiSdkImageCropper,
    ImageCropperFlip as UiSdkImageCropperFlip,
    ImageCropperGrid as UiSdkImageCropperGrid,
    ImageCropperHandle as UiSdkImageCropperHandle,
    ImageCropperImage as UiSdkImageCropperImage,
    ImageCropperRotate as UiSdkImageCropperRotate,
    ImageCropperSelection as UiSdkImageCropperSelection,
    ImageCropperViewport as UiSdkImageCropperViewport,
    createImageCropperController
} from "@ui-sdk/react/image-cropper";
import {
    type ComponentProps,
    type ReactNode,
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState
} from "react";
import { type HTMLDreamyProps, createStyleContext, dreamy } from "styled-system/jsx";
import { type ImageCropperVariantProps, imageCropper } from "styled-system/recipes";
import { Button, type ButtonProps } from "../button";
import * as Slider from "../slider";

const { withProvider, withContext } = createStyleContext(imageCropper);

export { createImageCropperController };
export type {
    ImageCrop,
    ImageCropperApi,
    ImageCropperChangeOptions,
    ImageCropperController,
    ImageCropperCropChangeDetails,
    ImageCropperCropChangeReason,
    ImageCropperCropCommitDetails,
    ImageCropperFlipDirection,
    ImageCropperHandlePosition,
    ImageCropperHandleState,
    ImageCropperMode,
    ImageCropperOptions,
    ImageCropperPrimitive,
    ImageCropperShape,
    ImageCropperState,
    ImageRotation
};

const ALL_HANDLES: readonly ImageCropperHandlePosition[] = [
    "nw",
    "n",
    "ne",
    "e",
    "se",
    "s",
    "sw",
    "w"
];
const CORNER_HANDLES: readonly ImageCropperHandlePosition[] = ["nw", "ne", "se", "sw"];

interface ImageCropperUiContextValue {
    controller: ImageCropperController;
    zoom: number;
    maxZoom: number;
    disabled: boolean;
    setZoom: (nextZoom: number) => void;
    reset: () => void;
}

const ImageCropperUiContext = createContext<ImageCropperUiContextValue | null>(null);

function useImageCropperUi() {
    const context = useContext(ImageCropperUiContext);
    if (!context) {
        throw new Error("ImageCropper parts must be used inside ImageCropper.Root");
    }
    return context;
}

function RotateCwIcon() {
    return (
        <svg
            aria-hidden="true"
            fill="none"
            height="14"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
            width="14"
        >
            <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
            <path d="M21 3v5h-5" />
        </svg>
    );
}

function FlipHorizontalIcon() {
    return (
        <svg
            aria-hidden="true"
            fill="none"
            height="14"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
            width="14"
        >
            <path d="M8 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h3" />
            <path d="M16 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3" />
            <path d="M12 20v2" />
            <path d="M12 14v2" />
            <path d="M12 8v2" />
            <path d="M12 2v2" />
        </svg>
    );
}

function FlipVerticalIcon() {
    return (
        <svg
            aria-hidden="true"
            fill="none"
            height="14"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
            width="14"
        >
            <path d="M21 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v3" />
            <path d="M21 16v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3" />
            <path d="M4 12H2" />
            <path d="M10 12H8" />
            <path d="M16 12h-2" />
            <path d="M22 12h-2" />
        </svg>
    );
}

function ResetIcon() {
    return (
        <svg
            aria-hidden="true"
            fill="none"
            height="14"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
            width="14"
        >
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
        </svg>
    );
}

export interface ImageCropperRootProps
    extends ImageCropperVariantProps,
        ImageCropperOptions,
        DreamyHostProps<HTMLDreamyProps<"div">, ImageCropperOptions, "children">,
        StyleContextSlotProps {
    children?: ReactNode | ((state: ImageCropperState) => ReactNode);
}

function ImageCropperRootImpl(props: ImageCropperRootProps) {
    const {
        children,
        controller: externalController,
        src,
        crop: cropProp,
        defaultCrop,
        maxZoom = 10,
        disabled = false,
        onCropChange,
        "data-slot": _dataSlot,
        ...rest
    } = props;

    const [fallbackController] = useState(() => createImageCropperController());
    const activeController = externalController ?? fallbackController;
    const [zoom, setZoomState] = useState(1);
    const [status, setStatus] = useState<"loading" | "loaded" | "error">("loading");
    const initialCropRef = useRef<ImageCrop | null>(cropProp ?? defaultCrop ?? null);
    const srcVersionRef = useRef(0);
    const isMountedRef = useRef(true);

    useEffect(() => {
        isMountedRef.current = true;
        return () => {
            isMountedRef.current = false;
        };
    }, []);

    useEffect(() => {
        srcVersionRef.current += 1;
        initialCropRef.current = cropProp ?? defaultCrop ?? null;
        setZoomState(1);
        setStatus("loading");
    }, [src, cropProp, defaultCrop]);

    const syncZoomFromController = useCallback(
        (version: number) => {
            queueMicrotask(() => {
                if (!isMountedRef.current || srcVersionRef.current !== version) {
                    return;
                }
                const nextZoom = activeController.getZoom();
                if (Number.isFinite(nextZoom)) {
                    setZoomState(Math.round(nextZoom * 100) / 100);
                }
            });
        },
        [activeController]
    );

    const handleCropChange = useCallback(
        (crop: Required<ImageCrop>, details: ImageCropperCropChangeDetails) => {
            if (!details.canceled) {
                if (!initialCropRef.current) {
                    initialCropRef.current = { ...crop };
                }
                // Defer getZoom() until UI SDK commits the new crop into its store.
                syncZoomFromController(srcVersionRef.current);
            }
            onCropChange?.(crop, details);
        },
        [onCropChange, syncZoomFromController]
    );

    const controlsDisabled = disabled || status !== "loaded";

    const setZoom = useCallback(
        (nextZoom: number) => {
            if (controlsDisabled || !Number.isFinite(nextZoom)) {
                return;
            }
            const clamped = Math.min(maxZoom, Math.max(1, nextZoom));
            const changed = activeController.setZoom(clamped);
            if (changed) {
                setZoomState(Math.round(clamped * 100) / 100);
            }
        },
        [activeController, controlsDisabled, maxZoom]
    );

    const reset = useCallback(() => {
        if (controlsDisabled) {
            return;
        }
        const version = srcVersionRef.current;
        const current = activeController.getCrop();
        if (initialCropRef.current) {
            activeController.setCrop(initialCropRef.current);
            syncZoomFromController(version);
            return;
        }
        if (current) {
            activeController.setCrop({
                ...current,
                rotation: 0,
                flipX: false,
                flipY: false
            });
            activeController.setZoom(1);
            syncZoomFromController(version);
        }
    }, [activeController, controlsDisabled, syncZoomFromController]);

    const uiValue = useMemo<ImageCropperUiContextValue>(
        () => ({
            controller: activeController,
            zoom,
            maxZoom,
            disabled: controlsDisabled,
            setZoom,
            reset
        }),
        [activeController, controlsDisabled, maxZoom, reset, setZoom, zoom]
    );

    return (
        <ImageCropperUiContext.Provider value={uiValue}>
            <UiSdkImageCropper
                {...(rest as unknown as Omit<ComponentProps<typeof UiSdkImageCropper>, "children">)}
                controller={activeController}
                crop={cropProp}
                defaultCrop={defaultCrop}
                disabled={disabled}
                maxZoom={maxZoom}
                onCropChange={handleCropChange}
                src={src}
            >
                {(state) => (
                    <>
                        <ImageCropperStatusSync
                            onStatusChange={setStatus}
                            status={state.error ? "error" : state.loading ? "loading" : "loaded"}
                        />
                        {typeof children === "function" ? children(state) : children}
                    </>
                )}
            </UiSdkImageCropper>
        </ImageCropperUiContext.Provider>
    );
}

function ImageCropperStatusSync({
    status,
    onStatusChange
}: {
    status: "loading" | "loaded" | "error";
    onStatusChange: (status: "loading" | "loaded" | "error") => void;
}) {
    useEffect(() => {
        onStatusChange(status);
    }, [onStatusChange, status]);
    return null;
}

/**
 * ImageCropper Root — manages crop geometry, rotation, flip, zoom, and loading state.
 *
 * @see Docs https://dreamy-ui.com/docs/components/image-cropper
 */
export const Root = withProvider(ImageCropperRootImpl, "root", {
    forwardProps: ["aspectRatio", "minWidth", "minHeight", "debug"]
} as never);

export interface ImageCropperViewportProps
    extends HTMLDreamyProps<"div">,
        StyleContextSlotProps {}

/**
 * Viewport container framing the image and crop selection.
 */
export const Viewport = withContext(function ImageCropperViewport(
    props: ImageCropperViewportProps
) {
    const { "data-slot": _dataSlot, ...rest } = props;

    return (
        <UiSdkImageCropperViewport
            {...(rest as unknown as ComponentProps<typeof UiSdkImageCropperViewport>)}
        />
    );
}, "viewport");

export interface ImageCropperImageProps
    extends HTMLDreamyProps<"img">,
        StyleContextSlotProps {}

/**
 * Image element positioned, rotated, and flipped according to the crop state.
 */
export const Image = withContext(function ImageCropperImage(props: ImageCropperImageProps) {
    const { "data-slot": _dataSlot, alt = "", ref: forwardedRef, ...rest } = props;
    const imgRef = useRef<HTMLImageElement | null>(null);

    // Ensure cached / SSR-hydrated / inline SVG data-URL images notify UI SDK even if `load` fired before hydration.
    useEffect(() => {
        const el = imgRef.current;
        if (!el) {
            return;
        }
        const checkLoaded = () => {
            if (el.complete && el.naturalWidth > 0 && el.hasAttribute("data-loading")) {
                el.dispatchEvent(new Event("load"));
            }
        };
        checkLoaded();
        const raf = requestAnimationFrame(checkLoaded);
        return () => cancelAnimationFrame(raf);
    }, []);

    return (
        <UiSdkImageCropperImage
            {...(rest as unknown as ComponentProps<typeof UiSdkImageCropperImage>)}
            alt={alt}
            ref={(node) => {
                imgRef.current = node;
                if (typeof forwardedRef === "function") {
                    forwardedRef(node);
                } else if (forwardedRef && "current" in forwardedRef) {
                    (forwardedRef as React.MutableRefObject<HTMLImageElement | null>).current =
                        node;
                }
            }}
        />
    );
}, "image");

export interface ImageCropperSelectionProps
    extends Omit<HTMLDreamyProps<"div">, "children">,
        StyleContextSlotProps {
    children?: ReactNode;
}

/**
 * Interactive crop selection box (movable in `box` mode, fixed in `frame` mode).
 */
export const Selection = withContext(function ImageCropperSelection(
    props: ImageCropperSelectionProps
) {
    const { "data-slot": _dataSlot, ...rest } = props;

    return (
        <UiSdkImageCropperSelection
            {...(rest as unknown as ComponentProps<typeof UiSdkImageCropperSelection>)}
        />
    );
}, "selection");

export interface ImageCropperGridProps
    extends HTMLDreamyProps<"div">,
        StyleContextSlotProps {
    /**
     * When `true`, keeps the rule-of-thirds overlay visible even while not dragging.
     * @default false
     */
    alwaysVisible?: boolean;
}

/**
 * Rule-of-thirds grid overlay drawn across the crop selection.
 */
export const Grid = withContext(function ImageCropperGrid(props: ImageCropperGridProps) {
    const { alwaysVisible = false, "data-slot": _dataSlot, ...rest } = props;

    return (
        <UiSdkImageCropperGrid
            {...(rest as unknown as ComponentProps<typeof UiSdkImageCropperGrid>)}
            data-always-visible={dataAttr(alwaysVisible)}
        />
    );
}, "grid");

export interface ImageCropperHandleProps
    extends DreamyHostProps<HTMLDreamyProps<"div">, UiSdkImageCropperHandleProps, "children">,
        UiSdkImageCropperHandleProps,
        StyleContextSlotProps {
    children?: ReactNode;
}

/**
 * Resize handle attached to one corner or edge of the crop selection.
 */
export const Handle = withContext(
    function ImageCropperHandle(props: ImageCropperHandleProps) {
        const { "data-slot": _dataSlot, ...rest } = props;

        return (
            <UiSdkImageCropperHandle
                {...(rest as unknown as ComponentProps<typeof UiSdkImageCropperHandle>)}
            />
        );
    },
    "handle",
    { forwardProps: ["position"] } as never
);

export interface ImageCropperHandlesProps {
    /**
     * When `true`, renders only the four corner handles (`nw`, `ne`, `se`, `sw`).
     * @default false
     */
    cornersOnly?: boolean;
    /**
     * Explicit list of handle positions to render.
     */
    positions?: readonly ImageCropperHandlePosition[];
}

/**
 * Convenience helper rendering all 8 edge/corner handles (or corners only) inside `ImageCropper.Viewport`.
 */
export function Handles(props: ImageCropperHandlesProps) {
    const { cornersOnly = false, positions } = props;
    const list = positions ?? (cornersOnly ? CORNER_HANDLES : ALL_HANDLES);

    return (
        <>
            {list.map((position) => (
                <Handle
                    key={position}
                    position={position}
                />
            ))}
        </>
    );
}

export interface ImageCropperControlsProps extends HTMLDreamyProps<"div"> {}

/**
 * Toolbar container for zoom slider, rotate, flip, and reset buttons.
 */
export const Controls = withContext(dreamy.div, "controls");

export interface ImageCropperActionsProps extends HTMLDreamyProps<"div"> {}

/**
 * Inline group container for action buttons inside `ImageCropper.Controls`.
 */
export const Actions = withContext(dreamy.div, "actions");

export interface ImageCropperZoomGroupProps extends HTMLDreamyProps<"div"> {}

/**
 * Wrapper pairing a zoom label/readout with `ImageCropper.Zoom`.
 */
export const ZoomGroup = withContext(dreamy.div, "zoomGroup");

export interface ImageCropperZoomProps
    extends Omit<HTMLDreamyProps<"div">, "onChange" | "defaultValue" | "value">,
        StyleContextSlotProps {
    /**
     * Step increment for the Dreamy `Slider` zoom control.
     * @default 0.05
     */
    step?: number;
    /**
     * Accessible label for the zoom slider.
     * @default "Zoom"
     */
    "aria-label"?: string;
    /**
     * Show the numeric zoom multiplier readout (e.g. `1.5×`) beside the slider.
     * @default true
     */
    showValue?: boolean;
}

const ZoomValue = withContext(dreamy.span, "zoomValue");

/**
 * Dreamy `Slider`-powered zoom control synchronized with `ImageCropper`.
 */
export const Zoom = withContext(function ImageCropperZoom(props: ImageCropperZoomProps) {
    const {
        step = 0.05,
        "aria-label": ariaLabel = "Zoom",
        showValue = true,
        "data-slot": _dataSlot,
        ...rest
    } = props;
    const { disabled, maxZoom, setZoom, zoom } = useImageCropperUi();

    return (
        <dreamy.div
            data-slot="image-cropper-zoom"
            {...rest}
        >
            <Slider.Root
                aria-label={ariaLabel}
                disabled={disabled}
                max={maxZoom}
                min={1}
                onValueChange={(next) => setZoom(next)}
                size="sm"
                step={step}
                value={zoom}
            >
                <Slider.Track>
                    <Slider.FilledTrack />
                    <Slider.Thumb />
                </Slider.Track>
            </Slider.Root>
            {showValue ? <ZoomValue>{zoom.toFixed(1)}×</ZoomValue> : null}
        </dreamy.div>
    );
}, "zoom");

export interface ImageCropperRotateProps
    extends Omit<HTMLDreamyProps<"button">, "onClick" | "type">,
        Pick<ButtonProps, "variant" | "size" | "disableRipple">,
        StyleContextSlotProps {}

/**
 * Dreamy `Button` that rotates the image 90 degrees clockwise.
 */
export const Rotate = withContext(function ImageCropperRotate(props: ImageCropperRotateProps) {
    const {
        "data-slot": _dataSlot,
        children = "Rotate",
        variant = "outline",
        size = "xs",
        disableRipple,
        ...rest
    } = props;

    return (
        <UiSdkImageCropperRotate
            {...(rest as unknown as ComponentProps<typeof UiSdkImageCropperRotate>)}
            render={(partProps) => {
                const { children: partChildren, ...buttonPartProps } =
                    partProps as ComponentProps<"button">;
                return (
                    <Button
                        {...(buttonPartProps as unknown as ButtonProps)}
                        disableRipple={disableRipple}
                        leftIcon={<RotateCwIcon />}
                        size={size}
                        variant={variant}
                    >
                        {partChildren}
                    </Button>
                );
            }}
        >
            {children}
        </UiSdkImageCropperRotate>
    );
}, "rotate");

export interface ImageCropperFlipProps
    extends Omit<HTMLDreamyProps<"button">, "direction" | "onClick" | "type">,
        UiSdkImageCropperFlipProps,
        Pick<ButtonProps, "variant" | "size" | "disableRipple">,
        StyleContextSlotProps {}

/**
 * Dreamy `Button` that mirrors the image horizontally or vertically.
 */
export const Flip = withContext(
    function ImageCropperFlip(props: ImageCropperFlipProps) {
        const {
            "data-slot": _dataSlot,
            direction = "horizontal",
            children,
            variant = "outline",
            size = "xs",
            disableRipple,
            ...rest
        } = props;

        return (
            <UiSdkImageCropperFlip
                {...(rest as unknown as ComponentProps<typeof UiSdkImageCropperFlip>)}
                direction={direction}
                render={(partProps) => {
                    const { children: partChildren, ...buttonPartProps } =
                        partProps as ComponentProps<"button">;
                    return (
                        <Button
                            {...(buttonPartProps as unknown as ButtonProps)}
                            disableRipple={disableRipple}
                            leftIcon={
                                direction === "vertical" ? (
                                    <FlipVerticalIcon />
                                ) : (
                                    <FlipHorizontalIcon />
                                )
                            }
                            size={size}
                            variant={variant}
                        >
                            {partChildren}
                        </Button>
                    );
                }}
            >
                {children ?? (direction === "vertical" ? "Flip V" : "Flip H")}
            </UiSdkImageCropperFlip>
        );
    },
    "flip",
    { forwardProps: ["direction"] } as never
);

export interface ImageCropperResetProps
    extends Omit<HTMLDreamyProps<"button">, "type">,
        Pick<ButtonProps, "variant" | "size" | "disableRipple">,
        StyleContextSlotProps {}

/**
 * Dreamy `Button` that resets zoom, rotation, flip, and crop bounds to their initial state.
 */
export const Reset = withContext(function ImageCropperReset(props: ImageCropperResetProps) {
    const {
        children = "Reset",
        variant = "ghost",
        size = "xs",
        disableRipple,
        onClick,
        disabled: disabledProp,
        "data-slot": _dataSlot,
        ...rest
    } = props;
    const { disabled, reset } = useImageCropperUi();

    return (
        <Button
            {...(rest as unknown as ButtonProps)}
            data-slot="image-cropper-reset"
            disableRipple={disableRipple}
            disabled={disabledProp ?? disabled}
            leftIcon={<ResetIcon />}
            onClick={(event) => {
                onClick?.(event as unknown as React.MouseEvent<HTMLButtonElement>);
                if (!event.defaultPrevented) {
                    reset();
                }
            }}
            size={size}
            type="button"
            variant={variant}
        >
            {children}
        </Button>
    );
}, "reset");

export interface ImageCropperStatusProps extends HTMLDreamyProps<"div"> {}

/**
 * Overlay status container for custom loading or error messaging inside `ImageCropper.Viewport`.
 */
export const Status = withContext(dreamy.div, "status");
