import { join } from "node:path";
import * as p from "@clack/prompts";
import { boxen } from "@visulima/boxen";
import { Command } from "commander";
import createDebug from "debug";
import { type ResolvedDreamyConfig, loadDreamyConfig } from "../utils/config";
import {
    type TransformRegistryContentOptions,
    colorizeDiff,
    compareContent,
    generateDiff,
    getLocalContent,
    scanLocalComponents,
    scanLocalFiles
} from "../utils/diff";
import { createRegistryClient } from "../utils/fetch";

const debug = createDebug("dreamy-ui:diff");

interface DiffResult {
    id: string;
    type: "component" | "recipe" | "pattern";
    hasChanges: boolean;
    localPath: string;
}

export const DiffCommand = new Command("diff")
    .description("Check for updates in added components")
    .argument("[components...]", "Specific components to show detailed diff for")
    .option("--outdir <dir>", "Directory containing the components")
    .option("--cwd <dir>", "Working directory to resolve dreamy.json from")
    .option("--registry <url-or-path>", "Registry URL or local directory path")
    .option("--tsx", "Use TypeScript/TSX")
    .action(
        async (
            components: string[],
            flags: { outdir?: string; cwd?: string; registry?: string; tsx?: boolean }
        ) => {
            let config: ResolvedDreamyConfig;
            try {
                config = await loadDreamyConfig({
                    cwd: flags.cwd,
                    outdir: flags.outdir,
                    tsx: flags.tsx,
                    registry: flags.registry
                });
            } catch (error) {
                p.log.error(error instanceof Error ? error.message : String(error));
                process.exit(1);
            }

            debug("config", config);

            const jsx = !config.tsx;
            const outdir = config.resolvedPaths.components;
            const recipesDir = config.resolvedPaths.recipes;
            const patternsDir = config.resolvedPaths.patterns;
            const registry = createRegistryClient(config.registry);

            const componentTransform: TransformRegistryContentOptions = {
                type: "component",
                jsx,
                styledSystemAlias: config.aliases.styledSystem
            };
            const recipeTransform: TransformRegistryContentOptions = {
                type: "recipe",
                jsx
            };
            const patternTransform: TransformRegistryContentOptions = {
                type: "pattern",
                jsx
            };

            const spinner = p.spinner();
            spinner.start("Scanning local components...");

            const localComponents = scanLocalComponents(outdir, jsx);
            const localRecipes = scanLocalFiles(recipesDir, jsx);
            const localPatterns = scanLocalFiles(patternsDir, jsx);

            if (
                localComponents.length === 0 &&
                localRecipes.length === 0 &&
                localPatterns.length === 0
            ) {
                spinner.stop("No components found in the project");
                p.outro("🎉 Done!");
                return;
            }

            spinner.message("Comparing with registry...");

            const results: DiffResult[] = [];

            async function mapWithConcurrency<T, R>(
                items: T[],
                concurrency: number,
                fn: (item: T) => Promise<R>
            ): Promise<R[]> {
                const output: R[] = [];
                for (let i = 0; i < items.length; i += concurrency) {
                    const chunk = items.slice(i, i + concurrency);
                    output.push(...(await Promise.all(chunk.map(fn))));
                }
                return output;
            }

            const componentResults = await mapWithConcurrency(
                localComponents,
                8,
                async (componentId): Promise<DiffResult | null> => {
                    try {
                        const registryComponent = await registry.fetchComposition(componentId);
                        const localPath = join(
                            outdir,
                            jsx
                                ? registryComponent.file.name
                                      .replace(/\.tsx$/, ".jsx")
                                      .replace(/\.ts$/, ".js")
                                : registryComponent.file.name || `${componentId}.tsx`
                        );

                        const hasChanges = compareContent(
                            localPath,
                            registryComponent.file.content,
                            componentTransform
                        );

                        return {
                            id: componentId,
                            type: "component",
                            hasChanges,
                            localPath
                        };
                    } catch (error) {
                        debug(
                            `Failed to fetch component ${componentId}:`,
                            error instanceof Error ? error.message : error
                        );
                        return null;
                    }
                }
            );
            for (const res of componentResults) {
                if (res) results.push(res);
            }

            const recipeResults = await mapWithConcurrency(
                localRecipes,
                8,
                async ({ id: recipeId, path: localPath }): Promise<DiffResult | null> => {
                    try {
                        const registryRecipe = await registry.fetchRecipe(recipeId);
                        if (!registryRecipe) return null;

                        const hasChanges = compareContent(
                            localPath,
                            registryRecipe.file.content,
                            recipeTransform
                        );

                        return {
                            id: recipeId,
                            type: "recipe",
                            hasChanges,
                            localPath
                        };
                    } catch (error) {
                        debug(
                            `Failed to fetch recipe ${recipeId}:`,
                            error instanceof Error ? error.message : error
                        );
                        return null;
                    }
                }
            );
            for (const res of recipeResults) {
                if (res) results.push(res);
            }

            const patternResults = await mapWithConcurrency(
                localPatterns,
                8,
                async ({ id: patternId, path: localPath }): Promise<DiffResult | null> => {
                    try {
                        const registryPattern = await registry.fetchPattern(patternId);
                        if (!registryPattern) return null;

                        const hasChanges = compareContent(
                            localPath,
                            registryPattern.file.content,
                            patternTransform
                        );

                        return {
                            id: patternId,
                            type: "pattern",
                            hasChanges,
                            localPath
                        };
                    } catch (error) {
                        debug(
                            `Failed to fetch pattern ${patternId}:`,
                            error instanceof Error ? error.message : error
                        );
                        return null;
                    }
                }
            );
            for (const res of patternResults) {
                if (res) results.push(res);
            }

            spinner.stop("Comparison complete");

            if (components && components.length > 0) {
                for (const componentId of components) {
                    const componentResult = results.find(
                        (r) => r.id === componentId && r.type === "component"
                    );

                    if (!componentResult) {
                        p.log.warn(`Component "${componentId}" not found in local project`);
                        continue;
                    }

                    function displayDiff(
                        result: DiffResult,
                        registryContent: string,
                        filename: string,
                        label: string,
                        transformOpts: TransformRegistryContentOptions
                    ) {
                        const localContent = getLocalContent(result.localPath);
                        if (!localContent) {
                            p.log.error(`Failed to read local file: ${result.localPath}`);
                            return;
                        }

                        const diff = generateDiff(
                            localContent,
                            registryContent,
                            filename,
                            transformOpts
                        );

                        const boxText = boxen(colorizeDiff(diff), {
                            headerText: `${label}\n`,
                            padding: 1,
                            borderStyle: "round"
                        });

                        p.log.info(`${boxText}`);
                    }

                    try {
                        const registryComponent = await registry.fetchComposition(componentId);

                        if (componentResult.hasChanges) {
                            displayDiff(
                                componentResult,
                                registryComponent.file.content,
                                registryComponent.file.name,
                                `Diff for ${componentId} (component)`,
                                componentTransform
                            );
                        } else {
                            p.log.success(`✅ Component ${componentId} is up to date`);
                        }

                        if (registryComponent.hasRecipe && registryComponent.recipeIds?.length) {
                            for (const recipeId of registryComponent.recipeIds) {
                                const recipeResult = results.find(
                                    (r) => r.id === recipeId && r.type === "recipe"
                                );
                                if (!recipeResult) continue;

                                if (recipeResult.hasChanges) {
                                    const registryRecipe = await registry.fetchRecipe(recipeId);
                                    if (registryRecipe) {
                                        displayDiff(
                                            recipeResult,
                                            registryRecipe.file.content,
                                            registryRecipe.file.name,
                                            `Diff for ${recipeId} (recipe for ${componentId})`,
                                            recipeTransform
                                        );
                                    }
                                } else {
                                    p.log.success(`✅ Recipe ${recipeId} is up to date`);
                                }
                            }
                        }

                        if (registryComponent.hasPattern && registryComponent.patternIds?.length) {
                            for (const patternId of registryComponent.patternIds) {
                                const patternResult = results.find(
                                    (r) => r.id === patternId && r.type === "pattern"
                                );
                                if (!patternResult) continue;

                                if (patternResult.hasChanges) {
                                    const registryPattern = await registry.fetchPattern(patternId);
                                    if (registryPattern) {
                                        displayDiff(
                                            patternResult,
                                            registryPattern.file.content,
                                            registryPattern.file.name,
                                            `Diff for ${patternId} (pattern for ${componentId})`,
                                            patternTransform
                                        );
                                    }
                                } else {
                                    p.log.success(`✅ Pattern ${patternId} is up to date`);
                                }
                            }
                        }
                    } catch (error) {
                        p.log.error(
                            `Failed to generate diff for ${componentId}: ${
                                error instanceof Error ? error.message : String(error)
                            }`
                        );
                    }
                }

                p.outro("🎉 Done!");
                return;
            }

            const changedComponents = results.filter((r) => r.hasChanges && r.type === "component");
            const changedRecipes = results.filter((r) => r.hasChanges && r.type === "recipe");
            const changedPatterns = results.filter((r) => r.hasChanges && r.type === "pattern");

            const upToDateCount = results.filter((r) => !r.hasChanges).length;

            if (
                changedComponents.length > 0 ||
                changedRecipes.length > 0 ||
                changedPatterns.length > 0
            ) {
                p.log.warn("📦 Updates available:");

                if (changedComponents.length > 0) {
                    p.log.info("  Components:");
                    p.log.message(`    • ${changedComponents.map((c) => c.id).join("\n    • ")}`);
                }

                if (changedRecipes.length > 0) {
                    p.log.info("  Recipes:");
                    p.log.message(`    • ${changedRecipes.map((r) => r.id).join("\n    • ")}`);
                }

                if (changedPatterns.length > 0) {
                    p.log.info("  Patterns:");
                    p.log.message(`    • ${changedPatterns.map((r) => r.id).join("\n    • ")}`);
                }

                const totalUpdates =
                    changedComponents.length + changedRecipes.length + changedPatterns.length;

                p.log.info(`Total: ${totalUpdates} update${totalUpdates > 1 ? "s" : ""} available`);

                if (changedComponents.length > 0) {
                    p.log.info(
                        `Run "dreamy diff ${changedComponents.map((c) => c.id).join(" ")}" to see the changes`
                    );
                    p.log.info(
                        `Run "dreamy add ${changedComponents.map((c) => c.id).join(" ")} --force" to update`
                    );
                }
            }

            if (upToDateCount > 0) {
                p.log.success(
                    `✅ ${upToDateCount} file${upToDateCount > 1 ? "s are" : " is"} up to date`
                );
            }

            p.outro("🎉 Done!");
        }
    );
