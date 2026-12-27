import { existsSync, readFileSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { lookItUpSync } from "look-it-up";
import { getProjectContext } from "./context";
import {
    DEFAULT_REGISTRY_URL,
    DREAMY_CONFIG_FILENAME,
    DREAMY_SCHEMA_URL,
    type DreamyConfig,
    type DreamyFramework,
    type RegistryManifest,
    dreamyAliasesSchema,
    dreamyBarrelSchema,
    dreamyConfigSchema,
    dreamyPathsSchema
} from "./schema";

export interface ResolvedDreamyConfig {
    /** Directory containing dreamy.json (or cwd when falling back without config). */
    rootDir: string;
    /** Path to dreamy.json if found on disk, otherwise null. */
    configPath: string | null;
    tsx: boolean;
    framework: DreamyFramework | null;
    /** Relative paths from rootDir (POSIX-normalized for readability). */
    paths: {
        components: string;
        recipes: string;
        patterns: string;
        provider: string;
        css?: string;
        pandaConfig: string;
    };
    /** Absolute resolved paths on disk. */
    resolvedPaths: {
        components: string;
        recipes: string;
        patterns: string;
        provider: string;
        css?: string;
        pandaConfig: string;
    };
    aliases: {
        ui: string;
        styledSystem: string;
    };
    barrel: {
        components: boolean;
        recipes: boolean;
        patterns: boolean;
    };
    /** Resolved registry source: remote URL (https://...) or absolute local path. */
    registry: string;
    /** True when registry points to a local directory on disk. */
    isLocalRegistry: boolean;
}

export interface LoadDreamyConfigOptions {
    cwd?: string;
    outdir?: string;
    tsx?: boolean;
    registry?: string;
}

export interface PeerCheckWarning {
    pkg: string;
    required: string;
    installed: string | null;
    reason: "missing" | "mismatch";
}

function toPosixPath(value: string): string {
    return value.replaceAll("\\", "/");
}

export function isRemoteRegistry(registry: string): boolean {
    return /^https?:\/\//i.test(registry.trim());
}

/**
 * Derive sibling recipes and patterns directories from a components directory.
 * - `src/components/ui` -> `src/components/recipes`, `src/components/patterns`
 * - `src/ui`            -> `src/recipes`, `src/patterns`
 * - `custom-dir`        -> `custom-dir/recipes`, `custom-dir/patterns`
 */
export function deriveSiblingDirs(componentsDir: string): { recipes: string; patterns: string } {
    const normalized = toPosixPath(componentsDir).replace(/\/+$/, "");
    const parts = normalized.split("/").filter(Boolean);
    const hasLeadingSlash = normalized.startsWith("/");
    const prefix = hasLeadingSlash ? "/" : "";

    const componentsIndex = parts.lastIndexOf("components");
    if (componentsIndex !== -1) {
        const basePath = `${prefix}${parts.slice(0, componentsIndex + 1).join("/")}`;
        return {
            recipes: `${basePath}/recipes`,
            patterns: `${basePath}/patterns`
        };
    }

    if (parts.length >= 1 && parts[parts.length - 1] === "ui") {
        const parentParts = parts.slice(0, -1);
        const basePath = parentParts.length > 0 ? `${prefix}${parentParts.join("/")}` : prefix;
        return {
            recipes: basePath ? `${basePath}/recipes` : "recipes",
            patterns: basePath ? `${basePath}/patterns` : "patterns"
        };
    }

    return {
        recipes: normalized ? `${normalized}/recipes` : "recipes",
        patterns: normalized ? `${normalized}/patterns` : "patterns"
    };
}

function mapLegacyFramework(
    framework: "next" | "remix" | "react-router" | "vite" | "tanstack" | null
): DreamyFramework | null {
    if (framework === "next") {
        return "nextjs";
    }
    return framework;
}

function resolveRegistrySource(opts: {
    cliRegistry?: string;
    envRegistry?: string;
    configRegistry?: string;
    cliCwd: string;
    configRootDir: string;
}): { registry: string; isLocalRegistry: boolean } {
    let rawRegistry: string;
    let baseDir: string;

    if (opts.cliRegistry?.trim()) {
        rawRegistry = opts.cliRegistry.trim();
        baseDir = opts.cliCwd;
    } else if (opts.envRegistry?.trim()) {
        rawRegistry = opts.envRegistry.trim();
        baseDir = opts.cliCwd;
    } else if (opts.configRegistry?.trim()) {
        rawRegistry = opts.configRegistry.trim();
        baseDir = opts.configRootDir;
    } else {
        rawRegistry = DEFAULT_REGISTRY_URL;
        baseDir = opts.configRootDir;
    }

    if (isRemoteRegistry(rawRegistry)) {
        return {
            registry: rawRegistry.replace(/\/+$/, ""),
            isLocalRegistry: false
        };
    }

    const resolvedLocalPath = isAbsolute(rawRegistry) ? rawRegistry : resolve(baseDir, rawRegistry);
    return {
        registry: resolvedLocalPath,
        isLocalRegistry: true
    };
}

function formatConfigErrors(configPath: string, issues: Array<{ path: (string | number)[]; message: string }>): string {
    const details = issues
        .map((issue) => {
            const path = issue.path.length > 0 ? issue.path.join(".") : "<root>";
            return `  - ${path}: ${issue.message}`;
        })
        .join("\n");

    return `Invalid ${DREAMY_CONFIG_FILENAME} at ${configPath}:\n${details}`;
}

export async function loadDreamyConfig(
    opts: LoadDreamyConfigOptions = {}
): Promise<ResolvedDreamyConfig> {
    const startDir = resolve(opts.cwd ?? process.cwd());
    const configPath = lookItUpSync(DREAMY_CONFIG_FILENAME, startDir) ?? null;

    if (configPath) {
        let rawJson: unknown;
        try {
            rawJson = JSON.parse(readFileSync(configPath, "utf-8"));
        } catch (error) {
            throw new Error(
                `Failed to parse ${DREAMY_CONFIG_FILENAME} at ${configPath}: ${
                    error instanceof Error ? error.message : String(error)
                }`
            );
        }

        const parsedResult = dreamyConfigSchema.safeParse(rawJson);
        if (!parsedResult.success) {
            throw new Error(formatConfigErrors(configPath, parsedResult.error.issues));
        }

        const parsed = parsedResult.data;
        const rootDir = dirname(configPath);
        const tsx =
            opts.tsx !== undefined
                ? opts.tsx
                : parsed.tsx !== undefined
                  ? parsed.tsx
                  : existsSync(join(rootDir, "tsconfig.json"));

        const defaultPaths = dreamyPathsSchema.parse({});
        const configuredComponents = parsed.paths?.components ?? defaultPaths.components;
        const derivedFromConfigured = deriveSiblingDirs(configuredComponents);

        let resolvedComponents: string;
        let resolvedRecipes: string;
        let resolvedPatterns: string;

        if (opts.outdir) {
            resolvedComponents = resolve(startDir, opts.outdir);
            const derivedFromOutdir = deriveSiblingDirs(resolvedComponents);
            resolvedRecipes = parsed.paths?.recipes
                ? resolve(rootDir, parsed.paths.recipes)
                : derivedFromOutdir.recipes;
            resolvedPatterns = parsed.paths?.patterns
                ? resolve(rootDir, parsed.paths.patterns)
                : derivedFromOutdir.patterns;
        } else {
            resolvedComponents = resolve(rootDir, configuredComponents);
            resolvedRecipes = resolve(
                rootDir,
                parsed.paths?.recipes ?? derivedFromConfigured.recipes
            );
            resolvedPatterns = resolve(
                rootDir,
                parsed.paths?.patterns ?? derivedFromConfigured.patterns
            );
        }

        const providerPath =
            parsed.paths?.provider ??
            (tsx ? "components/dreamy-provider.tsx" : "components/dreamy-provider.jsx");
        const pandaConfigPath = parsed.paths?.pandaConfig ?? (tsx ? "panda.config.ts" : "panda.config.js");
        const cssPath = parsed.paths?.css;

        const aliases = dreamyAliasesSchema.parse(parsed.aliases ?? {});
        const barrel = dreamyBarrelSchema.parse(parsed.barrel ?? {});

        const { registry, isLocalRegistry } = resolveRegistrySource({
            cliRegistry: opts.registry,
            envRegistry: process.env.REGISTRY_URL,
            configRegistry: parsed.registry,
            cliCwd: startDir,
            configRootDir: rootDir
        });

        let framework: DreamyFramework | null = parsed.framework ?? null;
        if (!framework) {
            const ctx = await getProjectContext({ cwd: rootDir, tsx });
            framework = mapLegacyFramework(ctx.scope.framework);
        }

        return {
            rootDir,
            configPath,
            tsx,
            framework,
            paths: {
                components: toPosixPath(relative(rootDir, resolvedComponents) || "."),
                recipes: toPosixPath(relative(rootDir, resolvedRecipes) || "."),
                patterns: toPosixPath(relative(rootDir, resolvedPatterns) || "."),
                provider: toPosixPath(providerPath),
                ...(cssPath ? { css: toPosixPath(cssPath) } : {}),
                pandaConfig: toPosixPath(pandaConfigPath)
            },
            resolvedPaths: {
                components: resolvedComponents,
                recipes: resolvedRecipes,
                patterns: resolvedPatterns,
                provider: resolve(rootDir, providerPath),
                ...(cssPath ? { css: resolve(rootDir, cssPath) } : {}),
                pandaConfig: resolve(rootDir, pandaConfigPath)
            },
            aliases,
            barrel,
            registry,
            isLocalRegistry
        };
    }

    // Backward-compatible fallback when no dreamy.json exists
    const ctx = await getProjectContext({
        cwd: opts.outdir ? resolve(startDir, opts.outdir) : startDir,
        tsx: opts.tsx
    });

    const componentsInput = opts.outdir ?? ctx.scope.componentsDir;
    const resolvedComponents = resolve(startDir, componentsInput);
    const siblings = deriveSiblingDirs(resolvedComponents);
    const resolvedRecipes = resolve(startDir, siblings.recipes);
    const resolvedPatterns = resolve(startDir, siblings.patterns);
    const pandaConfigPath = ctx.isTypeScript ? "panda.config.ts" : "panda.config.js";
    const providerPath = ctx.isTypeScript
        ? "components/dreamy-provider.tsx"
        : "components/dreamy-provider.jsx";

    const { registry, isLocalRegistry } = resolveRegistrySource({
        cliRegistry: opts.registry,
        envRegistry: process.env.REGISTRY_URL,
        cliCwd: startDir,
        configRootDir: startDir
    });

    return {
        rootDir: startDir,
        configPath: null,
        tsx: ctx.isTypeScript,
        framework: mapLegacyFramework(ctx.scope.framework),
        paths: {
            components: toPosixPath(relative(startDir, resolvedComponents) || "."),
            recipes: toPosixPath(relative(startDir, resolvedRecipes) || "."),
            patterns: toPosixPath(relative(startDir, resolvedPatterns) || "."),
            provider: providerPath,
            pandaConfig: pandaConfigPath
        },
        resolvedPaths: {
            components: resolvedComponents,
            recipes: resolvedRecipes,
            patterns: resolvedPatterns,
            provider: resolve(startDir, providerPath),
            pandaConfig: resolve(startDir, pandaConfigPath)
        },
        aliases: dreamyAliasesSchema.parse({}),
        barrel: dreamyBarrelSchema.parse({}),
        registry,
        isLocalRegistry
    };
}

export async function writeDreamyConfig(
    rootDir: string,
    config: DreamyConfig
): Promise<string> {
    const validated = dreamyConfigSchema.parse(config);
    const output: DreamyConfig = {
        $schema: validated.$schema ?? DREAMY_SCHEMA_URL,
        ...validated
    };
    const configPath = join(rootDir, DREAMY_CONFIG_FILENAME);
    await writeFile(configPath, `${JSON.stringify(output, null, 2)}\n`, "utf-8");
    return configPath;
}

interface ParsedSemver {
    major: number;
    minor: number;
    patch: number;
}

function parseSemverFloor(range: string): ParsedSemver | null {
    const match = range.trim().match(/(\d+)\.(\d+)\.(\d+)/);
    if (!match) {
        const majorOnly = range.trim().match(/(\d+)/);
        if (!majorOnly) return null;
        return { major: Number(majorOnly[1]), minor: 0, patch: 0 };
    }
    return {
        major: Number(match[1]),
        minor: Number(match[2]),
        patch: Number(match[3])
    };
}

function isSingleVersionCompatible(installedRange: string, requiredRange: string): boolean {
    const installed = parseSemverFloor(installedRange);
    const required = parseSemverFloor(requiredRange);
    if (!installed || !required) {
        return true;
    }

    const trimmedRequired = requiredRange.trim();

    if (trimmedRequired.startsWith(">=")) {
        if (installed.major !== required.major) {
            return installed.major > required.major;
        }
        if (installed.minor !== required.minor) {
            return installed.minor > required.minor;
        }
        return installed.patch >= required.patch;
    }

    if (trimmedRequired.startsWith("^")) {
        if (required.major === 0) {
            return (
                installed.major === 0 &&
                installed.minor === required.minor &&
                installed.patch >= required.patch
            );
        }
        if (installed.major !== required.major) {
            return false;
        }
        if (installed.minor !== required.minor) {
            return installed.minor > required.minor;
        }
        return installed.patch >= required.patch;
    }

    if (trimmedRequired.startsWith("~")) {
        return (
            installed.major === required.major &&
            installed.minor === required.minor &&
            installed.patch >= required.patch
        );
    }

    return (
        installed.major === required.major &&
        installed.minor === required.minor &&
        installed.patch === required.patch
    );
}

function isVersionCompatible(installedRange: string, requiredRange: string): boolean {
    const trimmedInstalled = installedRange.trim();
    if (
        trimmedInstalled === "*" ||
        trimmedInstalled === "latest" ||
        trimmedInstalled.startsWith("workspace:") ||
        trimmedInstalled.startsWith("catalog:") ||
        trimmedInstalled.startsWith("file:") ||
        trimmedInstalled.startsWith("link:")
    ) {
        return true;
    }

    const installedBranches = trimmedInstalled
        .split("||")
        .map((part) => part.trim())
        .filter(Boolean);
    const requiredBranches = requiredRange
        .split("||")
        .map((part) => part.trim())
        .filter(Boolean);

    if (installedBranches.length === 0 || requiredBranches.length === 0) {
        return true;
    }

    return installedBranches.some((instBranch) =>
        requiredBranches.some((reqBranch) => isSingleVersionCompatible(instBranch, reqBranch))
    );
}

function readProjectDependencies(rootDir: string): Record<string, string> | null {
    const pkgPath = join(rootDir, "package.json");
    if (!existsSync(pkgPath)) {
        return null;
    }

    try {
        const pkg = JSON.parse(readFileSync(pkgPath, "utf-8")) as {
            dependencies?: Record<string, string>;
            devDependencies?: Record<string, string>;
            peerDependencies?: Record<string, string>;
        };
        return {
            ...pkg.peerDependencies,
            ...pkg.devDependencies,
            ...pkg.dependencies
        };
    } catch {
        return null;
    }
}

export function checkPeerRequirements(
    rootDir: string,
    manifest: RegistryManifest,
    framework?: DreamyFramework | null
): PeerCheckWarning[] {
    const installedDeps = readProjectDependencies(rootDir);
    if (!installedDeps) {
        return [];
    }

    const warnings: PeerCheckWarning[] = [];

    for (const [pkg, required] of Object.entries(manifest.peerRequirements)) {
        const installed = installedDeps[pkg];
        if (!installed) {
            warnings.push({
                pkg,
                required,
                installed: null,
                reason: "missing"
            });
            continue;
        }

        if (!isVersionCompatible(installed, required)) {
            warnings.push({
                pkg,
                required,
                installed,
                reason: "mismatch"
            });
        }
    }

    if (framework === undefined) {
        return warnings;
    }

    const isViteFramework =
        framework === "vite" ||
        framework === "react-router" ||
        framework === "tanstack" ||
        framework === "remix";
    const hasVite = Boolean(installedDeps["@pandacss/vite"]);
    const hasPostcss = Boolean(installedDeps["@pandacss/postcss"]);

    return warnings.filter((w) => {
        if (w.pkg === "@pandacss/postcss" && isViteFramework && !hasPostcss) {
            return false;
        }
        if (w.pkg === "@pandacss/vite" && !isViteFramework && !hasVite) {
            return false;
        }
        if (w.pkg === "@pandacss/vite" && hasPostcss) {
            return false;
        }
        return true;
    });
}

/**
 * Filter out npm dependencies already present in package.json and pin versions
 * from the registry manifest when available.
 */
export function resolveMissingNpmDependencies(
    rootDir: string,
    npmDeps: string[],
    manifest: RegistryManifest | null
): string[] {
    const installedDeps = readProjectDependencies(rootDir) ?? {};
    const result: string[] = [];

    for (const dep of npmDeps) {
        if (dep in installedDeps) {
            continue;
        }
        const pinnedVersion = manifest?.dependencies[dep];
        result.push(pinnedVersion ? `${dep}@${pinnedVersion}` : dep);
    }

    return result;
}
