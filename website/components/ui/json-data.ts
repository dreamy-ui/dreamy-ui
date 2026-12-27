import type { TreeItemData } from "@ui-sdk/react/tree";

export type JsonNodeKind =
    | "object"
    | "array"
    | "string"
    | "number"
    | "boolean"
    | "null"
    | "undefined"
    | "date"
    | "regexp"
    | "map"
    | "set"
    | "bigint"
    | "symbol"
    | "function"
    | "circular";

export interface JsonTreeNode {
    /** Stable path-based unique identifier for the tree item. */
    id: string;
    /** Display key or index label for this node. */
    keyName: string;
    /** Whether this node represents a root wrapper rather than a property/entry. */
    isRoot: boolean;
    /** Whether this node is an array/set element index. */
    isIndex: boolean;
    /** JSONPath-style path from root (e.g. `$.user.roles[0]`). */
    path: string;
    /** Classified value kind for syntax coloring and formatting. */
    kind: JsonNodeKind;
    /** Original runtime value. */
    value: unknown;
    /** Zero-based depth relative to the rendered top level. */
    depth: number;
    /** True when the node has expandable child entries. */
    isBranch: boolean;
    /** Number of immediate child entries. */
    childCount: number;
    /** Compact collapsed summary (e.g. `{ 3 keys }`, `[ 2 items ]`, `Map(1)`). */
    preview: string;
    /** Formatted leaf display string (truncated when `maxStringLength` applies). */
    displayValue: string;
    /** Opening bracket/delimiter for branch nodes. */
    openBrace: string;
    /** Closing bracket/delimiter for branch nodes. */
    closeBrace: string;
    /** Whether a string value was truncated for display. */
    truncated: boolean;
    /** Nested child nodes. */
    children: JsonTreeNode[];
}

export interface BuildJsonTreeOptions {
    rootName?: string;
    showRoot?: boolean;
    maxStringLength?: number;
    maxDepth?: number;
}

const IDENTIFIER_RE = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

function appendKeyPath(parentPath: string, key: string, isIndex: boolean): string {
    if (isIndex) {
        return `${parentPath}[${key}]`;
    }
    if (IDENTIFIER_RE.test(key)) {
        return `${parentPath}.${key}`;
    }
    return `${parentPath}[${JSON.stringify(key)}]`;
}

function formatMapKey(key: unknown): string {
    if (typeof key === "string") {
        return key;
    }
    if (typeof key === "bigint") {
        return `${key.toString()}n`;
    }
    if (key === null || key === undefined || typeof key === "number" || typeof key === "boolean") {
        return String(key);
    }
    if (key instanceof Date) {
        return Number.isNaN(key.getTime()) ? "Invalid Date" : key.toISOString();
    }
    if (typeof key === "symbol") {
        return key.toString();
    }
    try {
        return JSON.stringify(key) ?? String(key);
    } catch {
        return Object.prototype.toString.call(key);
    }
}

function buildNode(
    value: unknown,
    keyName: string,
    path: string,
    depth: number,
    ancestors: Set<object>,
    options: { maxStringLength?: number; maxDepth: number; isRoot?: boolean; isIndex?: boolean }
): JsonTreeNode {
    const isRoot = options.isRoot ?? false;
    const isIndex = options.isIndex ?? false;
    const maxStringLength = options.maxStringLength;
    const maxDepth = options.maxDepth;

    const base: JsonTreeNode = {
        id: path,
        keyName,
        isRoot,
        isIndex,
        path,
        kind: "null",
        value,
        depth,
        isBranch: false,
        childCount: 0,
        preview: "",
        displayValue: "",
        openBrace: "",
        closeBrace: "",
        truncated: false,
        children: []
    };

    if (value === null) {
        return { ...base, kind: "null", displayValue: "null" };
    }

    if (value === undefined) {
        return { ...base, kind: "undefined", displayValue: "undefined" };
    }

    const type = typeof value;

    if (type === "boolean") {
        return { ...base, kind: "boolean", displayValue: value ? "true" : "false" };
    }

    if (type === "number") {
        const displayValue = Object.is(value, -0) ? "-0" : String(value);
        return { ...base, kind: "number", displayValue };
    }

    if (type === "bigint") {
        return { ...base, kind: "bigint", displayValue: `${(value as bigint).toString()}n` };
    }

    if (type === "string") {
        const raw = value as string;
        if (maxStringLength !== undefined && maxStringLength > 0 && raw.length > maxStringLength) {
            return {
                ...base,
                kind: "string",
                displayValue: `${raw.slice(0, maxStringLength)}…`,
                truncated: true
            };
        }
        return { ...base, kind: "string", displayValue: raw };
    }

    if (type === "symbol") {
        return { ...base, kind: "symbol", displayValue: (value as symbol).toString() };
    }

    if (type === "function") {
        const fnName = (value as { name?: string }).name || "anonymous";
        return { ...base, kind: "function", displayValue: `[Function: ${fnName}]` };
    }

    if (value instanceof Date) {
        const iso = Number.isNaN(value.getTime()) ? "Invalid Date" : value.toISOString();
        return { ...base, kind: "date", displayValue: iso };
    }

    if (value instanceof RegExp) {
        return { ...base, kind: "regexp", displayValue: value.toString() };
    }

    const obj = value as object;
    if (ancestors.has(obj)) {
        return { ...base, kind: "circular", displayValue: "[Circular]" };
    }

    if (depth >= maxDepth) {
        return {
            ...base,
            kind: Array.isArray(value)
                ? "array"
                : value instanceof Map
                  ? "map"
                  : value instanceof Set
                    ? "set"
                    : "object",
            displayValue: "[Max Depth]",
            preview: "[Max Depth]"
        };
    }

    ancestors.add(obj);
    try {
        if (Array.isArray(value)) {
            const count = value.length;
            const children = value.map((item, idx) =>
                buildNode(item, String(idx), appendKeyPath(path, String(idx), true), depth + 1, ancestors, {
                    maxStringLength,
                    maxDepth,
                    isIndex: true
                })
            );
            return {
                ...base,
                kind: "array",
                isBranch: count > 0,
                childCount: count,
                openBrace: "[",
                closeBrace: "]",
                preview: count === 0 ? "[]" : `[ ${count} ${count === 1 ? "item" : "items"} ]`,
                children
            };
        }

        if (value instanceof Map) {
            const entries = Array.from(value.entries());
            const count = entries.length;
            const children = entries.map(([entryKey, entryValue], idx) => {
                const label = formatMapKey(entryKey);
                const childPath = `${path}.get(${JSON.stringify(`${label}:${idx}`)})`;
                return buildNode(entryValue, label, childPath, depth + 1, ancestors, {
                    maxStringLength,
                    maxDepth
                });
            });
            return {
                ...base,
                kind: "map",
                isBranch: count > 0,
                childCount: count,
                openBrace: "Map {",
                closeBrace: "}",
                preview: `Map(${count})`,
                children
            };
        }

        if (value instanceof Set) {
            const entries = Array.from(value.values());
            const count = entries.length;
            const children = entries.map((item, idx) =>
                buildNode(item, String(idx), appendKeyPath(path, String(idx), true), depth + 1, ancestors, {
                    maxStringLength,
                    maxDepth,
                    isIndex: true
                })
            );
            return {
                ...base,
                kind: "set",
                isBranch: count > 0,
                childCount: count,
                openBrace: "Set {",
                closeBrace: "}",
                preview: `Set(${count})`,
                children
            };
        }

        let keys: string[] = [];
        try {
            keys = Object.keys(obj);
        } catch {
            return { ...base, kind: "object", displayValue: "[Unreadable Object]" };
        }

        const record = obj as Record<string, unknown>;
        const count = keys.length;
        const children = keys.map((key) => {
            let childValue: unknown;
            try {
                childValue = record[key];
            } catch {
                childValue = "[Throws]";
            }
            return buildNode(childValue, key, appendKeyPath(path, key, false), depth + 1, ancestors, {
                maxStringLength,
                maxDepth
            });
        });

        return {
            ...base,
            kind: "object",
            isBranch: count > 0,
            childCount: count,
            openBrace: "{",
            closeBrace: "}",
            preview: count === 0 ? "{}" : `{ ${count} ${count === 1 ? "key" : "keys"} }`,
            children
        };
    } finally {
        ancestors.delete(obj);
    }
}

const DEFAULT_MAX_DEPTH = 64;

/**
 * Converts any runtime JavaScript/JSON value into a safe, cycle-aware tree structure.
 */
export function buildJsonTree(data: unknown, options: BuildJsonTreeOptions = {}): JsonTreeNode[] {
    const {
        rootName = "root",
        showRoot = true,
        maxStringLength,
        maxDepth = DEFAULT_MAX_DEPTH
    } = options;
    const rootNode = buildNode(data, rootName, "$", 0, new Set<object>(), {
        maxStringLength,
        maxDepth,
        isRoot: true
    });

    if (showRoot) {
        return [rootNode];
    }

    if (
        rootNode.kind === "object" ||
        rootNode.kind === "array" ||
        rootNode.kind === "map" ||
        rootNode.kind === "set"
    ) {
        if (rootNode.childCount === 0) {
            return [];
        }
        return rootNode.children.map(function shiftDepth(node): JsonTreeNode {
            return {
                ...node,
                depth: Math.max(0, node.depth - 1),
                children: node.children.map(shiftDepth)
            };
        });
    }

    return [rootNode];
}

/**
 * Returns IDs of all expandable branch nodes whose depth is strictly less than `maxDepth`.
 */
export function getDefaultExpandedIds(nodes: JsonTreeNode[], maxDepth: number): string[] {
    if (maxDepth <= 0) {
        return [];
    }

    const ids: string[] = [];

    function visit(list: JsonTreeNode[]) {
        for (const node of list) {
            if (node.isBranch && node.depth < maxDepth) {
                ids.push(node.id);
                visit(node.children);
            }
        }
    }

    visit(nodes);
    return ids;
}

/**
 * Converts `JsonTreeNode[]` to UI SDK `TreeItemData[]` so full hierarchy metadata
 * (counts, keyboard navigation, controllers) is known even when branches are collapsed.
 */
export function toTreeItemData(nodes: JsonTreeNode[]): TreeItemData[] {
    return nodes.map((node) => ({
        value: node.id,
        label: node.keyName,
        children: node.isBranch ? toTreeItemData(node.children) : undefined
    }));
}

function serializeForCopy(value: unknown, ancestors: Set<object>, depth: number): unknown {
    if (value === null || typeof value === "boolean") {
        return value;
    }
    if (typeof value === "number") {
        return Number.isFinite(value) ? value : String(value);
    }
    if (typeof value === "string") {
        return value;
    }
    if (typeof value === "bigint") {
        return `${value.toString()}n`;
    }
    if (typeof value === "symbol") {
        return value.toString();
    }
    if (typeof value === "function") {
        return `[Function: ${value.name || "anonymous"}]`;
    }
    if (value instanceof Date) {
        return Number.isNaN(value.getTime()) ? "Invalid Date" : value.toISOString();
    }
    if (value instanceof RegExp) {
        return value.toString();
    }
    if (typeof value !== "object") {
        return String(value);
    }
    if (ancestors.has(value)) {
        return "[Circular]";
    }
    if (depth >= DEFAULT_MAX_DEPTH) {
        return "[Max Depth]";
    }

    ancestors.add(value);
    try {
        if (Array.isArray(value)) {
            return value.map((item) =>
                item === undefined ? null : serializeForCopy(item, ancestors, depth + 1)
            );
        }
        if (value instanceof Map) {
            const entries: Record<string, unknown> = Object.create(null);
            for (const [k, v] of value.entries()) {
                entries[formatMapKey(k)] = serializeForCopy(v, ancestors, depth + 1);
            }
            return entries;
        }
        if (value instanceof Set) {
            return Array.from(value.values(), (item) =>
                item === undefined ? null : serializeForCopy(item, ancestors, depth + 1)
            );
        }
        const out: Record<string, unknown> = {};
        let keys: string[] = [];
        try {
            keys = Object.keys(value);
        } catch {
            return "[Unreadable Object]";
        }
        const record = value as Record<string, unknown>;
        for (const key of keys) {
            let propVal: unknown;
            try {
                propVal = record[key];
            } catch {
                out[key] = "[Throws]";
                continue;
            }
            if (propVal === undefined) {
                continue;
            }
            out[key] = serializeForCopy(propVal, ancestors, depth + 1);
        }
        return out;
    } finally {
        ancestors.delete(value);
    }
}

/**
 * Safely serializes a JSON tree node's value for clipboard copy.
 */
export function formatValueForCopy(value: unknown): string {
    if (typeof value === "string") {
        return value;
    }
    if (value === undefined) {
        return "undefined";
    }
    if (typeof value === "bigint") {
        return `${value.toString()}n`;
    }
    if (typeof value === "symbol") {
        return value.toString();
    }
    if (typeof value === "function") {
        return value.toString();
    }
    if (value instanceof Date) {
        return Number.isNaN(value.getTime()) ? "Invalid Date" : value.toISOString();
    }
    if (value instanceof RegExp) {
        return value.toString();
    }

    try {
        return JSON.stringify(serializeForCopy(value, new Set<object>(), 0), null, 2) ?? String(value);
    } catch {
        return String(value);
    }
}
