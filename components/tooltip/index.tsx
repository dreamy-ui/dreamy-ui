"use client";

import {
    type DreamyHostProps,
    type PositioningProps,
    type UiSdkMotionController,
    UiSdkMotionSync,
    mergeMotionRefs,
    transformReducedMotion,
    useMotionVariants,
    useReducedMotion,
    useUiSdkMotion
} from "@dreamy-ui/react";
import {
    Tooltip as UiSdkTooltip,
    TooltipArrow as UiSdkTooltipArrow,
    TooltipContent as UiSdkTooltipContent,
    TooltipShortcut as UiSdkTooltipShortcut,
    TooltipTrigger as UiSdkTooltipTrigger,
    type TooltipApi,
    type TooltipArrowState,
    type TooltipContentState,
    type TooltipController,
    type TooltipOpenChangeReason,
    type TooltipOptions,
    type TooltipPayloadChangeReason,
    type TooltipPrimitive,
    type TooltipProps as UiSdkTooltipProps,
    type TooltipShortcutState,
    type TooltipTriggerState,
    createTooltipController
} from "@ui-sdk/react/tooltip";
import {
    Children,
    Fragment,
    type CSSProperties,
    type ReactElement,
    type ReactNode,
    createContext,
    isValidElement,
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
import { tooltip } from "styled-system/recipes";
import { MotionBox } from "../motion";
import { mapUiSdkPositioning } from "../popover/map-positioning";

export { createTooltipController };
export type {
    TooltipApi,
    TooltipArrowState,
    TooltipContentState,
    TooltipController,
    TooltipOpenChangeReason,
    TooltipOptions,
    TooltipPayloadChangeReason,
    TooltipPrimitive,
    TooltipShortcutState,
    TooltipTriggerState
};
export type TooltipState = TooltipTriggerState;

type UiSdkTooltipContentComponentProps<Payload = unknown> = React.ComponentProps<
    typeof UiSdkTooltipContent<Payload>
>;
type UiSdkTooltipPositionProps = Pick<
    UiSdkTooltipContentComponentProps,
    | "side"
    | "align"
    | "sideOffset"
    | "alignOffset"
    | "collisionPadding"
    | "arrowPadding"
    | "anchor"
    | "container"
>;

export interface TooltipProps
    extends Omit<UiSdkTooltipProps, "children" | "container">,
        UiSdkTooltipPositionProps,
        DreamyHostProps<
            HTMLDreamyProps<"div">,
            Omit<UiSdkTooltipProps, "children" | "container"> & UiSdkTooltipPositionProps,
            "content" | "children"
        > {
    /**
     * The React element or text to use as the trigger for the tooltip.
     */
    children: ReactNode;
    /**
     * The content rendered inside the tooltip. When empty, children render directly.
     */
    content?: ReactNode;
    /**
     * Accessible label override for the tooltip content.
     */
    "aria-label"?: string;
    /**
     * If `true`, wraps non-interactive children in a focusable `<span>` trigger.
     * @default false
     */
    shouldWrapChildren?: boolean;
    /**
     * If `true`, the tooltip displays an arrow pointing to the trigger.
     * @default true
     */
    hasArrow?: boolean;
    /**
     * Size of the tooltip arrow in pixels.
     * @default 8
     */
    arrowSize?: number;
    /**
     * Positioning configuration mapped onto UI SDK `side`/`align`/offset props.
     */
    positioning?: PositioningProps;
    /**
     * If `true`, tooltip open/close transitions are disabled.
     */
    reduceMotion?: boolean;
}

const { withRootProvider, withContext } = createStyleContext(tooltip);

const TooltipStyleRoot = withRootProvider(function TooltipStyleRootBase({
    children
}: {
    children: ReactNode;
}) {
    return children;
});

interface TooltipUiContextValue {
    reduceMotion: boolean;
    motion: UiSdkMotionController | null;
    positioning?: PositioningProps;
}

const TooltipUiContext = createContext<TooltipUiContextValue>({
    reduceMotion: false,
    motion: null
});

const TooltipTriggerSpan = withContext(dreamy.span, "trigger");

interface TooltipArrowStyle extends CSSProperties {
    "--arrow-size"?: string;
    "--arrow-background"?: string;
}

type UiSdkTooltipArrowComponentProps = React.ComponentProps<typeof UiSdkTooltipArrow>;

export interface TooltipArrowProps
    extends Omit<HTMLDreamyProps<"div">, "children"> {
    render?: UiSdkTooltipArrowComponentProps["render"];
    children?: UiSdkTooltipArrowComponentProps["children"];
}

/**
 * Tooltip Arrow — pointer connecting the tooltip to its trigger.
 */
export const TooltipArrow = withContext(function TooltipArrowBase(props: TooltipArrowProps) {
    const { className, style, "data-slot": _dataSlot, ...rest } = props as TooltipArrowProps & {
        "data-slot"?: string;
    };
    const [cssProps, domProps] = splitCssProps(rest);
    const mergedClassName = cx(className as string | undefined, css(cssProps));

    return (
        <UiSdkTooltipArrow
            {...(domProps as unknown as UiSdkTooltipArrowComponentProps)}
            className={mergedClassName}
            style={style as CSSProperties | undefined}
        />
    );
}, "arrow");

export interface TooltipRootProps extends Omit<UiSdkTooltipProps, "children"> {
    children?: ReactNode;
    /**
     * Positioning configuration mapped onto UI SDK `side`/`align`/offset props.
     */
    positioning?: PositioningProps;
    /**
     * If `true`, tooltip open/close transitions are disabled.
     */
    reduceMotion?: boolean;
}

/**
 * Tooltip Root — compound provider for `TooltipTrigger`, `TooltipContent`, `TooltipArrow`, and `TooltipShortcut`.
 */
export function TooltipRoot(props: TooltipRootProps) {
    const {
        children,
        positioning,
        reduceMotion: reduceMotionProp,
        open,
        defaultOpen,
        onOpenChange,
        ...rest
    } = props;

    const globalReduceMotion = useReducedMotion();
    const reduceMotion = reduceMotionProp ?? globalReduceMotion ?? false;
    const motion = useUiSdkMotion({ open, defaultOpen, reduceMotion });
    const handleOpenChange = motion.wrapOnOpenChange(onOpenChange);

    const uiValue = useMemo<TooltipUiContextValue>(
        () => ({ reduceMotion, motion, positioning }),
        [motion, positioning, reduceMotion]
    );

    return (
        <TooltipUiContext.Provider value={uiValue}>
            <TooltipStyleRoot>
                <UiSdkTooltip
                    {...rest}
                    defaultOpen={defaultOpen}
                    onOpenChange={handleOpenChange}
                    open={open}
                >
                    <UiSdkMotionSync
                        controller={motion}
                        open={open}
                    />
                    {children}
                </UiSdkTooltip>
            </TooltipStyleRoot>
        </TooltipUiContext.Provider>
    );
}

type UiSdkTooltipTriggerComponentProps = React.ComponentProps<typeof UiSdkTooltipTrigger>;

export interface TooltipTriggerProps
    extends Omit<UiSdkTooltipTriggerComponentProps, "className" | "style">,
        Omit<
            HTMLDreamyProps<"button">,
            | keyof UiSdkTooltipTriggerComponentProps
            | "children"
            | "value"
            | "defaultValue"
            | "onChange"
            | "className"
            | "style"
        > {
    className?: UiSdkTooltipTriggerComponentProps["className"];
    style?: UiSdkTooltipTriggerComponentProps["style"];
}

/**
 * Tooltip Trigger — element that opens the tooltip on hover or keyboard focus.
 */
export function TooltipTrigger(props: TooltipTriggerProps) {
    const { className, style, children, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);
    const resolvedClassName =
        typeof className === "function"
            ? (state: TooltipTriggerState) => cx(className(state), css(cssProps))
            : cx(className as string | undefined, css(cssProps));

    return (
        <UiSdkTooltipTrigger
            {...(domProps as unknown as UiSdkTooltipTriggerComponentProps)}
            className={resolvedClassName}
            style={style}
        >
            {children}
        </UiSdkTooltipTrigger>
    );
}

export interface TooltipContentProps<Payload = unknown>
    extends DreamyHostProps<
            HTMLDreamyProps<"div">,
            UiSdkTooltipPositionProps,
            "children" | "content" | "render"
        >,
        UiSdkTooltipPositionProps {
    render?: UiSdkTooltipContentComponentProps<Payload>["render"];
    children?: ReactNode | ((state: TooltipContentState<Payload>) => ReactNode);
    hasArrow?: boolean;
    arrowSize?: number;
}

/**
 * Tooltip Content — positioned tooltip surface rendered in the top layer.
 */
export const TooltipContent = withContext(
    function TooltipContentBase<Payload = unknown>(props: TooltipContentProps<Payload>) {
        const {
            children,
            className,
            style,
            hasArrow = false,
            arrowSize = 8,
            side,
            align,
            sideOffset,
            alignOffset,
            collisionPadding,
            arrowPadding,
            anchor,
            container,
            render,
            "data-slot": _dataSlot,
            ...rest
        } = props as TooltipContentProps<Payload> & { "data-slot"?: string };

        const ui = useContext(TooltipUiContext);
        const { tooltip: tooltipVariants } = useMotionVariants();
        const mapped = mapUiSdkPositioning(ui.positioning);
        const [cssProps, domProps] = splitCssProps(rest);
        const mergedClassName = cx(className as string | undefined, css(cssProps));

        const contentStyle: TooltipArrowStyle = {
            "--arrow-size": `${arrowSize}px`,
            "--arrow-background": "var(--tooltip-bg)",
            ...(style as CSSProperties | undefined)
        };

        const arrowStyle: TooltipArrowStyle = {
            "--arrow-size": `${arrowSize}px`,
            "--arrow-background": "var(--tooltip-bg)"
        };

        const resolvedRender: UiSdkTooltipContentComponentProps<Payload>["render"] =
            render ??
            ((partProps, state) => {
                const {
                    ref: partRef,
                    style: partStyle,
                    children: partChildren,
                    ...restPartProps
                } = partProps as React.ComponentPropsWithRef<"div">;
                const tooltipState = state as TooltipContentState<Payload> | undefined;
                const isOpen = tooltipState?.open ?? ui.motion?.isOpen ?? true;
                const skipMotion = ui.reduceMotion;

                return (
                    <MotionBox
                        {...(restPartProps as Record<string, unknown>)}
                        animate={isOpen ? "initial" : "exit"}
                        initial={skipMotion ? false : "exit"}
                        onAnimationComplete={() => {
                            if (!isOpen) {
                                ui.motion?.notifyAnimationComplete("content");
                            }
                        }}
                        ref={mergeMotionRefs(partRef, (el) => {
                            ui.motion?.register("content", el as HTMLElement | null);
                        })}
                        style={partStyle as CSSProperties | undefined}
                        variants={transformReducedMotion(tooltipVariants, skipMotion)}
                    >
                        {partChildren}
                    </MotionBox>
                );
            });

        const resolvedChildren =
            typeof children === "function"
                ? (state: TooltipContentState<Payload>) => (
                      <>
                          {hasArrow ? <TooltipArrow style={arrowStyle} /> : null}
                          {children(state)}
                      </>
                  )
                : hasArrow
                  ? (
                        <>
                            <TooltipArrow style={arrowStyle} />
                            {children}
                        </>
                    )
                  : children;

        return (
            <UiSdkTooltipContent<Payload>
                {...(domProps as unknown as UiSdkTooltipContentComponentProps<Payload>)}
                align={align ?? mapped.align}
                alignOffset={alignOffset ?? mapped.alignOffset}
                anchor={anchor}
                arrowPadding={arrowPadding ?? mapped.arrowPadding}
                className={mergedClassName}
                collisionPadding={collisionPadding ?? mapped.collisionPadding}
                container={container}
                data-reduce-motion={ui.reduceMotion ? "" : undefined}
                render={resolvedRender}
                side={side ?? mapped.side ?? "top"}
                sideOffset={sideOffset ?? mapped.sideOffset ?? 6}
                style={contentStyle}
            >
                {resolvedChildren}
            </UiSdkTooltipContent>
        );
    },
    "content",
    { forwardProps: ["container", "align"] } as never
) as <Payload = unknown>(props: TooltipContentProps<Payload>) => ReactElement | null;

type UiSdkTooltipShortcutComponentProps = React.ComponentProps<typeof UiSdkTooltipShortcut>;

export interface TooltipShortcutProps
    extends Omit<
            UiSdkTooltipShortcutComponentProps,
            keyof React.HTMLAttributes<HTMLSpanElement> | "className" | "style"
        >,
        Omit<HTMLDreamyProps<"span">, "children" | "className" | "style" | "render"> {
    children?: UiSdkTooltipShortcutComponentProps["children"];
    className?: UiSdkTooltipShortcutComponentProps["className"];
    style?: UiSdkTooltipShortcutComponentProps["style"];
}

/**
 * Tooltip Shortcut — displays a keyboard shortcut hint inside the tooltip.
 */
export function TooltipShortcut(props: TooltipShortcutProps) {
    const { className, style, children, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);
    const resolvedClassName =
        typeof className === "function"
            ? (state: TooltipShortcutState) => cx(className(state), css(cssProps))
            : cx(className as string | undefined, css(cssProps));

    return (
        <UiSdkTooltipShortcut
            {...(domProps as unknown as UiSdkTooltipShortcutComponentProps)}
            className={resolvedClassName}
            style={style}
        >
            {children}
        </UiSdkTooltipShortcut>
    );
}

/**
 * Tooltip component — informative text on hover or keyboard focus.
 *
 * @see Docs https://dreamy-ui.com/docs/components/tooltip
 */
export function Tooltip(props: TooltipProps) {
    const {
        children,
        content,
        "aria-label": ariaLabel,
        shouldWrapChildren = false,
        hasArrow = true,
        arrowSize = 8,
        positioning,
        reduceMotion: reduceMotionProp,
        open,
        defaultOpen,
        onOpenChange,
        onOpenChangeComplete,
        onPayloadChange,
        delay,
        closeDelay,
        disabled,
        toggleable,
        closeOnPress,
        type,
        shortcut,
        controller,
        debug,
        side,
        align,
        sideOffset,
        alignOffset,
        collisionPadding,
        arrowPadding,
        anchor,
        container,
        ...contentRest
    } = props;

    if (content === null || content === undefined || content === false) {
        return <>{children}</>;
    }

    const shouldWrap =
        shouldWrapChildren || !isValidElement(children) || children.type === Fragment;

    const trigger = shouldWrap ? (
        <UiSdkTooltipTrigger
            render={<TooltipTriggerSpan tabIndex={0}>{children}</TooltipTriggerSpan>}
        />
    ) : (
        <UiSdkTooltipTrigger
            render={Children.only(children) as ReactElement<Record<string, unknown>>}
        />
    );

    const { "data-slot": _dataSlot, ...forwardContentProps } =
        contentRest as typeof contentRest & { "data-slot"?: string };

    return (
        <TooltipRoot
            closeDelay={closeDelay}
            closeOnPress={closeOnPress}
            container={container}
            controller={controller}
            debug={debug}
            defaultOpen={defaultOpen}
            delay={delay}
            disabled={disabled}
            onOpenChange={onOpenChange}
            onOpenChangeComplete={onOpenChangeComplete}
            onPayloadChange={onPayloadChange}
            open={open}
            positioning={positioning}
            reduceMotion={reduceMotionProp}
            shortcut={shortcut}
            toggleable={toggleable}
            type={type}
        >
            {trigger}
            <TooltipContent
                {...forwardContentProps}
                align={align}
                alignOffset={alignOffset}
                anchor={anchor}
                aria-label={ariaLabel}
                arrowPadding={arrowPadding}
                arrowSize={arrowSize}
                collisionPadding={collisionPadding}
                container={container}
                hasArrow={hasArrow}
                side={side}
                sideOffset={sideOffset}
            >
                {content}
            </TooltipContent>
        </TooltipRoot>
    );
}
