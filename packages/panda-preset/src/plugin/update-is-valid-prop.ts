import fs from "node:fs/promises";
import path from "node:path";
import { detectJsxExtensions } from "./system";

/** Panda / Dreamy JSX shorthands and utilities missing from the generated `cssPropertySet`. */
const EXTRA_CSS_PROPS = [
    "w",
    "h",
    "minW",
    "maxW",
    "minH",
    "maxH",
    "boxSize",
    "p",
    "pt",
    "pr",
    "pb",
    "pl",
    "px",
    "py",
    "ps",
    "pe",
    "m",
    "mt",
    "mr",
    "mb",
    "ml",
    "mx",
    "my",
    "ms",
    "me",
    "bg",
    "bgColor",
    "rounded",
    "backdropBlur",
    "gradientFrom",
    "gradientTo",
    "textGradient",
    "borderWidth",
    "borderColor",
    "borderStyle",
    "divideX",
    "divideY",
    "divideWidth",
    "ring",
    "ringColor",
    "ringOffset",
    "ringWidth",
    "shadow",
    "shadowColor",
    "opacity",
    "zIndex",
    "top",
    "right",
    "bottom",
    "left",
    "insetX",
    "insetY",
    "objectFit",
    "objectPosition",
    "overflowX",
    "overflowY",
    "textDecoration",
    "listStyleType",
    "listStylePosition",
    "flexDir",
    "gridTemplateColumns",
    "gridTemplateRows",
    "gridColumn",
    "gridRow",
    "gap",
    "rowGap",
    "columnGap",
    "itemsCenter",
    "textCenter",
    "op"
];

export function extractInterfaceKeys(source: string, interfaceName: string): string[] {
    const headerRe = new RegExp(`(?:export\\s+)?interface\\s+${interfaceName}\\b`);
    const headerMatch = headerRe.exec(source);
    if (!headerMatch) return [];

    const braceStart = source.indexOf("{", headerMatch.index + headerMatch[0].length);
    if (braceStart === -1) return [];

    let depth = 0;
    let braceEnd = -1;
    for (let i = braceStart; i < source.length; i++) {
        const char = source[i];
        if (char === "{") depth++;
        else if (char === "}") {
            depth--;
            if (depth === 0) {
                braceEnd = i;
                break;
            }
        }
    }
    if (braceEnd === -1) return [];

    const body = source.slice(braceStart + 1, braceEnd);
    const keys: string[] = [];
    let nestedDepth = 0;
    const propRe = /^[ \t]*([A-Za-z_][\w]*)\?:/;

    for (const rawLine of body.split(/\r?\n/)) {
        // Split single-line members separated by `;` only at top-level nesting
        let segmentStart = 0;
        for (let j = 0; j <= rawLine.length; j++) {
            const isEnd = j === rawLine.length;
            const ch = rawLine[j];
            if (!isEnd && ch === "{") {
                if (nestedDepth === 0) {
                    const match = propRe.exec(rawLine.slice(segmentStart, j));
                    if (match) keys.push(match[1]);
                }
                nestedDepth++;
            } else if (!isEnd && ch === "}") {
                nestedDepth = Math.max(0, nestedDepth - 1);
                if (nestedDepth === 0) segmentStart = j + 1;
            } else if (isEnd || (ch === ";" && nestedDepth === 0)) {
                if (nestedDepth === 0) {
                    const match = propRe.exec(rawLine.slice(segmentStart, j));
                    if (match) keys.push(match[1]);
                }
                segmentStart = j + 1;
            }
        }
    }

    return keys;
}

async function readOptional(filePath: string): Promise<string> {
    try {
        return await fs.readFile(filePath, "utf8");
    } catch {
        return "";
    }
}

async function patchIsValidPropFile(validPropPath: string, keys: Set<string>) {
    let content = await fs.readFile(validPropPath, "utf8");

    if (content.includes("dreamyUiExtraProps")) {
        return;
    }

    const marker = "const cssPropertySelectorRe = /&|@/";
    const returnMarker =
        'return cssPropertySet.has(value) || value.startsWith("--") || cssPropertySelectorRe.test(value)';
    if (!content.includes(marker)) {
        throw new Error(`Could not find cssPropertySelectorRe marker in ${path.basename(validPropPath)}`);
    }
    if (!content.includes(returnMarker)) {
        throw new Error(`Could not find isCssProperty return marker in ${path.basename(validPropPath)}`);
    }

    const injection = `const dreamyUiExtraProps = new Set(${JSON.stringify([...keys].sort())})\n${marker}`;
    content = content.replace(marker, injection);
    content = content.replace(
        returnMarker,
        'return cssPropertySet.has(value) || dreamyUiExtraProps.has(value) || value.startsWith("--") || cssPropertySelectorRe.test(value)'
    );

    await fs.writeFile(validPropPath, content);
}

export async function updateIsValidProp(typesFolder: string, jsxFolder: string) {
    const [systemTypes, styleProps, propType, exts] = await Promise.all([
        readOptional(path.join(typesFolder, "system.d.ts")),
        readOptional(path.join(typesFolder, "style-props.d.ts")),
        readOptional(path.join(typesFolder, "prop-type.d.ts")),
        detectJsxExtensions(jsxFolder)
    ]);

    const keys = new Set([
        ...EXTRA_CSS_PROPS,
        ...extractInterfaceKeys(systemTypes, "SystemProperties"),
        ...extractInterfaceKeys(systemTypes, "LocalSystemProperties"),
        ...extractInterfaceKeys(styleProps, "SystemProperties"),
        ...extractInterfaceKeys(propType, "UtilityValues")
    ]);

    const targets: string[] = [];
    for (const ext of exts) {
        const candidate = path.join(jsxFolder, `is-valid-prop.${ext}`);
        try {
            await fs.access(candidate);
            targets.push(candidate);
        } catch {}
    }
    if (targets.length === 0) {
        targets.push(path.join(jsxFolder, "is-valid-prop.js"));
    }
    await Promise.all(targets.map((target) => patchIsValidPropFile(target, keys)));
}
