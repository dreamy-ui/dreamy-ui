"use client";

import {
    type DreamyHostProps,
    type PositioningProps,
    type UiSdkMotionController,
    UiSdkMotionSync,
    ariaAttr,
    dataAttr,
    mergeMotionRefs,
    transformReducedMotion,
    useFieldProps,
    useMotionVariants,
    useReducedMotion,
    useSafeLayoutEffect,
    useUiSdkMotion
} from "@dreamy-ui/react";
import type { ChangeDetails } from "@ui-sdk/core";
import {
    type ListData,
    type ListHighlightDetails,
    Select as UiSdkSelect,
    SelectArrow as UiSdkSelectArrow,
    SelectClear as UiSdkSelectClear,
    SelectContent as UiSdkSelectContent,
    type SelectContentState,
    SelectEmpty as UiSdkSelectEmpty,
    SelectGroup as UiSdkSelectGroup,
    SelectGroupLabel as UiSdkSelectGroupLabel,
    SelectInput as UiSdkSelectInput,
    SelectItem as UiSdkSelectItem,
    SelectItemIcon as UiSdkSelectItemIcon,
    SelectItemIndicator as UiSdkSelectItemIndicator,
    SelectItemText as UiSdkSelectItemText,
    SelectLabel as UiSdkSelectLabel,
    SelectList as UiSdkSelectList,
    type SelectOpenChangeReason,
    type SelectProps as UiSdkSelectProps,
    type SelectQueryChangeReason,
    SelectSelectAll as UiSdkSelectSelectAll,
    SelectSeparator as UiSdkSelectSeparator,
    SelectStatus as UiSdkSelectStatus,
    SelectTrigger as UiSdkSelectTrigger,
    SelectValue as UiSdkSelectValue,
    type SelectValueChangeReason,
    SelectValueIcon as UiSdkSelectValueIcon,
    createSelectController,
    type SelectChangeOptions,
    type SelectController
} from "@ui-sdk/react/select";
import { useVirtualizer } from "@tanstack/react-virtual";
import type { Variants } from "motion/react";
import type React from "react";
import {
    Children,
    type CSSProperties,
    type ReactNode,
    type SVGProps,
    isValidElement,
    useCallback,
    useEffect,
    useMemo,
    useRef
} from "react";
import { css, cx } from "styled-system/css";
import {
    type HTMLDreamyProps,
    createStyleContext,
    dreamy,
    splitCssProps
} from "styled-system/jsx";
import { type SelectVariantProps, select } from "styled-system/recipes";
import { MotionBox } from "../motion";
import { mapUiSdkPositioning } from "../popover/map-positioning";
import { type SelectItemData, SelectUiProvider, useSelectUi } from "./select-ui-context";

export {
    createSelectController,
    type ListData,
    type SelectChangeOptions,
    type SelectController,
    type SelectItemData,
    type SelectOpenChangeReason,
    type SelectQueryChangeReason,
    type SelectValueChangeReason
};

const { withProvider, withContext } = createStyleContext(select);

type UiSdkSelectBaseProps = Omit<
    UiSdkSelectProps<string, boolean>,
    "children" | "items" | "multiple" | "value" | "defaultValue" | "onValueChange"
>;

export interface SelectProps<
    T extends boolean = false,
    Item extends SelectItemData = SelectItemData
> extends UiSdkSelectBaseProps,
        SelectVariantProps,
        Omit<
            HTMLDreamyProps<"div">,
            | keyof UiSdkSelectBaseProps
            | "items"
            | "value"
            | "defaultValue"
            | "onValueChange"
            | "onChange"
            | "multiple"
            | "children"
        > {
    items?: Item[];
    renderItem?: (item: Item) => ReactNode;
    positioning?: PositioningProps;
    multiple?: T;
    selectedStrategy?: "checkmark" | "background" | "both";
    /**
     * Visual style of selected items when `selectedStrategy` is `"both"` or `"background"`.
     * @default "solid"
     */
    selectedItemVariant?: SelectVariantProps extends { selectedItemVariant?: infer V }
        ? V
        : "solid" | "subtle";
    clearable?: boolean;
    reduceMotion?: boolean;
    invalid?: boolean;
    defaultValue?: T extends true ? string[] : string | null;
    value?: T extends true ? string[] : string | null;
    onValueChange?: (
        value: T extends true ? string[] : string | null,
        details: ChangeDetails<SelectValueChangeReason>
    ) => void;
    onOpenChange?: (open: boolean, details: ChangeDetails<SelectOpenChangeReason>) => void;
    children?: ReactNode;
}

function SelectRoot<T extends boolean = false, Item extends SelectItemData = SelectItemData>(
    props: SelectProps<T, Item>
) {
    const {
        children,
        items,
        emptyItems,
        renderItem,
        positioning,
        multiple = false as T,
        selectedStrategy = "both",
        selectedItemVariant: _selectedItemVariant,
        clearable = false,
        reduceMotion: reduceMotionProp,
        open,
        defaultOpen,
        onOpenChange,
        onOpenChangeComplete,
        disabled,
        readOnly,
        invalid,
        required,
        defaultValue,
        value,
        onValueChange,
        name,
        form,
        autoComplete,
        placeholder,
        loop,
        virtualFocus,
        modal,
        presentation,
        dismissible,
        onDismissAttempt,
        controller,
        debug,
        container,
        query,
        defaultQuery,
        onQueryChange,
        filter,
        status,
        onLoadMore,
        announcement,
        itemToValue,
        itemToLabel,
        isItemEqualToValue,
        onHighlight,
        className,
        id,
        ...rest
    } = props;

    const [cssProps, domProps] = splitCssProps(rest);
    const globalReduceMotion = useReducedMotion();
    const reduceMotion = reduceMotionProp ?? globalReduceMotion ?? false;
    const motion = useUiSdkMotion({ open, defaultOpen, reduceMotion });
    const handleOpenChange = motion.wrapOnOpenChange(onOpenChange);

    const virtualHighlightHandlerRef = useRef<((index: number) => void) | null>(null);
    const registerVirtualHighlight = useCallback(
        (handler: ((index: number) => void) | null) => {
            virtualHighlightHandlerRef.current = handler;
        },
        []
    );
    const handleHighlight = useCallback(
        (highlightedValue: string | null, details: ListHighlightDetails) => {
            if (details.index >= 0) {
                virtualHighlightHandlerRef.current?.(details.index);
            }
            onHighlight?.(highlightedValue, details);
        },
        [onHighlight]
    );

    const {
        isDisabled: isDisabledField = false,
        isRequired: isRequiredField = false,
        isInvalid: isInvalidField = false,
        isReadOnly: isReadOnlyField = false,
        id: fieldId,
        "aria-describedby": ariaDescribedByField
    } = useFieldProps({
        isDisabled: disabled,
        isInvalid: invalid,
        isRequired: required,
        isReadOnly: readOnly,
        id
    });

    const resolvedDisabled = disabled ?? isDisabledField;
    const resolvedRequired = required ?? isRequiredField;
    const resolvedInvalid = invalid ?? isInvalidField;
    const resolvedReadOnly = readOnly ?? isReadOnlyField;
    const resolvedItems = useMemo(() => (items ?? []) as SelectItemData[], [items]);

    const uiValue = useMemo(
        () => ({
            items: resolvedItems,
            renderItem: renderItem as ((item: SelectItemData) => ReactNode) | undefined,
            selectedStrategy,
            clearable,
            multiple: Boolean(multiple),
            reduceMotion,
            motion,
            positioning,
            registerVirtualHighlight,
            triggerFieldProps: {
                id: fieldId,
                "aria-describedby": ariaDescribedByField,
                "aria-invalid": ariaAttr(resolvedInvalid),
                "data-invalid": resolvedInvalid ? "" : undefined
            }
        }),
        [
            ariaDescribedByField,
            clearable,
            fieldId,
            motion,
            multiple,
            positioning,
            reduceMotion,
            registerVirtualHighlight,
            renderItem,
            resolvedInvalid,
            resolvedItems,
            selectedStrategy
        ]
    );

    const listItems = useMemo(
        () =>
            items?.map((item) => ({
                value: item.value,
                label: item.label,
                keywords: item.keywords,
                disabled: item.disabled
            })),
        [items]
    );

    return (
        <dreamy.div
            {...domProps}
            className={cx("group", className as string | undefined, css(cssProps))}
            data-selected-strategy={selectedStrategy}
        >
            <SelectUiProvider value={uiValue}>
                <UiSdkSelect
                    announcement={announcement}
                    autoComplete={autoComplete}
                    container={container}
                    controller={controller}
                    debug={debug}
                    defaultOpen={defaultOpen}
                    defaultQuery={defaultQuery}
                    defaultValue={defaultValue as never}
                    disabled={resolvedDisabled}
                    dismissible={dismissible}
                    emptyItems={emptyItems}
                    filter={filter}
                    form={form}
                    isItemEqualToValue={isItemEqualToValue}
                    itemToLabel={itemToLabel}
                    itemToValue={itemToValue}
                    items={listItems}
                    loop={loop}
                    modal={modal}
                    multiple={multiple as never}
                    name={name}
                    onDismissAttempt={onDismissAttempt}
                    onHighlight={handleHighlight}
                    onLoadMore={onLoadMore}
                    onOpenChange={handleOpenChange}
                    onOpenChangeComplete={onOpenChangeComplete}
                    onQueryChange={onQueryChange}
                    onValueChange={onValueChange as never}
                    open={open}
                    placeholder={placeholder}
                    presentation={presentation}
                    query={query}
                    readOnly={resolvedReadOnly}
                    required={resolvedRequired}
                    status={status}
                    value={value as never}
                    virtualFocus={virtualFocus}
                >
                    <UiSdkMotionSync
                        controller={motion}
                        open={open}
                    />
                    {children}
                </UiSdkSelect>
            </SelectUiProvider>
        </dreamy.div>
    );
}

/**
 * Select component — dropdown list for single or multiple selection.
 *
 * @see Docs https://dreamy-ui.com/docs/components/select
 */
export const Root: <T extends boolean = false, Item extends SelectItemData = SelectItemData>(
    props: SelectProps<T, Item>
) => React.JSX.Element = withProvider(SelectRoot, "root", {
    forwardProps: ["filter", "container", "debug"]
} as never) as <
    T extends boolean = false,
    Item extends SelectItemData = SelectItemData
>(
    props: SelectProps<T, Item>
) => React.JSX.Element;

const SelectAnchor = withContext(dreamy.div, "control");

export interface SelectTriggerProps
    extends Omit<HTMLDreamyProps<"button">, "children" | "disabled"> {
    icon?: ReactNode;
    placeholder?: string;
    multipleSelectedText?: (selectedLabels: string[]) => string;
    disabled?: boolean;
    controller?: SelectController<any, any>;
    render?: React.ComponentProps<typeof UiSdkSelectTrigger>["render"];
    children?: ReactNode;
}

export const Trigger = withContext(function SelectTrigger({
    children,
    placeholder,
    icon,
    multipleSelectedText,
    disabled,
    controller,
    render,
    className,
    style,
    ...rest
}: SelectTriggerProps) {
    const { items, triggerFieldProps, renderItem, clearable, selectedStrategy } = useSelectUi();
    const [cssProps, domProps] = splitCssProps(rest);
    const mergedClassName = cx(className as string | undefined, css(cssProps));

    const itemByValue = useMemo(() => {
        const map = new Map<string, SelectItemData>();
        for (const item of items) {
            map.set(item.value, item);
        }
        return map;
    }, [items]);

    const mergedAriaDescribedBy =
        [domProps["aria-describedby"], triggerFieldProps["aria-describedby"]]
            .filter(Boolean)
            .join(" ") || undefined;

    return (
        <SelectAnchor data-clearable={dataAttr(clearable)}>
            <UiSdkSelectTrigger
                {...(triggerFieldProps as Record<string, unknown>)}
                {...(domProps as unknown as React.ComponentProps<typeof UiSdkSelectTrigger>)}
                aria-describedby={mergedAriaDescribedBy}
                className={mergedClassName}
                controller={controller}
                data-selected-strategy={selectedStrategy}
                disabled={disabled}
                render={render}
                style={style as CSSProperties | undefined}
            >
                {icon ? icon : null}
                {children !== undefined ? (
                    children
                ) : (
                    <UiSdkSelectValue
                        data-part="value"
                        placeholder={placeholder}
                    >
                        {(state) => {
                            if (state.placeholder) return placeholder ?? "";

                            const values = Array.isArray(state.value)
                                ? (state.value as string[])
                                : state.value != null
                                  ? [String(state.value)]
                                  : [];

                            if (values.length > 1 && multipleSelectedText) {
                                return multipleSelectedText(state.labels);
                            }

                            if (renderItem && values.length > 0) {
                                const selected = values
                                    .map((v) => itemByValue.get(v))
                                    .filter((entry): entry is SelectItemData => Boolean(entry));
                                if (selected.length === 1) {
                                    return renderItem(selected[0]);
                                }
                                if (selected.length > 1) {
                                    return selected.map((entry, index) => (
                                        <span key={entry.value}>
                                            {index > 0 ? ", " : null}
                                            {renderItem(entry)}
                                        </span>
                                    ));
                                }
                            }

                            return state.label;
                        }}
                    </UiSdkSelectValue>
                )}
                <SelectIndicatorGroup>
                    <SelectIndicator />
                </SelectIndicatorGroup>
            </UiSdkSelectTrigger>
            {clearable ? <SelectClearButton aria-label="Clear selection" /> : null}
        </SelectAnchor>
    );
}, "trigger");

type UiSdkSelectContentProps = React.ComponentProps<typeof UiSdkSelectContent>;
type UiSdkSelectContentPickedProps = Pick<
    UiSdkSelectContentProps,
    | "side"
    | "align"
    | "sideOffset"
    | "alignOffset"
    | "collisionPadding"
    | "arrowPadding"
    | "anchor"
    | "container"
    | "alignItemWithTrigger"
    | "keepMounted"
>;

export interface SelectContentProps
    extends DreamyHostProps<HTMLDreamyProps<"div">, UiSdkSelectContentPickedProps, "children">,
        UiSdkSelectContentPickedProps {
    showItems?: boolean;
    children?: ReactNode | ((state: SelectContentState) => ReactNode);
}

function renderSelectPopoverMotion(
    motion: UiSdkMotionController,
    popoverVariants: Variants,
    reduceMotion: boolean
): UiSdkSelectContentProps["render"] {
    return (partProps, state) => {
        const {
            ref: partRef,
            style: partStyle,
            children: partChildren,
            ...restPartProps
        } = partProps as React.ComponentPropsWithRef<"div">;
        const contentState = state as { open?: boolean; presentation?: string } | undefined;
        const isOpen = contentState?.open ?? motion.isOpen;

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

        return (
            <MotionBox
                {...(restPartProps as Record<string, unknown>)}
                animate={isOpen ? "initial" : "exit"}
                initial={reduceMotion ? false : "exit"}
                onAnimationComplete={() => {
                    if (!isOpen) {
                        motion.notifyAnimationComplete("content");
                    }
                }}
                ref={mergeMotionRefs(partRef, (el) => {
                    motion.register("content", el as HTMLElement | null);
                })}
                style={partStyle as CSSProperties | undefined}
                variants={transformReducedMotion(popoverVariants, reduceMotion)}
            >
                {partChildren}
            </MotionBox>
        );
    };
}

function renderDreamyListData(
    data: ListData<unknown>,
    itemByValue: Map<string, SelectItemData>,
    renderItem: ((item: SelectItemData) => ReactNode) | undefined,
    selectedStrategy: "checkmark" | "background" | "both",
    keyPrefix = ""
): ReactNode[] {
    return data.map((entry, index) => {
        if (typeof entry === "string") {
            const resolved = itemByValue.get(entry) ?? { value: entry, label: entry };
            return (
                <SelectListItem
                    item={resolved}
                    key={`${keyPrefix}${resolved.value}`}
                    renderItem={renderItem}
                    selectedStrategy={selectedStrategy}
                />
            );
        }
        if (entry && typeof entry === "object" && "type" in entry) {
            if (entry.type === "separator") {
                return <Separator key={`${keyPrefix}sep-${index}`} />;
            }
            if (entry.type === "group") {
                return (
                    <Group key={`${keyPrefix}grp-${entry.label}-${index}`}>
                        <GroupLabel>{entry.label}</GroupLabel>
                        {renderDreamyListData(
                            entry.items,
                            itemByValue,
                            renderItem,
                            selectedStrategy,
                            `${keyPrefix}g${index}-`
                        )}
                    </Group>
                );
            }
        }
        const itemEntry = entry as SelectItemData;
        const resolved = itemByValue.get(itemEntry.value) ?? itemEntry;
        return (
            <SelectListItem
                item={resolved}
                key={`${keyPrefix}${resolved.value}`}
                renderItem={renderItem}
                selectedStrategy={selectedStrategy}
            />
        );
    });
}

export const Content = withContext(function SelectContent(props: SelectContentProps) {
    const {
        showItems,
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
        alignItemWithTrigger,
        keepMounted,
        ...rest
    } = props;
    const { items, renderItem, selectedStrategy, positioning, reduceMotion, motion } =
        useSelectUi();
    const { popover: popoverVariants } = useMotionVariants();
    const mapped = mapUiSdkPositioning(positioning);
    const [cssProps, domProps] = splitCssProps(rest);
    const mergedClassName = cx(className as string | undefined, css(cssProps));

    const itemByValue = useMemo(() => {
        const map = new Map<string, SelectItemData>();
        for (const item of items) {
            map.set(item.value, item);
        }
        return map;
    }, [items]);

    const shouldRenderItems = showItems !== undefined ? showItems : children === undefined;

    return (
        <UiSdkSelectContent
            {...(domProps as unknown as UiSdkSelectContentProps)}
            align={align ?? mapped.align ?? "start"}
            alignItemWithTrigger={alignItemWithTrigger}
            alignOffset={alignOffset ?? mapped.alignOffset}
            anchor={anchor}
            arrowPadding={arrowPadding ?? mapped.arrowPadding}
            className={mergedClassName}
            collisionPadding={collisionPadding ?? mapped.collisionPadding}
            container={container}
            data-reduce-motion={reduceMotion ? "" : undefined}
            keepMounted={keepMounted}
            render={renderSelectPopoverMotion(motion, popoverVariants, reduceMotion)}
            side={side ?? mapped.side ?? "bottom"}
            sideOffset={sideOffset ?? mapped.sideOffset ?? 6}
            style={style as CSSProperties | undefined}
        >
            {(state) => {
                if (!shouldRenderItems) {
                    return typeof children === "function" ? children(state) : children;
                }
                const activeData = (state.items?.length ? state.items : items) as ListData<unknown>;
                return renderDreamyListData(
                    activeData,
                    itemByValue,
                    renderItem,
                    selectedStrategy
                );
            }}
        </UiSdkSelectContent>
    );
}, "content", { forwardProps: ["align", "container"] } as never);

export interface SelectVirtualContentProps extends SelectContentProps {
    estimatedItemHeight?: number;
    overscan?: number;
    maxHeight?: number;
}

function flattenSelectListData(
    data: ListData<unknown>,
    itemByValue: Map<string, SelectItemData>
): SelectItemData[] {
    const result: SelectItemData[] = [];
    for (const entry of data) {
        if (typeof entry === "string") {
            result.push(itemByValue.get(entry) ?? { value: entry, label: entry });
            continue;
        }
        if (entry && typeof entry === "object" && "type" in entry) {
            if (entry.type === "separator") {
                continue;
            }
            if (entry.type === "group") {
                result.push(...flattenSelectListData(entry.items, itemByValue));
                continue;
            }
        }
        if (entry && typeof entry === "object" && "value" in entry) {
            const itemEntry = entry as SelectItemData;
            result.push(itemByValue.get(itemEntry.value) ?? itemEntry);
        }
    }
    return result;
}

export const VirtualContent = withContext(function SelectVirtualContent(
    props: SelectVirtualContentProps
) {
    const {
        estimatedItemHeight = 32,
        overscan = 5,
        maxHeight = 300,
        showItems,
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
        alignItemWithTrigger,
        keepMounted,
        ...rest
    } = props;

    const {
        items,
        renderItem,
        selectedStrategy,
        positioning,
        reduceMotion,
        motion,
        registerVirtualHighlight
    } = useSelectUi();
    const { popover: popoverVariants } = useMotionVariants();
    const mapped = mapUiSdkPositioning(positioning);
    const [cssProps, domProps] = splitCssProps(rest);
    const mergedClassName = cx(className as string | undefined, css(cssProps));

    const itemByValue = useMemo(() => {
        const map = new Map<string, SelectItemData>();
        for (const item of items) {
            map.set(item.value, item);
        }
        return map;
    }, [items]);

    const shouldRenderItems = showItems !== undefined ? showItems : children === undefined;

    return (
        <UiSdkSelectContent
            {...(domProps as unknown as UiSdkSelectContentProps)}
            align={align ?? mapped.align ?? "start"}
            alignItemWithTrigger={alignItemWithTrigger}
            alignOffset={alignOffset ?? mapped.alignOffset}
            anchor={anchor}
            arrowPadding={arrowPadding ?? mapped.arrowPadding}
            className={mergedClassName}
            collisionPadding={collisionPadding ?? mapped.collisionPadding}
            container={container}
            data-reduce-motion={reduceMotion ? "" : undefined}
            keepMounted={keepMounted}
            render={renderSelectPopoverMotion(motion, popoverVariants, reduceMotion)}
            side={side ?? mapped.side ?? "bottom"}
            sideOffset={sideOffset ?? mapped.sideOffset ?? 6}
            style={style as CSSProperties | undefined}
        >
            {(state) => {
                if (!shouldRenderItems) {
                    return typeof children === "function" ? children(state) : children;
                }
                const activeData = (state.items?.length ? state.items : items) as ListData<unknown>;
                const sourceItems = flattenSelectListData(activeData, itemByValue);
                return (
                    <VirtualizedList
                        estimatedItemHeight={estimatedItemHeight}
                        isOpen={state.open}
                        items={sourceItems}
                        maxHeight={maxHeight}
                        overscan={overscan}
                        registerVirtualHighlight={registerVirtualHighlight}
                        renderItem={renderItem}
                        selectedStrategy={selectedStrategy}
                    />
                );
            }}
        </UiSdkSelectContent>
    );
}, "content", { forwardProps: ["maxHeight", "align", "container"] } as never);

interface SelectListItemProps {
    item: SelectItemData;
    renderItem?: (item: SelectItemData) => ReactNode;
    selectedStrategy: "checkmark" | "background" | "both";
    index?: number;
}

const SelectItemSlot = withContext(function SelectItemSlotBase(
    props: React.ComponentProps<typeof UiSdkSelectItem>
) {
    return <UiSdkSelectItem {...props} />;
}, "item");

function SelectListItem({
    item,
    renderItem,
    selectedStrategy,
    index,
    totalCount
}: SelectListItemProps & { totalCount?: number }) {
    return (
        <SelectItemSlot
            aria-posinset={index !== undefined && totalCount !== undefined ? index + 1 : undefined}
            aria-setsize={totalCount}
            data-selected-strategy={selectedStrategy}
            disabled={item.disabled}
            index={index}
            label={item.label}
            value={item.value}
        >
            {renderItem ? renderItem(item) : <UiSdkSelectItemText>{item.label}</UiSdkSelectItemText>}
            {selectedStrategy === "checkmark" || selectedStrategy === "both" ? (
                <UiSdkSelectItemIndicator render={<SelectItemIndicator />} />
            ) : null}
        </SelectItemSlot>
    );
}

function hasCustomIndicator(children: ReactNode): boolean {
    let found = false;
    Children.forEach(children, (child) => {
        if (found || !isValidElement(child)) return;
        if (child.type === ItemIndicator || child.type === UiSdkSelectItemIndicator) {
            found = true;
            return;
        }
        const childProps = child.props as { children?: ReactNode } | undefined;
        if (childProps?.children) {
            found = hasCustomIndicator(childProps.children);
        }
    });
    return found;
}

export interface SelectItemProps
    extends Omit<
            HTMLDreamyProps<"div">,
            "value" | "defaultValue" | "onChange" | "onSelect" | "children" | "render"
        >,
        Pick<
            React.ComponentProps<typeof UiSdkSelectItem>,
            "value" | "label" | "disabled" | "index" | "render" | "children"
        > {}

export const Item = withContext(function SelectItem(props: SelectItemProps) {
    const {
        children,
        className,
        style,
        value,
        label,
        disabled,
        index,
        render,
        ...rest
    } = props;
    const { selectedStrategy } = useSelectUi();
    const [cssProps, domProps] = splitCssProps(rest);
    const mergedClassName = cx(className as string | undefined, css(cssProps));
    const showDefaultIndicator =
        (selectedStrategy === "checkmark" || selectedStrategy === "both") &&
        typeof children !== "function" &&
        !hasCustomIndicator(children);

    return (
        <UiSdkSelectItem
            {...(domProps as Record<string, unknown>)}
            className={mergedClassName}
            data-selected-strategy={selectedStrategy}
            disabled={disabled}
            index={index}
            label={label}
            render={render}
            style={style as CSSProperties | undefined}
            value={value}
        >
            {typeof children === "function" ? (
                children
            ) : (
                <>
                    {children}
                    {showDefaultIndicator ? (
                        <UiSdkSelectItemIndicator render={<SelectItemIndicator />} />
                    ) : null}
                </>
            )}
        </UiSdkSelectItem>
    );
}, "item");

interface VirtualizedListProps {
    items: SelectItemData[];
    renderItem?: (item: SelectItemData) => ReactNode;
    estimatedItemHeight: number;
    overscan: number;
    maxHeight: number;
    isOpen: boolean;
    selectedStrategy: "checkmark" | "background" | "both";
    registerVirtualHighlight?: (handler: ((index: number) => void) | null) => void;
}

function VirtualizedList({
    items,
    renderItem,
    estimatedItemHeight,
    overscan,
    maxHeight,
    isOpen,
    selectedStrategy,
    registerVirtualHighlight
}: VirtualizedListProps) {
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    const virtualizer = useVirtualizer({
        count: items.length,
        getScrollElement: () => scrollContainerRef.current,
        estimateSize: () => estimatedItemHeight,
        overscan
    });

    useSafeLayoutEffect(() => {
        if (isOpen && scrollContainerRef.current) {
            const rafId = requestAnimationFrame(() => {
                virtualizer.measure();
            });
            return () => cancelAnimationFrame(rafId);
        }
    }, [isOpen, virtualizer]);

    useEffect(() => {
        if (!registerVirtualHighlight) return;
        registerVirtualHighlight((index) => {
            if (index >= 0 && index < items.length) {
                virtualizer.scrollToIndex(index, { align: "auto" });
            }
        });
        return () => registerVirtualHighlight(null);
    }, [registerVirtualHighlight, virtualizer, items.length]);

    const virtualItems = virtualizer.getVirtualItems();
    const totalSize = virtualizer.getTotalSize();
    const showFallback = isOpen && virtualItems.length === 0 && items.length > 0;
    const initialItemsToShow = Math.min(
        Math.ceil(maxHeight / estimatedItemHeight) + overscan,
        items.length
    );

    return (
        <div
            ref={scrollContainerRef}
            style={{
                maxHeight,
                overflowY: "auto",
                width: "100%"
            }}
        >
            <div
                style={{
                    height: showFallback ? items.length * estimatedItemHeight : totalSize,
                    width: "100%",
                    position: "relative"
                }}
            >
                {showFallback
                    ? items.slice(0, initialItemsToShow).map((item, index) => (
                          <div
                              key={item.value}
                              style={{
                                  position: "absolute",
                                  top: 0,
                                  left: 0,
                                  width: "100%",
                                  transform: `translateY(${index * estimatedItemHeight}px)`
                              }}
                          >
                              <SelectListItem
                                  index={index}
                                  item={item}
                                  renderItem={renderItem}
                                  selectedStrategy={selectedStrategy}
                                  totalCount={items.length}
                              />
                          </div>
                      ))
                    : virtualItems.map((virtualItem) => (
                          <div
                              data-index={virtualItem.index}
                              key={virtualItem.key}
                              ref={virtualizer.measureElement}
                              style={{
                                  position: "absolute",
                                  top: 0,
                                  left: 0,
                                  width: "100%",
                                  transform: `translateY(${virtualItem.start}px)`
                              }}
                          >
                              <SelectListItem
                                  index={virtualItem.index}
                                  item={items[virtualItem.index]}
                                  renderItem={renderItem}
                                  selectedStrategy={selectedStrategy}
                                  totalCount={items.length}
                              />
                          </div>
                      ))}
            </div>
        </div>
    );
}

const SelectIndicatorGroup = withContext(dreamy.span, "indicatorGroup");

function CheckIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <svg
            aria-hidden="true"
            fill="none"
            height="16"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
            width="16"
            {...props}
        >
            <path d="M20 6 9 17l-5-5" />
        </svg>
    );
}

const SelectItemIndicator = withContext(CheckIcon, "itemIndicator");

function SelectIndicatorBase(props: SVGProps<SVGSVGElement>) {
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
            {...props}
        >
            <path d="m6 9 6 6 6-6" />
        </svg>
    );
}

const SelectIndicator = withContext(SelectIndicatorBase, "indicator");

export interface SelectClearButtonProps
    extends Omit<React.ComponentProps<typeof UiSdkSelectClear>, "children"> {}

const SelectClearButton = withContext(function SelectClearButton(props: SelectClearButtonProps) {
    return (
        <UiSdkSelectClear {...props}>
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
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
            </svg>
        </UiSdkSelectClear>
    );
}, "clearButton");

export interface SelectLabelProps
    extends Omit<HTMLDreamyProps<"div">, "children" | "render">,
        Pick<React.ComponentProps<typeof UiSdkSelectLabel>, "render" | "children"> {}

export function Label({ className, style, ...props }: SelectLabelProps) {
    const [cssProps, domProps] = splitCssProps(props);
    return (
        <UiSdkSelectLabel
            {...(domProps as React.ComponentProps<typeof UiSdkSelectLabel>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}

export interface SelectValuePartProps
    extends Omit<HTMLDreamyProps<"span">, "children" | "render">,
        Pick<
            React.ComponentProps<typeof UiSdkSelectValue>,
            "placeholder" | "maxLabels" | "getMoreLabel" | "render" | "children"
        > {}

export function Value({ className, style, ...props }: SelectValuePartProps) {
    const [cssProps, domProps] = splitCssProps(props);
    return (
        <UiSdkSelectValue
            {...(domProps as React.ComponentProps<typeof UiSdkSelectValue>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}

export interface SelectClearPartProps
    extends Omit<HTMLDreamyProps<"button">, "children" | "render">,
        Pick<React.ComponentProps<typeof UiSdkSelectClear>, "keepMounted" | "render" | "children"> {}

export function Clear({ className, style, children, ...props }: SelectClearPartProps) {
    const [cssProps, domProps] = splitCssProps(props);
    return (
        <UiSdkSelectClear
            {...(domProps as React.ComponentProps<typeof UiSdkSelectClear>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        >
            {children ?? (
                <svg
                    aria-hidden="true"
                    fill="none"
                    height="14"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    width="14"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <path d="M18 6 6 18" />
                    <path d="m6 6 12 12" />
                </svg>
            )}
        </UiSdkSelectClear>
    );
}

export interface SelectArrowProps
    extends Omit<HTMLDreamyProps<"div">, "children" | "render">,
        Pick<React.ComponentProps<typeof UiSdkSelectArrow>, "render" | "children"> {}

export function Arrow({ className, style, ...props }: SelectArrowProps) {
    const [cssProps, domProps] = splitCssProps(props);
    return (
        <UiSdkSelectArrow
            {...(domProps as React.ComponentProps<typeof UiSdkSelectArrow>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}

export interface SelectGroupProps
    extends Omit<HTMLDreamyProps<"div">, "children" | "render">,
        Pick<React.ComponentProps<typeof UiSdkSelectGroup>, "render" | "children"> {}

export function Group({ className, style, ...props }: SelectGroupProps) {
    const [cssProps, domProps] = splitCssProps(props);
    return (
        <UiSdkSelectGroup
            {...(domProps as React.ComponentProps<typeof UiSdkSelectGroup>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}

export interface SelectGroupLabelProps
    extends Omit<HTMLDreamyProps<"div">, "children" | "render">,
        Pick<React.ComponentProps<typeof UiSdkSelectGroupLabel>, "render" | "children"> {}

export function GroupLabel({ className, style, ...props }: SelectGroupLabelProps) {
    const [cssProps, domProps] = splitCssProps(props);
    return (
        <UiSdkSelectGroupLabel
            {...(domProps as React.ComponentProps<typeof UiSdkSelectGroupLabel>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}

export interface SelectSeparatorProps
    extends Omit<HTMLDreamyProps<"div">, "children" | "render">,
        Pick<React.ComponentProps<typeof UiSdkSelectSeparator>, "render" | "children"> {}

export function Separator({ className, style, ...props }: SelectSeparatorProps) {
    const [cssProps, domProps] = splitCssProps(props);
    return (
        <UiSdkSelectSeparator
            {...(domProps as React.ComponentProps<typeof UiSdkSelectSeparator>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}

export interface SelectInputProps
    extends Omit<HTMLDreamyProps<"input">, "children" | "render">,
        Pick<React.ComponentProps<typeof UiSdkSelectInput>, "render"> {}

export function Input({ className, style, ...props }: SelectInputProps) {
    const [cssProps, domProps] = splitCssProps(props);
    return (
        <UiSdkSelectInput
            {...(domProps as React.ComponentProps<typeof UiSdkSelectInput>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}

export interface SelectEmptyProps
    extends Omit<HTMLDreamyProps<"div">, "children" | "render">,
        Pick<React.ComponentProps<typeof UiSdkSelectEmpty>, "render" | "children"> {}

export function Empty({ className, style, ...props }: SelectEmptyProps) {
    const [cssProps, domProps] = splitCssProps(props);
    return (
        <UiSdkSelectEmpty
            {...(domProps as React.ComponentProps<typeof UiSdkSelectEmpty>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}

export interface SelectListProps
    extends Omit<HTMLDreamyProps<"div">, "children" | "render">,
        Pick<React.ComponentProps<typeof UiSdkSelectList>, "render" | "children"> {}

export function List({ className, style, children, ...props }: SelectListProps) {
    const { items, renderItem, selectedStrategy } = useSelectUi();
    const [cssProps, domProps] = splitCssProps(props);
    const itemByValue = useMemo(() => {
        const map = new Map<string, SelectItemData>();
        for (const item of items) {
            map.set(item.value, item);
        }
        return map;
    }, [items]);

    return (
        <UiSdkSelectList
            {...(domProps as React.ComponentProps<typeof UiSdkSelectList>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        >
            {children ??
                ((state) =>
                    renderDreamyListData(
                        (state.items ?? []) as ListData<unknown>,
                        itemByValue,
                        renderItem,
                        selectedStrategy
                    ))}
        </UiSdkSelectList>
    );
}

export interface SelectSelectAllProps
    extends Omit<HTMLDreamyProps<"div">, "children" | "render">,
        Pick<React.ComponentProps<typeof UiSdkSelectSelectAll>, "render" | "children"> {}

export function SelectAll({ className, style, ...props }: SelectSelectAllProps) {
    const [cssProps, domProps] = splitCssProps(props);
    return (
        <UiSdkSelectSelectAll
            {...(domProps as React.ComponentProps<typeof UiSdkSelectSelectAll>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}

export interface SelectStatusProps
    extends Omit<HTMLDreamyProps<"div">, "children" | "render">,
        Pick<React.ComponentProps<typeof UiSdkSelectStatus>, "render" | "children"> {}

export function Status({ className, style, ...props }: SelectStatusProps) {
    const [cssProps, domProps] = splitCssProps(props);
    return (
        <UiSdkSelectStatus
            {...(domProps as React.ComponentProps<typeof UiSdkSelectStatus>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}

export interface SelectItemTextProps
    extends Omit<HTMLDreamyProps<"span">, "children" | "render">,
        Pick<React.ComponentProps<typeof UiSdkSelectItemText>, "render" | "children"> {}

export function ItemText({ className, style, ...props }: SelectItemTextProps) {
    const [cssProps, domProps] = splitCssProps(props);
    return (
        <UiSdkSelectItemText
            {...(domProps as React.ComponentProps<typeof UiSdkSelectItemText>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}

export interface SelectItemIconProps
    extends Omit<HTMLDreamyProps<"span">, "children" | "render">,
        Pick<React.ComponentProps<typeof UiSdkSelectItemIcon>, "mirror" | "render" | "children"> {}

export function ItemIcon({ className, style, ...props }: SelectItemIconProps) {
    const [cssProps, domProps] = splitCssProps(props);
    return (
        <UiSdkSelectItemIcon
            {...(domProps as React.ComponentProps<typeof UiSdkSelectItemIcon>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}

export interface SelectValueIconProps extends Omit<HTMLDreamyProps<"span">, "children"> {}

export function ValueIcon({ className, style, ...props }: SelectValueIconProps) {
    const [cssProps, domProps] = splitCssProps(props);
    return (
        <UiSdkSelectValueIcon
            {...(domProps as React.ComponentProps<typeof UiSdkSelectValueIcon>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}

export interface SelectItemIndicatorProps
    extends Omit<HTMLDreamyProps<"span">, "children" | "render">,
        Pick<
            React.ComponentProps<typeof UiSdkSelectItemIndicator>,
            "keepMounted" | "render" | "children"
        > {}

export const ItemIndicator = withContext(function SelectItemIndicatorPart({
    children,
    className,
    style,
    keepMounted,
    render,
    ...rest
}: SelectItemIndicatorProps) {
    const [cssProps, domProps] = splitCssProps(rest);
    return (
        <UiSdkSelectItemIndicator
            {...(domProps as React.ComponentProps<typeof UiSdkSelectItemIndicator>)}
            className={cx(className as string | undefined, css(cssProps))}
            keepMounted={keepMounted}
            render={render}
            style={style as CSSProperties | undefined}
        >
            {children ?? <CheckIcon />}
        </UiSdkSelectItemIndicator>
    );
}, "itemIndicator");
