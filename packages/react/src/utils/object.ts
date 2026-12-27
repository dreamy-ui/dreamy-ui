export function copyObjectWithoutKeys<T extends Record<any, any>, K extends keyof T>(
    obj: T,
    keys: K[]
): Omit<T, K> {
    const newObj = { ...obj };
    for (const key of keys) {
        delete newObj[key];
    }
    return newObj;
}

export function isObject(value: any): value is Record<string, any> {
    const type = typeof value;
    return value != null && (type === "object" || type === "function") && !Array.isArray(value);
}

function serializeValue(value: unknown, ancestors: Set<object>): unknown {
    if (typeof value === "bigint") {
        return `${value.toString()}n`;
    }
    if (value === null || typeof value !== "object") {
        return value;
    }
    if (ancestors.has(value)) {
        return "[Circular]";
    }
    ancestors.add(value);
    try {
        if (typeof (value as { toJSON?: () => unknown }).toJSON === "function") {
            return serializeValue((value as { toJSON: () => unknown }).toJSON(), ancestors);
        }
        if (Array.isArray(value)) {
            return value.map((item) => serializeValue(item, ancestors));
        }
        const out: Record<string, unknown> = {};
        for (const key of Object.keys(value as Record<string, unknown>)) {
            out[key] = serializeValue((value as Record<string, unknown>)[key], ancestors);
        }
        return out;
    } finally {
        ancestors.delete(value);
    }
}

function safeStringify(value: unknown): string {
    try {
        return JSON.stringify(serializeValue(value, new Set<object>()));
    } catch {
        return String(value);
    }
}

export function objectToDeps(obj: Record<string, any>) {
    return Object.entries(obj).map(([key, value]) => `${key}:${safeStringify(value)}`);
}
