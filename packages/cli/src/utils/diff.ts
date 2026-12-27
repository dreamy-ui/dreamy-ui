import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createPatch } from "diff";
import { globbySync } from "globby";
import picocolors from "picocolors";
import { convertTsxToJsx } from "./convert-tsx-to-jsx";

export interface ComponentDiff {
    id: string;
    hasChanges: boolean;
    type: "component" | "recipe" | "pattern";
    localPath: string;
}

export interface TransformRegistryContentOptions {
    type: "component" | "recipe" | "pattern";
    jsx: boolean;
    styledSystemAlias?: string;
}

/**
 * Apply the same import and JSX transformations used by `dreamy add`
 * so diffing and conflict detection never report false positives.
 */
export function transformRegistryContent(
    content: string,
    opts: TransformRegistryContentOptions
): string {
    let transformed = content;

    if (opts.type === "component") {
        transformed = transformed.replace(/compositions\/ui/g, ".");
        const alias = opts.styledSystemAlias?.replace(/\/+$/, "");
        if (alias && alias !== "styled-system") {
            transformed = transformed.replace(
                /(from\s+["'])styled-system(\/[^"']*)?(["'])/g,
                (_, prefix: string, subpath: string | undefined, suffix: string) =>
                    `${prefix}${alias}${subpath ?? ""}${suffix}`
            );
        }
    } else if (opts.type === "recipe") {
        transformed = transformed.replace(/from "@\/recipes\//g, 'from "./');
    } else if (opts.type === "pattern") {
        transformed = transformed.replace(/from "@\/patterns\//g, 'from "./');
    }

    if (opts.jsx) {
        transformed = convertTsxToJsx(transformed);
    }

    return transformed;
}

/**
 * Scan a directory for component files and return their IDs.
 */
export function scanLocalComponents(dir: string, jsx: boolean): string[] {
    if (!existsSync(dir)) {
        return [];
    }

    const patterns = jsx ? ["*.jsx", "*.js", "!index.*"] : ["*.tsx", "*.ts", "!index.*", "!*.d.ts"];
    const files = globbySync(patterns, {
        cwd: dir,
        absolute: false
    });

    return files.map((file) => file.replace(/\.(tsx|ts|jsx|js)$/, ""));
}

/**
 * Scan a directory for recipe/pattern files and return their IDs.
 */
export function scanLocalFiles(dir: string, jsx: boolean): Array<{ id: string; path: string }> {
    if (!existsSync(dir)) {
        return [];
    }

    const pattern = jsx ? "*.js" : "*.ts";
    const files = globbySync([pattern, "!index.*"], {
        cwd: dir,
        absolute: false
    });

    return files.map((file) => ({
        id: file.replace(/\.(ts|js)$/, ""),
        path: join(dir, file)
    }));
}

function normalizeLineEndings(value: string): string {
    return value.replace(/\r\n/g, "\n").trimEnd();
}

/**
 * Compare local file content with transformed registry content.
 * Returns true when meaningful differences exist.
 */
export function compareContent(
    localPath: string,
    registryContent: string,
    opts?: TransformRegistryContentOptions
): boolean {
    if (!existsSync(localPath)) {
        return false;
    }

    const localContent = readFileSync(localPath, "utf-8");
    const expectedRegistryContent = opts
        ? transformRegistryContent(registryContent, opts)
        : registryContent;

    return normalizeLineEndings(localContent) !== normalizeLineEndings(expectedRegistryContent);
}

/**
 * Get the actual file content for comparison.
 */
export function getLocalContent(localPath: string): string | null {
    if (!existsSync(localPath)) {
        return null;
    }
    return readFileSync(localPath, "utf-8");
}

/**
 * Generate a standard unified diff patch between local and registry content.
 */
export function generateDiff(
    oldContent: string,
    newContent: string,
    filename: string,
    opts?: TransformRegistryContentOptions
): string {
    const normalizedOld = `${normalizeLineEndings(oldContent)}\n`;
    const transformedNew = opts ? transformRegistryContent(newContent, opts) : newContent;
    const normalizedNew = `${normalizeLineEndings(transformedNew)}\n`;

    const patch = createPatch(filename, normalizedOld, normalizedNew, "local", "registry", {
        context: 3
    });

    // Drop the leading `Index:` and `===...` lines for cleaner terminal display
    const lines = patch.split("\n");
    const startIdx = lines.findIndex((line) => line.startsWith("--- "));
    return (startIdx >= 0 ? lines.slice(startIdx) : lines).join("\n").trimEnd();
}

export function colorizeDiff(diffText: string): string {
    return diffText
        .split("\n")
        .map((line) => {
            if (line.startsWith("+++") || line.startsWith("---")) {
                return picocolors.bold(line);
            }
            if (line.startsWith("+")) {
                return picocolors.green(line);
            }
            if (line.startsWith("-")) {
                return picocolors.red(line);
            }
            if (line.startsWith("@@")) {
                return picocolors.cyan(line);
            }
            return line;
        })
        .join("\n");
}
