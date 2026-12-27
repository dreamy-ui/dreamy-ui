"use client";

import {
    Avatar as UiSdkAvatar,
    AvatarFallback as UiSdkAvatarFallback,
    type AvatarFallbackProps as UiSdkAvatarFallbackProps,
    AvatarImage as UiSdkAvatarImage,
    type AvatarLoadingStatus,
    type AvatarLoadingStatusChangeReason,
    type AvatarState
} from "@ui-sdk/react/avatar";
import { type RenderProp } from "@ui-sdk/react/primitive";
import type { ChangeDetails } from "@ui-sdk/core";
import {
    compact,
    getValidChildren,
    initials
} from "@dreamy-ui/react";
import { type CSSProperties, Children, cloneElement, createContext, isValidElement, useContext } from "react";
import { css, cx } from "styled-system/css";
import { type HTMLDreamyProps, dreamy, splitCssProps } from "styled-system/jsx";
import { type AvatarVariantProps, avatar } from "styled-system/recipes";
import type { SystemProperties } from "styled-system/types";
import { Box } from "../box";
import { Flex, type FlexProps } from "../flex";
import { Icon } from "../icon";

export type { AvatarLoadingStatus, AvatarLoadingStatusChangeReason, AvatarState };

export interface AvatarOptions {
    name?: string;
    children?: React.ReactNode | ((state: AvatarState) => React.ReactNode);
    src?: string;
    srcSet?: string;
    alt?: string;
    sizes?: string;
    loading?: "eager" | "lazy";
    borderColor?: SystemProperties["borderColor"];
    onError?: () => void;
    /**
     * Runs when the image's loading status changes: `"loading"`, `"loaded"`,
     * `"error"`, and `"idle"` when it leaves the page.
     */
    onLoadingStatusChange?: (
        status: AvatarLoadingStatus,
        details: ChangeDetails<AvatarLoadingStatusChangeReason>
    ) => void;
    icon?: React.ReactElement;
    /**
     * Custom fallback content or state function rendered inside `AvatarFallback`.
     */
    fallback?: React.ReactNode | ((state: AvatarState) => React.ReactNode);
    /**
     * Delay in milliseconds before showing the fallback while the image loads.
     */
    delay?: number;
    /**
     * Alias for `delay`.
     */
    fallbackDelay?: number;
    getInitials?: (name: string) => string;
    referrerPolicy?: React.HTMLAttributeReferrerPolicy;
    render?: RenderProp<AvatarState>;
    debug?: boolean;
}

function GenericAvatarIcon(props: HTMLDreamyProps<"svg">) {
    return (
        <Icon
            data-part="fallback-icon"
            viewBox="0 0 128 128"
            {...(props as React.ComponentProps<typeof Icon>)}
            aria-hidden
        >
            <path
                d="M103,102.1388 C93.094,111.92 79.3504,118 64.1638,118 C48.8056,118 34.9294,111.768 25,101.7892 L25,95.2 C25,86.8096 31.981,80 40.6,80 L87.4,80 C96.019,80 103,86.8096 103,95.2 L103,102.1388 Z"
                fill="currentColor"
            />
            <path
                d="M63.9961647,24 C51.2938136,24 41,34.2938136 41,46.9961647 C41,59.7061864 51.2938136,70 63.9961647,70 C76.6985159,70 87,59.7061864 87,46.9961647 C87,34.2938136 76.6985159,24 63.9961647,24"
                fill="currentColor"
            />
        </Icon>
    );
}

export interface AvatarProps
    extends Omit<
            HTMLDreamyProps<"span">,
            "onError" | "children" | "render" | keyof AvatarOptions | keyof AvatarVariantProps
        >,
        AvatarOptions,
        AvatarVariantProps {
    crossOrigin?: "" | "anonymous" | "use-credentials";
    iconLabel?: string;
}

const StyledAvatar = dreamy(UiSdkAvatar, avatar);
const AvatarDelayContext = createContext<number | undefined>(undefined);

export interface AvatarImageProps
    extends Omit<HTMLDreamyProps<"img">, "children" | "render" | "className" | "style"> {
    render?: RenderProp<AvatarState>;
    className?: string | ((state: AvatarState) => string | undefined);
    style?: React.CSSProperties | ((state: AvatarState) => React.CSSProperties | undefined);
}

/**
 * AvatarImage — renders the underlying `<img>` inside `Avatar`.
 */
export function AvatarImage({ className, style, render, ...rest }: AvatarImageProps) {
    const [cssProps, domProps] = splitCssProps(rest);
    const extraClass = css(cssProps);
    const resolvedClassName =
        typeof className === "function"
            ? (state: AvatarState) => cx(className(state), extraClass)
            : cx(className, extraClass);

    return (
        <UiSdkAvatarImage
            data-part="image"
            {...(domProps as unknown as React.ComponentProps<typeof UiSdkAvatarImage>)}
            className={resolvedClassName}
            render={render}
            style={style}
        />
    );
}

export interface AvatarFallbackProps
    extends UiSdkAvatarFallbackProps,
        Omit<HTMLDreamyProps<"span">, "children" | "render" | "className" | "style"> {
    render?: RenderProp<AvatarState>;
    children?: React.ReactNode | ((state: AvatarState) => React.ReactNode);
    className?: string | ((state: AvatarState) => string | undefined);
    style?: React.CSSProperties | ((state: AvatarState) => React.CSSProperties | undefined);
}

/**
 * AvatarFallback — renders initials, icon, or custom fallback while no image is loaded.
 */
export function AvatarFallback({
    className,
    style,
    delay,
    render,
    children,
    ...rest
}: AvatarFallbackProps) {
    const contextDelay = useContext(AvatarDelayContext);
    const resolvedDelay = delay ?? contextDelay;
    const [cssProps, domProps] = splitCssProps(rest);
    const extraClass = css(cssProps);
    const resolvedClassName =
        typeof className === "function"
            ? (state: AvatarState) => cx(className(state), extraClass)
            : cx(className, extraClass);

    return (
        <UiSdkAvatarFallback
            data-part="name"
            {...(domProps as unknown as React.ComponentProps<typeof UiSdkAvatarFallback>)}
            className={resolvedClassName}
            delay={resolvedDelay}
            render={render}
            style={style as CSSProperties | undefined}
        >
            {children}
        </UiSdkAvatarFallback>
    );
}

/**
 * Avatar component — displays a user's profile image with initials or icon fallback powered by UI SDK.
 *
 * @see Docs https://dreamy-ui.com/docs/components/avatar
 */
export function Avatar({
    src,
    srcSet,
    alt,
    sizes,
    name,
    onError,
    onLoad: onLoadProp,
    onLoadingStatusChange,
    getInitials = initials,
    icon = <GenericAvatarIcon />,
    iconLabel = "avatar",
    fallback,
    delay,
    fallbackDelay,
    loading,
    children,
    crossOrigin,
    referrerPolicy,
    render,
    debug,
    ...rest
}: AvatarProps) {
    const resolvedDelay = delay ?? fallbackDelay;

    const childArray = typeof children === "function" ? [] : Children.toArray(children);
    const hasCustomParts = childArray.some(
        (child) =>
            isValidElement(child) &&
            (child.type === AvatarImage ||
                child.type === AvatarFallback ||
                child.type === UiSdkAvatarImage ||
                child.type === UiSdkAvatarFallback)
    );

    const renderAutoParts = () => (
        <>
            <UiSdkAvatarFallback
                aria-label={name ? name : iconLabel}
                data-part="name"
                delay={resolvedDelay}
                role="img"
            >
                {fallback !== undefined
                    ? fallback
                    : name
                      ? getInitials(name)
                      : icon}
            </UiSdkAvatarFallback>
            {src ? (
                <UiSdkAvatarImage
                    alt={alt ?? name}
                    crossOrigin={crossOrigin}
                    data-part="image"
                    loading={loading}
                    onLoad={onLoadProp as React.ReactEventHandler<HTMLImageElement> | undefined}
                    referrerPolicy={referrerPolicy}
                    sizes={sizes}
                    src={src}
                    srcSet={srcSet}
                />
            ) : null}
        </>
    );

    return (
        <AvatarDelayContext.Provider value={resolvedDelay}>
            <StyledAvatar
                {...rest}
                data-part="root"
                debug={debug}
                fallbackDelay={resolvedDelay}
                onLoadingStatusChange={(
                    status: AvatarLoadingStatus,
                    details: ChangeDetails<AvatarLoadingStatusChangeReason>
                ) => {
                    if (status === "error") {
                        onError?.();
                    }
                    onLoadingStatusChange?.(status, details);
                }}
                render={render}
            >
                {typeof children === "function"
                    ? (((state: AvatarState) => (
                          <>
                              {renderAutoParts()}
                              {children(state)}
                          </>
                      )) as unknown as React.ReactNode)
                    : hasCustomParts
                      ? children
                      : (
                            <>
                                {renderAutoParts()}
                                {children}
                            </>
                        )}
            </StyledAvatar>
        </AvatarDelayContext.Provider>
    );
}

interface AvatarGroupOptions {
    children: React.ReactNode;
    spacing?: string | number;
    maxAvatars?: number;
}

export interface AvatarGroupProps extends AvatarGroupOptions, Omit<FlexProps, "children"> {}

/**
 * AvatarGroup — stacks multiple `Avatar` components with an optional overflow excess count.
 */
export function AvatarGroup(props: AvatarGroupProps) {
    const { children, maxAvatars, spacing = "-0.75rem", ...rest } = props;
    const validChildren = getValidChildren(children);
    const childrenWithinMax =
        maxAvatars != null ? validChildren.slice(0, maxAvatars) : validChildren;
    const excess = maxAvatars != null ? validChildren.length - maxAvatars : 0;
    const reversedChildren = childrenWithinMax.reverse();

    const clones = reversedChildren.map((child, index) => {
        const isFirstAvatar = index === 0;
        const childProps = child.props as AvatarProps;
        return cloneElement(
            child,
            compact({
                style: {
                    ...(childProps.style ?? {}),
                    marginInlineEnd: isFirstAvatar ? 0 : spacing
                },
                showBorder: childProps.showBorder ?? true
            }) satisfies AvatarProps
        );
    });

    const hasNoVisibleAvatars = childrenWithinMax.length === 0;

    return (
        <Flex
            data-part="group"
            role="group"
            {...rest}
        >
            {excess > 0 && (
                <Box
                    {...(hasNoVisibleAvatars
                        ? {
                              alignItems: "center",
                              backdropFilter: "blur(md)",
                              bg: "alpha.100",
                              boxSize: "10",
                              display: "flex",
                              fontWeight: "500",
                              justifyContent: "center",
                              rounded: "full"
                          }
                        : {})}
                    data-part="excess"
                    style={{ marginInlineStart: spacing }}
                >{`+${excess}`}</Box>
            )}
            {clones}
        </Flex>
    );
}
