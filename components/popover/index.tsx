"use client";

import {
    Popover as UiSdkPopover,
    PopoverArrow as UiSdkPopoverArrow,
    PopoverClose as UiSdkPopoverClose,
    PopoverContent as UiSdkPopoverContent,
    PopoverDescription as UiSdkPopoverDescription,
    PopoverShortcut as UiSdkPopoverShortcut,
    PopoverTitle as UiSdkPopoverTitle,
    PopoverTrigger as UiSdkPopoverTrigger,
    type PopoverApi,
    type PopoverArrowState,
    type PopoverContentState,
    type PopoverController,
    type PopoverDismissReason,
    type PopoverFinalFocus,
    type PopoverInitialFocus,
    type PopoverOpenChangeReason,
    type PopoverOptions,
    type PopoverPayloadChangeReason,
    type PopoverPrimitive,
    type PopoverProps as UiSdkPopoverProps,
    type PopoverShortcutState,
    type PopoverTriggerState,
    createPopoverController
} from "@ui-sdk/react/popover";
import {
    type DreamyHostProps,
    type PortalProps,
    type PositioningProps,
    type StyleContextSlotProps,
    UiSdkMotionSync,
    mergeMotionRefs,
    transformReducedMotion,
    useMotionVariants,
    useReducedMotion,
    useUiSdkMotion
} from "@dreamy-ui/react";
import {
    Children,
    cloneElement,
    isValidElement,
    useCallback,
    useMemo,
    useState
} from "react";
import { css, cx } from "styled-system/css";
import {
    type HTMLDreamyProps,
    createStyleContext,
    dreamy,
    splitCssProps
} from "styled-system/jsx";
import type { PopoverVariantProps } from "styled-system/recipes";
import { popover } from "styled-system/recipes";
import { CloseButton as CloseButtonComponent, type CloseButtonProps } from "../close-button";
import { Heading } from "../heading";
import { MotionBox, type MotionBoxProps } from "../motion";
import { Text, type TextProps } from "../text";
import { mapUiSdkPositioning } from "./map-positioning";
import { PopoverUiProvider, usePopoverUi } from "./popover-ui-context";

const { withContext, withRootProvider } = createStyleContext(popover);

export { createPopoverController };
export type {
    PopoverApi,
    PopoverArrowState,
    PopoverContentState,
    PopoverController,
    PopoverDismissReason,
    PopoverFinalFocus,
    PopoverInitialFocus,
    PopoverOpenChangeReason,
    PopoverOptions,
    PopoverPayloadChangeReason,
    PopoverPrimitive,
    PopoverShortcutState,
    PopoverTriggerState
};

export interface PopoverProps
    extends PopoverVariantProps,
        Omit<UiSdkPopoverProps, "children"> {
    children?: React.ReactNode;
    /**
     * Positioning configuration for the popover content. Mapped onto UI SDK
     * `side`/`align`/offset props; prefer the matching props on
     * `Popover.Content` for new code.
     */
    positioning?: PositioningProps;
    /**
     * The `ref` of the element that should receive focus when the popover opens.
     * @deprecated Use `initialFocus` on `Popover.Content` instead.
     */
    initialFocusRef?: React.RefObject<{ focus(): void } | null>;
    /**
     * The size of the popover arrow
     */
    arrowSize?: number;
    /**
     * The `box-shadow` of the popover arrow
     */
    arrowShadowColor?: string;
    /**
     * The interaction that triggers the popover.
     * @default "click"
     * @deprecated Use `openOnHover` with `delay`/`closeDelay` instead.
     */
    trigger?: "click" | "hover";
    /**
     * Delay in milliseconds before the popover opens after a trigger event.
     * Only works when `trigger="hover"`.
     * @default 200
     * @deprecated Use `delay` instead.
     */
    openDelay?: number;
    /**
     * If `true`, popover open/close animations are disabled.
     */
    reduceMotion?: boolean;
    /**
     * If `true`, the popover will have an arrow pointing to the trigger
     * @default false
     */
    hasArrow?: boolean;
    /**
     * If `true`, the popover content will be rendered in a portal.
     * @default true
     * @deprecated UI SDK popups render in place and use the top layer.
     */
    usePortal?: boolean;
    /**
     * Props forwarded to the portal used by `Popover.Content`.
     * Only `containerRef` is honored (mapped to UI SDK `container`).
     * @deprecated Use `container` on `Popover.Content` instead.
     */
    portalProps?: Omit<PortalProps, "children">;
    /**
     * @deprecated Use `dismissible` and `onDismissAttempt` instead.
     */
    closeOnEscape?: boolean;
    /**
     * @deprecated Use `dismissible` and `onDismissAttempt` instead.
     */
    closeOnInteractOutside?: boolean;
    /**
     * @deprecated Use `finalFocus` on `Popover.Content` instead.
     */
    restoreFocus?: boolean;
    /**
     * @deprecated Use `initialFocus` on `Popover.Content` instead.
     */
    autoFocus?: boolean;
    /**
     * @deprecated UI SDK mounts content on open by default; `lazyMount={false}`
     * maps to `keepMounted` on `Popover.Content`.
     */
    lazyMount?: boolean;
}

function PopoverRoot(props: PopoverProps) {
    const {
        children,
        hasArrow,
        portalProps,
        positioning,
        initialFocusRef,
        arrowSize,
        arrowShadowColor,
        trigger = "click",
        openDelay = 200,
        reduceMotion: reduceMotionProp,
        lazyMount,
        closeOnEscape = true,
        closeOnInteractOutside = true,
        restoreFocus = true,
        autoFocus = true,
        onOpenChange,
        openOnHover,
        delay,
        usePortal: _usePortal,
        ...rest
    } = props;

    const globalReduceMotion = useReducedMotion();
    const reduceMotion = reduceMotionProp ?? globalReduceMotion ?? false;
    const motion = useUiSdkMotion({
        open: rest.open,
        defaultOpen: rest.defaultOpen,
        reduceMotion
    });
    const [anchor, setAnchor] = useState<HTMLElement | null>(null);

    const handleUserOpenChange = useCallback<NonNullable<UiSdkPopoverProps["onOpenChange"]>>(
        (nextOpen, details) => {
            if (!nextOpen) {
                if (details.reason === "escape-key" && !closeOnEscape) {
                    details.cancel();
                    return;
                }
                if (details.reason === "outside-press" && !closeOnInteractOutside) {
                    details.cancel();
                    return;
                }
            }
            onOpenChange?.(nextOpen, details);
        },
        [closeOnEscape, closeOnInteractOutside, onOpenChange]
    );

    const handleOpenChange = motion.wrapOnOpenChange(handleUserOpenChange);

    const uiValue = useMemo(
        () => ({
            hasArrow: hasArrow ?? false,
            arrowSize,
            arrowShadowColor,
            trigger,
            reduceMotion,
            motion,
            positioning,
            initialFocus: initialFocusRef
                ? () => (initialFocusRef.current as HTMLElement | null)
                : autoFocus === false
                  ? "none"
                  : undefined,
            finalFocus: restoreFocus === false ? "none" : undefined,
            keepMounted: lazyMount === false ? true : undefined,
            containerRef: portalProps?.containerRef,
            anchor,
            setAnchor
        }),
        [
            anchor,
            arrowShadowColor,
            arrowSize,
            autoFocus,
            hasArrow,
            initialFocusRef,
            lazyMount,
            motion,
            portalProps?.containerRef,
            positioning,
            reduceMotion,
            restoreFocus,
            trigger
        ]
    );

    return (
        <PopoverUiProvider value={uiValue}>
            <UiSdkPopover
                {...rest}
                delay={delay ?? openDelay}
                onOpenChange={handleOpenChange}
                openOnHover={openOnHover ?? trigger === "hover"}
            >
                <UiSdkMotionSync
                    controller={motion}
                    open={rest.open}
                />
                {children}
            </UiSdkPopover>
        </PopoverUiProvider>
    );
}

/**
 * Popover component — floating content anchored to a trigger element.
 *
 * @see Docs https://dreamy-ui.com/docs/components/popover
 */
export const Root = withRootProvider(PopoverRoot);

export interface PopoverArrowProps extends HTMLDreamyProps<"div">, StyleContextSlotProps {}

interface PopoverArrowStyle extends React.CSSProperties {
    "--arrow-size"?: string;
    "--arrow-background"?: string;
    "--popper-arrow-shadow"?: string;
}

/**
 * Popover Arrow — pointer connecting the popover to its anchor.
 */
export const Arrow = withContext(function PopoverArrow(props: PopoverArrowProps) {
    const { arrowSize, arrowShadowColor } = usePopoverUi();
    const { "data-slot": _dataSlot, style, ...arrowProps } = props;

    const arrowStyle = {
        "--arrow-size": `${arrowSize ?? 12}px`,
        "--arrow-background": "var(--colors-bg-panel)",
        ...(arrowShadowColor ? { "--popper-arrow-shadow": arrowShadowColor } : {}),
        ...(style as React.CSSProperties | undefined)
    } as PopoverArrowStyle;

    return (
        <UiSdkPopoverArrow
            {...(arrowProps as unknown as React.ComponentProps<typeof UiSdkPopoverArrow>)}
            style={arrowStyle as React.CSSProperties}
        />
    );
}, "arrow");

type UiSdkPopoverContentComponentProps<Payload = unknown> = React.ComponentProps<
    typeof UiSdkPopoverContent<Payload>
>;
type UiSdkPopoverContentPickedProps = Pick<
    UiSdkPopoverContentComponentProps,
    | "side"
    | "align"
    | "sideOffset"
    | "alignOffset"
    | "collisionPadding"
    | "arrowPadding"
    | "anchor"
    | "container"
    | "initialFocus"
    | "finalFocus"
    | "keepMounted"
    | "inline"
>;

export interface PopoverContentProps<Payload = unknown>
    extends DreamyHostProps<
            HTMLDreamyProps<"div">,
            UiSdkPopoverContentPickedProps,
            "children" | "render"
        >,
        UiSdkPopoverContentPickedProps,
        StyleContextSlotProps {
    render?: UiSdkPopoverContentComponentProps<Payload>["render"];
    children?: React.ReactNode | ((state: PopoverContentState<Payload>) => React.ReactNode);
    rootProps?: {
        className?: string;
        style?: React.CSSProperties;
    };
    /**
     * Props forwarded to the internal `MotionBox` wrapper on `Popover.Content`.
     */
    motionProps?: Omit<MotionBoxProps, "children">;
    onAnimationComplete?: (definition: unknown) => void;
    arrowProps?: PopoverArrowProps;
}

/**
 * Popover Content — the floating panel rendered in the top layer.
 */
export const Content = withContext(
    function PopoverContent<Payload = unknown>(props: PopoverContentProps<Payload>) {
        const {
            children,
            className,
            style,
            rootProps,
            motionProps,
            onAnimationComplete,
            arrowProps,
            side,
            align,
            sideOffset,
            alignOffset,
            collisionPadding,
            arrowPadding,
            anchor,
            container,
            initialFocus,
            finalFocus,
            keepMounted,
            inline,
            render,
            "data-slot": _dataSlot,
            ...rest
        } = props;

        const ui = usePopoverUi();
        const { popover: popoverVariants } = useMotionVariants();
        // A 45deg rotated square extends arrowSize / sqrt(2) beyond the content border.
        const defaultSideOffset = ui.hasArrow
            ? Math.ceil((ui.arrowSize ?? 12) / Math.SQRT2) + 3
            : undefined;
        const mapped = mapUiSdkPositioning(ui.positioning, defaultSideOffset);

        const resolvedStyle: React.CSSProperties = {
            ...rootProps?.style,
            ...(style as React.CSSProperties | undefined)
        };

        const resolvedRender: UiSdkPopoverContentComponentProps<Payload>["render"] =
            render ??
            ((partProps, state) => {
                const {
                    ref: partRef,
                    style: partStyle,
                    children: partChildren,
                    ...restPartProps
                } = partProps as React.ComponentPropsWithRef<"div">;
                const contentState = state as PopoverContentState<Payload> | undefined;

                if (contentState?.presentation === "sheet") {
                    return (
                        <div
                            {...(restPartProps as React.ComponentProps<"div">)}
                            ref={mergeMotionRefs(partRef, (el) => {
                                const viewport = el?.parentElement;
                                if (
                                    !viewport ||
                                    viewport.getAttribute("data-slot") !== "popover-viewport"
                                ) {
                                    return;
                                }
                                const prevScrollPaddingTop = viewport.style.scrollPaddingTop;
                                const prevScrollBehavior = viewport.style.scrollBehavior;
                                viewport.style.scrollPaddingTop = "0px";
                                viewport.style.scrollBehavior = "auto";
                                return () => {
                                    viewport.style.scrollPaddingTop = prevScrollPaddingTop;
                                    viewport.style.scrollBehavior = prevScrollBehavior;
                                };
                            })}
                            style={partStyle as React.CSSProperties | undefined}
                        >
                            {partChildren}
                        </div>
                    );
                }

                const isOpen = contentState?.open ?? ui.motion.isOpen;
                const floatingStyle: React.CSSProperties | undefined = mapped.matchWidth
                    ? {
                          width: "var(--anchor-width)",
                          ...(partStyle as React.CSSProperties | undefined)
                      }
                    : (partStyle as React.CSSProperties | undefined);

                return (
                    <MotionBox
                        {...(restPartProps as Record<string, unknown>)}
                        animate={isOpen ? "initial" : "exit"}
                        initial={ui.reduceMotion ? false : "exit"}
                        ref={mergeMotionRefs(partRef, (el) => {
                            ui.motion.register("content", el as HTMLElement | null);
                        })}
                        style={floatingStyle}
                        variants={transformReducedMotion(popoverVariants, ui.reduceMotion)}
                        {...motionProps}
                        onAnimationComplete={(definition) => {
                            if (!isOpen) {
                                ui.motion.notifyAnimationComplete("content");
                            }
                            onAnimationComplete?.(definition);
                            motionProps?.onAnimationComplete?.(definition);
                        }}
                    >
                        {partChildren}
                    </MotionBox>
                );
            });

        const contentChildren =
            typeof children === "function"
                ? (state: PopoverContentState<Payload>) => (
                      <>
                          {ui.hasArrow && state.presentation !== "sheet" ? (
                              <Arrow {...arrowProps} />
                          ) : null}
                          {children(state)}
                      </>
                  )
                : ui.hasArrow
                  ? (state: PopoverContentState<Payload>) => (
                        <>
                            {state.presentation !== "sheet" ? <Arrow {...arrowProps} /> : null}
                            {children}
                        </>
                    )
                  : children;

        return (
            <UiSdkPopoverContent<Payload>
                {...(rest as unknown as UiSdkPopoverContentComponentProps<Payload>)}
                align={align ?? mapped.align}
                alignOffset={alignOffset ?? mapped.alignOffset}
                anchor={anchor ?? ui.anchor ?? undefined}
                arrowPadding={arrowPadding ?? mapped.arrowPadding}
                className={cx(rootProps?.className, className as string | undefined)}
                collisionPadding={collisionPadding ?? mapped.collisionPadding}
                container={container ?? ui.containerRef?.current ?? undefined}
                data-reduce-motion={ui.reduceMotion ? "" : undefined}
                finalFocus={finalFocus ?? ui.finalFocus}
                initialFocus={initialFocus ?? ui.initialFocus}
                inline={inline}
                keepMounted={keepMounted ?? ui.keepMounted}
                render={resolvedRender}
                side={side ?? mapped.side}
                sideOffset={sideOffset ?? mapped.sideOffset ?? defaultSideOffset}
                style={resolvedStyle}
            >
                {contentChildren}
            </UiSdkPopoverContent>
        );
    },
    "content",
    { forwardProps: ["container", "inline", "align"] } as never
) as <Payload = unknown>(props: PopoverContentProps<Payload>) => React.JSX.Element | null;

export interface PopoverHeaderProps extends HTMLDreamyProps<"header">, StyleContextSlotProps {
    children?: React.ReactNode;
}

/**
 * Popover Header — title area at the top of the popover.
 */
export const Header = withContext(function PopoverHeader(props: PopoverHeaderProps) {
    const { children, "data-slot": _dataSlot, ...rest } = props;

    return (
        <UiSdkPopoverTitle
            {...(rest as unknown as React.ComponentProps<typeof UiSdkPopoverTitle>)}
            render={<header>{children}</header>}
        />
    );
}, "header");

type UiSdkPopoverTitleComponentProps = React.ComponentProps<typeof UiSdkPopoverTitle>;

export interface PopoverTitleProps extends Omit<HTMLDreamyProps<"h2">, "children"> {
    render?: UiSdkPopoverTitleComponentProps["render"];
    children?: UiSdkPopoverTitleComponentProps["children"];
}

/**
 * Popover Title — accessible heading (`aria-labelledby`).
 */
export function Title(props: PopoverTitleProps) {
    const { children, className, style, render, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkPopoverTitle
            {...(domProps as unknown as UiSdkPopoverTitleComponentProps)}
            className={cx(className as string | undefined, css(cssProps))}
            render={
                render ?? (
                    <Heading
                        render={<h2 />}
                        size="md"
                        variant="heading"
                    />
                )
            }
            style={style as React.CSSProperties | undefined}
        >
            {children}
        </UiSdkPopoverTitle>
    );
}

export interface PopoverBodyProps extends HTMLDreamyProps<"div">, StyleContextSlotProps {
    children?: React.ReactNode;
}

/**
 * Popover Body — main content area of the popover.
 */
export const Body = withContext(function PopoverBody(props: PopoverBodyProps) {
    const { children, "data-slot": _dataSlot, ...rest } = props;

    return (
        <UiSdkPopoverDescription
            {...(rest as unknown as React.ComponentProps<typeof UiSdkPopoverDescription>)}
            render={<div>{children}</div>}
        />
    );
}, "body");

type UiSdkPopoverDescriptionComponentProps = React.ComponentProps<typeof UiSdkPopoverDescription>;

export interface PopoverDescriptionProps extends Omit<TextProps, "children"> {
    render?: UiSdkPopoverDescriptionComponentProps["render"];
    children?: UiSdkPopoverDescriptionComponentProps["children"];
}

/**
 * Popover Description — accessible description (`aria-describedby`).
 */
export function Description(props: PopoverDescriptionProps) {
    const { children, className, style, render, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkPopoverDescription
            {...(domProps as unknown as UiSdkPopoverDescriptionComponentProps)}
            className={cx(className as string | undefined, css(cssProps))}
            render={render ?? <Text render={<p />} />}
            style={style as React.CSSProperties | undefined}
        >
            {children}
        </UiSdkPopoverDescription>
    );
}

export interface PopoverFooterProps extends HTMLDreamyProps<"footer"> {
    children?: React.ReactNode;
}

/**
 * Popover Footer — action area at the bottom of the popover.
 */
export const Footer = withContext(function PopoverFooter(props: PopoverFooterProps) {
    return <dreamy.footer {...props} />;
}, "footer");

export interface PopoverCloseButtonProps extends CloseButtonProps {}

/**
 * Popover Close Button — dismisses the popover.
 */
export const CloseButton = withContext(function PopoverCloseButton(props: PopoverCloseButtonProps) {
    const { className, ...rest } = props;

    return (
        <UiSdkPopoverClose
            className={className as string | undefined}
            render={<CloseButtonComponent {...(rest as CloseButtonProps)} />}
        />
    );
}, "close");

type UiSdkPopoverCloseComponentProps = React.ComponentProps<typeof UiSdkPopoverClose>;

export interface PopoverCloseProps
    extends Omit<HTMLDreamyProps<"button">, "children" | "className" | "style"> {
    render?: UiSdkPopoverCloseComponentProps["render"];
    children?: UiSdkPopoverCloseComponentProps["children"];
    className?: UiSdkPopoverCloseComponentProps["className"];
    style?: UiSdkPopoverCloseComponentProps["style"];
}

/**
 * Popover Close — action button that closes the popover.
 */
export function Close(props: PopoverCloseProps) {
    const { className, style, children, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);
    const resolvedClassName =
        typeof className === "function"
            ? (state: Record<string, never>) => cx(className(state), css(cssProps))
            : cx(className as string | undefined, css(cssProps));

    return (
        <UiSdkPopoverClose
            {...(domProps as unknown as UiSdkPopoverCloseComponentProps)}
            className={resolvedClassName}
            style={style}
        >
            {children}
        </UiSdkPopoverClose>
    );
}

type UiSdkPopoverShortcutComponentProps = React.ComponentProps<typeof UiSdkPopoverShortcut>;

export interface PopoverShortcutProps
    extends Omit<
            UiSdkPopoverShortcutComponentProps,
            keyof React.HTMLAttributes<HTMLSpanElement> | "className" | "style"
        >,
        Omit<HTMLDreamyProps<"span">, "children" | "className" | "style" | "render"> {
    children?: UiSdkPopoverShortcutComponentProps["children"];
    className?: UiSdkPopoverShortcutComponentProps["className"];
    style?: UiSdkPopoverShortcutComponentProps["style"];
}

/**
 * Popover Shortcut — displays a trigger's keyboard shortcut.
 */
export function Shortcut(props: PopoverShortcutProps) {
    const { className, style, children, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);
    const resolvedClassName =
        typeof className === "function"
            ? (state: PopoverShortcutState) => cx(className(state), css(cssProps))
            : cx(className as string | undefined, css(cssProps));

    return (
        <UiSdkPopoverShortcut
            {...(domProps as unknown as UiSdkPopoverShortcutComponentProps)}
            className={resolvedClassName}
            style={style}
        >
            {children}
        </UiSdkPopoverShortcut>
    );
}

/**
 * Popover Anchor — positioning reference element for the popover.
 */
export function Anchor(props: React.PropsWithChildren) {
    const { setAnchor } = usePopoverUi();
    const child = Children.only(props.children) as React.ReactElement<
        Record<string, unknown> & { ref?: React.Ref<Element> }
    > & { ref?: React.Ref<Element> };
    const childRef =
        child.props?.ref ??
        (Object.prototype.propertyIsEnumerable.call(child, "ref") ? child.ref : undefined);

    const anchorRef = useCallback(
        (element: Element | null) => {
            setAnchor(element instanceof HTMLElement ? element : null);
        },
        [setAnchor]
    );

    const mergedRef = useMemo(
        () => mergeMotionRefs<Element>(childRef, anchorRef),
        [anchorRef, childRef]
    );

    return cloneElement(child, { ref: mergedRef });
}

type UiSdkPopoverTriggerComponentProps = React.ComponentProps<typeof UiSdkPopoverTrigger>;

export interface PopoverTriggerProps
    extends Omit<UiSdkPopoverTriggerComponentProps, "className" | "style">,
        Omit<
            HTMLDreamyProps<"button">,
            | keyof UiSdkPopoverTriggerComponentProps
            | "children"
            | "value"
            | "defaultValue"
            | "onChange"
            | "className"
            | "style"
        > {
    className?: UiSdkPopoverTriggerComponentProps["className"];
    style?: UiSdkPopoverTriggerComponentProps["style"];
}

/**
 * Popover Trigger — opens the popover when activated.
 */
export function Trigger(props: PopoverTriggerProps) {
    const { children, render, className, style, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);
    const resolvedClassName =
        typeof className === "function"
            ? (state: PopoverTriggerState) => cx(className(state), css(cssProps))
            : cx(className as string | undefined, css(cssProps));

    if (render === undefined && isValidElement(children)) {
        const child = Children.only(children) as React.ReactElement<Record<string, unknown>>;

        return (
            <UiSdkPopoverTrigger
                {...(domProps as unknown as UiSdkPopoverTriggerComponentProps)}
                className={resolvedClassName}
                render={child}
                style={style}
            />
        );
    }

    return (
        <UiSdkPopoverTrigger
            {...(domProps as unknown as UiSdkPopoverTriggerComponentProps)}
            className={resolvedClassName}
            render={render}
            style={style}
        >
            {children}
        </UiSdkPopoverTrigger>
    );
}
