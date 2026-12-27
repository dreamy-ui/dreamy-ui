import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import * as p from "@clack/prompts";
import { Command } from "commander";
import { type ParseError, parse as parseJsonc } from "jsonc-parser";
import picocolors from "picocolors";
import {
    type ResolvedDreamyConfig,
    checkPeerRequirements,
    loadDreamyConfig
} from "../utils/config";
import { createRegistryClient } from "../utils/fetch";
import { detectFramework } from "../utils/init/framework";
import { DREAMY_CONFIG_FILENAME } from "../utils/schema";

export type DoctorCheckStatus = "pass" | "warn" | "fail";

export interface DoctorCheckResult {
    id: string;
    label: string;
    status: DoctorCheckStatus;
    detail: string;
    fix?: string;
}

export interface DoctorReport {
    checks: DoctorCheckResult[];
    passed: number;
    warnings: number;
    failures: number;
}

export interface RunDoctorOptions {
    cwd?: string;
    registry?: string;
}

function summarizeReport(checks: DoctorCheckResult[]): DoctorReport {
    return {
        checks,
        passed: checks.filter((c) => c.status === "pass").length,
        warnings: checks.filter((c) => c.status === "warn").length,
        failures: checks.filter((c) => c.status === "fail").length
    };
}

function toPosixRelative(fromDir: string, toPath: string): string {
    const rel = relative(fromDir, toPath).replaceAll("\\", "/");
    return rel.startsWith(".") ? rel : `./${rel}`;
}

export async function runDoctorChecks(opts: RunDoctorOptions = {}): Promise<DoctorReport> {
    const checks: DoctorCheckResult[] = [];

    let config: ResolvedDreamyConfig;
    try {
        config = await loadDreamyConfig({
            cwd: opts.cwd,
            registry: opts.registry
        });
    } catch (error) {
        checks.push({
            id: "config",
            label: DREAMY_CONFIG_FILENAME,
            status: "fail",
            detail: error instanceof Error ? error.message : String(error),
            fix: `Fix ${DREAMY_CONFIG_FILENAME} or regenerate it with "dreamy init".`
        });
        return summarizeReport(checks);
    }

    // 1. Config check
    if (config.configPath) {
        checks.push({
            id: "config",
            label: DREAMY_CONFIG_FILENAME,
            status: "pass",
            detail: `Found at ${relative(config.rootDir, config.configPath) || DREAMY_CONFIG_FILENAME} (${config.tsx ? "TypeScript" : "JavaScript"}, framework: ${config.framework ?? "auto"})`
        });
    } else {
        checks.push({
            id: "config",
            label: DREAMY_CONFIG_FILENAME,
            status: "warn",
            detail: `No ${DREAMY_CONFIG_FILENAME} found — using fallback defaults (${config.paths.components})`,
            fix: 'Run "dreamy init" to create a dreamy.json with explicit paths and aliases.'
        });
    }

    // 2. Registry + manifest check
    const client = createRegistryClient(config.registry);
    const manifest = await client.fetchManifest();
    let registryReachable = Boolean(manifest);
    if (!registryReachable) {
        try {
            await client.fetchCompositions();
            registryReachable = true;
        } catch {
            registryReachable = false;
        }
    }

    if (manifest) {
        checks.push({
            id: "registry",
            label: "Registry & manifest",
            status: "pass",
            detail: `Connected to ${config.isLocalRegistry ? "local" : "remote"} registry (${config.registry}) — v${manifest.version}`
        });
    } else if (registryReachable) {
        checks.push({
            id: "registry",
            label: "Registry & manifest",
            status: "warn",
            detail: `Registry reachable (${config.registry}), but manifest.json was not found`,
            fix: "Rebuild registry metadata or point dreamy.json to a v2+ Dreamy UI registry."
        });
    } else {
        checks.push({
            id: "registry",
            label: "Registry & manifest",
            status: "fail",
            detail: `Unable to reach registry at ${config.registry}`,
            fix: `Check your network connection or update "registry" in ${DREAMY_CONFIG_FILENAME}.`
        });
    }

    // 3. Peer dependency compatibility
    if (manifest) {
        const relevantWarnings = checkPeerRequirements(
            config.rootDir,
            manifest,
            config.framework
        );

        if (relevantWarnings.length === 0) {
            checks.push({
                id: "peers",
                label: "Peer dependencies",
                status: "pass",
                detail: `All required packages satisfy registry v${manifest.version}`
            });
        } else {
            const detail = relevantWarnings
                .map((w) =>
                    w.reason === "missing"
                        ? `${w.pkg} (missing, requires ${w.required})`
                        : `${w.pkg} (found ${w.installed}, requires ${w.required})`
                )
                .join("; ");
            checks.push({
                id: "peers",
                label: "Peer dependencies",
                status: "fail",
                detail,
                fix: "Install or upgrade the listed packages to match the registry requirements."
            });
        }
    }

    // 4. Panda config check
    const pandaConfigPath = config.resolvedPaths.pandaConfig;
    if (!existsSync(pandaConfigPath)) {
        checks.push({
            id: "panda-config",
            label: "Panda CSS config",
            status: "fail",
            detail: `Missing ${config.paths.pandaConfig}`,
            fix: 'Run "dreamy init" to generate panda.config.ts.'
        });
    } else {
        const pandaContent = readFileSync(pandaConfigPath, "utf-8");
        const pandaDir = dirname(pandaConfigPath);
        const expectedRecipesImport = toPosixRelative(pandaDir, config.resolvedPaths.recipes);
        const expectedPatternsImport = toPosixRelative(pandaDir, config.resolvedPaths.patterns);

        const missingParts: string[] = [];
        if (!pandaContent.includes("@dreamy-ui/panda-preset")) {
            missingParts.push("@dreamy-ui/panda-preset");
        }
        if (
            pandaContent.includes("createDreamyPreset(") &&
            !pandaContent.includes("createDreamyPresets")
        ) {
            missingParts.push("createDreamyPresets() (Panda v2 requires createDreamyPresets)");
        }
        if (!pandaContent.includes("splitThemeRecipes")) {
            missingParts.push("splitThemeRecipes()");
        }
        if (
            !pandaContent.includes(expectedRecipesImport) &&
            !pandaContent.includes(config.paths.recipes)
        ) {
            missingParts.push(`recipes import (${expectedRecipesImport})`);
        }
        if (
            !pandaContent.includes(expectedPatternsImport) &&
            !pandaContent.includes(config.paths.patterns)
        ) {
            missingParts.push(`patterns import (${expectedPatternsImport})`);
        }

        if (missingParts.length === 0) {
            checks.push({
                id: "panda-config",
                label: "Panda CSS config",
                status: "pass",
                detail: `${config.paths.pandaConfig} imports Dreamy preset, recipes, and patterns`
            });
        } else {
            checks.push({
                id: "panda-config",
                label: "Panda CSS config",
                status: "warn",
                detail: `${config.paths.pandaConfig} may be missing: ${missingParts.join(", ")}`,
                fix: `Verify ${config.paths.pandaConfig} imports recipes from "${expectedRecipesImport}" and patterns from "${expectedPatternsImport}".`
            });
        }
    }

    // 5. TypeScript config check
    if (config.tsx) {
        const tsconfigPath = join(config.rootDir, "tsconfig.json");
        if (!existsSync(tsconfigPath)) {
            checks.push({
                id: "tsconfig",
                label: "TypeScript config",
                status: "warn",
                detail: "tsconfig.json not found even though tsx is enabled",
                fix: 'Add tsconfig.json or set "tsx": false in dreamy.json.'
            });
        } else {
            try {
                const rawTsconfig = readFileSync(tsconfigPath, "utf-8");
                const parseErrors: ParseError[] = [];
                const parsed = (parseJsonc(rawTsconfig, parseErrors, { allowTrailingComma: true }) ??
                    {}) as {
                    include?: string[];
                    compilerOptions?: { paths?: Record<string, string[]> };
                };
                if (parseErrors.length > 0) {
                    checks.push({
                        id: "tsconfig",
                        label: "TypeScript config",
                        status: "fail",
                        detail: `Failed to parse tsconfig.json (${parseErrors.length} syntax error${parseErrors.length === 1 ? "" : "s"})`,
                        fix: "Fix syntax errors in tsconfig.json."
                    });
                } else {
                    const paths = parsed.compilerOptions?.paths ?? {};
                    const styledSystemKey = `${config.aliases.styledSystem.replace(/\/+$/, "")}/*`;
                    const hasStyledSystemInclude =
                        !Array.isArray(parsed.include) ||
                        parsed.include.some((entry) => entry.includes("styled-system"));

                    const missingTs: string[] = [];
                    if (!hasStyledSystemInclude) {
                        missingTs.push('"styled-system/**/*" in include');
                    }
                    if (!(config.aliases.ui in paths)) {
                        missingTs.push(`"${config.aliases.ui}" path alias`);
                    }
                    if (!(styledSystemKey in paths)) {
                        missingTs.push(`"${styledSystemKey}" path alias`);
                    }

                    if (missingTs.length === 0) {
                        checks.push({
                            id: "tsconfig",
                            label: "TypeScript config",
                            status: "pass",
                            detail: `tsconfig.json maps "${config.aliases.ui}" and "${styledSystemKey}"`
                        });
                    } else {
                        checks.push({
                            id: "tsconfig",
                            label: "TypeScript config",
                            status: "warn",
                            detail: `Missing in tsconfig.json: ${missingTs.join(", ")}`,
                            fix: "Add the missing path aliases/include entries to tsconfig.json."
                        });
                    }
                }
            } catch (error) {
                checks.push({
                    id: "tsconfig",
                    label: "TypeScript config",
                    status: "fail",
                    detail: `Failed to parse tsconfig.json: ${error instanceof Error ? error.message : String(error)}`
                });
            }
        }
    }

    // 6. CSS @layer check
    const detectedFramework = detectFramework(config.rootDir, config.tsx);
    const cssPath =
        config.resolvedPaths.css ??
        (detectedFramework ? join(config.rootDir, detectedFramework.cssPath) : null);

    if (cssPath && existsSync(cssPath)) {
        const cssContent = readFileSync(cssPath, "utf-8");
        const relCss = relative(config.rootDir, cssPath).replaceAll("\\", "/");
        if (cssContent.includes("@layer reset, base, tokens, recipes, utilities")) {
            checks.push({
                id: "css",
                label: "Panda CSS @layer",
                status: "pass",
                detail: `${relCss} declares Panda CSS layers`
            });
        } else {
            checks.push({
                id: "css",
                label: "Panda CSS @layer",
                status: "fail",
                detail: `${relCss} is missing "@layer reset, base, tokens, recipes, utilities;"`,
                fix: `Add "@layer reset, base, tokens, recipes, utilities;" to ${relCss}.`
            });
        }
    } else if (cssPath) {
        const relCss = relative(config.rootDir, cssPath).replaceAll("\\", "/");
        checks.push({
            id: "css",
            label: "Panda CSS @layer",
            status: "warn",
            detail: `CSS entry file not found at ${relCss}`,
            fix: `Set "paths.css" in ${DREAMY_CONFIG_FILENAME} or create ${relCss} with Panda CSS layers.`
        });
    }

    // 7. Generated styled-system check
    const styledSystemDir = join(config.rootDir, "styled-system");
    if (
        existsSync(styledSystemDir) &&
        existsSync(join(styledSystemDir, "css")) &&
        existsSync(join(styledSystemDir, "jsx"))
    ) {
        checks.push({
            id: "styled-system",
            label: "Generated styled-system",
            status: "pass",
            detail: "styled-system/ is generated and present"
        });
    } else {
        checks.push({
            id: "styled-system",
            label: "Generated styled-system",
            status: "fail",
            detail: "styled-system/ has not been generated yet",
            fix: 'Run "panda codegen" (e.g. bun panda codegen or npx panda codegen).'
        });
    }

    // 8. Component/recipe/pattern directories and barrel files
    const indexFileName = config.tsx ? "index.ts" : "index.js";
    const barrelIssues: string[] = [];
    const dirChecks = [
        {
            name: "components",
            dir: config.resolvedPaths.components,
            rel: config.paths.components,
            barrelEnabled: config.barrel.components
        },
        {
            name: "recipes",
            dir: config.resolvedPaths.recipes,
            rel: config.paths.recipes,
            barrelEnabled: config.barrel.recipes
        },
        {
            name: "patterns",
            dir: config.resolvedPaths.patterns,
            rel: config.paths.patterns,
            barrelEnabled: config.barrel.patterns
        }
    ];

    for (const entry of dirChecks) {
        if (!existsSync(entry.dir)) {
            barrelIssues.push(`${entry.rel} directory does not exist`);
            continue;
        }
        if (entry.barrelEnabled) {
            const files = readdirSync(entry.dir).filter((f) => !f.startsWith("index."));
            if (files.length > 0 && !existsSync(join(entry.dir, indexFileName))) {
                barrelIssues.push(`${entry.rel}/${indexFileName} is missing`);
            }
        }
    }

    if (barrelIssues.length === 0) {
        checks.push({
            id: "directories",
            label: "Directories & barrels",
            status: "pass",
            detail: `Verified ${config.paths.components}, ${config.paths.recipes}, and ${config.paths.patterns}`
        });
    } else {
        checks.push({
            id: "directories",
            label: "Directories & barrels",
            status: "warn",
            detail: barrelIssues.join("; "),
            fix: 'Run "dreamy add <component>" to generate directories and index files.'
        });
    }

    return summarizeReport(checks);
}

export const DoctorCommand = new Command("doctor")
    .description("Verify your Dreamy UI, Panda CSS, and TypeScript setup")
    .option("--cwd <dir>", "Working directory to check")
    .option("--registry <url-or-path>", "Registry URL or local directory path")
    .option("--json", "Output diagnostic report as JSON")
    .action(async (flags: { cwd?: string; registry?: string; json?: boolean }) => {
        const report = await runDoctorChecks({
            cwd: flags.cwd,
            registry: flags.registry
        });

        if (flags.json) {
            console.log(JSON.stringify(report, null, 2));
            if (report.failures > 0) {
                process.exit(1);
            }
            return;
        }

        for (const check of report.checks) {
            const icon =
                check.status === "pass"
                    ? picocolors.green("✓")
                    : check.status === "warn"
                      ? picocolors.yellow("⚠")
                      : picocolors.red("✗");
            const line = `${icon} ${picocolors.bold(check.label)}: ${check.detail}`;
            if (check.status === "fail") {
                p.log.error(check.fix ? `${line}\n    ${picocolors.dim(`Fix: ${check.fix}`)}` : line);
            } else if (check.status === "warn") {
                p.log.warn(check.fix ? `${line}\n    ${picocolors.dim(`Fix: ${check.fix}`)}` : line);
            } else {
                p.log.success(line);
            }
        }

        const summary = `${report.passed} passed, ${report.warnings} warning${report.warnings === 1 ? "" : "s"}, ${report.failures} failed`;
        if (report.failures > 0) {
            p.outro(picocolors.red(`Doctor finished with issues (${summary})`));
            process.exit(1);
        }

        p.outro(picocolors.green(`Doctor checks complete (${summary})`));
    });
