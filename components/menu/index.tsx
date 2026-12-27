"use client";

import {
    ChevronRightIcon,
    type DreamyHostProps,
    type PositioningProps,
    type UiSdkMotionController,
    UiSdkMotionSync,
    mergeMotionRefs,
    runIfFn,
    transformReducedMotion,
    useActionKey,
    useMotionVariants,
    useReducedMotion,
    useUiSdkMotion
} from "@dreamy-ui/react";
import {
    Menu as UiSdkMenu,
    MenuCheckboxItem as UiSdkMenuCheckboxItem,
    MenuContent as UiSdkMenuContent,
    MenuContextTrigger as UiSdkMenuContextTrigger,
    MenuGroup as UiSdkMenuGroup,
    MenuGroupLabel as UiSdkMenuGroupLabel,
    MenuItem as UiSdkMenuItem,
    MenuItemIcon as UiSdkMenuItemIcon,
    MenuItemIndicator as UiSdkMenuItemIndicator,
    type MenuActionDetails,
    type MenuApi,
    type MenuCheckboxItemProps,
    type MenuCheckboxItemState,
    type MenuCheckedChangeDetails,
    type MenuCheckedChangeReason,
    type MenuContentState,
    type MenuContextTriggerProps,
    type MenuContextTriggerState,
    type MenuController,
    type MenuData,
    type MenuDataItem,
    type MenuDismissReason,
    type MenuFinalFocus,
    type MenuItemIconProps,
    type MenuItemIconState,
    type MenuItemIndicatorProps,
    type MenuItemIndicatorState,
    type MenuItemState,
    type MenuOpenChangeReason,
    type MenuOpenOptions,
    type MenuOptions,
    type MenuPayloadChangeReason,
    type MenuPrimitive,
    type MenuProps as UiSdkMenuProps,
    type MenuRadioGroupProps,
    type MenuRadioGroupState,
    type MenuRadioItemProps,
    type MenuRadioItemState,
    type MenuSubProps as UiSdkMenuSubProps,
    type MenuSubTriggerProps,
    type MenuTriggerState,
    type MenuValueChangeDetails,
    type MenuValueChangeReason,
    MenuRadioGroup as UiSdkMenuRadioGroup,
    MenuRadioItem as UiSdkMenuRadioItem,
    MenuSeparator as UiSdkMenuSeparator,
    MenuShortcut as UiSdkMenuShortcut,
    MenuSub as UiSdkMenuSub,
    MenuSubContent as UiSdkMenuSubContent,
    MenuSubTrigger as UiSdkMenuSubTrigger,
    MenuTrigger as UiSdkMenuTrigger,
    createMenuController
} from "@ui-sdk/react/menu";
import {
    Children,
    type CSSProperties,
    type ReactElement,
    type ReactNode,
    createContext,
    isValidElement,
    useContext,
    useId,
    useMemo
} from "react";
import { css, cx } from "styled-system/css";
import { type HTMLDreamyProps, createStyleContext, splitCssProps } from "styled-system/jsx";
import { type MenuVariantProps, menu } from "styled-system/recipes";
import { Kbd } from "../kbd";
import { MotionBox } from "../motion";
import { mapUiSdkPositioning } from "../popover/map-positioning";

const { withProvider, withContext } = createStyleContext(menu);

export { createMenuController };
export type {
    MenuActionDetails,
    MenuApi,
    MenuCheckboxItemProps,
    MenuCheckboxItemState,
    MenuCheckedChangeDetails,
    MenuCheckedChangeReason,
    MenuContentState,
    MenuContextTriggerProps,
    MenuContextTriggerState,
    MenuController,
    MenuData,
    MenuDataItem,
    MenuDismissReason,
    MenuFinalFocus,
    MenuItemIconProps,
    MenuItemIconState,
    MenuItemIndicatorProps,
    MenuItemIndicatorState,
    MenuItemState,
    MenuOpenChangeReason,
    MenuOpenOptions,
    MenuOptions,
    MenuPayloadChangeReason,
    MenuPrimitive,
    MenuRadioGroupProps,
    MenuRadioGroupState,
    MenuRadioItemProps,
    MenuRadioItemState,
    MenuSubTriggerProps,
    MenuTriggerState,
    MenuValueChangeDetails,
    MenuValueChangeReason
};

interface MenuUiContextValue {
    positioning?: PositioningProps;
    reduceMotion: boolean;
    closeOnSelect?: boolean;
    items?: MenuData;
}

const MenuUiContext = createContext<MenuUiContextValue>({
    reduceMotion: false
});

const MenuMotionContext = createContext<UiSdkMotionController | null>(null);
const MenuSubContext = createContext<boolean>(false);

function MenuCheckIcon() {
    return (
        <svg
            aria-hidden="true"
            fill="none"
            height="1em"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.5"
            viewBox="0 0 24 24"
            width="1em"
        >
            <path d="M20 6 9 17l-5-5" />
        </svg>
    );
}

export interface MenuProps extends Omit<UiSdkMenuProps, "children">, MenuVariantProps {
    /**
     * Positioning configuration mapped onto UI SDK `side`/`align`/offset props.
     * @default { placement: "bottom-start" }
     */
    positioning?: PositioningProps;
    children?: ReactNode;
    className?: string;
    /**
     * Default `closeOnSelect` behavior for items inside this menu.
     * @default true
     */
    closeOnSelect?: boolean;
    /**
     * If `true`, menu open/close transitions are disabled.
     */
    reduceMotion?: boolean;
}

/**
 * Menu component — accessible dropdown menu with keyboard navigation.
 *
 * @see Docs https://dreamy-ui.com/docs/components/menu
 */
export const Root: (props: MenuProps) => React.JSX.Element = withProvider(function MenuRoot(
    props: MenuProps
) {
    const {
        children,
        className: _className,
        positioning,
        closeOnSelect,
        reduceMotion: reduceMotionProp,
        open,
        defaultOpen,
        onOpenChange,
        items,
        ...rest
    } = props;

    const globalReduceMotion = useReducedMotion();
    const reduceMotion = reduceMotionProp ?? globalReduceMotion ?? false;
    const motion = useUiSdkMotion({ open, defaultOpen, reduceMotion });
    const handleOpenChange = motion.wrapOnOpenChange(onOpenChange);

    const uiValue = useMemo<MenuUiContextValue>(
        () => ({
            positioning,
            reduceMotion,
            closeOnSelect,
            items
        }),
        [closeOnSelect, items, positioning, reduceMotion]
    );

    return (
        <MenuUiContext.Provider value={uiValue}>
            <MenuMotionContext.Provider value={motion}>
                <UiSdkMenu
                    {...rest}
                    defaultOpen={defaultOpen}
                    items={items}
                    onOpenChange={handleOpenChange}
                    open={open}
                >
                    <UiSdkMotionSync
                        controller={motion}
                        open={open}
                    />
                    {children}
                </UiSdkMenu>
            </MenuMotionContext.Provider>
        </MenuUiContext.Provider>
    );
}, "root", { forwardProps: ["debug"] } as never) as (props: MenuProps) => React.JSX.Element;

type UiSdkMenuContentComponentProps<Payload = unknown> = React.ComponentProps<
    typeof UiSdkMenuContent<Payload>
>;
type UiSdkMenuContentPickedProps = Pick<
    UiSdkMenuContentComponentProps,
    | "side"
    | "align"
    | "sideOffset"
    | "alignOffset"
    | "collisionPadding"
    | "arrowPadding"
    | "anchor"
    | "container"
    | "finalFocus"
    | "keepMounted"
>;

export interface MenuContentProps<Payload = unknown>
    extends DreamyHostProps<
            HTMLDreamyProps<"div">,
            UiSdkMenuContentPickedProps,
            "children" | "render"
        >,
        UiSdkMenuContentPickedProps {
    render?: UiSdkMenuContentComponentProps<Payload>["render"];
    children?: ReactNode | ((state: MenuContentState<Payload>) => ReactNode);
}

/**
 * Menu Content — dropdown panel containing menu items.
 */
export const Content = withContext(
    function MenuContent<Payload = unknown>(props: MenuContentProps<Payload>) {
        const {
            children,
            className,
            style,
            side,
            align,
            sideOffset,
            alignOffset,
            collisionPadding,
            arrowPadding,
            anchor,
            container,
            finalFocus,
            keepMounted,
            render,
            "data-slot": _dataSlot,
            ...rest
        } = props as MenuContentProps<Payload> & { "data-slot"?: string };

        const ui = useContext(MenuUiContext);
        const motion = useContext(MenuMotionContext);
        const { popover: popoverVariants } = useMotionVariants();
        const isSub = useContext(MenuSubContext);
        const mapped = mapUiSdkPositioning(ui.positioning);
        const [cssProps, domProps] = splitCssProps(rest);
        const mergedClassName = cx(className as string | undefined, css(cssProps));

        const contentRender: UiSdkMenuContentComponentProps<Payload>["render"] =
            render ??
            ((partProps, state) => {
                const {
                    ref: partRef,
                    style: partStyle,
                    children: partChildren,
                    ...restPartProps
                } = partProps as React.ComponentPropsWithRef<"div">;
                const contentState = state as MenuContentState<Payload> | undefined;

                if (contentState?.presentation === "sheet") {
                    return (
                        <div
                            {...(restPartProps as React.ComponentProps<"div">)}
                            ref={partRef}
                            style={partStyle as CSSProperties | undefined}
                        >
                            {partChildren}
                        </div>
                    );
                }

                const isOpen = contentState?.open ?? motion?.isOpen ?? true;

                return (
                    <MotionBox
                        {...(restPartProps as Record<string, unknown>)}
                        animate={isOpen ? "initial" : "exit"}
                        initial={ui.reduceMotion ? false : "exit"}
                        onAnimationComplete={() => {
                            if (!isOpen) {
                                motion?.notifyAnimationComplete("content");
                            }
                        }}
                        ref={mergeMotionRefs(partRef, (el) => {
                            motion?.register("content", el as HTMLElement | null);
                        })}
                        style={partStyle as CSSProperties | undefined}
                        variants={transformReducedMotion(popoverVariants, ui.reduceMotion)}
                    >
                        {partChildren}
                    </MotionBox>
                );
            });

        const hasChildren =
            children !== undefined &&
            children !== null &&
            !(Array.isArray(children) && children.length === 0);
        const resolvedChildren =
            !isSub && !hasChildren && ui.items ? <Items items={ui.items} /> : children;

        const contentProps = {
            ...(domProps as unknown as UiSdkMenuContentComponentProps<Payload>),
            align: align ?? mapped.align ?? "start",
            alignOffset: alignOffset ?? mapped.alignOffset,
            anchor,
            arrowPadding: arrowPadding ?? mapped.arrowPadding,
            className: mergedClassName,
            collisionPadding: collisionPadding ?? mapped.collisionPadding,
            container,
            "data-reduce-motion": ui.reduceMotion ? "" : undefined,
            finalFocus,
            keepMounted,
            render: contentRender,
            side: side ?? mapped.side ?? (isSub ? "right" : "bottom"),
            sideOffset: sideOffset ?? mapped.sideOffset ?? 6,
            style: style as CSSProperties | undefined
        };

        if (isSub) {
            return (
                <UiSdkMenuSubContent<Payload> {...contentProps}>
                    {resolvedChildren}
                </UiSdkMenuSubContent>
            );
        }

        return (
            <UiSdkMenuContent<Payload> {...contentProps}>{resolvedChildren}</UiSdkMenuContent>
        );
    },
    "content",
    { forwardProps: ["container", "align"] } as never
) as <Payload = unknown>(props: MenuContentProps<Payload>) => React.JSX.Element | null;

type UiSdkMenuItemProps = React.ComponentProps<typeof UiSdkMenuItem>;

export interface MenuButtonProps
    extends Omit<HTMLDreamyProps<"div">, "children" | "onSelect" | "render">,
        Pick<
            UiSdkMenuItemProps,
            | "value"
            | "label"
            | "disabled"
            | "destructive"
            | "shortcut"
            | "closeOnSelect"
            | "onSelect"
            | "render"
        > {
    icon?: ReactNode | (() => ReactNode);
    command?: string;
    rightContent?: ReactNode | (() => ReactNode);
    children?: UiSdkMenuItemProps["children"];
}

export type MenuItemProps = MenuButtonProps;

/**
 * Menu Item — actionable option within the menu.
 */
export const Item = withContext(function MenuItem(props: MenuButtonProps) {
    const {
        icon,
        command,
        rightContent,
        children,
        className,
        style,
        value: valueProp,
        label,
        disabled,
        destructive,
        shortcut,
        closeOnSelect,
        onSelect,
        render,
        "data-slot": _dataSlot,
        ...rest
    } = props as MenuButtonProps & { "data-slot"?: string };

    const actionKey = useActionKey();
    const ui = useContext(MenuUiContext);
    const generatedValue = useId();
    const value = valueProp ?? (typeof children === "string" ? children : generatedValue);
    const [cssProps, domProps] = splitCssProps(rest);
    const mergedClassName = cx(className as string | undefined, css(cssProps));

    const itemChildren =
        typeof children === "function"
            ? (state: MenuItemState) => (
                  <>
                      <span>
                          {icon ? <UiSdkMenuItemIcon>{runIfFn(icon)}</UiSdkMenuItemIcon> : null}
                          {children(state)}
                      </span>
                      {command ? (
                          <Kbd size="sm">{command.replaceAll("{actionKey}", actionKey)}</Kbd>
                      ) : null}
                      {rightContent ? runIfFn(rightContent) : null}
                  </>
              )
            : (
                  <>
                      <span>
                          {icon ? <UiSdkMenuItemIcon>{runIfFn(icon)}</UiSdkMenuItemIcon> : null}
                          {children}
                      </span>
                      {command ? (
                          <Kbd size="sm">{command.replaceAll("{actionKey}", actionKey)}</Kbd>
                      ) : null}
                      {rightContent ? runIfFn(rightContent) : null}
                  </>
              );

    return (
        <UiSdkMenuItem
            {...(domProps as unknown as UiSdkMenuItemProps)}
            className={mergedClassName}
            closeOnSelect={closeOnSelect ?? ui.closeOnSelect}
            destructive={destructive}
            disabled={disabled}
            label={label}
            onSelect={onSelect}
            render={render}
            shortcut={shortcut}
            style={style as CSSProperties | undefined}
            value={value}
        >
            {itemChildren}
        </UiSdkMenuItem>
    );
}, "item");

type UiSdkMenuTriggerComponentProps = React.ComponentProps<typeof UiSdkMenuTrigger>;

export interface MenuTriggerProps
    extends Omit<UiSdkMenuTriggerComponentProps, "className" | "style">,
        Omit<
            HTMLDreamyProps<"button">,
            | keyof UiSdkMenuTriggerComponentProps
            | "children"
            | "value"
            | "defaultValue"
            | "onChange"
            | "className"
            | "style"
        > {
    className?: UiSdkMenuTriggerComponentProps["className"];
    style?: UiSdkMenuTriggerComponentProps["style"];
}

/**
 * Menu Trigger — element that opens and closes the menu.
 */
export function Trigger(props: MenuTriggerProps) {
    const { children, render, className, style, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);
    const resolvedClassName =
        typeof className === "function"
            ? (state: MenuTriggerState) => cx(className(state), css(cssProps))
            : cx(className as string | undefined, css(cssProps));

    if (render === undefined && isValidElement(children)) {
        const child = Children.only(children) as ReactElement<Record<string, unknown>>;

        return (
            <UiSdkMenuTrigger
                {...(domProps as unknown as UiSdkMenuTriggerComponentProps)}
                className={resolvedClassName}
                render={child}
                style={style}
            />
        );
    }

    return (
        <UiSdkMenuTrigger
            {...(domProps as unknown as UiSdkMenuTriggerComponentProps)}
            className={resolvedClassName}
            render={render}
            style={style}
        >
            {children}
        </UiSdkMenuTrigger>
    );
}

export interface MenuSubProps extends UiSdkMenuSubProps {
    positioning?: PositioningProps;
}

/**
 * Menu Sub — submenu provider for `Menu.SubTrigger` and `Menu.SubContent`.
 */
export function Sub(props: MenuSubProps) {
    const {
        children,
        positioning,
        open,
        defaultOpen,
        onOpenChange,
        onOpenChangeComplete,
        loop,
        delay,
        controller,
        debug
    } = props;

    const parentUi = useContext(MenuUiContext);
    const subMotion = useUiSdkMotion({
        open,
        defaultOpen,
        reduceMotion: parentUi.reduceMotion
    });
    const handleSubOpenChange = subMotion.wrapOnOpenChange(onOpenChange);

    const subUi = useMemo(
        () => ({
            ...parentUi,
            positioning: { placement: "right-start" as const, ...positioning }
        }),
        [parentUi, positioning]
    );

    return (
        <UiSdkMenuSub
            controller={controller}
            debug={debug}
            defaultOpen={defaultOpen}
            delay={delay}
            loop={loop}
            onOpenChange={handleSubOpenChange}
            onOpenChangeComplete={onOpenChangeComplete}
            open={open}
        >
            <UiSdkMotionSync
                controller={subMotion}
                open={open}
            />
            <MenuUiContext.Provider value={subUi}>
                <MenuMotionContext.Provider value={subMotion}>
                    <MenuSubContext.Provider value={true}>{children}</MenuSubContext.Provider>
                </MenuMotionContext.Provider>
            </MenuUiContext.Provider>
        </UiSdkMenuSub>
    );
}

type UiSdkMenuSubTriggerComponentProps = React.ComponentProps<typeof UiSdkMenuSubTrigger>;

export interface MenuSubTriggerComponentProps
    extends Omit<UiSdkMenuSubTriggerComponentProps, "className" | "style">,
        Omit<
            HTMLDreamyProps<"div">,
            keyof UiSdkMenuSubTriggerComponentProps | "children" | "className" | "style"
        > {
    className?: UiSdkMenuSubTriggerComponentProps["className"];
    style?: UiSdkMenuSubTriggerComponentProps["style"];
}

/**
 * Menu SubTrigger — item that opens its enclosing `Menu.Sub`.
 */
export function SubTrigger(props: MenuSubTriggerComponentProps) {
    const { className, style, children, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);
    const resolvedClassName =
        typeof className === "function"
            ? (state: MenuTriggerState) => cx(className(state), css(cssProps))
            : cx(className as string | undefined, css(cssProps));

    return (
        <UiSdkMenuSubTrigger
            {...(domProps as unknown as UiSdkMenuSubTriggerComponentProps)}
            className={resolvedClassName}
            style={style}
        >
            {children}
        </UiSdkMenuSubTrigger>
    );
}

/**
 * Menu SubContent — popup surface for a `Menu.Sub`.
 */
export const SubContent = Content;

export interface MenuTriggerItemProps
    extends Omit<
        MenuButtonProps,
        "children" | "onSelect" | "closeOnSelect" | "value" | "destructive" | "label" | "render"
    > {
    positioning?: PositioningProps;
    label?: ReactNode;
    children?: ReactNode;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: UiSdkMenuSubProps["onOpenChange"];
    onOpenChangeComplete?: UiSdkMenuSubProps["onOpenChangeComplete"];
    loop?: UiSdkMenuSubProps["loop"];
    delay?: number;
    controller?: UiSdkMenuSubProps["controller"];
    debug?: UiSdkMenuSubProps["debug"];
    render?: UiSdkMenuSubTriggerComponentProps["render"];
}

/**
 * Menu Trigger Item — menu item that opens a nested sub-menu.
 */
export const TriggerItem = withContext(function MenuTriggerItem(props: MenuTriggerItemProps) {
    const {
        icon,
        command,
        rightContent,
        label,
        children,
        positioning,
        disabled,
        open,
        defaultOpen,
        onOpenChange,
        onOpenChangeComplete,
        loop,
        delay,
        controller,
        debug,
        className,
        style,
        render,
        "data-slot": _dataSlot,
        ...rest
    } = props as MenuTriggerItemProps & { "data-slot"?: string };

    const actionKey = useActionKey();
    const parentUi = useContext(MenuUiContext);
    const subMotion = useUiSdkMotion({
        open,
        defaultOpen,
        reduceMotion: parentUi.reduceMotion
    });
    const handleSubOpenChange = subMotion.wrapOnOpenChange(onOpenChange);
    const [cssProps, domProps] = splitCssProps(rest);
    const mergedClassName = cx(className as string | undefined, css(cssProps));

    const subUi = useMemo(
        () => ({
            ...parentUi,
            positioning: { placement: "right-start" as const, ...positioning }
        }),
        [parentUi, positioning]
    );

    return (
        <UiSdkMenuSub
            controller={controller}
            debug={debug}
            defaultOpen={defaultOpen}
            delay={delay}
            loop={loop}
            onOpenChange={handleSubOpenChange}
            onOpenChangeComplete={onOpenChangeComplete}
            open={open}
        >
            <UiSdkMotionSync
                controller={subMotion}
                open={open}
            />
            <UiSdkMenuSubTrigger
                {...(domProps as unknown as UiSdkMenuSubTriggerComponentProps)}
                className={mergedClassName}
                disabled={disabled}
                render={render}
                style={style as CSSProperties | undefined}
            >
                <span>
                    {icon ? <UiSdkMenuItemIcon>{runIfFn(icon)}</UiSdkMenuItemIcon> : null}
                    {label}
                </span>
                {command ? (
                    <Kbd size="sm">{command.replaceAll("{actionKey}", actionKey)}</Kbd>
                ) : null}
                {rightContent ? runIfFn(rightContent) : null}
                <ChevronRightIcon />
            </UiSdkMenuSubTrigger>
            <MenuUiContext.Provider value={subUi}>
                <MenuMotionContext.Provider value={subMotion}>
                    <MenuSubContext.Provider value={true}>{children}</MenuSubContext.Provider>
                </MenuMotionContext.Provider>
            </MenuUiContext.Provider>
        </UiSdkMenuSub>
    );
}, "item");

type UiSdkMenuShortcutComponentProps = React.ComponentProps<typeof UiSdkMenuShortcut>;

export interface MenuShortcutProps
    extends Omit<
            UiSdkMenuShortcutComponentProps,
            keyof React.HTMLAttributes<HTMLSpanElement> | "className" | "style"
        >,
        Omit<HTMLDreamyProps<"span">, "children" | "className" | "style" | "render"> {
    children?: UiSdkMenuShortcutComponentProps["children"];
    className?: UiSdkMenuShortcutComponentProps["className"];
    style?: UiSdkMenuShortcutComponentProps["style"];
}

/**
 * Menu Shortcut — displays an item's keyboard shortcut hint.
 */
export function Shortcut(props: MenuShortcutProps) {
    const { className, style, children, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);
    const resolvedClassName =
        typeof className === "function"
            ? (state: Record<string, never>) => cx(className(state), css(cssProps))
            : cx(className as string | undefined, css(cssProps));

    return (
        <UiSdkMenuShortcut
            {...(domProps as unknown as UiSdkMenuShortcutComponentProps)}
            className={resolvedClassName}
            style={style}
        >
            {children}
        </UiSdkMenuShortcut>
    );
}

type UiSdkMenuItemIconComponentProps = React.ComponentProps<typeof UiSdkMenuItemIcon>;

export interface MenuItemIconComponentProps
    extends Omit<
            UiSdkMenuItemIconComponentProps,
            keyof React.HTMLAttributes<HTMLSpanElement> | "className" | "style"
        >,
        Omit<HTMLDreamyProps<"span">, "children" | "className" | "style" | "render"> {
    children?: UiSdkMenuItemIconComponentProps["children"];
    className?: UiSdkMenuItemIconComponentProps["className"];
    style?: UiSdkMenuItemIconComponentProps["style"];
}

/**
 * Menu ItemIcon — decorative icon inside an item skipped by screen readers and typeahead.
 */
export function ItemIcon(props: MenuItemIconComponentProps) {
    const { className, style, children, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);
    const resolvedClassName =
        typeof className === "function"
            ? (state: MenuItemIconState) => cx(className(state), css(cssProps))
            : cx(className as string | undefined, css(cssProps));

    return (
        <UiSdkMenuItemIcon
            {...(domProps as unknown as UiSdkMenuItemIconComponentProps)}
            className={resolvedClassName}
            style={style}
        >
            {children}
        </UiSdkMenuItemIcon>
    );
}

type UiSdkMenuSeparatorComponentProps = React.ComponentProps<typeof UiSdkMenuSeparator>;
export function Separator(
    props: Omit<UiSdkMenuSeparatorComponentProps, "className" | "style"> &
        Omit<HTMLDreamyProps<"div">, "children" | "className" | "style"> & {
            className?: UiSdkMenuSeparatorComponentProps["className"];
            style?: UiSdkMenuSeparatorComponentProps["style"];
        }
) {
    const { className, style, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);
    const resolvedClassName =
        typeof className === "function"
            ? (state: Record<string, never>) => cx(className(state), css(cssProps))
            : cx(className as string | undefined, css(cssProps));

    return (
        <UiSdkMenuSeparator
            {...(domProps as unknown as UiSdkMenuSeparatorComponentProps)}
            className={resolvedClassName}
            style={style}
        />
    );
}

type UiSdkMenuGroupComponentProps = React.ComponentProps<typeof UiSdkMenuGroup>;
export function Group(
    props: Omit<UiSdkMenuGroupComponentProps, "className" | "style"> &
        Omit<HTMLDreamyProps<"div">, "children" | "className" | "style"> & {
            className?: UiSdkMenuGroupComponentProps["className"];
            style?: UiSdkMenuGroupComponentProps["style"];
        }
) {
    const { className, style, children, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);
    const resolvedClassName =
        typeof className === "function"
            ? (state: Record<string, never>) => cx(className(state), css(cssProps))
            : cx(className as string | undefined, css(cssProps));

    return (
        <UiSdkMenuGroup
            {...(domProps as unknown as UiSdkMenuGroupComponentProps)}
            className={resolvedClassName}
            style={style}
        >
            {children}
        </UiSdkMenuGroup>
    );
}

type UiSdkMenuGroupLabelComponentProps = React.ComponentProps<typeof UiSdkMenuGroupLabel>;
export function GroupLabel(
    props: Omit<UiSdkMenuGroupLabelComponentProps, "className" | "style"> &
        Omit<HTMLDreamyProps<"div">, "children" | "className" | "style"> & {
            className?: UiSdkMenuGroupLabelComponentProps["className"];
            style?: UiSdkMenuGroupLabelComponentProps["style"];
        }
) {
    const { className, style, children, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);
    const resolvedClassName =
        typeof className === "function"
            ? (state: Record<string, never>) => cx(className(state), css(cssProps))
            : cx(className as string | undefined, css(cssProps));

    return (
        <UiSdkMenuGroupLabel
            {...(domProps as unknown as UiSdkMenuGroupLabelComponentProps)}
            className={resolvedClassName}
            style={style}
        >
            {children}
        </UiSdkMenuGroupLabel>
    );
}

type UiSdkMenuCheckboxItemComponentProps = React.ComponentProps<typeof UiSdkMenuCheckboxItem>;
export function CheckboxItem(
    props: Omit<UiSdkMenuCheckboxItemComponentProps, "className" | "style"> &
        Omit<
            HTMLDreamyProps<"div">,
            keyof UiSdkMenuCheckboxItemComponentProps | "children" | "className" | "style"
        > & {
            className?: UiSdkMenuCheckboxItemComponentProps["className"];
            style?: UiSdkMenuCheckboxItemComponentProps["style"];
        }
) {
    const { className, style, children, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);
    const resolvedClassName =
        typeof className === "function"
            ? (state: MenuCheckboxItemState) => cx(className(state), css(cssProps))
            : cx(className as string | undefined, css(cssProps));

    return (
        <UiSdkMenuCheckboxItem
            {...(domProps as unknown as UiSdkMenuCheckboxItemComponentProps)}
            className={resolvedClassName}
            style={style}
        >
            {children}
        </UiSdkMenuCheckboxItem>
    );
}

type UiSdkMenuRadioGroupComponentProps<T extends string = string> = React.ComponentProps<
    typeof UiSdkMenuRadioGroup<T>
>;
export function RadioGroup<T extends string = string>(
    props: Omit<UiSdkMenuRadioGroupComponentProps<T>, "className" | "style"> &
        Omit<
            HTMLDreamyProps<"div">,
            keyof UiSdkMenuRadioGroupComponentProps<T> | "children" | "className" | "style"
        > & {
            className?: UiSdkMenuRadioGroupComponentProps<T>["className"];
            style?: UiSdkMenuRadioGroupComponentProps<T>["style"];
        }
) {
    const { className, style, children, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);
    const resolvedClassName =
        typeof className === "function"
            ? (state: MenuRadioGroupState) => cx(className(state), css(cssProps))
            : cx(className as string | undefined, css(cssProps));

    return (
        <UiSdkMenuRadioGroup<T>
            {...(domProps as unknown as UiSdkMenuRadioGroupComponentProps<T>)}
            className={resolvedClassName}
            style={style}
        >
            {children}
        </UiSdkMenuRadioGroup>
    );
}

type UiSdkMenuRadioItemComponentProps = React.ComponentProps<typeof UiSdkMenuRadioItem>;
export function RadioItem(
    props: Omit<UiSdkMenuRadioItemComponentProps, "className" | "style"> &
        Omit<
            HTMLDreamyProps<"div">,
            keyof UiSdkMenuRadioItemComponentProps | "children" | "className" | "style"
        > & {
            className?: UiSdkMenuRadioItemComponentProps["className"];
            style?: UiSdkMenuRadioItemComponentProps["style"];
        }
) {
    const { className, style, children, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);
    const resolvedClassName =
        typeof className === "function"
            ? (state: MenuRadioItemState) => cx(className(state), css(cssProps))
            : cx(className as string | undefined, css(cssProps));

    return (
        <UiSdkMenuRadioItem
            {...(domProps as unknown as UiSdkMenuRadioItemComponentProps)}
            className={resolvedClassName}
            style={style}
        >
            {children}
        </UiSdkMenuRadioItem>
    );
}

type UiSdkMenuItemIndicatorComponentProps = React.ComponentProps<typeof UiSdkMenuItemIndicator>;
export function ItemIndicator(
    props: Omit<UiSdkMenuItemIndicatorComponentProps, "className" | "style"> &
        Omit<HTMLDreamyProps<"span">, "children" | "className" | "style"> & {
            className?: UiSdkMenuItemIndicatorComponentProps["className"];
            style?: UiSdkMenuItemIndicatorComponentProps["style"];
        }
) {
    const { className, style, children, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);
    const resolvedClassName =
        typeof className === "function"
            ? (state: MenuItemIndicatorState) => cx(className(state), css(cssProps))
            : cx(className as string | undefined, css(cssProps));

    return (
        <UiSdkMenuItemIndicator
            {...(domProps as unknown as UiSdkMenuItemIndicatorComponentProps)}
            className={resolvedClassName}
            style={style}
        >
            {children}
        </UiSdkMenuItemIndicator>
    );
}

type UiSdkMenuContextTriggerComponentProps = React.ComponentProps<typeof UiSdkMenuContextTrigger>;
export function ContextTrigger(
    props: Omit<UiSdkMenuContextTriggerComponentProps, "className" | "style"> &
        Omit<
            HTMLDreamyProps<"div">,
            keyof UiSdkMenuContextTriggerComponentProps | "children" | "className" | "style"
        > & {
            className?: UiSdkMenuContextTriggerComponentProps["className"];
            style?: UiSdkMenuContextTriggerComponentProps["style"];
        }
) {
    const { className, style, children, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);
    const resolvedClassName =
        typeof className === "function"
            ? (state: MenuContextTriggerState) => cx(className(state), css(cssProps))
            : cx(className as string | undefined, css(cssProps));

    return (
        <UiSdkMenuContextTrigger
            {...(domProps as unknown as UiSdkMenuContextTriggerComponentProps)}
            className={resolvedClassName}
            style={style}
        >
            {children}
        </UiSdkMenuContextTrigger>
    );
}

/**
 * Menu Items — renders a `MenuData` array as Dreamy-styled menu parts.
 */
export function Items({ items }: { items: MenuData }) {
    return (
        <>
            {items.map((entry, index) => {
                const item =
                    typeof entry === "string" ? { value: entry, label: entry } : entry;

                switch (item.type) {
                    case undefined:
                    case "item":
                        return (
                            <Item
                                closeOnSelect={item.closeOnSelect}
                                destructive={item.destructive}
                                disabled={item.disabled}
                                key={item.value}
                                shortcut={item.shortcut}
                                value={item.value}
                            >
                                {item.label}
                            </Item>
                        );
                    case "separator":
                        return <Separator key={`separator-${index}`} />;
                    case "group":
                        return (
                            <Group key={`group-${index}`}>
                                {item.label ? <GroupLabel>{item.label}</GroupLabel> : null}
                                <Items items={item.items} />
                            </Group>
                        );
                    case "checkbox":
                        return (
                            <CheckboxItem
                                checked={item.checked}
                                closeOnSelect={item.closeOnSelect}
                                defaultChecked={item.defaultChecked}
                                disabled={item.disabled}
                                key={item.value}
                                value={item.value}
                            >
                                <ItemIndicator keepMounted>
                                    <MenuCheckIcon />
                                </ItemIndicator>
                                {item.label}
                            </CheckboxItem>
                        );
                    case "radio-group":
                        return (
                            <RadioGroup
                                defaultValue={item.defaultValue}
                                key={item.name}
                                name={item.name}
                                value={item.value}
                            >
                                {item.label ? <GroupLabel>{item.label}</GroupLabel> : null}
                                {item.items.map((radio) => (
                                    <RadioItem
                                        disabled={radio.disabled}
                                        key={radio.value}
                                        value={radio.value}
                                    >
                                        <ItemIndicator />
                                        {radio.label}
                                    </RadioItem>
                                ))}
                            </RadioGroup>
                        );
                    case "submenu":
                        return (
                            <Sub key={`submenu-${index}`}>
                                <SubTrigger disabled={item.disabled}>
                                    <span>{item.label}</span>
                                    <ChevronRightIcon />
                                </SubTrigger>
                                <SubContent>
                                    <Items items={item.items} />
                                </SubContent>
                            </Sub>
                        );
                }
            })}
        </>
    );
}
