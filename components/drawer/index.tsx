"use client";

import {
    type DreamyHostProps,
    type StyleContextSlotProps,
    useReducedMotion
} from "@dreamy-ui/react";
import {
    Drawer as UiSdkDrawer,
    DrawerBackdrop as UiSdkDrawerBackdrop,
    DrawerClose as UiSdkDrawerClose,
    DrawerContent as UiSdkDrawerContent,
    DrawerDescription as UiSdkDrawerDescription,
    DrawerHandle as UiSdkDrawerHandle,
    DrawerOutlet as UiSdkDrawerOutlet,
    DrawerShortcut as UiSdkDrawerShortcut,
    DrawerTitle as UiSdkDrawerTitle,
    DrawerTrigger as UiSdkDrawerTrigger,
    type DrawerApi,
    type DrawerBackdropState,
    type DrawerContentState,
    type DrawerController,
    type DrawerDismissAttemptDetails,
    type DrawerDismissReason,
    type DrawerDriver,
    type DrawerHandleState,
    type DrawerKeyframes,
    type DrawerOpenChangeReason,
    type DrawerOptions,
    type DrawerOutletState,
    type DrawerPayloadChangeReason,
    type DrawerPrimitive,
    type DrawerSide,
    type DrawerSnapPointChangeReason,
    type SheetPhysics,
    type SnapPoint,
    createDrawerController,
    sheetPhysics
} from "@ui-sdk/react/drawer";
import type {
    DialogCloseState,
    DialogShortcutState,
    DialogTriggerState
} from "@ui-sdk/react/dialog";
import type React from "react";
import {
    type CSSProperties,
    type ReactNode,
    createContext,
    useContext,
    useMemo
} from "react";
import { css, cx } from "styled-system/css";
import {
    type HTMLDreamyProps,
    createStyleContext,
    dreamy,
    splitCssProps
} from "styled-system/jsx";
import { type DrawerVariantProps, drawer } from "styled-system/recipes";
import { CloseButton as CloseButtonComponent, type CloseButtonProps } from "../close-button";
import { Heading } from "../heading";
import { Text, type TextProps } from "../text";

const { withContext, withRootProvider } = createStyleContext(drawer, {
    forwardVariants: ["placement"]
});

export { createDrawerController, sheetPhysics };
export type {
    DrawerApi,
    DrawerBackdropState,
    DrawerContentState,
    DrawerController,
    DrawerDismissAttemptDetails,
    DrawerDismissReason,
    DrawerDriver,
    DrawerHandleState,
    DrawerKeyframes,
    DrawerOpenChangeReason,
    DrawerOptions,
    DrawerOutletState,
    DrawerPayloadChangeReason,
    DrawerPrimitive,
    DrawerSide,
    DrawerSnapPointChangeReason,
    SheetPhysics,
    SnapPoint
};
export type DrawerPlacement = "right" | "left" | "top" | "bottom" | "start" | "end";
export type DrawerScrollBehavior = "inside" | "outside";

interface DrawerUiContextValue {
    scrollBehavior: DrawerScrollBehavior;
    reduceMotion: boolean;
}

const DrawerUiContext = createContext<DrawerUiContextValue>({
    scrollBehavior: "inside",
    reduceMotion: false
});

function useDrawerUi() {
    return useContext(DrawerUiContext);
}

export interface DrawerProps extends DrawerOptions, DrawerVariantProps {
    children?: ReactNode;
    /**
     * Where scroll behavior should originate.
     * - If set to `inside`, scroll occurs within `Drawer.Body`.
     * - If set to `outside`, the drawer content scrolls within the viewport.
     *
     * @default "inside"
     */
    scrollBehavior?: DrawerScrollBehavior;
    /**
     * If `true`, drawer transitions are reduced.
     */
    reduceMotion?: boolean;
}

function resolvePlacementFromSide(
    side?: DrawerSide,
    placement?: DrawerPlacement
): DrawerPlacement | undefined {
    if (placement) return placement;
    if (
        side === "top" ||
        side === "bottom" ||
        side === "left" ||
        side === "right" ||
        side === "start" ||
        side === "end"
    ) {
        return side;
    }
    return undefined;
}

const DrawerStyledRoot = withRootProvider(function DrawerRootInner(
    props: DrawerProps & { resolvedSide?: DrawerSide }
) {
    const {
        children,
        scrollBehavior = "inside",
        reduceMotion: reduceMotionProp,
        placement = "right",
        side,
        resolvedSide: resolvedSideProp,
        size: _size,
        variant: _variant,
        ...drawerOptions
    } = props;

    const globalReduceMotion = useReducedMotion();
    const reduceMotion = reduceMotionProp ?? globalReduceMotion ?? false;
    const resolvedSide: DrawerSide = resolvedSideProp ?? side ?? placement ?? "right";
    const resolvedPhysics =
        reduceMotion && drawerOptions.physics?.response === undefined
            ? { ...drawerOptions.physics, response: 0.001, dampingRatio: 1 }
            : drawerOptions.physics;

    const uiValue = useMemo<DrawerUiContextValue>(
        () => ({ scrollBehavior, reduceMotion }),
        [reduceMotion, scrollBehavior]
    );

    return (
        <DrawerUiContext.Provider value={uiValue}>
            <UiSdkDrawer
                {...drawerOptions}
                physics={resolvedPhysics}
                side={resolvedSide}
            >
                {children}
            </UiSdkDrawer>
        </DrawerUiContext.Provider>
    );
});

/**
 * Drawer component — accessible slide-over sheet powered by UI SDK `Drawer`.
 *
 * @see Docs https://dreamy-ui.com/docs/components/drawer
 */
export function Root(props: DrawerProps) {
    const mappedPlacement = resolvePlacementFromSide(props.side, props.placement);

    return (
        <DrawerStyledRoot
            {...props}
            placement={mappedPlacement}
            resolvedSide={props.side ?? props.placement ?? "right"}
        />
    );
}

type UiSdkDrawerBackdropComponentProps = React.ComponentProps<typeof UiSdkDrawerBackdrop>;

export interface DrawerOverlayProps
    extends Omit<HTMLDreamyProps<"div">, "children">,
        StyleContextSlotProps {
    render?: UiSdkDrawerBackdropComponentProps["render"];
    children?: UiSdkDrawerBackdropComponentProps["children"];
}

/**
 * Drawer Overlay — backdrop behind the sheet content.
 */
export const Overlay = withContext(function DrawerOverlay(props: DrawerOverlayProps) {
    const { className, style, children, render, "data-slot": _dataSlot, ...rest } = props;
    const { reduceMotion } = useDrawerUi();
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkDrawerBackdrop
            {...(domProps as unknown as UiSdkDrawerBackdropComponentProps)}
            className={cx(className as string | undefined, css(cssProps))}
            data-reduce-motion={reduceMotion ? "" : undefined}
            render={render}
            style={style as CSSProperties | undefined}
        >
            {children}
        </UiSdkDrawerBackdrop>
    );
}, "overlay");

type UiSdkDrawerContentComponentProps<Payload = unknown> = React.ComponentProps<
    typeof UiSdkDrawerContent<Payload>
>;

export interface DrawerContentProps<Payload = unknown>
    extends Omit<
            UiSdkDrawerContentComponentProps<Payload>,
            "children" | "className" | "style" | "render"
        >,
        DreamyHostProps<
            HTMLDreamyProps<"div">,
            UiSdkDrawerContentComponentProps<Payload>,
            "children" | "render"
        >,
        StyleContextSlotProps {
    className?: UiSdkDrawerContentComponentProps<Payload>["className"];
    style?: UiSdkDrawerContentComponentProps<Payload>["style"];
    render?: UiSdkDrawerContentComponentProps<Payload>["render"];
    children?: ReactNode | ((state: DrawerContentState<Payload>) => ReactNode);
}

/**
 * Drawer Content — slide-over sheet surface, snap points, and focus scope.
 */
export const Content = withContext(
    function DrawerContent<Payload = unknown>(props: DrawerContentProps<Payload>) {
        const {
            className,
            style,
            children,
            initialFocus,
            finalFocus,
            keepMounted,
            container,
            render,
            "data-slot": _dataSlot,
            ...rest
        } = props;
        const { scrollBehavior, reduceMotion } = useDrawerUi();
        const [cssProps, domProps] = splitCssProps(rest);

        return (
            <UiSdkDrawerContent<Payload>
                {...(domProps as unknown as UiSdkDrawerContentComponentProps<Payload>)}
                className={cx(className as string | undefined, css(cssProps))}
                container={container}
                data-reduce-motion={reduceMotion ? "" : undefined}
                data-scroll-behavior={scrollBehavior}
                finalFocus={finalFocus}
                initialFocus={initialFocus}
                keepMounted={keepMounted}
                render={render}
                style={style as CSSProperties | undefined}
            >
                {children}
            </UiSdkDrawerContent>
        );
    },
    "content",
    { forwardProps: ["container"] } as never
) as <Payload = unknown>(props: DrawerContentProps<Payload>) => React.JSX.Element | null;

export interface DrawerHeaderProps extends Omit<HTMLDreamyProps<"header">, "children">, StyleContextSlotProps {
    children?: ReactNode;
}

/**
 * Drawer Header — top section that provides the drawer's accessible title (`aria-labelledby`).
 */
export const Header = withContext(function DrawerHeader(props: DrawerHeaderProps) {
    const { children, className, style, "data-slot": _dataSlot, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkDrawerTitle
            {...(domProps as unknown as React.ComponentProps<typeof UiSdkDrawerTitle>)}
            className={cx(className as string | undefined, css(cssProps))}
            render={<header />}
            style={style as CSSProperties | undefined}
        >
            {typeof children === "string" ? (
                <Heading
                    render={<span />}
                    size="lg"
                    variant="heading"
                >
                    {children}
                </Heading>
            ) : (
                children
            )}
        </UiSdkDrawerTitle>
    );
}, "header");

export interface DrawerBodyProps extends Omit<HTMLDreamyProps<"div">, "children">, StyleContextSlotProps {
    children?: ReactNode;
}

/**
 * Drawer Body — main content area wired as the drawer's `aria-describedby`.
 */
export const Body = withContext(function DrawerBody(props: DrawerBodyProps) {
    const { children, className, style, "data-slot": _dataSlot, ...rest } = props;
    const { scrollBehavior } = useDrawerUi();
    const [cssProps, domProps] = splitCssProps(rest);

    const resolvedStyle: CSSProperties = {
        overflow: scrollBehavior === "inside" ? "auto" : undefined,
        ...(style as CSSProperties | undefined)
    };

    return (
        <UiSdkDrawerDescription
            {...(domProps as unknown as React.ComponentProps<typeof UiSdkDrawerDescription>)}
            className={cx(className as string | undefined, css(cssProps))}
            render={<div />}
            style={resolvedStyle}
        >
            {children}
        </UiSdkDrawerDescription>
    );
}, "body");

export interface DrawerFooterProps extends HTMLDreamyProps<"footer"> {}

/**
 * Drawer Footer — bottom section for panel actions.
 */
export const Footer = withContext(dreamy.footer, "footer");

export interface DrawerCloseButtonProps extends CloseButtonProps, StyleContextSlotProps {
    action?: React.ComponentProps<typeof UiSdkDrawerClose>["action"];
    value?: string;
}

/**
 * Drawer Close Button — icon button that dismisses the panel.
 */
export const CloseButton = withContext(function DrawerCloseButton(props: DrawerCloseButtonProps) {
    const { className, action, value, "data-slot": _dataSlot, ...rest } = props;

    return (
        <UiSdkDrawerClose
            action={action}
            className={className as string | undefined}
            render={<CloseButtonComponent {...rest} />}
            value={value}
        />
    );
}, "close");

type UiSdkDrawerCloseComponentProps = React.ComponentProps<typeof UiSdkDrawerClose>;

export interface DrawerCloseProps
    extends Omit<HTMLDreamyProps<"button">, "children" | "value" | "className" | "style"> {
    action?: UiSdkDrawerCloseComponentProps["action"];
    value?: string;
    render?: UiSdkDrawerCloseComponentProps["render"];
    children?: UiSdkDrawerCloseComponentProps["children"];
    className?: UiSdkDrawerCloseComponentProps["className"];
    style?: UiSdkDrawerCloseComponentProps["style"];
}

/**
 * Drawer Close — action button that closes the drawer.
 */
export function Close(props: DrawerCloseProps) {
    const { className, style, children, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);
    const resolvedClassName =
        typeof className === "function"
            ? (state: DialogCloseState) => cx(className(state), css(cssProps))
            : cx(className as string | undefined, css(cssProps));

    return (
        <UiSdkDrawerClose
            {...(domProps as unknown as UiSdkDrawerCloseComponentProps)}
            className={resolvedClassName}
            style={style}
        >
            {children}
        </UiSdkDrawerClose>
    );
}

type UiSdkDrawerHandleComponentProps = React.ComponentProps<typeof UiSdkDrawerHandle>;

export interface DrawerGrabberProps
    extends Omit<HTMLDreamyProps<"button">, "children">,
        StyleContextSlotProps {
    render?: UiSdkDrawerHandleComponentProps["render"];
    children?: UiSdkDrawerHandleComponentProps["children"];
}

/**
 * Drawer Grabber / Handle — keyboard- and pointer-accessible resize handle for snap points.
 */
export const Grabber = withContext(function DrawerGrabber(props: DrawerGrabberProps) {
    const {
        className,
        style,
        children,
        "aria-label": ariaLabel = "Resize drawer",
        "data-slot": _dataSlot,
        ...rest
    } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkDrawerHandle
            {...(domProps as unknown as UiSdkDrawerHandleComponentProps)}
            aria-label={ariaLabel}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        >
            {children ?? <GrabberIndicator />}
        </UiSdkDrawerHandle>
    );
}, "grabber");

export const Handle = Grabber;

export interface DrawerGrabberIndicatorProps extends HTMLDreamyProps<"div"> {}

/**
 * Drawer Grabber Indicator — visual pill inside the grabber.
 */
export const GrabberIndicator = withContext(function DrawerGrabberIndicator(
    props: DrawerGrabberIndicatorProps
) {
    return (
        <dreamy.div
            aria-hidden="true"
            {...props}
        />
    );
}, "grabberIndicator");

type UiSdkDrawerTriggerComponentProps = React.ComponentProps<typeof UiSdkDrawerTrigger>;

export interface DrawerTriggerProps
    extends Omit<UiSdkDrawerTriggerComponentProps, "className" | "style">,
        DreamyHostProps<
            HTMLDreamyProps<"button">,
            UiSdkDrawerTriggerComponentProps,
            "disabled" | "value" | "defaultValue" | "onChange" | "children" | "render" | "className" | "style"
        > {
    className?: UiSdkDrawerTriggerComponentProps["className"];
    style?: UiSdkDrawerTriggerComponentProps["style"];
}

/**
 * Drawer Trigger — opens the drawer when activated.
 */
export function Trigger(props: DrawerTriggerProps) {
    const { className, style, children, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);
    const resolvedClassName =
        typeof className === "function"
            ? (state: DialogTriggerState) => cx(className(state), css(cssProps))
            : cx(className as string | undefined, css(cssProps));

    return (
        <UiSdkDrawerTrigger
            {...(domProps as unknown as UiSdkDrawerTriggerComponentProps)}
            className={resolvedClassName}
            style={style}
        >
            {children}
        </UiSdkDrawerTrigger>
    );
}

type UiSdkDrawerTitleComponentProps = React.ComponentProps<typeof UiSdkDrawerTitle>;

export interface DrawerTitleProps
    extends Omit<HTMLDreamyProps<"h2">, "children">,
        StyleContextSlotProps {
    render?: UiSdkDrawerTitleComponentProps["render"];
    children?: UiSdkDrawerTitleComponentProps["children"];
}

/**
 * Drawer Title — accessible heading wired to UI SDK drawer semantics.
 */
export const Title = withContext(function DrawerTitle(props: DrawerTitleProps) {
    const { children, className, style, render, "data-slot": _dataSlot, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkDrawerTitle
            {...(domProps as unknown as UiSdkDrawerTitleComponentProps)}
            className={cx(className as string | undefined, css(cssProps))}
            render={
                render ?? (
                    <Heading
                        render={<h2 />}
                        size="lg"
                        variant="heading"
                    />
                )
            }
            style={style as CSSProperties | undefined}
        >
            {children}
        </UiSdkDrawerTitle>
    );
}, "title");

type UiSdkDrawerDescriptionComponentProps = React.ComponentProps<typeof UiSdkDrawerDescription>;

export interface DrawerDescriptionProps extends Omit<TextProps, "children">, StyleContextSlotProps {
    render?: UiSdkDrawerDescriptionComponentProps["render"];
    children?: UiSdkDrawerDescriptionComponentProps["children"];
}

/**
 * Drawer Description — optional accessible description for the panel.
 */
export const Description = withContext(function DrawerDescription(props: DrawerDescriptionProps) {
    const { children, className, style, render, "data-slot": _dataSlot, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkDrawerDescription
            {...(domProps as unknown as UiSdkDrawerDescriptionComponentProps)}
            className={cx(className as string | undefined, css(cssProps))}
            render={render ?? <Text render={<p />} />}
            style={style as CSSProperties | undefined}
        >
            {children}
        </UiSdkDrawerDescription>
    );
}, "description");

type UiSdkDrawerOutletComponentProps = React.ComponentProps<typeof UiSdkDrawerOutlet>;

export interface DrawerOutletProps
    extends Omit<UiSdkDrawerOutletComponentProps, "className" | "style">,
        Omit<HTMLDreamyProps<"div">, keyof UiSdkDrawerOutletComponentProps | "children" | "className" | "style"> {
    className?: UiSdkDrawerOutletComponentProps["className"];
    style?: UiSdkDrawerOutletComponentProps["style"];
}

/**
 * Drawer Outlet — element that animates its keyframes in sync with the drawer's progress.
 */
export function Outlet(props: DrawerOutletProps) {
    const { className, style, children, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);
    const resolvedClassName =
        typeof className === "function"
            ? (state: DrawerOutletState) => cx(className(state), css(cssProps))
            : cx(className as string | undefined, css(cssProps));

    return (
        <UiSdkDrawerOutlet
            {...(domProps as unknown as UiSdkDrawerOutletComponentProps)}
            className={resolvedClassName}
            style={style}
        >
            {children}
        </UiSdkDrawerOutlet>
    );
}

type UiSdkDrawerShortcutComponentProps = React.ComponentProps<typeof UiSdkDrawerShortcut>;

export interface DrawerShortcutProps
    extends Omit<
            UiSdkDrawerShortcutComponentProps,
            keyof React.HTMLAttributes<HTMLSpanElement> | "className" | "style"
        >,
        Omit<HTMLDreamyProps<"span">, "children" | "className" | "style" | "render"> {
    children?: UiSdkDrawerShortcutComponentProps["children"];
    className?: UiSdkDrawerShortcutComponentProps["className"];
    style?: UiSdkDrawerShortcutComponentProps["style"];
}

/**
 * Drawer Shortcut — displays a trigger's keyboard shortcut.
 */
export function Shortcut(props: DrawerShortcutProps) {
    const { className, style, children, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);
    const resolvedClassName =
        typeof className === "function"
            ? (state: DialogShortcutState) => cx(className(state), css(cssProps))
            : cx(className as string | undefined, css(cssProps));

    return (
        <UiSdkDrawerShortcut
            {...(domProps as unknown as UiSdkDrawerShortcutComponentProps)}
            className={resolvedClassName}
            style={style}
        >
            {children}
        </UiSdkDrawerShortcut>
    );
}
