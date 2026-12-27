import { existsSync, readdirSync } from "node:fs";
import { unlink } from "node:fs/promises";
import { join } from "node:path";
import * as p from "@clack/prompts";
import { Command } from "commander";
import createDebug from "debug";
import { pandaCodegenCommand } from "../utils/codegen-command";
import { type ResolvedDreamyConfig, loadDreamyConfig } from "../utils/config";
import { scanLocalFiles } from "../utils/diff";
import { createRegistryClient } from "../utils/fetch";
import {
    writeComponentsIndexFile,
    writePatternsIndexFile,
    writeRecipesIndexFile
} from "../utils/index-files";
import { normalizeCompositionId } from "../utils/normalize-composition-id";
import type { Compositions } from "../utils/schema";
import { tasks } from "../utils/tasks";

const debug = createDebug("dreamy-ui:remove");

export interface RemovalDependent {
    component: string;
    requiredBy: string[];
}

export interface RemovalPlan {
    notFound: string[];
    componentsToRemove: string[];
    modulesToRemove: string[];
    recipesToRemove: string[];
    patternsToRemove: string[];
    dependents: RemovalDependent[];
}

export interface PlanRemovalInput {
    requestedIds: string[];
    installedFiles: Array<{ id: string; filename: string }>;
    installedRecipeIds: string[];
    installedPatternIds: string[];
    compositions: Compositions;
    keepRecipes?: boolean;
}

export function planComponentRemoval(input: PlanRemovalInput): RemovalPlan {
    const installedSet = new Set(input.installedFiles.map((f) => f.id));
    const compositionMap = new Map(input.compositions.map((item) => [item.id, item]));
    const moduleIds = new Set(
        input.compositions.filter((item) => item.type === "module").map((item) => item.id)
    );

    const requestedNormalized = Array.from(
        new Set(input.requestedIds.map((id) => normalizeCompositionId(id)))
    );

    const notFound: string[] = [];
    const componentsToRemove: string[] = [];

    for (const id of requestedNormalized) {
        if (installedSet.has(id)) {
            componentsToRemove.push(id);
        } else {
            notFound.push(id);
        }
    }

    const removedSet = new Set(componentsToRemove);
    const remainingIds = Array.from(installedSet).filter((id) => !removedSet.has(id));
    const remainingNonModules = remainingIds.filter((id) => !moduleIds.has(id));

    // Traverse transitive dependencies from any starting id, guarded by visited set for cycles
    function collectTransitiveDeps(startId: string): Set<string> {
        const visited = new Set<string>();
        const stack = [startId];
        while (stack.length > 0) {
            const current = stack.pop()!;
            const comp = compositionMap.get(current);
            if (!comp) continue;
            for (const dep of comp.fileDependencies) {
                const depId = normalizeCompositionId(dep);
                if (visited.has(depId)) continue;
                visited.add(depId);
                stack.push(depId);
            }
        }
        return visited;
    }

    // Check direct AND transitive reverse dependencies among remaining non-module components
    const dependentMap = new Map<string, string[]>();
    const liveModules = new Set<string>();
    const liveReachableIds = new Set<string>(remainingNonModules);

    for (const remainingId of remainingNonModules) {
        const transitiveDeps = collectTransitiveDeps(remainingId);
        for (const depId of transitiveDeps) {
            if (removedSet.has(depId)) {
                const list = dependentMap.get(depId) ?? [];
                list.push(remainingId);
                dependentMap.set(depId, list);
                continue;
            }
            liveReachableIds.add(depId);
            if (moduleIds.has(depId)) {
                liveModules.add(depId);
            }
        }
    }

    const dependents: RemovalDependent[] = Array.from(dependentMap.entries()).map(
        ([component, requiredBy]) => ({
            component,
            requiredBy: requiredBy.sort()
        })
    );

    // Find orphaned internal module files reachable from removed components but not from remaining ones
    const modulesUsedByRemoved = new Set<string>();
    for (const id of componentsToRemove) {
        const transitiveDeps = collectTransitiveDeps(id);
        for (const depId of transitiveDeps) {
            if (moduleIds.has(depId) && installedSet.has(depId) && !removedSet.has(depId)) {
                modulesUsedByRemoved.add(depId);
            }
        }
    }

    const modulesToRemove = Array.from(modulesUsedByRemoved)
        .filter((modId) => !liveModules.has(modId))
        .sort();

    const finalRemainingIds = remainingIds.filter(
        (id) => !modulesToRemove.includes(id) && (!moduleIds.has(id) || liveModules.has(id) || liveReachableIds.has(id))
    );

    // Determine unshared recipes & patterns to remove
    const recipesToRemove: string[] = [];
    const patternsToRemove: string[] = [];

    if (!input.keepRecipes) {
        const installedRecipeSet = new Set(input.installedRecipeIds);
        const installedPatternSet = new Set(input.installedPatternIds);

        const removedRecipes = new Set<string>();
        const removedPatterns = new Set<string>();
        const keptRecipes = new Set<string>();
        const keptPatterns = new Set<string>();

        for (const id of [...componentsToRemove, ...modulesToRemove]) {
            const comp = compositionMap.get(id);
            if (comp) {
                for (const recipeId of comp.recipeIds ?? []) {
                    removedRecipes.add(recipeId);
                }
                for (const patternId of comp.patternIds ?? []) {
                    removedPatterns.add(patternId);
                }
            } else {
                // Offline/custom fallback: match exact name
                if (installedRecipeSet.has(id)) removedRecipes.add(id);
                if (installedPatternSet.has(id)) removedPatterns.add(id);
            }
        }

        for (const id of finalRemainingIds) {
            const comp = compositionMap.get(id);
            if (!comp) continue;
            for (const recipeId of comp.recipeIds ?? []) {
                keptRecipes.add(recipeId);
            }
            for (const patternId of comp.patternIds ?? []) {
                keptPatterns.add(patternId);
            }
        }

        for (const recipeId of removedRecipes) {
            if (installedRecipeSet.has(recipeId) && !keptRecipes.has(recipeId)) {
                recipesToRemove.push(recipeId);
            }
        }
        for (const patternId of removedPatterns) {
            if (installedPatternSet.has(patternId) && !keptPatterns.has(patternId)) {
                patternsToRemove.push(patternId);
            }
        }
    }

    return {
        notFound,
        componentsToRemove: componentsToRemove.sort(),
        modulesToRemove,
        recipesToRemove: recipesToRemove.sort(),
        patternsToRemove: patternsToRemove.sort(),
        dependents
    };
}

function scanInstalledComponentFiles(
    dir: string,
    jsx: boolean
): Array<{ id: string; filename: string }> {
    if (!existsSync(dir)) {
        return [];
    }

    const indexNames = new Set(["index.ts", "index.tsx", "index.js", "index.jsx"]);
    const entries = readdirSync(dir);
    const result: Array<{ id: string; filename: string }> = [];

    for (const filename of entries) {
        if (indexNames.has(filename)) continue;
        const isMatch = jsx
            ? filename.endsWith(".jsx") || filename.endsWith(".js")
            : filename.endsWith(".tsx") || filename.endsWith(".ts");
        if (!isMatch) continue;
        result.push({
            id: filename.replace(/\.(tsx|ts|jsx|js)$/, ""),
            filename
        });
    }

    return result.sort((a, b) => a.id.localeCompare(b.id));
}

interface RemoveCommandFlags {
    yes?: boolean;
    force?: boolean;
    dryRun?: boolean;
    skipCodegen?: boolean;
    keepRecipes?: boolean;
    cwd?: string;
    registry?: string;
}

export const RemoveCommand = new Command("remove")
    .description("Remove Dreamy UI components and their unshared recipes/patterns")
    .argument("[components...]", "components to remove")
    .option("-y, --yes", "Skip confirmation prompt")
    .option("-f, --force", "Remove even if other installed components depend on them")
    .option("-d, --dry-run", "Show what would be removed without deleting files")
    .option("--keep-recipes", "Keep associated recipe and pattern files")
    .option("--skip-codegen", "Skip running panda codegen")
    .option("--cwd <dir>", "Working directory to resolve dreamy.json from")
    .option("--registry <url-or-path>", "Registry URL or local directory path")
    .action(async (selectedComponents: string[], flags: RemoveCommandFlags) => {
        let config: ResolvedDreamyConfig;
        try {
            config = await loadDreamyConfig({
                cwd: flags.cwd,
                registry: flags.registry
            });
        } catch (error) {
            p.log.error(error instanceof Error ? error.message : String(error));
            process.exit(1);
        }

        const jsx = !config.tsx;
        const componentsDir = config.resolvedPaths.components;
        const recipesDir = config.resolvedPaths.recipes;
        const patternsDir = config.resolvedPaths.patterns;

        const installedFiles = scanInstalledComponentFiles(componentsDir, jsx);
        if (installedFiles.length === 0) {
            p.log.info("No installed components found.");
            p.outro("Done");
            return;
        }

        const client = createRegistryClient(config.registry);
        let compositions: Compositions = [];
        try {
            compositions = await client.fetchCompositions();
        } catch {
            p.log.warn(
                "Could not reach registry for dependency metadata — continuing with local-only removal."
            );
        }

        const moduleFileStems = new Set(
            compositions
                .filter((item) => item.type === "module")
                .map((item) => item.file.replace(/\.(tsx|ts|jsx|js)$/, ""))
        );

        let requestedIds = [...selectedComponents];
        if (requestedIds.length === 0) {
            if (flags.yes || !process.stdin.isTTY) {
                p.log.error("Specify component names to remove in non-interactive mode.");
                process.exit(1);
            }
            const selectable = installedFiles.filter((f) => !moduleFileStems.has(f.id));
            if (selectable.length === 0) {
                p.log.info("No removable components found.");
                p.outro("Done");
                return;
            }

            const selected = await p.multiselect({
                message: "Select components to remove",
                options: selectable.map((f) => ({
                    value: f.id,
                    label: f.id
                })),
                required: true
            });

            if (p.isCancel(selected)) {
                p.cancel("Operation cancelled");
                process.exit(0);
            }

            requestedIds = selected as string[];
        }

        const installedRecipes = scanLocalFiles(recipesDir, jsx);
        const installedPatterns = scanLocalFiles(patternsDir, jsx);

        const plan = planComponentRemoval({
            requestedIds,
            installedFiles,
            installedRecipeIds: installedRecipes.map((r) => r.id),
            installedPatternIds: installedPatterns.map((pt) => pt.id),
            compositions,
            keepRecipes: flags.keepRecipes
        });

        debug("removal plan", plan);

        if (plan.notFound.length > 0) {
            p.log.warn(`Not found locally: ${plan.notFound.join(", ")}`);
        }

        if (plan.componentsToRemove.length === 0) {
            p.log.info("Nothing to remove.");
            p.outro("Done");
            return;
        }

        if (plan.dependents.length > 0) {
            const depLines = plan.dependents.map(
                (d) => `  • ${d.component} is still used by: ${d.requiredBy.join(", ")}`
            );
            if (!flags.force) {
                p.log.error(
                    `Cannot safely remove components that other installed components depend on:\n${depLines.join("\n")}\n\nRe-run with --force to remove anyway.`
                );
                process.exit(1);
            }
            p.log.warn(`Removing despite active dependents (--force):\n${depLines.join("\n")}`);
        }

        const summaryLines: string[] = [];
        summaryLines.push(`Components: ${plan.componentsToRemove.join(", ")}`);
        if (plan.modulesToRemove.length > 0) {
            summaryLines.push(`Helper modules: ${plan.modulesToRemove.join(", ")}`);
        }
        if (plan.recipesToRemove.length > 0) {
            summaryLines.push(`Unshared recipes: ${plan.recipesToRemove.join(", ")}`);
        }
        if (plan.patternsToRemove.length > 0) {
            summaryLines.push(`Unshared patterns: ${plan.patternsToRemove.join(", ")}`);
        }

        p.note(summaryLines.join("\n"), flags.dryRun ? "Dry run — would remove" : "Will remove");

        if (flags.dryRun) {
            p.outro("Dry run complete");
            return;
        }

        if (!flags.yes) {
            const confirmed = await p.confirm({
                message: "Proceed with removing these files?",
                initialValue: false
            });
            if (p.isCancel(confirmed) || !confirmed) {
                p.cancel("Operation cancelled");
                process.exit(0);
            }
        }

        const fileMap = new Map(installedFiles.map((f) => [f.id, f.filename]));
        const recipePathMap = new Map(installedRecipes.map((r) => [r.id, r.path]));
        const patternPathMap = new Map(installedPatterns.map((pt) => [pt.id, pt.path]));

        await tasks([
            {
                title: "Removing component files",
                task: async () => {
                    for (const id of [...plan.componentsToRemove, ...plan.modulesToRemove]) {
                        const filename = fileMap.get(id);
                        if (!filename) continue;
                        const filePath = join(componentsDir, filename);
                        if (existsSync(filePath)) {
                            await unlink(filePath);
                        }
                    }
                    if (config.barrel.components) {
                        await writeComponentsIndexFile(componentsDir, jsx, debug, {
                            excludeFileStems: moduleFileStems
                        });
                    }
                    return "Component files removed";
                }
            },
            {
                title: "Removing unshared recipes",
                enabled: plan.recipesToRemove.length > 0,
                task: async () => {
                    for (const recipeId of plan.recipesToRemove) {
                        const filePath = recipePathMap.get(recipeId);
                        if (filePath && existsSync(filePath)) {
                            await unlink(filePath);
                        }
                    }
                    if (config.barrel.recipes) {
                        await writeRecipesIndexFile(recipesDir, jsx, debug);
                    }
                    return "Unshared recipes removed";
                }
            },
            {
                title: "Removing unshared patterns",
                enabled: plan.patternsToRemove.length > 0,
                task: async () => {
                    for (const patternId of plan.patternsToRemove) {
                        const filePath = patternPathMap.get(patternId);
                        if (filePath && existsSync(filePath)) {
                            await unlink(filePath);
                        }
                    }
                    if (config.barrel.patterns) {
                        await writePatternsIndexFile(patternsDir, jsx, debug);
                    }
                    return "Unshared patterns removed";
                }
            },
            {
                title: "Running panda codegen",
                enabled:
                    !flags.skipCodegen &&
                    (plan.recipesToRemove.length > 0 || plan.patternsToRemove.length > 0),
                task: async () => {
                    await pandaCodegenCommand(config.rootDir);
                    return "panda codegen finished";
                }
            }
        ]);

        p.outro("🧹 Removed successfully!");
    });
