interface HastNode {
    type: string;
    tagName?: string;
    value?: string;
    properties?: Record<string, unknown>;
    children?: HastNode[];
}

const VOID_ELEMENTS = new Set([
    "area",
    "base",
    "br",
    "col",
    "embed",
    "hr",
    "img",
    "input",
    "link",
    "meta",
    "param",
    "source",
    "track",
    "wbr"
]);

const ATTR_NAME_MAP: Record<string, string> = {
    className: "class",
    htmlFor: "for",
    tabIndex: "tabindex"
};

function escapeHtml(value: string): string {
    return value
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;");
}

function escapeAttr(value: string): string {
    return escapeHtml(value).replaceAll('"', "&quot;");
}

function toKebabCase(name: string): string {
    return name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
}

function serializeAttrName(name: string): string {
    if (name in ATTR_NAME_MAP) return ATTR_NAME_MAP[name];
    if (name.startsWith("data") && name.length > 4 && /[A-Z]/.test(name[4])) {
        return `data-${toKebabCase(name.slice(4))}`;
    }
    if (name.startsWith("aria") && name.length > 4 && /[A-Z]/.test(name[4])) {
        return `aria-${toKebabCase(name.slice(4))}`;
    }
    return name;
}

function serializeStyle(style: unknown): string {
    if (typeof style === "string") return style;
    if (!style || typeof style !== "object") return "";
    const parts: string[] = [];
    for (const [key, val] of Object.entries(style as Record<string, unknown>)) {
        if (val == null || val === "") continue;
        const prop = key.startsWith("--") ? key : toKebabCase(key);
        parts.push(`${prop}:${String(val)}`);
    }
    return parts.join(";");
}

function serializeAttributes(properties?: Record<string, unknown>): string {
    if (!properties) return "";
    let out = "";
    for (const [rawKey, value] of Object.entries(properties)) {
        if (value == null || value === false) continue;
        const key = serializeAttrName(rawKey);
        if (key === "style") {
            const styleStr = serializeStyle(value);
            if (styleStr) out += ` style="${escapeAttr(styleStr)}"`;
            continue;
        }
        if (value === true) {
            out += ` ${key}=""`;
            continue;
        }
        if (Array.isArray(value)) {
            out += ` ${key}="${escapeAttr(value.join(" "))}"`;
            continue;
        }
        out += ` ${key}="${escapeAttr(String(value))}"`;
    }
    return out;
}

function hastToHtml(node: HastNode): string {
    if (node.type === "text") {
        return escapeHtml(node.value ?? "");
    }
    if (node.type === "raw") {
        return node.value ?? "";
    }
    if (node.type === "root") {
        return (node.children ?? []).map(hastToHtml).join("");
    }
    if (node.type !== "element" || !node.tagName) {
        return "";
    }
    const attrs = serializeAttributes(node.properties);
    if (VOID_ELEMENTS.has(node.tagName)) {
        return `<${node.tagName}${attrs}>`;
    }
    const inner = (node.children ?? []).map(hastToHtml).join("");
    return `<${node.tagName}${attrs}>${inner}</${node.tagName}>`;
}

function getHastText(node: HastNode): string {
    if (node.type === "text") return node.value ?? "";
    if (!node.children) return "";
    return node.children.map(getHastText).join("");
}

function hasProperty(props: Record<string, unknown> | undefined, camel: string, kebab: string) {
    return Boolean(props && (camel in props || kebab in props));
}

function getStringProperty(
    props: Record<string, unknown> | undefined,
    camel: string,
    kebab: string
): string {
    if (!props) return "";
    const val = props[camel] ?? props[kebab];
    return typeof val === "string" ? val : "";
}

function visitTree(node: HastNode) {
    if (!node || !Array.isArray(node.children)) return;

    for (const child of node.children) {
        if (
            child.type === "element" &&
            child.tagName === "figure" &&
            hasProperty(child.properties, "dataRehypePrettyCodeFigure", "data-rehype-pretty-code-figure")
        ) {
            let title = "";
            let language = "";
            const bodyChildren: HastNode[] = [];

            for (const part of child.children ?? []) {
                if (
                    part.type === "element" &&
                    hasProperty(
                        part.properties,
                        "dataRehypePrettyCodeTitle",
                        "data-rehype-pretty-code-title"
                    )
                ) {
                    title = getHastText(part).trim();
                    const lang = getStringProperty(part.properties, "dataLanguage", "data-language");
                    if (lang) language = lang;
                    continue;
                }
                if (part.type === "element" && !language) {
                    const lang = getStringProperty(part.properties, "dataLanguage", "data-language");
                    if (lang) language = lang;
                }
                bodyChildren.push(part);
            }

            const html = bodyChildren.map(hastToHtml).join("");
            const nextProps: Record<string, unknown> = {
                "data-rehype-pretty-code-figure": "",
                "data-code-html": html
            };
            if (language) nextProps["data-language"] = language;
            if (title) nextProps["data-title"] = title;

            child.properties = nextProps;
            child.children = [];
            continue;
        }

        if (
            child.type === "element" &&
            child.tagName === "span" &&
            hasProperty(child.properties, "dataRehypePrettyCodeFigure", "data-rehype-pretty-code-figure")
        ) {
            // Inline code gets forced to a single monochrome fg/80 color in panda.config.ts,
            // so strip the wrapper/line/token spans down to one plain <code> node.
            const text = getHastText(child);
            child.tagName = "code";
            child.properties = { "data-inline-code": "" };
            child.children = [{ type: "text", value: text }];
            continue;
        }

        visitTree(child);
    }
}

/**
 * Collapses rehype-pretty-code `<figure>` blocks into a single element with a
 * serialized HTML string (`data-code-html`) so MDX doesn't emit thousands of
 * React `<span>` JSX calls for static syntax highlighting tokens.
 */
export function rehypeStaticCodeBlocks() {
    return function transformer(tree: HastNode) {
        visitTree(tree);
    };
}
