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
    Combobox as UiSdkCombobox,
    ComboboxArrow as UiSdkComboboxArrow,
    ComboboxChip as UiSdkComboboxChip,
    ComboboxChipRemove as UiSdkComboboxChipRemove,
    ComboboxChips as UiSdkComboboxChips,
    ComboboxChipsOverflow as UiSdkComboboxChipsOverflow,
    ComboboxClear as UiSdkComboboxClear,
    ComboboxContent as UiSdkComboboxContent,
    ComboboxCreate as UiSdkComboboxCreate,
    ComboboxEmpty as UiSdkComboboxEmpty,
    ComboboxGroup as UiSdkComboboxGroup,
    ComboboxGroupLabel as UiSdkComboboxGroupLabel,
    ComboboxInput as UiSdkComboboxInput,
    ComboboxItem as UiSdkComboboxItem,
    ComboboxItemIcon as UiSdkComboboxItemIcon,
    ComboboxItemIndicator as UiSdkComboboxItemIndicator,
    type ComboboxItemState,
    ComboboxItemText as UiSdkComboboxItemText,
    ComboboxLabel as UiSdkComboboxLabel,
    ComboboxList as UiSdkComboboxList,
    type ComboboxOpenChangeReason,
    type ComboboxProps as UiSdkComboboxProps,
    type ComboboxQueryChangeReason,
    ComboboxSelectAll as UiSdkComboboxSelectAll,
    ComboboxSeparator as UiSdkComboboxSeparator,
    ComboboxStatus as UiSdkComboboxStatus,
    ComboboxTrigger as UiSdkComboboxTrigger,
    ComboboxValue as UiSdkComboboxValue,
    type ComboboxValueChangeReason,
    ComboboxValueIcon as UiSdkComboboxValueIcon,
    type ListData,
    type ListHighlightDetails,
    createComboboxController,
    type ComboboxChangeOptions,
    type ComboboxController
} from "@ui-sdk/react/combobox";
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
    useRef,
    useState
} from "react";
import { css, cx } from "styled-system/css";
import {
    type HTMLDreamyProps,
    createStyleContext,
    dreamy,
    splitCssProps
} from "styled-system/jsx";
import {
    type AutocompleteVariantProps,
    autocomplete,
    input as inputRecipe
} from "styled-system/recipes";
import type { InputProps } from "../input";
import { MotionBox } from "../motion";
import { mapUiSdkPositioning } from "../popover/map-positioning";
import {
    type AutocompleteItem,
    AutocompleteUiProvider,
    type AutocompleteUiContextValue,
    useAutocompleteUi
} from "./autocomplete-ui-context";

export {
    createComboboxController,
    type AutocompleteItem,
    type ComboboxChangeOptions,
    type ComboboxController,
    type ComboboxOpenChangeReason,
    type ComboboxQueryChangeReason,
    type ComboboxValueChangeReason,
    type ListData
};

const { withProvider, withContext } = createStyleContext(autocomplete, {
    forwardVariants: ["size"]
});

type UiSdkComboboxBaseProps = Omit<
    UiSdkComboboxProps<string, boolean>,
    "children" | "items" | "multiple" | "value" | "defaultValue" | "onValueChange"
>;

export interface AutocompleteProps<Multiple extends boolean = false>
    extends UiSdkComboboxBaseProps,
        AutocompleteVariantProps,
        Omit<
            HTMLDreamyProps<"div">,
            | keyof UiSdkComboboxBaseProps
            | "items"
            | "value"
            | "defaultValue"
            | "onValueChange"
            | "onChange"
            | "multiple"
            | "children"
        > {
    items?: AutocompleteItem[];
    multiple?: Multiple;
    maxSelected?: number;
    keepQuery?: boolean;
    value?: Multiple extends true ? string[] : string | null;
    defaultValue?: Multiple extends true ? string[] : string | null;
    onValueChange?: (
        value: Multiple extends true ? string[] : string | null,
        details: ChangeDetails<ComboboxValueChangeReason>
    ) => void;
    onOpenChange?: (open: boolean, details: ChangeDetails<ComboboxOpenChangeReason>) => void;
    filterFn?: (item: AutocompleteItem, query: string) => boolean;
    clearable?: boolean;
    positioning?: PositioningProps;
    triggerVariant?: InputProps["variant"];
    children?: ReactNode;
    invalid?: boolean;
    reduceMotion?: boolean;
}

function AutocompleteRoot<Multiple extends boolean = false>(
    props: AutocompleteProps<Multiple>
) {
    const {
        children,
        size = "md",
        triggerVariant = "outline",
        items,
        emptyItems,
        multiple = false as Multiple,
        maxSelected,
        keepQuery,
        filterFn,
        filter,
        clearable = true,
        reduceMotion: reduceMotionProp,
        open,
        defaultOpen,
        onOpenChange,
        onOpenChangeComplete,
        query,
        defaultQuery,
        onQueryChange,
        disabled,
        readOnly,
        invalid,
        required,
        value,
        defaultValue,
        onValueChange,
        positioning,
        name,
        form,
        loop,
        modal,
        presentation,
        autoHighlight = true,
        allowCustomValue,
        pendingAnnouncement,
        itemToValue,
        itemToLabel: itemToLabelProp,
        isItemEqualToValue,
        status,
        onLoadMore,
        announcement,
        onHighlight,
        dismissible,
        onDismissAttempt,
        controller,
        debug,
        container,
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
    const resolvedItems = useMemo(() => items ?? [], [items]);

    const resolvedFilter = useMemo<UiSdkComboboxBaseProps["filter"]>(() => {
        if (filter !== undefined) return filter;
        if (!filterFn) return undefined;
        return (entry, q) =>
            filterFn(
                { value: entry.value, label: entry.label, keywords: entry.keywords },
                q
            );
    }, [filter, filterFn]);

    const itemToLabel = useMemo(() => {
        const map = new Map<string, string>();
        for (const entry of resolvedItems) {
            map.set(entry.value, entry.label);
        }
        return (val: string) => map.get(val) ?? (itemToLabelProp ? itemToLabelProp(val) : val);
    }, [resolvedItems, itemToLabelProp]);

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

    const uiValue = useMemo<AutocompleteUiContextValue>(
        () => ({
            items: resolvedItems,
            size: size as AutocompleteUiContextValue["size"],
            triggerVariant: triggerVariant as string,
            clearable,
            reduceMotion,
            motion,
            positioning,
            registerVirtualHighlight,
            inputFieldProps: {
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
            positioning,
            reduceMotion,
            registerVirtualHighlight,
            resolvedInvalid,
            resolvedItems,
            size,
            triggerVariant
        ]
    );

    return (
        <dreamy.div
            {...domProps}
            className={cx(className as string | undefined, css(cssProps))}
        >
            <AutocompleteUiProvider value={uiValue}>
                <UiSdkCombobox
                    allowCustomValue={allowCustomValue}
                    announcement={announcement}
                    autoHighlight={autoHighlight}
                    container={container}
                    controller={controller}
                    debug={debug}
                    defaultOpen={defaultOpen}
                    defaultQuery={defaultQuery}
                    defaultValue={defaultValue as never}
                    disabled={resolvedDisabled}
                    dismissible={dismissible}
                    emptyItems={emptyItems}
                    filter={resolvedFilter}
                    form={form}
                    isItemEqualToValue={isItemEqualToValue}
                    itemToLabel={itemToLabel}
                    itemToValue={itemToValue}
                    items={listItems}
                    keepQuery={keepQuery}
                    loop={loop}
                    maxSelected={maxSelected}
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
                    pendingAnnouncement={pendingAnnouncement}
                    presentation={presentation}
                    query={query}
                    readOnly={resolvedReadOnly}
                    required={resolvedRequired}
                    status={status}
                    value={value as never}
                >
                    <UiSdkMotionSync
                        controller={motion}
                        open={open}
                    />
                    {children}
                </UiSdkCombobox>
            </AutocompleteUiProvider>
        </dreamy.div>
    );
}

/**
 * Autocomplete component — searchable combobox that filters options as the user types.
 *
 * @see Docs https://dreamy-ui.com/docs/components/autocomplete
 */
export const Root: <Multiple extends boolean = false>(
    props: AutocompleteProps<Multiple>
) => React.JSX.Element = withProvider(AutocompleteRoot, "root") as <
    Multiple extends boolean = false
>(
    props: AutocompleteProps<Multiple>
) => React.JSX.Element;

const AutocompleteControl = withContext(dreamy.div, "control");
const AutocompleteIcon = withContext(dreamy.div, "icon");
const AutocompleteIndicatorGroup = withContext(dreamy.div, "indicatorGroup");

function AutocompleteIndicatorBase(props: SVGProps<SVGSVGElement>) {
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

const AutocompleteIndicator = withContext(AutocompleteIndicatorBase, "indicator");

function resolveAutocompleteInputSize(size: AutocompleteVariantProps["size"]): InputProps["size"] {
    if (typeof size !== "string") return "md";
    if (size === "xs") return "sm";
    if (size === "sm" || size === "md" || size === "lg" || size === "xl" || size === "2xl") {
        return size;
    }
    return "md";
}

const AutocompleteClearButton = withContext(function AutocompleteClearButtonBase(
    props: Omit<React.ComponentProps<typeof UiSdkComboboxClear>, "children">
) {
    return (
        <UiSdkComboboxClear {...props}>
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
        </UiSdkComboboxClear>
    );
}, "clearButton");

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

const AutocompleteItemIndicator = withContext(CheckIcon, "itemIndicator");
const AutocompleteNoResults = withContext(dreamy.div, "noResults");

export interface AutocompleteInputProps
    extends Omit<
        InputProps,
        "size" | "variant" | "value" | "defaultValue" | "onValueChange" | "render"
    > {
    icon?: ReactNode;
    placeholder?: string;
    render?: React.ComponentProps<typeof UiSdkComboboxInput>["render"];
}

export const Input = withContext(function AutocompleteInput({
    icon,
    placeholder,
    render,
    className,
    style,
    ...rest
}: AutocompleteInputProps) {
    const { inputFieldProps, clearable, size, triggerVariant } = useAutocompleteUi();
    const [cssProps, domProps] = splitCssProps(rest);
    const mergedClassName = cx(
        inputRecipe({
            size: resolveAutocompleteInputSize(size ?? "md"),
            variant: triggerVariant as InputProps["variant"]
        }),
        className as string | undefined,
        css({ pe: "var(--ac-pe)", ...cssProps })
    );

    return (
        <AutocompleteControl data-has-icon={dataAttr(!!icon)}>
            {icon ? <AutocompleteIcon>{icon}</AutocompleteIcon> : null}
            <UiSdkComboboxInput
                {...(inputFieldProps as Record<string, unknown>)}
                {...(domProps as unknown as React.ComponentProps<typeof UiSdkComboboxInput>)}
                autoComplete="off"
                className={mergedClassName}
                placeholder={placeholder}
                render={render}
                style={style as CSSProperties | undefined}
            />
            <AutocompleteIndicatorGroup>
                {clearable ? <AutocompleteClearButton aria-label="Clear selection" /> : null}
                <UiSdkComboboxTrigger
                    aria-label="Toggle options"
                    render={<dreamy.button type="button" />}
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        pointerEvents: "auto",
                        cursor: "pointer"
                    }}
                >
                    <AutocompleteIndicator />
                </UiSdkComboboxTrigger>
            </AutocompleteIndicatorGroup>
        </AutocompleteControl>
    );
}, "input");

type UiSdkComboboxContentProps = React.ComponentProps<typeof UiSdkComboboxContent>;
type UiSdkComboboxContentPickedProps = Pick<
    UiSdkComboboxContentProps,
    | "side"
    | "align"
    | "sideOffset"
    | "alignOffset"
    | "collisionPadding"
    | "arrowPadding"
    | "anchor"
    | "container"
    | "keepMounted"
>;

export interface AutocompleteContentProps
    extends DreamyHostProps<HTMLDreamyProps<"div">, UiSdkComboboxContentPickedProps, "children">,
        UiSdkComboboxContentPickedProps {
    noResultsText?: string;
    noResultsContent?: ReactNode;
    renderItem?: (item: AutocompleteItem) => ReactNode;
    children?: ReactNode;
}

function renderAutocompletePopoverMotion(
    motion: UiSdkMotionController,
    popoverVariants: Variants,
    reduceMotion: boolean
): UiSdkComboboxContentProps["render"] {
    return (partProps, state) => {
        const {
            ref: partRef,
            style: partStyle,
            children: partChildren,
            ...restPartProps
        } = partProps as React.ComponentPropsWithRef<"div">;
        const isOpen = (state as { open?: boolean })?.open ?? motion.isOpen;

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

function renderDreamyAutocompleteListData(
    data: ListData<unknown>,
    itemByValue: Map<string, AutocompleteItem>,
    renderItem?: (item: AutocompleteItem) => ReactNode,
    keyPrefix = ""
): ReactNode[] {
    return data.map((entry, index) => {
        if (typeof entry === "string") {
            const resolved = itemByValue.get(entry) ?? { value: entry, label: entry };
            return renderItem ? (
                renderItem(resolved)
            ) : (
                <Item
                    item={resolved}
                    key={`${keyPrefix}${resolved.value}`}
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
                        {renderDreamyAutocompleteListData(
                            entry.items,
                            itemByValue,
                            renderItem,
                            `${keyPrefix}g${index}-`
                        )}
                    </Group>
                );
            }
        }
        const itemEntry = entry as AutocompleteItem;
        const resolved = itemByValue.get(itemEntry.value) ?? itemEntry;
        return renderItem ? (
            renderItem(resolved)
        ) : (
            <Item
                item={resolved}
                key={`${keyPrefix}${resolved.value}`}
            />
        );
    });
}

function hasListOrInputChild(children: ReactNode): boolean {
    let found = false;
    Children.forEach(children, (child) => {
        if (found || !isValidElement(child)) return;
        if (
            child.type === List ||
            child.type === UiSdkComboboxList ||
            child.type === Input ||
            child.type === UiSdkComboboxInput
        ) {
            found = true;
            return;
        }
        const childProps = child.props as { children?: ReactNode } | undefined;
        if (childProps?.children) {
            found = hasListOrInputChild(childProps.children);
        }
    });
    return found;
}

export const Content = withContext(function AutocompleteContent(props: AutocompleteContentProps) {
    const {
        noResultsText = "No results found",
        noResultsContent,
        renderItem,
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
        keepMounted,
        ...rest
    } = props;
    const { items, positioning, reduceMotion, motion } = useAutocompleteUi();
    const { popover: popoverVariants } = useMotionVariants();
    const mapped = mapUiSdkPositioning(positioning);
    const [cssProps, domProps] = splitCssProps(rest);
    const mergedClassName = cx(className as string | undefined, css(cssProps));

    const itemByValue = useMemo(() => {
        const map = new Map<string, AutocompleteItem>();
        for (const item of items) {
            map.set(item.value, item);
        }
        return map;
    }, [items]);

    const explicitListInChildren = children !== undefined && hasListOrInputChild(children);

    return (
        <UiSdkComboboxContent
            {...(domProps as unknown as UiSdkComboboxContentProps)}
            align={align ?? mapped.align ?? "start"}
            alignOffset={alignOffset ?? mapped.alignOffset}
            anchor={anchor}
            arrowPadding={arrowPadding ?? mapped.arrowPadding}
            className={mergedClassName}
            collisionPadding={collisionPadding ?? mapped.collisionPadding}
            container={container}
            data-reduce-motion={reduceMotion ? "" : undefined}
            keepMounted={keepMounted}
            render={renderAutocompletePopoverMotion(motion, popoverVariants, reduceMotion)}
            side={side ?? mapped.side ?? "bottom"}
            sideOffset={sideOffset ?? mapped.sideOffset ?? 6}
            style={style as CSSProperties | undefined}
        >
            {explicitListInChildren ? (
                children
            ) : (
                <>
                    <UiSdkComboboxEmpty render={<AutocompleteNoResults />}>
                        {noResultsContent ?? noResultsText}
                    </UiSdkComboboxEmpty>
                    <UiSdkComboboxList>
                        {children ??
                            ((state) =>
                                renderDreamyAutocompleteListData(
                                    (state.items ?? []) as ListData<unknown>,
                                    itemByValue,
                                    renderItem
                                ))}
                    </UiSdkComboboxList>
                </>
            )}
        </UiSdkComboboxContent>
    );
}, "content");

export interface AutocompleteVirtualContentProps extends AutocompleteContentProps {
    estimatedItemHeight?: number;
    overscan?: number;
    maxHeight?: number;
}

export const VirtualContent = withContext(function AutocompleteVirtualContent(
    props: AutocompleteVirtualContentProps
) {
    const {
        estimatedItemHeight = 32,
        overscan = 5,
        maxHeight = 300,
        noResultsText = "No results found",
        noResultsContent,
        renderItem,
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
        keepMounted,
        ...rest
    } = props;
    const { items, positioning, reduceMotion, motion, registerVirtualHighlight } =
        useAutocompleteUi();
    const { popover: popoverVariants } = useMotionVariants();
    const mapped = mapUiSdkPositioning(positioning);
    const [cssProps, domProps] = splitCssProps(rest);
    const mergedClassName = cx(className as string | undefined, css(cssProps));

    const itemByValue = useMemo(() => {
        const map = new Map<string, AutocompleteItem>();
        for (const item of items) {
            map.set(item.value, item);
        }
        return map;
    }, [items]);

    return (
        <UiSdkComboboxContent
            {...(domProps as unknown as UiSdkComboboxContentProps)}
            align={align ?? mapped.align ?? "start"}
            alignOffset={alignOffset ?? mapped.alignOffset}
            anchor={anchor}
            arrowPadding={arrowPadding ?? mapped.arrowPadding}
            className={mergedClassName}
            collisionPadding={collisionPadding ?? mapped.collisionPadding}
            container={container}
            data-reduce-motion={reduceMotion ? "" : undefined}
            keepMounted={keepMounted}
            render={renderAutocompletePopoverMotion(motion, popoverVariants, reduceMotion)}
            side={side ?? mapped.side ?? "bottom"}
            sideOffset={sideOffset ?? mapped.sideOffset ?? 6}
            style={style as CSSProperties | undefined}
        >
            <UiSdkComboboxEmpty render={<AutocompleteNoResults />}>
                {noResultsContent ?? noResultsText}
            </UiSdkComboboxEmpty>
            <UiSdkComboboxList>
                {(state) => {
                    const resolvedList = ((state.items as AutocompleteItem[]) ?? []).map((entry) =>
                        typeof entry === "string"
                            ? (itemByValue.get(entry) ?? { value: entry, label: entry })
                            : (itemByValue.get(entry.value) ?? entry)
                    );
                    return (
                        <AutocompleteVirtualizedList
                            estimatedItemHeight={estimatedItemHeight}
                            isOpen={state.open}
                            items={resolvedList}
                            maxHeight={maxHeight}
                            overscan={overscan}
                            registerVirtualHighlight={registerVirtualHighlight}
                            renderItem={renderItem}
                        />
                    );
                }}
            </UiSdkComboboxList>
        </UiSdkComboboxContent>
    );
}, "content");

interface AutocompleteVirtualizedListProps {
    items: AutocompleteItem[];
    estimatedItemHeight: number;
    overscan: number;
    maxHeight: number;
    isOpen: boolean;
    renderItem?: (item: AutocompleteItem) => ReactNode;
    registerVirtualHighlight?: (handler: ((index: number) => void) | null) => void;
}

function AutocompleteVirtualizedList({
    items,
    estimatedItemHeight,
    overscan,
    maxHeight,
    isOpen,
    renderItem,
    registerVirtualHighlight
}: AutocompleteVirtualizedListProps) {
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const [hasMeasured, setHasMeasured] = useState(false);

    const virtualizer = useVirtualizer({
        count: items.length,
        getScrollElement: () => scrollContainerRef.current,
        estimateSize: () => estimatedItemHeight,
        overscan
    });

    useSafeLayoutEffect(() => {
        if (isOpen && scrollContainerRef.current) {
            requestAnimationFrame(() => {
                virtualizer.measure();
                setHasMeasured(true);
            });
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
            style={{ maxHeight, overflowY: "auto", width: "100%" }}
        >
            <div
                style={{
                    height: showFallback ? items.length * estimatedItemHeight : totalSize,
                    position: "relative",
                    width: "100%"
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
                              {renderItem ? (
                                  renderItem(item)
                              ) : (
                                  <Item
                                      index={index}
                                      item={item}
                                  />
                              )}
                          </div>
                      ))
                    : virtualItems.map((virtualItem) => {
                          const item = items[virtualItem.index];
                          return (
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
                                  {renderItem ? (
                                      renderItem(item)
                                  ) : (
                                      <Item
                                          index={virtualItem.index}
                                          item={item}
                                      />
                                  )}
                              </div>
                          );
                      })}
            </div>
        </div>
    );
}

function hasCustomIndicator(children: ReactNode): boolean {
    let found = false;
    Children.forEach(children, (child) => {
        if (found || !isValidElement(child)) return;
        if (child.type === ItemIndicator || child.type === UiSdkComboboxItemIndicator) {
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

export interface AutocompleteItemProps
    extends Omit<HTMLDreamyProps<"div">, "value" | "children">,
        Pick<
            React.ComponentProps<typeof UiSdkComboboxItem>,
            "label" | "keywords" | "disabled" | "index" | "render"
        > {
    item?: AutocompleteItem;
    value?: string;
    children?: ReactNode | ((state: ComboboxItemState) => ReactNode);
}

export const Item = withContext(function AutocompleteItem({
    item: itemProp,
    value,
    label,
    keywords,
    disabled,
    index,
    render,
    children,
    className,
    style,
    "aria-label": ariaLabelProp,
    ...rest
}: AutocompleteItemProps) {
    const { items } = useAutocompleteUi();
    const [cssProps, domProps] = splitCssProps(rest);
    const mergedClassName = cx(className as string | undefined, css(cssProps));

    const resolved =
        itemProp ??
        items.find((entry) => entry.value === value) ??
        ({
            value: value ?? "",
            label: label ?? (typeof children === "string" ? children : "")
        } as AutocompleteItem);

    const showDefaultIndicator =
        typeof children !== "function" && !hasCustomIndicator(children);

    return (
        <UiSdkComboboxItem
            {...(domProps as unknown as React.ComponentProps<typeof UiSdkComboboxItem>)}
            aria-label={
                (ariaLabelProp as string | undefined) ??
                (children === undefined ? resolved.label : undefined)
            }
            className={mergedClassName}
            disabled={disabled ?? resolved.disabled}
            index={index}
            keywords={keywords ?? resolved.keywords}
            label={label ?? resolved.label}
            render={render}
            style={style as CSSProperties | undefined}
            value={resolved.value}
        >
            {typeof children === "function" ? (
                children
            ) : (
                <>
                    {children ?? <UiSdkComboboxItemText>{resolved.label}</UiSdkComboboxItemText>}
                    {showDefaultIndicator ? (
                        <UiSdkComboboxItemIndicator render={<AutocompleteItemIndicator />} />
                    ) : null}
                </>
            )}
        </UiSdkComboboxItem>
    );
}, "item");

export interface AutocompleteGroupProps
    extends Omit<HTMLDreamyProps<"div">, "children">,
        Pick<React.ComponentProps<typeof UiSdkComboboxGroup>, "render" | "children"> {}

export function Group({ className, style, ...props }: AutocompleteGroupProps) {
    const [cssProps, domProps] = splitCssProps(props);
    return (
        <UiSdkComboboxGroup
            {...(domProps as React.ComponentProps<typeof UiSdkComboboxGroup>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}

export interface AutocompleteGroupLabelProps
    extends Omit<HTMLDreamyProps<"div">, "children">,
        Pick<React.ComponentProps<typeof UiSdkComboboxGroupLabel>, "render" | "children"> {}

export function GroupLabel({ className, style, ...props }: AutocompleteGroupLabelProps) {
    const [cssProps, domProps] = splitCssProps(props);
    return (
        <UiSdkComboboxGroupLabel
            {...(domProps as React.ComponentProps<typeof UiSdkComboboxGroupLabel>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}

export interface AutocompleteSeparatorProps
    extends Omit<HTMLDreamyProps<"div">, "children">,
        Pick<React.ComponentProps<typeof UiSdkComboboxSeparator>, "render" | "children"> {}

export function Separator({ className, style, ...props }: AutocompleteSeparatorProps) {
    const [cssProps, domProps] = splitCssProps(props);
    return (
        <UiSdkComboboxSeparator
            {...(domProps as React.ComponentProps<typeof UiSdkComboboxSeparator>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}

export interface AutocompleteItemTextProps
    extends Omit<HTMLDreamyProps<"span">, "children">,
        Pick<React.ComponentProps<typeof UiSdkComboboxItemText>, "render" | "children"> {}

export function ItemText({ className, style, ...props }: AutocompleteItemTextProps) {
    const [cssProps, domProps] = splitCssProps(props);
    return (
        <UiSdkComboboxItemText
            {...(domProps as React.ComponentProps<typeof UiSdkComboboxItemText>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}

export interface AutocompleteItemIconProps
    extends Omit<HTMLDreamyProps<"span">, "children">,
        Pick<
            React.ComponentProps<typeof UiSdkComboboxItemIcon>,
            "mirror" | "render" | "children"
        > {}

export function ItemIcon({ className, style, ...props }: AutocompleteItemIconProps) {
    const [cssProps, domProps] = splitCssProps(props);
    return (
        <UiSdkComboboxItemIcon
            {...(domProps as React.ComponentProps<typeof UiSdkComboboxItemIcon>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}

export interface AutocompleteValueIconProps extends Omit<HTMLDreamyProps<"span">, "children"> {}

export function ValueIcon({ className, style, ...props }: AutocompleteValueIconProps) {
    const [cssProps, domProps] = splitCssProps(props);
    return (
        <UiSdkComboboxValueIcon
            {...(domProps as React.ComponentProps<typeof UiSdkComboboxValueIcon>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}

export interface AutocompleteItemIndicatorProps
    extends Omit<HTMLDreamyProps<"span">, "children">,
        Pick<
            React.ComponentProps<typeof UiSdkComboboxItemIndicator>,
            "keepMounted" | "render" | "children"
        > {}

export const ItemIndicator = withContext(function AutocompleteItemIndicatorPart({
    children,
    className,
    style,
    keepMounted,
    render,
    ...rest
}: AutocompleteItemIndicatorProps) {
    const [cssProps, domProps] = splitCssProps(rest);
    return (
        <UiSdkComboboxItemIndicator
            {...(domProps as React.ComponentProps<typeof UiSdkComboboxItemIndicator>)}
            className={cx(className as string | undefined, css(cssProps))}
            keepMounted={keepMounted}
            render={render}
            style={style as CSSProperties | undefined}
        >
            {children ?? <CheckIcon />}
        </UiSdkComboboxItemIndicator>
    );
}, "itemIndicator");

export interface AutocompleteStatusProps
    extends Omit<HTMLDreamyProps<"div">, "children">,
        Pick<React.ComponentProps<typeof UiSdkComboboxStatus>, "render" | "children"> {}

export function Status({ className, style, ...props }: AutocompleteStatusProps) {
    const [cssProps, domProps] = splitCssProps(props);
    return (
        <UiSdkComboboxStatus
            {...(domProps as React.ComponentProps<typeof UiSdkComboboxStatus>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}

export interface AutocompleteCreateProps
    extends Omit<HTMLDreamyProps<"div">, "children">,
        Pick<
            React.ComponentProps<typeof UiSdkComboboxCreate>,
            "onCreate" | "minLength" | "render" | "children"
        > {}

export function Create({ className, style, ...props }: AutocompleteCreateProps) {
    const [cssProps, domProps] = splitCssProps(props);
    return (
        <UiSdkComboboxCreate
            {...(domProps as React.ComponentProps<typeof UiSdkComboboxCreate>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}

export interface AutocompleteEmptyProps
    extends Omit<HTMLDreamyProps<"div">, "children">,
        Pick<React.ComponentProps<typeof UiSdkComboboxEmpty>, "render" | "children"> {}

export function Empty({ className, style, ...props }: AutocompleteEmptyProps) {
    const [cssProps, domProps] = splitCssProps(props);
    return (
        <UiSdkComboboxEmpty
            {...(domProps as React.ComponentProps<typeof UiSdkComboboxEmpty>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}

export interface AutocompleteListProps
    extends Omit<HTMLDreamyProps<"div">, "children">,
        Pick<React.ComponentProps<typeof UiSdkComboboxList>, "render" | "children"> {}

export function List({ className, style, children, ...props }: AutocompleteListProps) {
    const { items } = useAutocompleteUi();
    const [cssProps, domProps] = splitCssProps(props);
    const itemByValue = useMemo(() => {
        const map = new Map<string, AutocompleteItem>();
        for (const item of items) {
            map.set(item.value, item);
        }
        return map;
    }, [items]);

    return (
        <UiSdkComboboxList
            {...(domProps as React.ComponentProps<typeof UiSdkComboboxList>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        >
            {children ??
                ((state) =>
                    renderDreamyAutocompleteListData(
                        (state.items ?? []) as ListData<unknown>,
                        itemByValue
                    ))}
        </UiSdkComboboxList>
    );
}

export interface AutocompleteArrowProps
    extends Omit<HTMLDreamyProps<"div">, "children">,
        Pick<React.ComponentProps<typeof UiSdkComboboxArrow>, "render" | "children"> {}

export function Arrow({ className, style, ...props }: AutocompleteArrowProps) {
    const [cssProps, domProps] = splitCssProps(props);
    return (
        <UiSdkComboboxArrow
            {...(domProps as React.ComponentProps<typeof UiSdkComboboxArrow>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}

export interface AutocompleteTriggerProps
    extends Omit<HTMLDreamyProps<"button">, "children">,
        Pick<React.ComponentProps<typeof UiSdkComboboxTrigger>, "render" | "children"> {}

export function Trigger({ className, style, children, ...props }: AutocompleteTriggerProps) {
    const [cssProps, domProps] = splitCssProps(props);
    return (
        <UiSdkComboboxTrigger
            {...(domProps as React.ComponentProps<typeof UiSdkComboboxTrigger>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        >
            {children ?? <AutocompleteIndicator />}
        </UiSdkComboboxTrigger>
    );
}

export interface AutocompleteClearProps
    extends Omit<HTMLDreamyProps<"button">, "children">,
        Pick<
            React.ComponentProps<typeof UiSdkComboboxClear>,
            "keepMounted" | "render" | "children"
        > {}

export function Clear({ className, style, children, ...props }: AutocompleteClearProps) {
    const [cssProps, domProps] = splitCssProps(props);
    return (
        <UiSdkComboboxClear
            {...(domProps as React.ComponentProps<typeof UiSdkComboboxClear>)}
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
        </UiSdkComboboxClear>
    );
}

export interface AutocompleteLabelProps
    extends Omit<HTMLDreamyProps<"label">, "children">,
        Pick<React.ComponentProps<typeof UiSdkComboboxLabel>, "render" | "children"> {}

export function Label({ className, style, ...props }: AutocompleteLabelProps) {
    const [cssProps, domProps] = splitCssProps(props);
    return (
        <UiSdkComboboxLabel
            {...(domProps as React.ComponentProps<typeof UiSdkComboboxLabel>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}

export const Value = UiSdkComboboxValue;

export interface AutocompleteSelectAllProps
    extends Omit<HTMLDreamyProps<"div">, "children">,
        Pick<React.ComponentProps<typeof UiSdkComboboxSelectAll>, "render" | "children"> {}

export function SelectAll({ className, style, ...props }: AutocompleteSelectAllProps) {
    const [cssProps, domProps] = splitCssProps(props);
    return (
        <UiSdkComboboxSelectAll
            {...(domProps as React.ComponentProps<typeof UiSdkComboboxSelectAll>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}

export interface AutocompleteChipsProps
    extends Omit<HTMLDreamyProps<"div">, "children">,
        Pick<React.ComponentProps<typeof UiSdkComboboxChips>, "render" | "children"> {}

export function Chips({ className, style, ...props }: AutocompleteChipsProps) {
    const [cssProps, domProps] = splitCssProps(props);
    return (
        <UiSdkComboboxChips
            {...(domProps as React.ComponentProps<typeof UiSdkComboboxChips>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}

export interface AutocompleteChipProps
    extends Omit<HTMLDreamyProps<"div">, "value" | "children">,
        Pick<React.ComponentProps<typeof UiSdkComboboxChip>, "value" | "render" | "children"> {}

export function Chip({ className, style, ...props }: AutocompleteChipProps) {
    const [cssProps, domProps] = splitCssProps(props);
    return (
        <UiSdkComboboxChip
            {...(domProps as React.ComponentProps<typeof UiSdkComboboxChip>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}

export interface AutocompleteChipRemoveProps
    extends Omit<HTMLDreamyProps<"button">, "children">,
        Pick<React.ComponentProps<typeof UiSdkComboboxChipRemove>, "render" | "children"> {}

export function ChipRemove({ className, style, children, ...props }: AutocompleteChipRemoveProps) {
    const [cssProps, domProps] = splitCssProps(props);
    return (
        <UiSdkComboboxChipRemove
            {...(domProps as React.ComponentProps<typeof UiSdkComboboxChipRemove>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        >
            {children ?? (
                <svg
                    aria-hidden="true"
                    fill="none"
                    height="12"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    width="12"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <path d="M18 6 6 18" />
                    <path d="m6 6 12 12" />
                </svg>
            )}
        </UiSdkComboboxChipRemove>
    );
}

export interface AutocompleteChipsOverflowProps
    extends Omit<HTMLDreamyProps<"span">, "children">,
        Pick<
            React.ComponentProps<typeof UiSdkComboboxChipsOverflow>,
            "render" | "children"
        > {}

export function ChipsOverflow({ className, style, ...props }: AutocompleteChipsOverflowProps) {
    const [cssProps, domProps] = splitCssProps(props);
    return (
        <UiSdkComboboxChipsOverflow
            {...(domProps as React.ComponentProps<typeof UiSdkComboboxChipsOverflow>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}
