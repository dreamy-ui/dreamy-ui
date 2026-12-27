import { writeFile } from "node:fs/promises";
import { join, relative } from "node:path";
import {
    getComponents,
    printFileSync,
    printPatternSync,
    printRecipeSync
} from "@/utils/components";
import {
    writeComponentsIndexFile,
    writePatternsIndexFile,
    writeRecipesIndexFile
} from "@/utils/index-files";
import * as p from "@clack/prompts";
import { Command } from "commander";
import createDebug from "debug";
import { installCommand, pandaCodegenCommand } from "../utils/codegen-command";
import {
    type ResolvedDreamyConfig,
    checkPeerRequirements,
    loadDreamyConfig,
    resolveMissingNpmDependencies
} from "../utils/config";
import { createConflictResolver } from "../utils/conflict";
import { transformRegistryContent } from "../utils/diff";
import { createRegistryClient } from "../utils/fetch";
import { getFileDependencies } from "../utils/get-file-dependencies";
import { ensureDir } from "../utils/io";
import { addCommandFlagsSchema } from "../utils/schema";
import { uniq } from "../utils/shared";
import { tasks } from "../utils/tasks";

const debug = createDebug("dreamy-ui:add");

export function transformComponentContent(content: string, styledSystemAlias: string): string {
    return transformRegistryContent(content, {
        type: "component",
        jsx: false,
        styledSystemAlias
    });
}

interface PlannedFile {
    id: string;
    kind: "dependency" | "component" | "recipe" | "pattern";
    filename: string;
    outPath: string;
    label: string;
    content: string;
}

export interface RunAddOptions {
    components: string[];
    config: ResolvedDreamyConfig;
    all?: boolean;
    force?: boolean;
    yes?: boolean;
    dryRun?: boolean;
    skipInstall?: boolean;
    skipCodegen?: boolean;
    silentOutro?: boolean;
    silent?: boolean;
}

export async function runAddComponents(options: RunAddOptions): Promise<void> {
    const {
        config,
        all,
        force,
        yes: yesFlag,
        dryRun,
        skipInstall,
        skipCodegen,
        silentOutro,
        silent
    } = options;
    const yes = Boolean(yesFlag || silent || !process.stdin.isTTY);
    let selectedComponents = [...options.components];

    const jsx = !config.tsx;
    const outdir = config.resolvedPaths.components;
    const recipesDir = config.resolvedPaths.recipes;
    const patternsDir = config.resolvedPaths.patterns;

    ensureDir(outdir);
    ensureDir(recipesDir);
    ensureDir(patternsDir);

    const client = createRegistryClient(config.registry);
    const [items, manifest] = await Promise.all([
        client.fetchCompositions(),
        client.fetchManifest()
    ]);

    if (manifest && !silent) {
        const peerWarnings = checkPeerRequirements(config.rootDir, manifest, config.framework);
        if (peerWarnings.length > 0) {
            const lines = peerWarnings.map((warning) =>
                warning.reason === "missing"
                    ? `  - ${warning.pkg}: required ${warning.required} (not found in package.json)`
                    : `  - ${warning.pkg}: required ${warning.required}, found ${warning.installed}`
            );
            p.log.warn(
                `Peer dependency compatibility warnings (registry v${manifest.version}):\n${lines.join("\n")}`
            );
        }
    }

    const moduleFileStems = new Set(
        items
            .filter((item) => item.type === "module")
            .map((item) => item.file.replace(/\.(tsx|ts|jsx|js)$/, ""))
    );

    if (selectedComponents.length === 0 && !all && !yes) {
        p.intro("Select components to add");

        const selectOptions = items
            .filter((item) => item.type === "component")
            .map((item) => ({
                value: item.id,
                label: item.component,
                hint: item.type
            }));

        const selected = await p.multiselect({
            message: "Pick components to add",
            options: selectOptions,
            required: true
        });

        if (p.isCancel(selected)) {
            p.cancel("Operation cancelled");
            process.exit(0);
        }

        selectedComponents = selected as string[];
    }

    const inferredComponents = getComponents({
        components: selectedComponents,
        all,
        items
    });

    const components = inferredComponents.items;
    debug("components", components);

    if (!silent) {
        p.log.info(inferredComponents.message);
    }

    function getAllDependenciesRecursive(componentIds: string[]): Array<{
        fileDependencies: string[];
        npmDependencies: string[];
    }> {
        const allDeps = new Map<
            string,
            { fileDependencies: string[]; npmDependencies: string[] }
        >();
        const processed = new Set<string>();

        function processDependencies(id: string) {
            if (processed.has(id)) return;
            processed.add(id);

            const result = getFileDependencies(items, id);
            if (Array.isArray(result)) {
                return;
            }

            const depData = {
                fileDependencies: result.fileDependencies,
                npmDependencies: result.npmDependencies || []
            };
            allDeps.set(JSON.stringify(depData), depData);

            for (const fileDep of result.fileDependencies) {
                const depId = fileDep.replace(/\.(tsx|ts|jsx|js)$/, "");
                processDependencies(depId);
            }
        }

        for (const id of componentIds) {
            processDependencies(id);
        }

        return Array.from(allDeps.values());
    }

    const deps = getAllDependenciesRecursive(components);
    const fileDependencies = uniq(deps.flatMap((dep) => dep.fileDependencies));
    const npmDependencies = uniq(deps.flatMap((dep) => dep.npmDependencies));
    const missingNpmDependencies = resolveMissingNpmDependencies(
        config.rootDir,
        npmDependencies,
        manifest
    );

    const dependencyComponentIds = fileDependencies.map((dep) =>
        dep.replace(/\.(tsx|ts|jsx|js)$/, "")
    );
    const allComponentIds = uniq([...components, ...dependencyComponentIds]);

    // Fetch all files in parallel before prompting for any conflicts
    const [fetchedDeps, fetchedComponents, componentRecipes, componentPatterns] = await Promise.all([
        Promise.all(
            fileDependencies.map(async (dep) => ({
                dep,
                item: await client.fetchComposition(dep)
            }))
        ),
        Promise.all(
            components.map(async (id) => ({
                id,
                item: await client.fetchComposition(id)
            }))
        ),
        Promise.all(
            allComponentIds.map(async (id) => client.getRecipesForComponent(id))
        ),
        Promise.all(
            allComponentIds.map(async (id) => client.getPatternsForComponent(id))
        )
    ]);

    const toLabel = (filePath: string) =>
        relative(config.rootDir, filePath).replaceAll("\\", "/") || filePath;

    const plannedFiles: PlannedFile[] = [];
    const seenOutPaths = new Set<string>();

    const addPlannedFile = (file: PlannedFile) => {
        if (seenOutPaths.has(file.outPath)) {
            return;
        }
        seenOutPaths.add(file.outPath);
        plannedFiles.push(file);
    };

    for (const { dep, item } of fetchedDeps) {
        const filename = jsx
            ? item.file.name.replace(/\.tsx$/, ".jsx").replace(/\.ts$/, ".js")
            : item.file.name;
        const outPath = join(outdir, filename);
        const content = transformRegistryContent(item.file.content, {
            type: "component",
            jsx,
            styledSystemAlias: config.aliases.styledSystem
        });
        addPlannedFile({
            id: dep,
            kind: "dependency",
            filename,
            outPath,
            label: toLabel(outPath),
            content
        });
    }

    for (const { id, item } of fetchedComponents) {
        const filename = jsx
            ? item.file.name.replace(/\.tsx$/, ".jsx").replace(/\.ts$/, ".js")
            : item.file.name;
        const outPath = join(outdir, filename);
        const content = transformRegistryContent(item.file.content, {
            type: "component",
            jsx,
            styledSystemAlias: config.aliases.styledSystem
        });
        addPlannedFile({
            id,
            kind: "component",
            filename,
            outPath,
            label: toLabel(outPath),
            content
        });
    }

    for (const recipes of componentRecipes) {
        for (const recipe of recipes) {
            const filename = jsx ? `${recipe.id}.js` : `${recipe.id}.ts`;
            const outPath = join(recipesDir, filename);
            const content = transformRegistryContent(recipe.content, {
                type: "recipe",
                jsx
            });
            addPlannedFile({
                id: recipe.id,
                kind: "recipe",
                filename,
                outPath,
                label: toLabel(outPath),
                content
            });
        }
    }

    for (const patterns of componentPatterns) {
        for (const pattern of patterns) {
            const filename = jsx ? `${pattern.id}.js` : `${pattern.id}.ts`;
            const outPath = join(patternsDir, filename);
            const content = transformRegistryContent(pattern.content, {
                type: "pattern",
                jsx
            });
            addPlannedFile({
                id: pattern.id,
                kind: "pattern",
                filename,
                outPath,
                label: toLabel(outPath),
                content
            });
        }
    }

    if (dryRun) {
        for (const file of plannedFiles) {
            if (file.kind === "recipe") {
                printRecipeSync({ content: file.content, filename: file.filename });
            } else if (file.kind === "pattern") {
                printPatternSync({ content: file.content, filename: file.filename });
            } else {
                printFileSync({
                    type: "component",
                    id: file.id,
                    component: file.id,
                    npmDependencies: [],
                    fileDependencies: [],
                    hasRecipe: false,
                    hasPattern: false,
                    file: { name: file.filename, content: file.content }
                });
            }
        }
        if (!silentOutro) {
            p.outro("🎉 Done!");
        }
        return;
    }

    // Resolve conflicts sequentially BEFORE spinners start so interactive prompts render cleanly
    const conflictResolver = createConflictResolver({ force, yes });
    const filesToWrite: PlannedFile[] = [];
    const skippedFiles: string[] = [];
    const skippedRecipes: string[] = [];
    const skippedPatterns: string[] = [];
    let unchangedCount = 0;

    for (const file of plannedFiles) {
        const decision = await conflictResolver.resolve({
            filePath: file.outPath,
            label: file.label,
            incomingContent: file.content
        });

        if (decision === "write") {
            filesToWrite.push(file);
        } else if (decision === "unchanged") {
            unchangedCount++;
        } else {
            if (file.kind === "recipe") {
                skippedRecipes.push(file.id);
            } else if (file.kind === "pattern") {
                skippedPatterns.push(file.id);
            } else {
                skippedFiles.push(file.id);
            }
        }
    }

    const depFilesToWrite = filesToWrite.filter((f) => f.kind === "dependency");
    const compFilesToWrite = filesToWrite.filter((f) => f.kind === "component");
    const recipeFilesToWrite = filesToWrite.filter((f) => f.kind === "recipe");
    const patternFilesToWrite = filesToWrite.filter((f) => f.kind === "pattern");

    const hasAnyRecipes = plannedFiles.some((f) => f.kind === "recipe");
    const hasAnyPatterns = plannedFiles.some((f) => f.kind === "pattern");

    await tasks([
        {
            title: "Installing required dependencies...",
            enabled: !!missingNpmDependencies.length && !skipInstall,
            task: () => installCommand(missingNpmDependencies, { cwd: config.rootDir })
        },
        {
            title: "Writing file dependencies",
            enabled: depFilesToWrite.length > 0,
            task: async () => {
                await Promise.all(
                    depFilesToWrite.map((file) => writeFile(file.outPath, file.content, "utf-8"))
                );
                return "File dependencies written";
            }
        },
        {
            title: "Writing recipes",
            enabled: hasAnyRecipes && (recipeFilesToWrite.length > 0 || config.barrel.recipes),
            task: async () => {
                await Promise.all(
                    recipeFilesToWrite.map((file) => writeFile(file.outPath, file.content, "utf-8"))
                );
                if (config.barrel.recipes) {
                    await writeRecipesIndexFile(recipesDir, jsx, debug);
                }
                return "Recipes written";
            }
        },
        {
            title: "Writing patterns",
            enabled: hasAnyPatterns && (patternFilesToWrite.length > 0 || config.barrel.patterns),
            task: async () => {
                await Promise.all(
                    patternFilesToWrite.map((file) =>
                        writeFile(file.outPath, file.content, "utf-8")
                    )
                );
                if (config.barrel.patterns) {
                    await writePatternsIndexFile(patternsDir, jsx, debug);
                }
                return "Patterns written";
            }
        },
        {
            title: "Writing selected components",
            enabled: compFilesToWrite.length > 0,
            task: async () => {
                await Promise.all(
                    compFilesToWrite.map((file) => writeFile(file.outPath, file.content, "utf-8"))
                );
                return "Selected components written";
            }
        },
        {
            title: "Generating components index file",
            enabled: config.barrel.components,
            task: async () => {
                await writeComponentsIndexFile(outdir, jsx, debug, {
                    excludeFileStems: moduleFileStems
                });
                return "Components index file generated";
            }
        },
        {
            title: "Running panda codegen",
            enabled:
                !skipCodegen &&
                (recipeFilesToWrite.length > 0 || patternFilesToWrite.length > 0),
            task: async () => {
                await pandaCodegenCommand(config.rootDir);
                return "panda codegen finished";
            }
        }
    ], { silent });

    if (!silent && unchangedCount > 0 && filesToWrite.length === 0) {
        p.log.info(
            `${unchangedCount} file${unchangedCount > 1 ? "s are" : " is"} already up to date.`
        );
    }

    if (!silent && skippedFiles.length) {
        p.log.warn(
            `Skipped ${skippedFiles.length} modified component file${
                skippedFiles.length > 1 ? "s" : ""
            }. Use --force to overwrite.`
        );
    }

    if (!silent && skippedRecipes.length) {
        p.log.warn(
            `Skipped ${skippedRecipes.length} modified recipe file${
                skippedRecipes.length > 1 ? "s" : ""
            }. Use --force to overwrite.`
        );
    }

    if (!silent && skippedPatterns.length) {
        p.log.warn(
            `Skipped ${skippedPatterns.length} modified pattern file${
                skippedPatterns.length > 1 ? "s" : ""
            }. Use --force to overwrite.`
        );
    }

    if (!silent && !silentOutro) {
        p.outro("🎉 Done!");
    }
}

export const AddCommand = new Command("add")
    .description("Add components to your project")
    .argument("[components...]", "components to add")
    .option("-d, --dry-run", "Dry run")
    .option("--skip-install", "Skip dependency installation")
    .option("--skip-codegen", "Skip running panda codegen")
    .option("--outdir <dir>", "Output directory to write the components")
    .option("--cwd <dir>", "Working directory to resolve dreamy.json from")
    .option("--registry <url-or-path>", "Registry URL or local directory path")
    .option("--all", "Add all components")
    .option("-f, --force", "Overwrite existing files without prompting")
    .option("-y, --yes", "Non-interactive mode (skip modified existing files unless --force)")
    .option("--tsx", "Output TypeScript/TSX files")
    .option("--no-tsx", "Convert output files to JavaScript/JSX")
    .action(async (selectedComponents: string[], flags: unknown) => {
        const parsedFlags = addCommandFlagsSchema.parse(flags);

        const config = await loadDreamyConfig({
            cwd: parsedFlags.cwd,
            outdir: parsedFlags.outdir,
            tsx: parsedFlags.tsx,
            registry: parsedFlags.registry
        });

        debug("config", config);

        await runAddComponents({
            components: selectedComponents,
            config,
            all: parsedFlags.all,
            force: parsedFlags.force,
            yes: parsedFlags.yes,
            dryRun: parsedFlags.dryRun,
            skipInstall: parsedFlags.skipInstall,
            skipCodegen: parsedFlags.skipCodegen
        });
    });
