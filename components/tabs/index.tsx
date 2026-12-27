"use client";

import {
    type DreamyHostProps,
    TRANSITION_EASINGS,
    useDefaultTransition,
    useReducedMotion
} from "@dreamy-ui/react";
import { type RenderProp } from "@ui-sdk/react/primitive";
import {
    Tabs as UiSdkTabs,
    type TabsChangeOptions,
    type TabsController,
    type TabsDirection,
    TabsList as UiSdkTabsList,
    type TabsListState,
    type TabsOptions,
    type TabsOrientation,
    TabsPanel as UiSdkTabsPanel,
    type TabsPanelProps as UiSdkTabsPanelProps,
    type TabsPanelState,
    type TabsState,
    TabsTab as UiSdkTabsTab,
    TabsTabIcon as UiSdkTabsTabIcon,
    type TabsTabIconState,
    type TabsTabProps as UiSdkTabsTabProps,
    type TabsTabState,
    type TabsValueChangeReason,
    createTabsController
} from "@ui-sdk/react/tabs";
import type React from "react";
import {
    type CSSProperties,
    Children,
    Fragment,
    type ReactElement,
    type ReactNode,
    cloneElement,
    createContext,
    isValidElement,
    useContext,
    useId,
    useMemo
} from "react";
import { css, cx } from "styled-system/css";
import {
    type HTMLDreamyProps,
    createStyleContext,
    dreamy,
    splitCssProps
} from "styled-system/jsx";
import { type TabsVariantProps, tabs } from "styled-system/recipes";
import { MotionBox, type MotionBoxProps } from "../motion";

const { withProvider, withContext } = createStyleContext(tabs, {
    forwardVariants: ["orientation"]
});

export { createTabsController };
export type {
    TabsChangeOptions,
    TabsController,
    TabsDirection,
    TabsListState,
    TabsOrientation,
    TabsPanelState,
    TabsState,
    TabsTabIconState,
    TabsTabState,
    TabsValueChangeReason
};

const TAB_PART = Symbol.for("dreamy.tabs.tab");
const PANEL_PART = Symbol.for("dreamy.tabs.panel");

interface TabsUiContextValue {
    reduceMotion: boolean;
    indicatorLayoutId: string;
}

const TabsUiContext = createContext<TabsUiContextValue>({
    reduceMotion: false,
    indicatorLayoutId: "dreamy-tab-indicator"
});

function assignIndices(children: ReactNode, part: symbol, counter = { current: 0 }): ReactNode {
    return Children.map(children, (child) => {
        if (!isValidElement(child)) {
            return child;
        }
        if (child.type === Fragment) {
            const props = child.props as { children?: ReactNode };
            return cloneElement(
                child as ReactElement<{ children?: ReactNode }>,
                undefined,
                assignIndices(props.children, part, counter)
            );
        }
        if ((child.type as { partType?: symbol }).partType === part) {
            const props = child.props as { value?: string; index?: number };
            const currentIndex = props.index ?? counter.current;
            counter.current = currentIndex + 1;
            return cloneElement(child as ReactElement<{ index?: number; value?: string }>, {
                index: currentIndex,
                value: props.value ?? String(currentIndex)
            });
        }
        return child;
    });
}

export type TabsVariant = NonNullable<TabsVariantProps["variant"]> | "folder";

export interface TabsProps
    extends TabsOptions<string>,
        Omit<TabsVariantProps, "orientation" | "variant">,
        DreamyHostProps<
            HTMLDreamyProps<"div">,
            TabsOptions<string>,
            "onChange" | "size" | "children" | "render"
        > {
    variant?: TabsVariant;
    reduceMotion?: boolean;
    render?: RenderProp<TabsState<string>>;
    children?: ReactNode | ((state: TabsState<string>) => ReactNode);
}

function TabsRoot(props: TabsProps) {
    const {
        value,
        defaultValue,
        onValueChange,
        orientation = "horizontal",
        activation,
        loop,
        hiddenUntilFound,
        controller,
        debug,
        reduceMotion: reduceMotionProp,
        render,
        className,
        style,
        children,
        ...rest
    } = props;

    const globalReduceMotion = useReducedMotion();
    const reduceMotion = reduceMotionProp ?? globalReduceMotion ?? false;
    const indicatorLayoutId = `dreamy-tab-indicator-${useId()}`;
    const [cssProps, domProps] = splitCssProps(rest);
    const uiValue = useMemo<TabsUiContextValue>(
        () => ({ reduceMotion, indicatorLayoutId }),
        [indicatorLayoutId, reduceMotion]
    );

    return (
        <TabsUiContext.Provider value={uiValue}>
            <UiSdkTabs
                {...(domProps as unknown as React.ComponentProps<typeof UiSdkTabs>)}
                activation={activation}
                className={cx(className as string | undefined, css(cssProps))}
                controller={controller}
                debug={debug}
                defaultValue={defaultValue}
                hiddenUntilFound={hiddenUntilFound}
                loop={loop}
                onValueChange={onValueChange}
                orientation={orientation}
                render={render}
                style={style as CSSProperties | undefined}
                value={value}
            >
                {children}
            </UiSdkTabs>
        </TabsUiContext.Provider>
    );
}

/**
 * Tabs component — layered sections of content powered by UI SDK `Tabs`.
 *
 * @see Docs https://dreamy-ui.com/docs/components/tabs
 */
export const Root: (props: TabsProps) => React.JSX.Element = withProvider(TabsRoot, "root", {
    forwardProps: ["debug"]
} as never) as (props: TabsProps) => React.JSX.Element;

export interface TabListProps extends Omit<HTMLDreamyProps<"div">, "children"> {
    render?: RenderProp<TabsListState>;
    children?: ReactNode;
}

/**
 * Tabs List — container for `Tabs.Tab` buttons with roving keyboard focus.
 */
export const List = withContext(function TabList(props: TabListProps) {
    const { children, render, className, style, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkTabsList
            {...(domProps as unknown as React.ComponentProps<typeof UiSdkTabsList>)}
            className={cx(className as string | undefined, css(cssProps))}
            render={render}
            style={style as CSSProperties | undefined}
        >
            {assignIndices(children, TAB_PART)}
        </UiSdkTabsList>
    );
}, "tabList");

export interface TabProps
    extends Partial<Omit<UiSdkTabsTabProps, "disabled" | "value">>,
        DreamyHostProps<
            HTMLDreamyProps<"button">,
            UiSdkTabsTabProps,
            "disabled" | "value" | "children" | "render"
        > {
    index?: number;
    value?: string;
    disabled?: boolean;
    render?: RenderProp<TabsTabState>;
    children?: ReactNode | ((state: TabsTabState) => ReactNode);
}

function TabComponent(props: TabProps) {
    const {
        children,
        index = 0,
        value,
        disabled,
        render,
        className,
        style,
        ...rest
    } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkTabsTab
            {...(domProps as unknown as React.ComponentProps<typeof UiSdkTabsTab>)}
            className={cx(className as string | undefined, css(cssProps))}
            disabled={disabled}
            render={render}
            style={style as CSSProperties | undefined}
            value={value ?? String(index)}
        >
            {(state) => (
                <>
                    {typeof children === "function" ? children(state) : children}
                    {state.selected ? <TabIndicator /> : null}
                </>
            )}
        </UiSdkTabsTab>
    );
}

/**
 * Tabs Tab — selectable tab trigger with animated indicator.
 */
export const Tab = withContext(TabComponent, "tab") as typeof TabComponent & {
    partType?: symbol;
};
Tab.partType = TAB_PART;

export interface TabIconProps extends Omit<HTMLDreamyProps<"span">, "children"> {
    mirror?: boolean;
    render?: RenderProp<TabsTabIconState>;
    children?: ReactNode | ((state: TabsTabIconState) => ReactNode);
}

/**
 * Tabs TabIcon — decorative icon inside a tab excluded from its accessible name.
 */
export function TabIcon(props: TabIconProps) {
    const { className, style, children, mirror, render, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkTabsTabIcon
            {...(domProps as unknown as React.ComponentProps<typeof UiSdkTabsTabIcon>)}
            className={cx(className as string | undefined, css(cssProps))}
            mirror={mirror}
            render={render}
            style={style as CSSProperties | undefined}
        >
            {children}
        </UiSdkTabsTabIcon>
    );
}

export interface TabPanelsProps extends HTMLDreamyProps<"div"> {}

/**
 * Tabs Panels — container grouping `Tabs.Panel` elements.
 */
export const Panels = withContext(function TabPanels(props: TabPanelsProps) {
    const { children, ...rest } = props;
    return <dreamy.div {...rest}>{assignIndices(children, PANEL_PART)}</dreamy.div>;
}, "tabPanels");

export interface TabPanelProps
    extends Partial<UiSdkTabsPanelProps>,
        DreamyHostProps<HTMLDreamyProps<"div">, UiSdkTabsPanelProps, "children" | "render"> {
    index?: number;
    render?: RenderProp<TabsPanelState>;
    children?: ReactNode | ((state: TabsPanelState) => ReactNode);
}

function TabPanelComponent(props: TabPanelProps) {
    const {
        children,
        index = 0,
        value,
        keepMounted,
        hiddenUntilFound,
        render,
        className,
        style,
        ...rest
    } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkTabsPanel
            {...(domProps as unknown as React.ComponentProps<typeof UiSdkTabsPanel>)}
            className={cx(className as string | undefined, css(cssProps))}
            hiddenUntilFound={hiddenUntilFound}
            keepMounted={keepMounted}
            render={render}
            style={style as CSSProperties | undefined}
            value={value ?? String(index)}
        >
            {children}
        </UiSdkTabsPanel>
    );
}

/**
 * Tabs Panel — content panel associated with its matching tab.
 */
export const Panel = withContext(TabPanelComponent, "tabPanel") as typeof TabPanelComponent & {
    partType?: symbol;
};
Panel.partType = PANEL_PART;

const TabIndicator = withContext(function TabsIndicatorSlot(props: MotionBoxProps) {
    const { reduceMotion, indicatorLayoutId } = useContext(TabsUiContext);
    const transition = useDefaultTransition();

    const indicatorTransition = useMemo(
        () =>
            reduceMotion
                ? { duration: 0 }
                : {
                      ...transition,
                      layout:
                          transition && "type" in transition && transition.type === "spring"
                              ? transition
                              : {
                                    duration:
                                        ((transition as { duration?: number } | undefined)
                                            ?.duration ?? 0.2) * 1.5,
                                    ease: TRANSITION_EASINGS.easeInOut
                                }
                  },
        [reduceMotion, transition]
    );

    return (
        <MotionBox
            aria-hidden="true"
            data-reduce-motion={reduceMotion ? "" : undefined}
            initial={false}
            layout={!reduceMotion}
            layoutId={indicatorLayoutId}
            transition={indicatorTransition}
            {...props}
            data-slot="tabs-indicator"
        />
    );
}, "tabIndicator");
