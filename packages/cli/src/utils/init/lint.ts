import { existsSync, readFileSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { join, relative } from "node:path";
import * as p from "@clack/prompts";
import { type ParseError, applyEdits, modify, parse } from "jsonc-parser";
import { installCommand } from "../codegen-command";
import type { ResolvedDreamyConfig } from "../config";
import type { RegistryManifest } from "../schema";

export const PANDA_ESLINT_PLUGIN = "@pandacss/eslint-plugin";
export const PANDA_OXLINT_PLUGIN = "@pandacss/eslint-plugin/oxlint";

export const PANDA_OXLINT_RECOMMENDED_RULES: Record<string, string | [string, Record<string, unknown>]> = {
    "@pandacss/no-invalid-token-paths": "error",
    "@pandacss/no-invalid-nesting": "error",
    "@pandacss/no-dynamic-styling": "warn",
    "@pandacss/no-unsafe-token-fn-usage": "warn",
    "@pandacss/file-not-included": "error",
    "@pandacss/no-deprecated": "warn",
    "@pandacss/no-debug": "warn",
    "@pandacss/extraction-diagnostics": "warn",
    "@pandacss/prefer-token": ["warn", { categories: ["colors"] }]
};

const FORMAT_OPTIONS = {
    formattingOptions: {
        tabSize: 2,
        insertSpaces: true,
        eol: "\n"
    }
};

const OXLINT_CONFIG_FILES = [".oxlintrc.json", ".oxlintrc.jsonc"] as const;
const ESLINT_FLAT_CONFIG_FILES = [
    "eslint.config.mjs",
    "eslint.config.js",
    "eslint.config.mts",
    "eslint.config.ts",
    "eslint.config.cjs",
    "eslint.config.cts"
] as const;
const ESLINT_LEGACY_CONFIG_FILES = [
    ".eslintrc",
    ".eslintrc.json",
    ".eslintrc.js",
    ".eslintrc.cjs",
    ".eslintrc.yml",
    ".eslintrc.yaml"
] as const;

export type DetectedLinterType = "oxlint" | "eslint";

export interface LinterDetection {
    type: DetectedLinterType;
    configFile: string | null;
    isLegacyConfig?: boolean;
    isCommonJsConfig?: boolean;
}

export interface SetupPandaLintOptions {
    manifest?: RegistryManifest | null;
    skipInstall?: boolean;
    useDefaults?: boolean;
    silent?: boolean;
}

export interface SetupPandaLintResult {
    linter: DetectedLinterType | null;
    configUpdated: boolean;
    pluginInstalled: boolean;
}

function readPackageJsonDeps(cwd: string): Record<string, string> {
    const pkgPath = join(cwd, "package.json");
    if (!existsSync(pkgPath)) {
        return {};
    }
    try {
        const pkg = JSON.parse(readFileSync(pkgPath, "utf-8")) as {
            dependencies?: Record<string, string>;
            devDependencies?: Record<string, string>;
        };
        return {
            ...pkg.dependencies,
            ...pkg.devDependencies
        };
    } catch {
        return {};
    }
}

function isLegacyEslintRange(range: string | undefined): boolean {
    if (!range) {
        return false;
    }
    const branches = range.split("||").map((part) => part.trim()).filter(Boolean);
    if (branches.length === 0) {
        return false;
    }
    const versions = branches
        .map((branch) => branch.match(/\d+/))
        .filter((match): match is RegExpMatchArray => match !== null)
        .map((match) => Number.parseInt(match[0], 10));
    if (versions.length === 0) {
        return false;
    }
    return versions.every((major) => major < 9);
}

export function detectLinter(cwd: string): LinterDetection | null {
    const deps = readPackageJsonDeps(cwd);

    const oxlintConfig = OXLINT_CONFIG_FILES.find((file) => existsSync(join(cwd, file))) ?? null;
    if (oxlintConfig || "oxlint" in deps) {
        return {
            type: "oxlint",
            configFile: oxlintConfig
        };
    }

    const flatConfig = ESLINT_FLAT_CONFIG_FILES.find((file) => existsSync(join(cwd, file))) ?? null;
    if (flatConfig) {
        return {
            type: "eslint",
            configFile: flatConfig,
            isCommonJsConfig: flatConfig.endsWith(".cjs") || flatConfig.endsWith(".cts")
        };
    }

    const legacyConfig =
        ESLINT_LEGACY_CONFIG_FILES.find((file) => existsSync(join(cwd, file))) ?? null;
    if (legacyConfig) {
        return {
            type: "eslint",
            configFile: legacyConfig,
            isLegacyConfig: true
        };
    }

    if ("eslint" in deps) {
        return {
            type: "eslint",
            configFile: null,
            isLegacyConfig: isLegacyEslintRange(deps.eslint)
        };
    }

    return null;
}

function toPosixConfigPath(cwd: string, pandaConfigPath: string): string {
    const rel = relative(cwd, pandaConfigPath).replaceAll("\\", "/");
    return rel.startsWith(".") ? rel : `./${rel}`;
}

export function buildEslintConfigContent(pandaConfigPath: string): string {
    return `import panda from "${PANDA_ESLINT_PLUGIN}";

export default [
    await panda.configs.recommended({ configPath: "${pandaConfigPath}" })
];
`;
}

export function patchOxlintConfigContent(content: string): { content: string; changed: boolean } {
    const parseErrors: ParseError[] = [];
    const parsed = (parse(content, parseErrors, { allowTrailingComma: true }) ?? {}) as {
        jsPlugins?: string[];
        rules?: Record<string, unknown>;
    };
    if (parseErrors.length > 0) {
        throw new Error(`Invalid JSON/JSONC in oxlint config (${parseErrors.length} syntax error${parseErrors.length === 1 ? "" : "s"})`);
    }

    let updated = content;
    let changed = false;

    const currentPlugins = Array.isArray(parsed.jsPlugins) ? parsed.jsPlugins : [];
    if (!currentPlugins.includes(PANDA_OXLINT_PLUGIN)) {
        const nextPlugins = [...currentPlugins, PANDA_OXLINT_PLUGIN];
        const edits = modify(updated, ["jsPlugins"], nextPlugins, FORMAT_OPTIONS);
        if (edits.length > 0) {
            updated = applyEdits(updated, edits);
            changed = true;
        }
    }

    const existingRules = parsed.rules ?? {};
    for (const [ruleName, ruleValue] of Object.entries(PANDA_OXLINT_RECOMMENDED_RULES)) {
        if (!(ruleName in existingRules)) {
            const edits = modify(updated, ["rules", ruleName], ruleValue, FORMAT_OPTIONS);
            if (edits.length > 0) {
                updated = applyEdits(updated, edits);
                changed = true;
            }
        }
    }

    return { content: updated, changed };
}

export function patchEslintFlatConfigContent(
    content: string,
    pandaConfigPath: string
): { content: string; changed: boolean; supported: boolean } {
    if (content.includes(PANDA_ESLINT_PLUGIN)) {
        return { content, changed: false, supported: true };
    }

    const recommendedEntry = `await panda.configs.recommended({ configPath: "${pandaConfigPath}" })`;
    const patterns = [
        /export\s+default\s+\[/,
        /export\s+default\s+defineConfig\s*\(\s*\[/,
        /export\s+default\s+tseslint\.config\s*\(/
    ];

    let matched: RegExpMatchArray | null = null;
    for (const pattern of patterns) {
        const match = content.match(pattern);
        if (match && match.index !== undefined) {
            matched = match;
            break;
        }
    }

    // Handle Next.js 16+ flat config: `const eslintConfig = defineConfig([...]); export default eslintConfig;`
    if (!matched) {
        const namedDefineMatch = content.match(
            /const\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*=\s*defineConfig\s*\(\s*\[/
        );
        if (
            namedDefineMatch &&
            namedDefineMatch.index !== undefined &&
            new RegExp(`export\\s+default\\s+${namedDefineMatch[1]}\\b`).test(content)
        ) {
            matched = namedDefineMatch;
        }
    }

    if (!matched || matched.index === undefined) {
        return { content, changed: false, supported: false };
    }

    const insertAt = matched.index + matched[0].length;
    const afterMatch = content.slice(insertAt).trimStart();
    const isEmptyCall = afterMatch.startsWith("]") || afterMatch.startsWith(")");
    const entry = isEmptyCall ? `\n    ${recommendedEntry}\n` : `\n    ${recommendedEntry},`;

    const importLine = `import panda from "${PANDA_ESLINT_PLUGIN}";\n`;
    const patchedBody = `${content.slice(0, insertAt)}${entry}${content.slice(insertAt)}`;
    const shebangMatch = patchedBody.match(/^#![^\n]*\r?\n/);
    if (shebangMatch) {
        const shebang = shebangMatch[0];
        return {
            content: `${shebang}${importLine}${patchedBody.slice(shebang.length)}`,
            changed: true,
            supported: true
        };
    }
    return {
        content: `${importLine}${patchedBody}`,
        changed: true,
        supported: true
    };
}

function getManualEslintHint(pandaConfigPath: string): string {
    return (
        `💡 Add ${PANDA_ESLINT_PLUGIN} to your ESLint v9+ flat config (eslint.config.mjs):\n` +
        `   import panda from "${PANDA_ESLINT_PLUGIN}";\n` +
        `   export default [\n` +
        `       await panda.configs.recommended({ configPath: "${pandaConfigPath}" })\n` +
        `   ];`
    );
}

function getManualOxlintHint(): string {
    const sampleRules = JSON.stringify(
        {
            jsPlugins: [PANDA_OXLINT_PLUGIN],
            rules: PANDA_OXLINT_RECOMMENDED_RULES
        },
        null,
        2
    );
    return `💡 Add ${PANDA_OXLINT_PLUGIN} to your .oxlintrc.json:\n${sampleRules}`;
}

function pinLintSpec(manifest?: RegistryManifest | null): string {
    const range =
        manifest?.peerRequirements[PANDA_ESLINT_PLUGIN] ??
        manifest?.dependencies[PANDA_ESLINT_PLUGIN];
    return range ? `${PANDA_ESLINT_PLUGIN}@${range}` : PANDA_ESLINT_PLUGIN;
}

async function installLintPlugin(
    cwd: string,
    manifest: RegistryManifest | null | undefined,
    silent: boolean
): Promise<boolean> {
    const spec = pinLintSpec(manifest);
    if (silent) {
        try {
            await installCommand([spec], { cwd, isDev: true });
            return true;
        } catch {
            return false;
        }
    }

    const s = p.spinner();
    try {
        s.start(`Installing ${PANDA_ESLINT_PLUGIN}...`);
        await installCommand([spec], { cwd, isDev: true });
        s.stop(`✓ Installed ${PANDA_ESLINT_PLUGIN}`);
        return true;
    } catch (error) {
        s.stop(`✗ Failed to install ${PANDA_ESLINT_PLUGIN}`);
        p.log.warn(
            `${error instanceof Error ? error.message : String(error)}\n` +
                `   Install it manually as a dev dependency: ${PANDA_ESLINT_PLUGIN}`
        );
        return false;
    }
}

export async function setupPandaLint(
    cwd: string,
    config: ResolvedDreamyConfig,
    options: SetupPandaLintOptions = {}
): Promise<SetupPandaLintResult> {
    const silent = Boolean(options.silent);
    const detected = detectLinter(cwd);
    const pandaConfigRelPath = toPosixConfigPath(cwd, config.resolvedPaths.pandaConfig);

    if (detected?.type === "eslint" && detected.isLegacyConfig) {
        if (!silent) {
            p.log.warn(
                `⚠ ${PANDA_ESLINT_PLUGIN} requires ESLint v9+ flat config (found ${detected.configFile ?? "ESLint < 9"}).`
            );
            p.log.info(getManualEslintHint(pandaConfigRelPath));
        }
        return {
            linter: "eslint",
            configUpdated: false,
            pluginInstalled: false
        };
    }

    const deps = readPackageJsonDeps(cwd);
    if (detected?.type === "eslint" && isLegacyEslintRange(deps.eslint)) {
        if (!silent) {
            p.log.warn(
                `⚠ ${PANDA_ESLINT_PLUGIN} requires ESLint >= 9 (found "${deps.eslint}"). Upgrade ESLint to enable Panda CSS linting.`
            );
            p.log.info(getManualEslintHint(pandaConfigRelPath));
        }
        return {
            linter: "eslint",
            configUpdated: false,
            pluginInstalled: false
        };
    }

    const targetLinter: DetectedLinterType = detected?.type ?? "eslint";
    let pluginInstalled = false;

    if (!options.skipInstall) {
        pluginInstalled = await installLintPlugin(cwd, options.manifest, silent);
    }

    if (targetLinter === "oxlint") {
        const configFile = detected?.configFile ?? ".oxlintrc.json";
        const configPath = join(cwd, configFile);

        try {
            const raw = existsSync(configPath) ? readFileSync(configPath, "utf-8") : "{}\n";
            const { content, changed } = patchOxlintConfigContent(raw);
            if (changed) {
                await writeFile(configPath, content, "utf-8");
                if (!silent) {
                    p.log.success(
                        `✓ Configured ${configFile} with ${PANDA_OXLINT_PLUGIN} rules`
                    );
                }
            } else if (!silent) {
                p.log.info(`⊘ ${configFile} already configured with ${PANDA_OXLINT_PLUGIN}`);
            }
            return {
                linter: "oxlint",
                configUpdated: changed,
                pluginInstalled
            };
        } catch (error) {
            if (!silent) {
                p.log.warn(
                    `⚠ Could not update ${configFile}: ${error instanceof Error ? error.message : String(error)}`
                );
                p.log.info(getManualOxlintHint());
            }
            return {
                linter: "oxlint",
                configUpdated: false,
                pluginInstalled
            };
        }
    }

    if (detected?.isCommonJsConfig) {
        if (!silent) {
            p.log.warn(
                `⚠ ${detected.configFile} uses CommonJS, which cannot use top-level await for ${PANDA_ESLINT_PLUGIN}.`
            );
            p.log.info(getManualEslintHint(pandaConfigRelPath));
        }
        return {
            linter: "eslint",
            configUpdated: false,
            pluginInstalled
        };
    }

    const configFile = detected?.configFile ?? "eslint.config.mjs";
    const configPath = join(cwd, configFile);

    if (!existsSync(configPath)) {
        try {
            await writeFile(configPath, buildEslintConfigContent(pandaConfigRelPath), "utf-8");
            if (!silent) {
                p.log.success(`✓ Created ${configFile} with ${PANDA_ESLINT_PLUGIN}`);
            }
            return {
                linter: "eslint",
                configUpdated: true,
                pluginInstalled
            };
        } catch (error) {
            if (!silent) {
                p.log.warn(
                    `⚠ Could not create ${configFile}: ${error instanceof Error ? error.message : String(error)}`
                );
                p.log.info(getManualEslintHint(pandaConfigRelPath));
            }
            return {
                linter: "eslint",
                configUpdated: false,
                pluginInstalled
            };
        }
    }

    try {
        const raw = readFileSync(configPath, "utf-8");
        const { content, changed, supported } = patchEslintFlatConfigContent(
            raw,
            pandaConfigRelPath
        );

        if (!supported) {
            if (!silent) {
                p.log.warn(
                    `⚠ Could not safely auto-update ${configFile} (custom export pattern).`
                );
                p.log.info(getManualEslintHint(pandaConfigRelPath));
            }
            return {
                linter: "eslint",
                configUpdated: false,
                pluginInstalled
            };
        }

        if (changed) {
            await writeFile(configPath, content, "utf-8");
            if (!silent) {
                p.log.success(`✓ Updated ${configFile} with ${PANDA_ESLINT_PLUGIN}`);
            }
        } else if (!silent) {
            p.log.info(`⊘ ${configFile} already configured with ${PANDA_ESLINT_PLUGIN}`);
        }

        return {
            linter: "eslint",
            configUpdated: changed,
            pluginInstalled
        };
    } catch (error) {
        if (!silent) {
            p.log.warn(
                `⚠ Could not update ${configFile}: ${error instanceof Error ? error.message : String(error)}`
            );
            p.log.info(getManualEslintHint(pandaConfigRelPath));
        }
        return {
            linter: "eslint",
            configUpdated: false,
            pluginInstalled
        };
    }
}
