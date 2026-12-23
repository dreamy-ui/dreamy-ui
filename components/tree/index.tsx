"use client";

import type { RenderProp } from "@ui-sdk/react/primitive";
import {
    type ListHighlightDetails,
    Tree as UiSdkTree,
    type TreeActionDetails,
    type TreeAnnouncement,
    type TreeChangeOptions,
    type TreeCheckStrategy,
    type TreeCheckedChangeReason,
    type TreeCheckedState,
    type TreeController,
    type TreeExpandedChangeReason,
    TreeGroup as UiSdkTreeGroup,
    type TreeGroupProps as UiSdkTreeGroupProps,
    type TreeGroupState,
    TreeItem as UiSdkTreeItem,
    TreeItemCheckbox as UiSdkTreeItemCheckbox,
    TreeItemIndicator as UiSdkTreeItemIndicator,
    TreeItemLabel as UiSdkTreeItemLabel,
    type TreeItemData,
    type TreeItemProps as UiSdkTreeItemProps,
    type TreeItemState,
    type TreeMode,
    type TreeOptions,
    type TreeRow,
    type TreeState,
    type TreeValue,
    type TreeValueChangeReason,
    createTreeController,
    toggleTreeChecked,
    treeCheckedStates,
    treeFromPaths,
    visibleTreeRows
} from "@ui-sdk/react/tree";
import type React from "react";
import type { CSSProperties, ReactNode } from "react";
import { css, cx } from "styled-system/css";
import { type HTMLDreamyProps, createStyleContext, splitCssProps } from "styled-system/jsx";
import type { TreeVariantProps } from "styled-system/recipes";
import { tree } from "styled-system/recipes";

const { withProvider, withContext } = createStyleContext(tree);

export {
    createTreeController,
    toggleTreeChecked,
    treeCheckedStates,
    treeFromPaths,
    visibleTreeRows
};
export type {
    ListHighlightDetails,
    TreeActionDetails,
    TreeAnnouncement,
    TreeChangeOptions,
    TreeCheckStrategy,
    TreeCheckedChangeReason,
    TreeCheckedState,
    TreeController,
    TreeExpandedChangeReason,
    TreeGroupState,
    TreeItemData,
    TreeItemState,
    TreeMode,
    TreeOptions,
    TreeRow,
    TreeState,
    TreeValue,
    TreeValueChangeReason
};

type TreeClashing =
    | "value"
    | "defaultValue"
    | "defaultChecked"
    | "onChange"
    | "onSelect"
    | "size"
    | "children"
    | "render";

export interface TreeRootProps<Mode extends TreeMode = "single">
    extends TreeOptions<Mode>,
        TreeVariantProps,
        Omit<HTMLDreamyProps<"div">, TreeClashing | keyof TreeOptions<Mode>> {
    render?: RenderProp<TreeState>;
    children?: ReactNode | ((state: TreeState) => ReactNode);
}

function TreeRoot<Mode extends TreeMode = "single">(props: TreeRootProps<Mode>) {
    const {
        items,
        paths,
        mode,
        value,
        defaultValue,
        onValueChange,
        activation,
        expanded,
        defaultExpanded,
        onExpandedChange,
        expandOnPress,
        checkable,
        checked,
        defaultChecked,
        onCheckedChange,
        checkStrategy,
        onAction,
        pendingAnnouncement,
        loadChildren,
        current,
        onHighlight,
        disabled,
        focusableWhenDisabled,
        keepMounted,
        hiddenUntilFound,
        announcement,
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
        <UiSdkTree
            {...(domProps as unknown as React.ComponentProps<typeof UiSdkTree<Mode>>)}
            activation={activation}
            announcement={announcement}
            checkStrategy={checkStrategy}
            checkable={checkable}
            checked={checked}
            className={cx(className as string | undefined, css(cssProps))}
            controller={controller}
            current={current}
            debug={debug}
            defaultChecked={defaultChecked}
            defaultExpanded={defaultExpanded}
            defaultValue={defaultValue}
            disabled={disabled}
            expandOnPress={expandOnPress}
            expanded={expanded}
            focusableWhenDisabled={focusableWhenDisabled}
            hiddenUntilFound={hiddenUntilFound}
            items={items}
            keepMounted={keepMounted}
            loadChildren={loadChildren}
            mode={mode}
            onAction={onAction}
            onCheckedChange={onCheckedChange}
            onExpandedChange={onExpandedChange}
            onHighlight={onHighlight}
            onValueChange={onValueChange}
            paths={paths}
            pendingAnnouncement={pendingAnnouncement}
            render={render}
            style={style as CSSProperties | undefined}
            value={value}
        >
            {children}
        </UiSdkTree>
    );
}

/**
 * Tree component — hierarchical tree view with expandable branches powered by UI SDK.
 *
 * @see Docs https://dreamy-ui.com/docs/components/tree
 */
export const Root = withProvider(TreeRoot, "root") as <Mode extends TreeMode = "single">(
    props: TreeRootProps<Mode>
) => React.JSX.Element;

export interface TreeItemElementProps
    extends Omit<TreeItemPropsBase, "parent">,
        Omit<HTMLDreamyProps<"div">, "children" | "value" | "disabled"> {
    render?: RenderProp<TreeItemState>;
    children?: ReactNode | ((state: TreeItemState) => ReactNode);
}

type TreeItemPropsBase = Pick<UiSdkTreeItemProps, "value" | "branch" | "disabled" | "label">;

/**
 * Tree Item — a node in the hierarchy. Add a `Tree.Group` child to make it a branch.
 */
export const Item = withContext(function TreeItem(props: TreeItemElementProps) {
    const { value, branch, disabled, label, render, className, style, children, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkTreeItem
            {...(domProps as unknown as React.ComponentProps<typeof UiSdkTreeItem>)}
            branch={branch}
            className={cx(className as string | undefined, css(cssProps))}
            disabled={disabled}
            label={label}
            render={render}
            style={style as CSSProperties | undefined}
            value={value}
        >
            {children}
        </UiSdkTreeItem>
    );
}, "item");

export interface TreeItemLabelProps extends Omit<HTMLDreamyProps<"span">, "children"> {
    render?: RenderProp<TreeItemState>;
    children?: ReactNode | ((state: TreeItemState) => ReactNode);
}

/**
 * Tree ItemLabel — the visible row that names an item and receives state attributes.
 */
export const ItemLabel = withContext(function TreeItemLabel(props: TreeItemLabelProps) {
    const { render, className, style, children, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkTreeItemLabel
            {...(domProps as unknown as React.ComponentProps<typeof UiSdkTreeItemLabel>)}
            className={cx(className as string | undefined, css(cssProps))}
            render={render}
            style={style as CSSProperties | undefined}
        >
            {children}
        </UiSdkTreeItemLabel>
    );
}, "label");

export interface TreeItemIndicatorProps extends Omit<HTMLDreamyProps<"span">, "children"> {
    render?: RenderProp<TreeItemState>;
    children?: ReactNode | ((state: TreeItemState) => ReactNode);
}

/**
 * Tree ItemIndicator — expandable branch chevron that rotates via `data-expanded`.
 */
export const ItemIndicator = withContext(function TreeItemIndicator(props: TreeItemIndicatorProps) {
    const { render, className, style, children, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkTreeItemIndicator
            {...(domProps as unknown as React.ComponentProps<typeof UiSdkTreeItemIndicator>)}
            className={cx(className as string | undefined, css(cssProps))}
            render={render}
            style={style as CSSProperties | undefined}
        >
            {children ?? <ChevronRightIcon />}
        </UiSdkTreeItemIndicator>
    );
}, "indicator");

export interface TreeItemCheckboxProps extends Omit<HTMLDreamyProps<"span">, "children"> {
    render?: RenderProp<TreeItemState>;
    children?: ReactNode | ((state: TreeItemState) => ReactNode);
}

/**
 * Tree ItemCheckbox — tri-state checkbox displayed when `checkable` is enabled on `Tree.Root`.
 */
export const ItemCheckbox = withContext(function TreeItemCheckbox(props: TreeItemCheckboxProps) {
    const { render, className, style, children, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkTreeItemCheckbox
            {...(domProps as unknown as React.ComponentProps<typeof UiSdkTreeItemCheckbox>)}
            className={cx(className as string | undefined, css(cssProps))}
            render={render}
            style={style as CSSProperties | undefined}
        >
            {children ??
                ((state: TreeItemState) =>
                    state.checked === "indeterminate" ? (
                        <MinusIcon />
                    ) : state.checked === true ? (
                        <CheckIcon />
                    ) : null)}
        </UiSdkTreeItemCheckbox>
    );
}, "checkbox");

export interface TreeGroupElementProps
    extends Pick<UiSdkTreeGroupProps, "keepMounted" | "hiddenUntilFound">,
        Omit<HTMLDreamyProps<"div">, "children"> {
    render?: RenderProp<TreeGroupState>;
    children?: ReactNode | ((state: TreeGroupState) => ReactNode);
}

/**
 * Tree Group — container for a branch's nested child items.
 */
export const Group = withContext(function TreeGroup(props: TreeGroupElementProps) {
    const { keepMounted, hiddenUntilFound, render, className, style, children, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkTreeGroup
            {...(domProps as unknown as React.ComponentProps<typeof UiSdkTreeGroup>)}
            className={cx(className as string | undefined, css(cssProps))}
            hiddenUntilFound={hiddenUntilFound}
            keepMounted={keepMounted}
            render={render}
            style={style as CSSProperties | undefined}
        >
            {children}
        </UiSdkTreeGroup>
    );
}, "group");

function ChevronRightIcon() {
    return (
        <svg
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path d="m9 18 6-6-6-6" />
        </svg>
    );
}

function CheckIcon() {
    return (
        <svg
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="3"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path d="M20 6 9 17l-5-5" />
        </svg>
    );
}

function MinusIcon() {
    return (
        <svg
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="3"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path d="M5 12h14" />
        </svg>
    );
}
