"use client";

import { ariaAttr, callAllHandlers, dataAttr } from "@dreamy-ui/react";
import {
    type CSSProperties,
    type SyntheticEvent,
    cloneElement,
    useEffect,
    useRef
} from "react";
import { type HTMLDreamyProps, dreamy, splitCssProps } from "styled-system/jsx";
import { image } from "styled-system/recipes";
import { Box, type BoxProps } from "../box";

export interface ImageProps extends HTMLDreamyProps<"img"> {
    /**
     * Fallback image `src` to show if image fails.
     */
    fallbackSrc?: string;
    /**
     * If `true`, image will zoom in on hover
     *
     * @default false
     */
    zoomOnHover?: boolean;
    /**
     * If `true`, 2nd image will be placed behind with a blur effect
     *
     * @default false
     */
    blurShadow?: boolean;
    /**
     * The props of the wrapper
     */
    wrapperProps?: BoxProps;
    /**
     * The options of the hover on zoom
     */
    zoomOptions?: {
        scale?: number;
        duration?: string;
    };
    /**
     * The options of the blur shadow
     */
    blurOptions?: {
        scale?: number;
        radius?: string;
        opacity?: number;
    };
}

const StyledImage = dreamy("img", image);

function stripRecipeClass(className: unknown): string | undefined {
    if (typeof className !== "string") {
        return undefined;
    }
    const filtered = className
        .split(/\s+/)
        .filter((token) => token && token !== "dreamy-image")
        .join(" ");
    return filtered || undefined;
}

/**
 * Image component — native image with useful helpers.
 *
 * @see Docs https://dreamy-ui.com/docs/components/image
 *
 * @example
 * ```tsx
 * <Image src="/photo.jpg" alt="Photo" />
 * ```
 */
export function Image(props: ImageProps) {
    const {
        fallbackSrc,
        src,
        srcSet,
        loading,
        crossOrigin,
        referrerPolicy,
        zoomOnHover,
        blurShadow,
        wrapperProps,
        zoomOptions,
        blurOptions,
        onError,
        onLoad,
        className,
        ...rest
    } = props;

    const mainErroredSrcRef = useRef<string | null>(null);
    const blurErroredSrcRef = useRef<string | null>(null);
    const srcKey = src ?? "";

    useEffect(() => {
        mainErroredSrcRef.current = null;
        blurErroredSrcRef.current = null;
    }, [src, fallbackSrc]);

    const applyFallback = (
        erroredRef: { current: string | null },
        e: SyntheticEvent<HTMLImageElement>
    ) => {
        if (fallbackSrc && erroredRef.current !== srcKey) {
            erroredRef.current = srcKey;
            e.currentTarget.src = fallbackSrc;
        }
    };

    const handleMainError = callAllHandlers(
        (e: SyntheticEvent<HTMLImageElement>) => applyFallback(mainErroredSrcRef, e),
        onError
    );

    const handleBlurError = (e: SyntheticEvent<HTMLImageElement>) =>
        applyFallback(blurErroredSrcRef, e);

    const hasWrapper = Boolean(blurShadow || zoomOnHover);
    const [cssProps, domProps] = hasWrapper ? splitCssProps(rest) : [{}, rest];

    const img = (
        <StyledImage
            src={src}
            srcSet={srcSet}
            crossOrigin={crossOrigin}
            loading={loading}
            referrerPolicy={referrerPolicy}
            className={className}
            data-zoomed={dataAttr(zoomOnHover)}
            {...(domProps as HTMLDreamyProps<"img">)}
            onError={handleMainError}
            onLoad={onLoad}
        />
    );

    if (hasWrapper) {
        return (
            <Box
                render={<div />}
                data-part="wrapper"
                {...(cssProps as BoxProps)}
                {...wrapperProps}
                style={
                    {
                        "--hover-zoom-scale": zoomOptions?.scale,
                        "--hover-zoom-duration": zoomOptions?.duration,
                        "--blurred-zoom-scale": blurOptions?.scale,
                        "--blur-radius": blurOptions?.radius,
                        "--blurred-opacity": blurOptions?.opacity,
                        ...wrapperProps?.style
                    } as CSSProperties
                }
            >
                {zoomOnHover ? (
                    <Box
                        render={<div />}
                        data-part="wrapper-zoomed"
                    >
                        {img}
                    </Box>
                ) : (
                    img
                )}
                {blurShadow &&
                    cloneElement(img, {
                        id: undefined,
                        "data-testid": undefined,
                        "data-part": "blurred",
                        className: stripRecipeClass(className),
                        "aria-hidden": ariaAttr(true),
                        onError: handleBlurError,
                        onLoad: undefined
                    })}
            </Box>
        );
    }

    return img;
}
