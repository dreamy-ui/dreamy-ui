"use client";

import {
    type DreamyHostProps,
    type StyleContextSlotProps,
    type UiSdkMotionController,
    UiSdkMotionSync,
    mergeMotionRefs,
    transformReducedMotion,
    useDefaultTransition,
    useMotionVariants,
    useReducedMotion,
    useUiSdkMotion
} from "@dreamy-ui/react";
import {
    AlertDialog as UiSdkAlertDialog,
    AlertDialogBackdrop as UiSdkAlertDialogBackdrop,
    AlertDialogClose as UiSdkAlertDialogClose,
    AlertDialogContent as UiSdkAlertDialogContent,
    AlertDialogDescription as UiSdkAlertDialogDescription,
    AlertDialogShortcut as UiSdkAlertDialogShortcut,
    AlertDialogTitle as UiSdkAlertDialogTitle,
    AlertDialogTrigger as UiSdkAlertDialogTrigger,
    type AlertDialogBackdropState,
    type AlertDialogCloseActionDetails,
    type AlertDialogCloseProps,
    type AlertDialogCloseState,
    type AlertDialogContentProps,
    type AlertDialogContentState,
    type AlertDialogController,
    type AlertDialogOpenChangeReason,
    type AlertDialogOptions,
    type AlertDialogPayloadChangeReason,
    type AlertDialogPrimitive,
    type AlertDialogShortcutProps,
    type AlertDialogShortcutState,
    type AlertDialogTriggerProps,
    type AlertDialogTriggerState,
    type ConfirmEntry,
    type ConfirmOptions,
    confirm,
    createAlertDialogController,
    createConfirm
} from "@ui-sdk/react/alert-dialog";
import type React from "react";
import {
    type CSSProperties,
    type ReactNode,
    createContext,
    useContext,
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
import { type ModalVariantProps, modal } from "styled-system/recipes";
import { Button, type ButtonProps } from "../button";
import { Heading } from "../heading";
import { MotionBox, MotionFlex } from "../motion";
import { Text, type TextProps } from "../text";

const { withContext, withRootProvider } = createStyleContext(modal);

export { confirm, createAlertDialogController, createConfirm };
export type {
    AlertDialogBackdropState,
    AlertDialogCloseActionDetails,
    AlertDialogCloseProps,
    AlertDialogCloseState,
    AlertDialogContentProps,
    AlertDialogContentState,
    AlertDialogController,
    AlertDialogOpenChangeReason,
    AlertDialogOptions,
    AlertDialogPayloadChangeReason,
    AlertDialogPrimitive,
    AlertDialogShortcutProps,
    AlertDialogShortcutState,
    AlertDialogTriggerProps,
    AlertDialogTriggerState,
    ConfirmEntry,
    ConfirmOptions
};

export type AlertDialogScrollBehavior = "inside" | "outside";

interface AlertDialogUiContextValue {
    scrollBehavior: AlertDialogScrollBehavior;
    reduceMotion: boolean;
    motion: UiSdkMotionController;
    controller: AlertDialogController<any, any>;
}

const AlertDialogUiContext = createContext<AlertDialogUiContextValue | null>(null);

function useAlertDialogUi() {
    const context = useContext(AlertDialogUiContext);
    if (!context) {
        throw new Error("useAlertDialogUi must be used within AlertDialog.Root");
    }
    return context;
}

export interface AlertDialogProps extends AlertDialogOptions, ModalVariantProps {
    children?: ReactNode;
    /**
     * Where scroll behavior should originate.
     * - If set to `inside`, scroll occurs within `AlertDialog.Body`.
     * - If set to `outside`, the dialog content scrolls within the viewport.
     *
     * @default "inside"
     */
    scrollBehavior?: AlertDialogScrollBehavior;
    /**
     * If `true`, dialog enter/exit transitions are disabled.
     */
    reduceMotion?: boolean;
}

/**
 * AlertDialog component — accessible confirmation dialog powered by UI SDK `AlertDialog`.
 * Reuses Dreamy UI's `modal` recipe so overlay scrim, surface, sizes, placements, and motion stay consistent.
 *
 * Always modal, never closes on outside press, and focuses the least destructive action first.
 *
 * @see Docs https://dreamy-ui.com/docs/components/alert-dialog
 */
export const Root = withRootProvider(function AlertDialogRoot(props: AlertDialogProps) {
    const {
        children,
        scrollBehavior = "inside",
        reduceMotion: reduceMotionProp,
        size: _size,
        placement: _placement,
        open,
        defaultOpen,
        onOpenChange,
        ...alertDialogOptions
    } = props;

    const globalReduceMotion = useReducedMotion();
    const reduceMotion = reduceMotionProp ?? globalReduceMotion ?? false;
    const motion = useUiSdkMotion({ open, defaultOpen, reduceMotion });
    const handleOpenChange = motion.wrapOnOpenChange(onOpenChange);
    const [fallbackController] = useState(() => createAlertDialogController<any, any>());
    const resolvedController = alertDialogOptions.controller ?? fallbackController;

    const uiValue = useMemo<AlertDialogUiContextValue>(
        () => ({
            scrollBehavior,
            reduceMotion,
            motion,
            controller: resolvedController
        }),
        [motion, reduceMotion, resolvedController, scrollBehavior]
    );

    return (
        <AlertDialogUiContext.Provider value={uiValue}>
            <UiSdkAlertDialog
                {...alertDialogOptions}
                controller={resolvedController}
                defaultOpen={defaultOpen}
                onOpenChange={handleOpenChange}
                open={open}
            >
                <UiSdkMotionSync
                    controller={motion}
                    open={open}
                />
                {children}
            </UiSdkAlertDialog>
        </AlertDialogUiContext.Provider>
    );
});

type UiSdkAlertDialogTriggerComponentProps = React.ComponentProps<typeof UiSdkAlertDialogTrigger>;

export interface AlertDialogTriggerProps
    extends Omit<UiSdkAlertDialogTriggerComponentProps, "className" | "style">,
        Omit<
            HTMLDreamyProps<"button">,
            | keyof UiSdkAlertDialogTriggerComponentProps
            | "children"
            | "disabled"
            | "value"
            | "defaultValue"
            | "onChange"
            | "className"
            | "style"
        > {
    className?: UiSdkAlertDialogTriggerComponentProps["className"];
    style?: UiSdkAlertDialogTriggerComponentProps["style"];
}

/**
 * AlertDialog Trigger — opens the alert dialog when activated.
 */
export function Trigger(props: AlertDialogTriggerProps) {
    const { className, style, children, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);
    const resolvedClassName =
        typeof className === "function"
            ? (state: AlertDialogTriggerState) => cx(className(state), css(cssProps))
            : cx(className as string | undefined, css(cssProps));

    return (
        <UiSdkAlertDialogTrigger
            {...(domProps as unknown as UiSdkAlertDialogTriggerComponentProps)}
            className={resolvedClassName}
            style={style}
        >
            {children}
        </UiSdkAlertDialogTrigger>
    );
}

type UiSdkAlertDialogBackdropComponentProps = React.ComponentProps<typeof UiSdkAlertDialogBackdrop>;

export interface AlertDialogOverlayProps
    extends Omit<HTMLDreamyProps<"div">, "children">,
        StyleContextSlotProps {
    render?: UiSdkAlertDialogBackdropComponentProps["render"];
    children?: UiSdkAlertDialogBackdropComponentProps["children"];
}

/**
 * AlertDialog Overlay — backdrop scrim behind the alert dialog. Pressing it does not dismiss.
 */
export const Overlay = withContext(function AlertDialogOverlay(props: AlertDialogOverlayProps) {
    const { className, style, children, render, "data-slot": _dataSlot, ...rest } = props;
    const { reduceMotion, motion } = useAlertDialogUi();
    const { overlay } = useMotionVariants();
    const transition = useDefaultTransition();
    const [cssProps, domProps] = splitCssProps(rest);

    const resolvedRender: UiSdkAlertDialogBackdropComponentProps["render"] =
        render ??
        ((partProps, state) => {
            const {
                ref: partRef,
                style: partStyle,
                children: partChildren,
                ...restPartProps
            } = partProps as React.ComponentPropsWithRef<"div">;
            const isOpen = (state as AlertDialogBackdropState | undefined)?.open ?? motion.isOpen;

            return (
                <MotionBox
                    {...(restPartProps as Record<string, unknown>)}
                    animate={isOpen ? "animate" : "exit"}
                    initial={reduceMotion ? false : "initial"}
                    onAnimationComplete={() => {
                        if (!isOpen) {
                            motion.notifyAnimationComplete("overlay");
                        }
                    }}
                    ref={mergeMotionRefs(partRef, (el) => {
                        motion.register("overlay", el as HTMLElement | null);
                    })}
                    style={partStyle as CSSProperties | undefined}
                    transition={transition}
                    variants={transformReducedMotion(overlay, reduceMotion)}
                >
                    {partChildren}
                </MotionBox>
            );
        });

    return (
        <UiSdkAlertDialogBackdrop
            {...(domProps as unknown as UiSdkAlertDialogBackdropComponentProps)}
            className={cx(className as string | undefined, css(cssProps))}
            data-reduce-motion={reduceMotion ? "" : undefined}
            render={resolvedRender}
            style={style as CSSProperties | undefined}
        >
            {children}
        </UiSdkAlertDialogBackdrop>
    );
}, "overlay");

type UiSdkAlertDialogContentComponentProps<Payload = unknown> = React.ComponentProps<
    typeof UiSdkAlertDialogContent<Payload>
>;

export interface AlertDialogContentProps<Payload = unknown>
    extends Omit<
            UiSdkAlertDialogContentComponentProps<Payload>,
            "children" | "className" | "style" | "render"
        >,
        DreamyHostProps<
            HTMLDreamyProps<"div">,
            UiSdkAlertDialogContentComponentProps<Payload>,
            "children" | "render"
        >,
        StyleContextSlotProps {
    className?: UiSdkAlertDialogContentComponentProps<Payload>["className"];
    style?: UiSdkAlertDialogContentComponentProps<Payload>["style"];
    render?: UiSdkAlertDialogContentComponentProps<Payload>["render"];
    children?: ReactNode | ((state: AlertDialogContentState<Payload>) => ReactNode);
}

/**
 * AlertDialog Content — `role="alertdialog"` surface, top-layer stacking, and focus trap.
 */
export const Content = withContext(
    function AlertDialogContent<Payload = unknown>(props: AlertDialogContentProps<Payload>) {
        const {
            className,
            style,
            children,
            initialFocus,
            finalFocus,
            keepMounted,
            inline,
            container,
            render,
            "data-slot": _dataSlot,
            ...rest
        } = props;
        const { scrollBehavior, reduceMotion, motion } = useAlertDialogUi();
        const { modal: modalVariants } = useMotionVariants();
        const transition = useDefaultTransition();
        const [cssProps, domProps] = splitCssProps(rest);
        const outsideContainerClass = modal().container;

        const resolvedRender: UiSdkAlertDialogContentComponentProps<Payload>["render"] =
            render ??
            ((partProps, state) => {
                const {
                    ref: partRef,
                    style: partStyle,
                    children: partChildren,
                    ...restPartProps
                } = partProps as React.ComponentPropsWithRef<"div">;
                const contentState = state as AlertDialogContentState<Payload> | undefined;
                const isOpen = contentState?.open ?? motion.isOpen;
                const useOutsideViewport = scrollBehavior === "outside" && !inline;

                if (useOutsideViewport) {
                    const { hidden, onKeyDown, ...cardRestPartProps } =
                        restPartProps as React.ComponentProps<"div">;

                    return (
                        <div
                            className={outsideContainerClass}
                            data-scroll-behavior="outside"
                            hidden={hidden}
                            onKeyDown={onKeyDown}
                            ref={mergeMotionRefs(partRef, (el) => {
                                motion.register("content", el as HTMLElement | null);
                            })}
                            tabIndex={-1}
                        >
                            <MotionFlex
                                {...(cardRestPartProps as Record<string, unknown>)}
                                animate={isOpen ? "animate" : "exit"}
                                data-outside-viewport=""
                                initial={reduceMotion ? false : "initial"}
                                onAnimationComplete={() => {
                                    if (!isOpen) {
                                        motion.notifyAnimationComplete("content");
                                    }
                                }}
                                style={partStyle as CSSProperties | undefined}
                                transition={transition}
                                variants={transformReducedMotion(modalVariants, reduceMotion)}
                            >
                                {partChildren}
                            </MotionFlex>
                        </div>
                    );
                }

                return (
                    <MotionFlex
                        {...(restPartProps as Record<string, unknown>)}
                        animate={isOpen ? "animate" : "exit"}
                        initial={reduceMotion ? false : "initial"}
                        onAnimationComplete={() => {
                            if (!isOpen) {
                                motion.notifyAnimationComplete("content");
                            }
                        }}
                        ref={mergeMotionRefs(partRef, (el) => {
                            motion.register("content", el as HTMLElement | null);
                        })}
                        style={partStyle as CSSProperties | undefined}
                        transition={transition}
                        variants={transformReducedMotion(modalVariants, reduceMotion)}
                    >
                        {partChildren}
                    </MotionFlex>
                );
            });

        return (
            <UiSdkAlertDialogContent<Payload>
                {...(domProps as unknown as UiSdkAlertDialogContentComponentProps<Payload>)}
                className={cx(className as string | undefined, css(cssProps))}
                container={container}
                data-reduce-motion={reduceMotion ? "" : undefined}
                data-scroll-behavior={scrollBehavior}
                finalFocus={finalFocus}
                initialFocus={initialFocus}
                inline={inline}
                keepMounted={keepMounted}
                render={resolvedRender}
                style={style as CSSProperties | undefined}
            >
                {children}
            </UiSdkAlertDialogContent>
        );
    },
    "content",
    { forwardProps: ["container", "inline"] } as never
) as <Payload = unknown>(props: AlertDialogContentProps<Payload>) => React.JSX.Element | null;

export interface AlertDialogHeaderProps
    extends Omit<HTMLDreamyProps<"header">, "children">,
        StyleContextSlotProps {
    children?: ReactNode;
}

/**
 * AlertDialog Header — top section that provides the accessible title (`aria-labelledby`).
 */
export const Header = withContext(function AlertDialogHeader(props: AlertDialogHeaderProps) {
    const { children, className, style, "data-slot": _dataSlot, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkAlertDialogTitle
            {...(domProps as unknown as React.ComponentProps<typeof UiSdkAlertDialogTitle>)}
            className={cx(className as string | undefined, css(cssProps))}
            render={<header />}
            style={style as CSSProperties | undefined}
        >
            {typeof children === "string" ? (
                <Heading
                    as="span"
                    size="lg"
                    variant="heading"
                >
                    {children}
                </Heading>
            ) : (
                children
            )}
        </UiSdkAlertDialogTitle>
    );
}, "header");

type UiSdkAlertDialogTitleComponentProps = React.ComponentProps<typeof UiSdkAlertDialogTitle>;

export interface AlertDialogTitleProps extends Omit<HTMLDreamyProps<"h2">, "children"> {
    render?: UiSdkAlertDialogTitleComponentProps["render"];
    children?: UiSdkAlertDialogTitleComponentProps["children"];
}

/**
 * AlertDialog Title — explicit dialog heading (`aria-labelledby`).
 */
export function Title(props: AlertDialogTitleProps) {
    const { children, className, style, render, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkAlertDialogTitle
            {...(domProps as unknown as UiSdkAlertDialogTitleComponentProps)}
            className={cx(className as string | undefined, css(cssProps))}
            render={
                render ?? (
                    <Heading
                        as="h2"
                        size="lg"
                        variant="heading"
                    />
                )
            }
            style={style as CSSProperties | undefined}
        >
            {children}
        </UiSdkAlertDialogTitle>
    );
}

export interface AlertDialogBodyProps
    extends Omit<HTMLDreamyProps<"div">, "children">,
        StyleContextSlotProps {
    children?: ReactNode;
}

/**
 * AlertDialog Body — main message area wired as the dialog's `aria-describedby`.
 */
export const Body = withContext(function AlertDialogBody(props: AlertDialogBodyProps) {
    const { children, className, style, "data-slot": _dataSlot, ...rest } = props;
    const { scrollBehavior } = useAlertDialogUi();
    const [cssProps, domProps] = splitCssProps(rest);

    const resolvedStyle: CSSProperties = {
        maxHeight: scrollBehavior === "inside" ? "calc(100vh - 10rem)" : undefined,
        overflow: scrollBehavior === "inside" ? "auto" : undefined,
        ...(style as CSSProperties | undefined)
    };

    return (
        <UiSdkAlertDialogDescription
            {...(domProps as unknown as React.ComponentProps<typeof UiSdkAlertDialogDescription>)}
            className={cx(className as string | undefined, css(cssProps))}
            render={<div />}
            style={resolvedStyle}
        >
            {children}
        </UiSdkAlertDialogDescription>
    );
}, "body");

type UiSdkAlertDialogDescriptionComponentProps = React.ComponentProps<
    typeof UiSdkAlertDialogDescription
>;

export interface AlertDialogDescriptionProps extends Omit<TextProps, "children"> {
    render?: UiSdkAlertDialogDescriptionComponentProps["render"];
    children?: UiSdkAlertDialogDescriptionComponentProps["children"];
}

/**
 * AlertDialog Description — explicit accessible description (`aria-describedby`).
 */
export function Description(props: AlertDialogDescriptionProps) {
    const { children, className, style, render, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkAlertDialogDescription
            {...(domProps as unknown as UiSdkAlertDialogDescriptionComponentProps)}
            className={cx(className as string | undefined, css(cssProps))}
            render={render ?? <Text as="p" />}
            style={style as CSSProperties | undefined}
        >
            {children}
        </UiSdkAlertDialogDescription>
    );
}

export interface AlertDialogFooterProps extends HTMLDreamyProps<"footer"> {}

/**
 * AlertDialog Footer — bottom section for Cancel and Action buttons.
 */
export const Footer = withContext(dreamy.footer, "footer");

type UiSdkAlertDialogCloseComponentProps = React.ComponentProps<typeof UiSdkAlertDialogClose>;

export interface AlertDialogCloseButtonProps
    extends Omit<HTMLDreamyProps<"button">, "children" | "value" | "className" | "style"> {
    action?: UiSdkAlertDialogCloseComponentProps["action"];
    value?: string;
    render?: UiSdkAlertDialogCloseComponentProps["render"];
    children?: UiSdkAlertDialogCloseComponentProps["children"];
    className?: UiSdkAlertDialogCloseComponentProps["className"];
    style?: UiSdkAlertDialogCloseComponentProps["style"];
}

export interface AlertDialogStyledCloseProps
    extends AlertDialogCloseButtonProps,
        Pick<
            ButtonProps,
            | "variant"
            | "size"
            | "disableRipple"
            | "isLoading"
            | "loadingText"
            | "leftIcon"
            | "rightIcon"
            | "spinner"
            | "spinnerPlacement"
        > {}

/**
 * AlertDialog Close — raw close button that dismisses the dialog.
 */
export function Close(props: AlertDialogCloseButtonProps) {
    const { className, style, children, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);
    const resolvedClassName =
        typeof className === "function"
            ? (state: AlertDialogCloseState) => cx(className(state), css(cssProps))
            : cx(className as string | undefined, css(cssProps));

    return (
        <UiSdkAlertDialogClose
            {...(domProps as unknown as UiSdkAlertDialogCloseComponentProps)}
            className={resolvedClassName}
            style={style}
        >
            {children}
        </UiSdkAlertDialogClose>
    );
}

function createAlertDialogButtonRender(
    buttonProps: Pick<
        AlertDialogStyledCloseProps,
        | "variant"
        | "size"
        | "disableRipple"
        | "isLoading"
        | "loadingText"
        | "leftIcon"
        | "rightIcon"
        | "spinner"
        | "spinnerPlacement"
    >
): UiSdkAlertDialogCloseComponentProps["render"] {
    return (partProps) => {
        const {
            children: partChildren,
            ...restPartProps
        } = partProps as React.ComponentPropsWithRef<"button">;

        return (
            <Button
                {...(restPartProps as unknown as ButtonProps)}
                disableRipple={buttonProps.disableRipple}
                isLoading={buttonProps.isLoading}
                leftIcon={buttonProps.leftIcon}
                loadingText={buttonProps.loadingText}
                render={(uiButtonProps) => (
                    <button
                        {...(uiButtonProps as React.ComponentPropsWithRef<"button">)}
                        data-slot="alert-dialog-close"
                    />
                )}
                rightIcon={buttonProps.rightIcon}
                size={buttonProps.size}
                spinner={buttonProps.spinner}
                spinnerPlacement={buttonProps.spinnerPlacement}
                variant={buttonProps.variant}
            >
                {partChildren}
            </Button>
        );
    };
}

/**
 * AlertDialog Cancel — safe dismissal button powered by Dreamy's `Button` (with ripple).
 * Preserves UI SDK's `data-slot="alert-dialog-close"` so placing it first in
 * `AlertDialog.Footer` focuses it automatically when the dialog opens.
 */
export function Cancel(props: AlertDialogStyledCloseProps) {
    const {
        className,
        style,
        children,
        render,
        variant = "outline",
        size = "md",
        disableRipple,
        isLoading,
        loadingText,
        leftIcon,
        rightIcon,
        spinner,
        spinnerPlacement,
        ...rest
    } = props;
    const [cssProps, domProps] = splitCssProps(rest);
    const resolvedClassName =
        typeof className === "function"
            ? (state: AlertDialogCloseState) => cx(className(state), css(cssProps))
            : cx(className as string | undefined, css(cssProps));

    return (
        <UiSdkAlertDialogClose
            {...(domProps as unknown as UiSdkAlertDialogCloseComponentProps)}
            className={resolvedClassName}
            render={
                render ??
                createAlertDialogButtonRender({
                    variant,
                    size,
                    disableRipple,
                    isLoading,
                    loadingText,
                    leftIcon,
                    rightIcon,
                    spinner,
                    spinnerPlacement
                })
            }
            style={style}
        >
            {children}
        </UiSdkAlertDialogClose>
    );
}

/**
 * AlertDialog Action — primary confirmation button powered by Dreamy's `Button` (with ripple).
 * Defaults `value` to `"confirm"` so `createConfirm()` resolves `true` when activated,
 * and preserves UI SDK's `data-slot="alert-dialog-close"` for async pending coordination.
 */
export function Action(props: AlertDialogStyledCloseProps) {
    const {
        className,
        style,
        children,
        render,
        value = "confirm",
        variant = "primary",
        size = "md",
        disableRipple,
        isLoading,
        loadingText,
        leftIcon,
        rightIcon,
        spinner,
        spinnerPlacement,
        ...rest
    } = props;
    const [cssProps, domProps] = splitCssProps(rest);
    const resolvedClassName =
        typeof className === "function"
            ? (state: AlertDialogCloseState) => cx(className(state), css(cssProps))
            : cx(className as string | undefined, css(cssProps));

    return (
        <UiSdkAlertDialogClose
            {...(domProps as unknown as UiSdkAlertDialogCloseComponentProps)}
            className={resolvedClassName}
            render={
                render ??
                createAlertDialogButtonRender({
                    variant,
                    size,
                    disableRipple,
                    isLoading,
                    loadingText,
                    leftIcon,
                    rightIcon,
                    spinner,
                    spinnerPlacement
                })
            }
            style={style}
            value={value}
        >
            {children}
        </UiSdkAlertDialogClose>
    );
}

type UiSdkAlertDialogShortcutComponentProps = React.ComponentProps<typeof UiSdkAlertDialogShortcut>;

export interface AlertDialogShortcutProps
    extends Omit<
            UiSdkAlertDialogShortcutComponentProps,
            keyof React.HTMLAttributes<HTMLSpanElement> | "className" | "style"
        >,
        Omit<HTMLDreamyProps<"span">, "children" | "className" | "style"> {
    children?: UiSdkAlertDialogShortcutComponentProps["children"];
    className?: UiSdkAlertDialogShortcutComponentProps["className"];
    style?: UiSdkAlertDialogShortcutComponentProps["style"];
}

/**
 * AlertDialog Shortcut — displays a trigger's keyboard shortcut.
 */
export function Shortcut(props: AlertDialogShortcutProps) {
    const { className, style, children, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);
    const resolvedClassName =
        typeof className === "function"
            ? (state: AlertDialogShortcutState) => cx(className(state), css(cssProps))
            : cx(className as string | undefined, css(cssProps));

    return (
        <UiSdkAlertDialogShortcut
            {...(domProps as unknown as UiSdkAlertDialogShortcutComponentProps)}
            className={resolvedClassName}
            style={style}
        >
            {children}
        </UiSdkAlertDialogShortcut>
    );
}
