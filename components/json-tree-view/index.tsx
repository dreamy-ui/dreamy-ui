"use client";

import { dataAttr } from "@dreamy-ui/react";
import {
    Tree as UiSdkTree,
    type TreeController,
    type TreeExpandedChangeReason,
    TreeGroup as UiSdkTreeGroup,
    TreeItem as UiSdkTreeItem,
    TreeItemIndicator as UiSdkTreeItemIndicator,
    TreeItemLabel as UiSdkTreeItemLabel,
    type TreeMode,
    type TreeOptions,
    createTreeController
} from "@ui-sdk/react/tree";
import type React from "react";
import {
    type CSSProperties,
    type ReactNode,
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
import type { JsonTreeViewVariantProps } from "styled-system/recipes";
import { jsonTreeView } from "styled-system/recipes";
import {
    type JsonNodeKind,
    type JsonTreeNode,
    buildJsonTree,
    formatValueForCopy,
    getDefaultExpandedIds,
    toTreeItemData
} from "./json-data";

const { withProvider, withContext } = createStyleContext(jsonTreeView);

export {
    buildJsonTree,
    createTreeController as createJsonTreeController,
    formatValueForCopy,
    getDefaultExpandedIds
};
export type { JsonNodeKind, JsonTreeNode, TreeController as JsonTreeController };

export interface JsonTreeCopyDetails {
    path: string;
    value: unknown;
    text: string;
}

const TreeSlot = withContext(UiSdkTree, "tree", { forwardProps: ["items"] });
const ItemSlot = withContext(UiSdkTreeItem, "item");
const RowSlot = withContext(UiSdkTreeItemLabel, "row");
const IndicatorSlot = withContext(UiSdkTreeItemIndicator, "indicator");
const SpacerSlot = withContext(dreamy.span, "spacer");
const GroupSlot = withContext(UiSdkTreeGroup, "group");
const TypeTagSlot = withContext(dreamy.span, "typeTag");
const CopyButtonSlot = withContext(dreamy.button, "copyButton");
const EmptySlot = withContext(dreamy.div, "empty");

export interface JsonTreeKeyProps extends HTMLDreamyProps<"span"> {}
/** Syntax-colored JSON property key token. */
export const Key = withContext(dreamy.span, "key");

export interface JsonTreePunctuationProps extends HTMLDreamyProps<"span"> {}
/** Syntax-colored punctuation token (colons, braces, brackets, quotes). */
export const Punctuation = withContext(dreamy.span, "punctuation");

export interface JsonTreeValueProps extends HTMLDreamyProps<"span"> {}
/** Syntax-colored JSON primitive value token. */
export const Value = withContext(dreamy.span, "value");

export interface JsonTreePreviewProps extends HTMLDreamyProps<"span"> {}
/** Collapsed branch summary token (e.g. `{ 3 keys }`, `[ 5 items ]`). */
export const Preview = withContext(dreamy.span, "preview");

export interface JsonTreeViewRootProps
    extends JsonTreeViewVariantProps,
        Omit<HTMLDreamyProps<"div">, "children" | "data" | "size" | "defaultValue" | "onCopy"> {
    /**
     * Any JSON or JavaScript value to inspect (objects, arrays, primitives,
     * `Date`, `RegExp`, `Map`, `Set`, `BigInt`, circular references, etc.).
     */
    data: unknown;
    /**
     * Label shown for the root node when `showRoot` is true.
     * @default "root"
     */
    rootName?: string;
    /**
     * Whether to display a single collapsible root wrapper node.
     * @default true
     */
    showRoot?: boolean;
    /**
     * Number of branch levels expanded initially when uncontrolled and
     * `defaultExpanded` is not explicitly provided.
     * @default 1
     */
    defaultExpandedDepth?: number;
    /**
     * Controlled list of expanded node IDs (JSONPath-style IDs like `$`, `$.user`).
     */
    expanded?: string[];
    /**
     * Initial list of expanded node IDs when uncontrolled. Overrides `defaultExpandedDepth`.
     */
    defaultExpanded?: string[];
    /**
     * Fired when branches expand or collapse.
     */
    onExpandedChange?: TreeOptions<TreeMode>["onExpandedChange"];
    /**
     * Selection mode passed to the underlying UI SDK tree.
     * @default "none"
     */
    mode?: TreeMode;
    /**
     * Wrap object keys in double quotes.
     * @default false
     */
    quotesOnKeys?: boolean;
    /**
     * Display a compact type tag next to non-JSON or collection values.
     * @default false
     */
    showTypes?: boolean;
    /**
     * Show a hover/focus copy button on each row.
     * @default true
     */
    showCopy?: boolean;
    /**
     * Whether the row copy button copies the serialized value or its JSONPath.
     * @default "value"
     */
    copyTarget?: "value" | "path";
    /**
     * Callback invoked whenever a user clicks a row's copy button.
     */
    onCopy?: (details: JsonTreeCopyDetails) => void;
    /**
     * Truncate long string values past this character count while copying the full value.
     */
    maxStringLength?: number;
    /**
     * Custom indentation per nesting level (number interpreted as pixels).
     */
    indent?: number | string;
    /**
     * Optional UI SDK tree controller for imperative expand/collapse/reveal actions.
     */
    controller?: TreeController;
    /**
     * Fallback label shown when `data` is an empty root object/array with `showRoot={false}`.
     * @default "Empty"
     */
    emptyText?: string;
    /**
     * Accessible label for the tree widget.
     * @default "JSON tree viewer"
     */
    "aria-label"?: string;
    /**
     * Accessible labelling element ID for the tree widget.
     */
    "aria-labelledby"?: string;
    /**
     * Optional extra content (e.g. a header/toolbar) rendered above the tree.
     */
    header?: ReactNode;
    children?: ReactNode;
}

interface RenderNodeOptions {
    quotesOnKeys: boolean;
    showTypes: boolean;
    showCopy: boolean;
    copyTarget: "value" | "path";
    onCopy?: (details: JsonTreeCopyDetails) => void;
}

function CopyButton({
    node,
    copyTarget,
    onCopy
}: {
    node: JsonTreeNode;
    copyTarget: "value" | "path";
    onCopy?: (details: JsonTreeCopyDetails) => void;
}) {
    const [copied, setCopied] = useState(false);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const isMountedRef = useRef(true);

    useEffect(() => {
        isMountedRef.current = true;
        return () => {
            isMountedRef.current = false;
            if (timerRef.current !== null) {
                clearTimeout(timerRef.current);
            }
        };
    }, []);

    const markCopied = useCallback(
        (text: string) => {
            onCopy?.({ path: node.path, value: node.value, text });
            if (!isMountedRef.current) return;
            setCopied(true);
            if (timerRef.current !== null) {
                clearTimeout(timerRef.current);
            }
            timerRef.current = setTimeout(() => {
                if (isMountedRef.current) setCopied(false);
            }, 1400);
        },
        [node.path, node.value, onCopy]
    );

    const handleCopy = useCallback(
        (event: React.MouseEvent<HTMLButtonElement>) => {
            event.stopPropagation();
            const text = copyTarget === "path" ? node.path : formatValueForCopy(node.value);

            try {
                const write = globalThis.navigator?.clipboard?.writeText;
                if (typeof write === "function") {
                    void Promise.resolve(write.call(globalThis.navigator.clipboard, text))
                        .then(() => markCopied(text))
                        .catch(() => {
                            // Do not falsely mark copied when clipboard write fails.
                        });
                    return;
                }
            } catch {
                return;
            }

            // Clipboard API unavailable (e.g. non-secure context / minimal env).
            markCopied(text);
        },
        [copyTarget, markCopied, node.path, node.value]
    );

    const stopKeyPropagation = useCallback((event: React.KeyboardEvent<HTMLButtonElement>) => {
        if (event.key === "Enter" || event.key === " ") {
            event.stopPropagation();
        }
    }, []);

    const stopPointerPropagation = useCallback((event: React.PointerEvent<HTMLButtonElement>) => {
        event.stopPropagation();
    }, []);

    const label = copied
        ? "Copied"
        : copyTarget === "path"
          ? `Copy path ${node.path}`
          : `Copy value for ${node.keyName}`;

    return (
        <CopyButtonSlot
            aria-label={label}
            data-copied={dataAttr(copied)}
            data-slot="copyButton"
            onClick={handleCopy}
            onKeyDown={stopKeyPropagation}
            onPointerDown={stopPointerPropagation}
            title={label}
            type="button"
        >
            {copied ? <CheckIcon /> : <CopyIcon />}
        </CopyButtonSlot>
    );
}

function getTypeTag(node: JsonTreeNode): string | null {
    if (node.kind === "date") return "Date";
    if (node.kind === "regexp") return "RegExp";
    if (node.kind === "bigint") return "BigInt";
    if (node.kind === "symbol") return "Symbol";
    if (node.kind === "function") return "Function";
    if (node.kind === "map") return "Map";
    if (node.kind === "set") return "Set";
    return null;
}

function renderKeyLabel(node: JsonTreeNode, quotesOnKeys: boolean) {
    if (node.isRoot) {
        return (
            <>
                <Key data-root="">{node.keyName}</Key>
                <Punctuation>: </Punctuation>
            </>
        );
    }

    if (node.isIndex) {
        return (
            <>
                <Key data-index="">{node.keyName}</Key>
                <Punctuation>: </Punctuation>
            </>
        );
    }

    return (
        <>
            <Key>{quotesOnKeys ? `"${node.keyName}"` : node.keyName}</Key>
            <Punctuation>: </Punctuation>
        </>
    );
}

function JsonTreeBranch({
    node,
    options
}: {
    node: JsonTreeNode;
    options: RenderNodeOptions;
}) {
    const typeTag = options.showTypes ? getTypeTag(node) : null;

    return (
        <ItemSlot
            branch={node.isBranch ? true : undefined}
            label={node.keyName}
            value={node.id}
        >
            <RowSlot>
                {(state) => (
                    <>
                        {node.isBranch ? (
                            <IndicatorSlot>
                                <ChevronRightIcon />
                            </IndicatorSlot>
                        ) : (
                            <SpacerSlot aria-hidden="true" />
                        )}
                        {renderKeyLabel(node, options.quotesOnKeys)}
                        {node.isBranch ? (
                            state.expanded ? (
                                <Punctuation>{node.openBrace}</Punctuation>
                            ) : (
                                <Preview>{node.preview}</Preview>
                            )
                        ) : node.kind === "object" || node.kind === "array" || node.kind === "map" || node.kind === "set" ? (
                            <Preview>{node.preview}</Preview>
                        ) : node.kind === "string" ? (
                            <Value data-kind={node.kind}>
                                <Punctuation>&quot;</Punctuation>
                                {node.displayValue}
                                <Punctuation>&quot;</Punctuation>
                            </Value>
                        ) : (
                            <Value data-kind={node.kind}>{node.displayValue}</Value>
                        )}
                        {typeTag ? <TypeTagSlot>{typeTag}</TypeTagSlot> : null}
                        {options.showCopy ? (
                            <CopyButton
                                copyTarget={options.copyTarget}
                                node={node}
                                onCopy={options.onCopy}
                            />
                        ) : null}
                    </>
                )}
            </RowSlot>
            {node.isBranch ? (
                <GroupSlot>
                    <div data-slot="json-tree-group-inner">
                        {node.children.map((child) => (
                            <JsonTreeBranch
                                key={child.id}
                                node={child}
                                options={options}
                            />
                        ))}
                    </div>
                </GroupSlot>
            ) : null}
        </ItemSlot>
    );
}

function JsonTreeViewRoot(props: JsonTreeViewRootProps) {
    const {
        data,
        rootName = "root",
        showRoot = true,
        defaultExpandedDepth = 1,
        expanded,
        defaultExpanded,
        onExpandedChange,
        mode = "none",
        quotesOnKeys = false,
        showTypes = false,
        showCopy = true,
        copyTarget = "value",
        onCopy,
        maxStringLength,
        indent,
        controller,
        emptyText = "Empty",
        "aria-label": ariaLabel = "JSON tree viewer",
        "aria-labelledby": ariaLabelledBy,
        header,
        className,
        style,
        children,
        ...rest
    } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    const nodes = useMemo(
        () => buildJsonTree(data, { rootName, showRoot, maxStringLength }),
        [data, rootName, showRoot, maxStringLength]
    );

    const treeItems = useMemo(() => toTreeItemData(nodes), [nodes]);

    const initialExpanded = useMemo(
        () => defaultExpanded ?? getDefaultExpandedIds(nodes, defaultExpandedDepth),
        // Intentionally compute initial default only on first mount / explicit default change
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [defaultExpanded]
    );

    const mergedStyle = useMemo<CSSProperties | undefined>(() => {
        if (indent === undefined) {
            return style as CSSProperties | undefined;
        }
        const indentValue = typeof indent === "number" ? `${indent}px` : indent;
        return {
            ...(style as CSSProperties | undefined),
            "--json-tree-indent": indentValue
        } as CSSProperties;
    }, [indent, style]);

    const renderOptions = useMemo<RenderNodeOptions>(
        () => ({ quotesOnKeys, showTypes, showCopy, copyTarget, onCopy }),
        [quotesOnKeys, showTypes, showCopy, copyTarget, onCopy]
    );

    const handleExpandedChange = onExpandedChange as
        | ((
              expanded: string[],
              details: { reason: TreeExpandedChangeReason; cancel: () => void }
          ) => void)
        | undefined;

    return (
        <dreamy.div
            {...(domProps as HTMLDreamyProps<"div">)}
            className={cx(className as string | undefined, css(cssProps))}
            style={mergedStyle}
        >
            {header}
            {children ??
                (nodes.length === 0 ? (
                    <EmptySlot>{emptyText}</EmptySlot>
                ) : (
                    <TreeSlot
                        aria-label={ariaLabelledBy ? undefined : ariaLabel}
                        aria-labelledby={ariaLabelledBy}
                        controller={controller}
                        defaultExpanded={expanded === undefined ? initialExpanded : undefined}
                        expanded={expanded}
                        items={treeItems}
                        mode={mode}
                        onExpandedChange={handleExpandedChange}
                    >
                        {nodes.map((node) => (
                            <JsonTreeBranch
                                key={node.id}
                                node={node}
                                options={renderOptions}
                            />
                        ))}
                    </TreeSlot>
                ))}
        </dreamy.div>
    );
}

/**
 * JsonTreeView component — interactive, accessible JSON tree viewer powered by UI SDK Tree.
 *
 * @see Docs https://dreamy-ui.com/docs/components/json-tree-view
 */
export const Root: (props: JsonTreeViewRootProps) => React.JSX.Element = withProvider(
    JsonTreeViewRoot,
    "root"
) as (props: JsonTreeViewRootProps) => React.JSX.Element;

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

function CopyIcon() {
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
            <rect
                height="14"
                rx="2"
                width="14"
                x="8"
                y="8"
            />
            <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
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
            strokeWidth="2.5"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path d="M20 6 9 17l-5-5" />
        </svg>
    );
}
