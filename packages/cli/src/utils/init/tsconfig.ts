import { existsSync, readFileSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import * as p from "@clack/prompts";
import { type ParseError, applyEdits, modify, parse } from "jsonc-parser";
import type { ResolvedDreamyConfig } from "../config";

export interface PatchTsConfigOptions {
    componentsPath: string;
    uiAlias: string;
    styledSystemAlias: string;
    componentsBarrel: boolean;
    addStyledSystemInclude?: boolean;
    addUiAlias?: boolean;
}

const FORMAT_OPTIONS = {
    formattingOptions: {
        tabSize: 2,
        insertSpaces: true,
        eol: "\n"
    }
};

function normalizeRelativeTarget(pathValue: string): string {
    const posix = pathValue.replaceAll("\\", "/").replace(/^\.?\//, "").replace(/\/+$/, "");
    return `./${posix}`;
}

/**
 * Patch tsconfig.json content using jsonc-parser so comments and formatting are preserved.
 */
export function patchTsConfigContent(
    content: string,
    opts: PatchTsConfigOptions
): { content: string; changed: boolean } {
    const parseErrors: ParseError[] = [];
    const parsed = (parse(content, parseErrors, { allowTrailingComma: true }) ?? {}) as {
        include?: string[];
        compilerOptions?: {
            paths?: Record<string, string[]>;
        };
    };
    if (parseErrors.length > 0) {
        throw new Error(
            `Invalid JSON/JSONC in tsconfig.json (${parseErrors.length} syntax error${parseErrors.length === 1 ? "" : "s"})`
        );
    }

    let updated = content;
    let changed = false;

    const addStyledSystemInclude = opts.addStyledSystemInclude ?? true;
    const addUiAlias = opts.addUiAlias ?? true;

    if (addStyledSystemInclude) {
        const currentInclude = Array.isArray(parsed.include) ? parsed.include : null;
        const hasStyledSystem = currentInclude?.some((entry) => entry.includes("styled-system"));
        if (!hasStyledSystem) {
            const nextInclude = currentInclude
                ? [...currentInclude, "styled-system/**/*"]
                : ["styled-system/**/*"];
            const edits = modify(updated, ["include"], nextInclude, FORMAT_OPTIONS);
            if (edits.length > 0) {
                updated = applyEdits(updated, edits);
                changed = true;
            }
        }
    }

    const existingPaths = parsed.compilerOptions?.paths ?? {};
    const uiAliasKey = opts.uiAlias;
    const uiTarget = opts.componentsBarrel
        ? `${normalizeRelativeTarget(opts.componentsPath)}/index`
        : normalizeRelativeTarget(opts.componentsPath);

    if (addUiAlias && !(uiAliasKey in existingPaths)) {
        const edits = modify(
            updated,
            ["compilerOptions", "paths", uiAliasKey],
            [uiTarget],
            FORMAT_OPTIONS
        );
        if (edits.length > 0) {
            updated = applyEdits(updated, edits);
            changed = true;
        }
    }

    const styledSystemKey = `${opts.styledSystemAlias.replace(/\/+$/, "")}/*`;
    if (!(styledSystemKey in existingPaths)) {
        const edits = modify(
            updated,
            ["compilerOptions", "paths", styledSystemKey],
            ["./styled-system/*"],
            FORMAT_OPTIONS
        );
        if (edits.length > 0) {
            updated = applyEdits(updated, edits);
            changed = true;
        }
    }

    return { content: updated, changed };
}

export async function updateTsConfig(
    config: ResolvedDreamyConfig,
    options: { useDefaults?: boolean; silent?: boolean } = {}
): Promise<boolean> {
    const tsconfigPath = join(config.rootDir, "tsconfig.json");

    try {
        if (!existsSync(tsconfigPath)) {
            if (!options.silent) {
                p.log.info("⊘ No tsconfig.json found, skipping TypeScript configuration");
            }
            return true;
        }

        const content = readFileSync(tsconfigPath, "utf-8");
        const parseErrors: ParseError[] = [];
        const parsed = (parse(content, parseErrors, { allowTrailingComma: true }) ?? {}) as {
            include?: string[];
            compilerOptions?: { paths?: Record<string, string[]> };
        };
        if (parseErrors.length > 0) {
            throw new Error(
                `Invalid JSON/JSONC in tsconfig.json (${parseErrors.length} syntax error${parseErrors.length === 1 ? "" : "s"})`
            );
        }

        const hasStyledSystem =
            Array.isArray(parsed.include) &&
            parsed.include.some((entry) => entry.includes("styled-system"));
        const hasUiAlias = config.aliases.ui in (parsed.compilerOptions?.paths ?? {});

        let addStyledSystemInclude = !hasStyledSystem;
        if (addStyledSystemInclude && !options.useDefaults) {
            const shouldUpdate = await p.confirm({
                message: "Add styled-system to tsconfig.json include?",
                initialValue: true
            });
            if (p.isCancel(shouldUpdate) || !shouldUpdate) {
                addStyledSystemInclude = false;
                p.log.warn("⊘ Skipped adding styled-system to tsconfig.json include");
            }
        }

        let addUiAlias = !hasUiAlias;
        if (addUiAlias && !options.useDefaults) {
            const shouldAddUiPath = await p.confirm({
                message: `Add ${config.aliases.ui} path alias to tsconfig.json?`,
                initialValue: true
            });
            if (p.isCancel(shouldAddUiPath) || !shouldAddUiPath) {
                addUiAlias = false;
                p.log.warn(`⊘ Skipped ${config.aliases.ui} path alias`);
            }
        }

        const { content: updated, changed } = patchTsConfigContent(content, {
            componentsPath: config.paths.components,
            uiAlias: config.aliases.ui,
            styledSystemAlias: config.aliases.styledSystem,
            componentsBarrel: config.barrel.components,
            addStyledSystemInclude,
            addUiAlias
        });

        if (changed) {
            await writeFile(tsconfigPath, updated, "utf-8");
            if (!options.silent) {
                p.log.success(
                    `✓ Updated tsconfig.json with styled-system include and ${config.aliases.ui} path alias`
                );
            }
        } else if (!options.silent) {
            p.log.info("⊘ tsconfig.json already configured");
        }

        return true;
    } catch (error) {
        if (!options.silent) {
            p.log.error(
                `✗ Failed to update tsconfig.json: ${error instanceof Error ? error.message : String(error)}`
            );
            p.log.warn(
                `💡 Manually add "styled-system/**/*" to "include" and "${config.aliases.ui}" / "${config.aliases.styledSystem}/*" path aliases in tsconfig.json`
            );
        }
        return false;
    }
}
