"use client";

import type { DreamyHostProps } from "@dreamy-ui/react";
import type { RenderProp } from "@ui-sdk/react/primitive";
import {
    Timeline as UiSdkTimeline,
    TimelineConnector as UiSdkTimelineConnector,
    type TimelineConnectorState,
    type TimelineController,
    TimelineDescription as UiSdkTimelineDescription,
    type TimelineDescriptionState,
    TimelineItem as UiSdkTimelineItem,
    type TimelineItemProps as UiSdkTimelineItemProps,
    type TimelineItemState,
    TimelineMarker as UiSdkTimelineMarker,
    type TimelineMarkerState,
    type TimelineOptions,
    type TimelineOrientation,
    type TimelineState,
    type TimelineStatus,
    TimelineTime as UiSdkTimelineTime,
    type TimelineTimeState,
    TimelineTitle as UiSdkTimelineTitle,
    type TimelineTitleState,
    createTimelineController
} from "@ui-sdk/react/timeline";
import type React from "react";
import { type CSSProperties, type ReactNode, createContext, useContext } from "react";
import { css, cx } from "styled-system/css";
import {
    type HTMLDreamyProps,
    createStyleContext,
    dreamy,
    splitCssProps
} from "styled-system/jsx";
import type { TimelineVariantProps } from "styled-system/recipes";
import { timeline } from "styled-system/recipes";

const { withProvider, withContext } = createStyleContext(timeline);

export { createTimelineController };
export type {
    TimelineConnectorState,
    TimelineController,
    TimelineDescriptionState,
    TimelineItemState,
    TimelineMarkerState,
    TimelineOptions,
    TimelineOrientation,
    TimelineState,
    TimelineStatus,
    TimelineTimeState,
    TimelineTitleState
};

const TimelineOrientationContext = createContext<TimelineOrientation>("vertical");

export interface TimelineRootProps
    extends TimelineOptions,
        TimelineVariantProps,
        DreamyHostProps<
            HTMLDreamyProps<"div">,
            TimelineOptions,
            "size" | "children" | "render"
        > {
    /**
     * Render function override for the root element.
     */
    render?: RenderProp<TimelineState>;
    children?: ReactNode | ((state: TimelineState) => ReactNode);
}

function TimelineRoot(props: TimelineRootProps) {
    const {
        orientation = "vertical",
        loop,
        feed,
        busy,
        controller,
        debug,
        render,
        className,
        style,
        children,
        ...rest
    } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <TimelineOrientationContext.Provider value={orientation}>
            <UiSdkTimeline
                {...(domProps as unknown as React.ComponentProps<typeof UiSdkTimeline>)}
                busy={busy}
                className={cx(className as string | undefined, css(cssProps))}
                controller={controller}
                debug={debug}
                feed={feed}
                loop={loop}
                orientation={orientation}
                render={render}
                style={style as CSSProperties | undefined}
            >
                {children}
            </UiSdkTimeline>
        </TimelineOrientationContext.Provider>
    );
}

/**
 * Timeline component — chronological list of dated events powered by UI SDK.
 *
 * @see Docs https://dreamy-ui.com/docs/components/timeline
 */
export const Root: (props: TimelineRootProps) => React.JSX.Element = withProvider(
    TimelineRoot,
    "root"
) as (props: TimelineRootProps) => React.JSX.Element;

export interface TimelineItemProps
    extends TimelineUiSdkItemOptions,
        Omit<HTMLDreamyProps<"div">, "children" | "value"> {
    render?: RenderProp<TimelineItemState>;
    children?: ReactNode | ((state: TimelineItemState) => ReactNode);
}

type TimelineUiSdkItemOptions = Pick<UiSdkTimelineItemProps, "value" | "status">;

/**
 * Timeline Item — a single event within the timeline.
 */
export const Item = withContext(function TimelineItem(props: TimelineItemProps) {
    const { value, status, render, className, style, children, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkTimelineItem
            {...(domProps as unknown as React.ComponentProps<typeof UiSdkTimelineItem>)}
            className={cx(className as string | undefined, css(cssProps))}
            render={render}
            status={status}
            style={style as CSSProperties | undefined}
            value={value}
        >
            {children}
        </UiSdkTimelineItem>
    );
}, "item");

export interface TimelineIndicatorProps extends Omit<HTMLDreamyProps<"div">, "children"> {
    render?: RenderProp<TimelineMarkerState>;
    children?: ReactNode | ((state: TimelineMarkerState) => ReactNode);
}

/**
 * Timeline Indicator — the dot or icon marking an event along the line.
 * Hidden from assistive technology.
 */
export const Indicator = withContext(function TimelineIndicator(props: TimelineIndicatorProps) {
    const { render, className, style, children, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkTimelineMarker
            {...(domProps as unknown as React.ComponentProps<typeof UiSdkTimelineMarker>)}
            className={cx(className as string | undefined, css(cssProps))}
            render={render}
            style={style as CSSProperties | undefined}
        >
            {children}
        </UiSdkTimelineMarker>
    );
}, "indicator");

export interface TimelineConnectorProps extends Omit<HTMLDreamyProps<"div">, "children"> {
    render?: RenderProp<TimelineConnectorState>;
    children?: ReactNode | ((state: TimelineConnectorState) => ReactNode);
}

/**
 * Timeline Connector — the line joining an event's indicator to the next one.
 * Hidden from assistive technology.
 */
export const Connector = withContext(function TimelineConnector(props: TimelineConnectorProps) {
    const { render, className, style, children, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkTimelineConnector
            {...(domProps as unknown as React.ComponentProps<typeof UiSdkTimelineConnector>)}
            className={cx(className as string | undefined, css(cssProps))}
            render={render}
            style={style as CSSProperties | undefined}
        >
            {children}
        </UiSdkTimelineConnector>
    );
}, "connector");

export interface TimelineContentProps extends HTMLDreamyProps<"div"> {}

/**
 * Timeline Content — optional container grouping title, timestamp, and description.
 */
export const Content = withContext(function TimelineContent(props: TimelineContentProps) {
    const orientation = useContext(TimelineOrientationContext);
    return (
        <dreamy.div
            data-orientation={orientation}
            {...props}
        />
    );
}, "content");

export interface TimelineTitleProps extends Omit<HTMLDreamyProps<"div">, "children"> {
    render?: RenderProp<TimelineTitleState>;
    children?: ReactNode | ((state: TimelineTitleState) => ReactNode);
}

/**
 * Timeline Title — labels the event and supplies its accessible name.
 */
export const Title = withContext(function TimelineTitle(props: TimelineTitleProps) {
    const { render, className, style, children, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkTimelineTitle
            {...(domProps as unknown as React.ComponentProps<typeof UiSdkTimelineTitle>)}
            className={cx(className as string | undefined, css(cssProps))}
            render={render}
            style={style as CSSProperties | undefined}
        >
            {children}
        </UiSdkTimelineTitle>
    );
}, "title");

export interface TimelineTimeProps extends Omit<HTMLDreamyProps<"time">, "children"> {
    dateTime?: string;
    render?: RenderProp<TimelineTimeState>;
    children?: ReactNode | ((state: TimelineTimeState) => ReactNode);
}

/**
 * Timeline Time — renders a semantic `<time>` element describing when the event occurred.
 */
export const Time = withContext(function TimelineTime(props: TimelineTimeProps) {
    const { dateTime, render, className, style, children, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkTimelineTime
            {...(domProps as unknown as React.ComponentProps<typeof UiSdkTimelineTime>)}
            className={cx(className as string | undefined, css(cssProps))}
            dateTime={dateTime}
            render={render}
            style={style as CSSProperties | undefined}
        >
            {children}
        </UiSdkTimelineTime>
    );
}, "time");

export interface TimelineDescriptionProps extends Omit<HTMLDreamyProps<"div">, "children"> {
    render?: RenderProp<TimelineDescriptionState>;
    children?: ReactNode | ((state: TimelineDescriptionState) => ReactNode);
}

/**
 * Timeline Description — supporting details for the event.
 */
export const Description = withContext(function TimelineDescription(
    props: TimelineDescriptionProps
) {
    const { render, className, style, children, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkTimelineDescription
            {...(domProps as unknown as React.ComponentProps<typeof UiSdkTimelineDescription>)}
            className={cx(className as string | undefined, css(cssProps))}
            render={render}
            style={style as CSSProperties | undefined}
        >
            {children}
        </UiSdkTimelineDescription>
    );
}, "description");
