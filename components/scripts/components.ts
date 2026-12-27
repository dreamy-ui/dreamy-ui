import { randomUUID } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { rename, unlink, writeFile } from "node:fs/promises";
import { basename, extname, join } from "node:path";
import { consola } from "consola";
import { ensureDirSync } from "fs-extra";
import {
    MONOREPO_ROOT,
    REGISTRY_DIR,
    getComponentDirectories,
    getPublicDirectory
} from "./paths";

function getImports(content: string) {
    const imports = new Set<string>();
    const matches = Array.from(content.matchAll(/from ["'](.+)["']/g));
    for (const match of matches) {
        imports.add(match[1]);
    }
    return imports;
}

export function getPackageName(specifier: string): string {
    if (specifier.startsWith("@")) {
        const parts = specifier.split("/");
        return parts.length >= 2 ? `${parts[0]}/${parts[1]}` : specifier;
    }
    return specifier.split("/")[0];
}

function isNpmDependency(dependencies: Set<string>, _import: string): boolean {
    return dependencies.has(getPackageName(_import));
}

function isFileDependency(_import: string) {
    return _import.startsWith(".") || _import.startsWith("compositions/ui");
}

export function resolveDependency(
    specifier: string,
    dependencies: Set<string> | string[]
): string | undefined {
    const depSet = Array.isArray(dependencies) ? new Set(dependencies) : dependencies;
    const pkgName = getPackageName(specifier);
    return depSet.has(pkgName) ? pkgName : undefined;
}

function normalizeFileDependency(importPath: string) {
    const siblingMatch = importPath.match(/^\.\.\/([^/]+)\/\1(?:\.(?:tsx|ts|jsx|js))?$/);
    if (siblingMatch) {
        return `./${siblingMatch[1]}`;
    }

    const crossModuleMatch = importPath.match(/^\.\.\/[^/]+\/([^/]+?)(?:\.(?:tsx|ts|jsx|js))?$/);
    if (crossModuleMatch) {
        return `./${crossModuleMatch[1]}`;
    }

    const folderMatch = importPath.match(/^\.\.\/([^/]+)$/);
    if (folderMatch) {
        return `./${folderMatch[1]}`;
    }

    const localMatch = importPath.match(/^\.\/([^/]+)(?:\.(?:tsx|ts|jsx|js))?$/);
    if (localMatch) {
        return `./${localMatch[1]}`;
    }

    if (importPath.startsWith("compositions/ui")) {
        return importPath.replace(/^compositions\/ui\//, "./");
    }

    return importPath;
}

function transformContentForOutput(content: string) {
    return content
        .replace(
            /from (["'])\.\.\/([^/"']+)\/\2(?:\.(?:tsx|ts|jsx|js))?\1/g,
            "from $1./$2$1"
        )
        .replace(
            /from (["'])\.\.\/[^/"']+\/([^/"']+)(?:\.(?:tsx|ts|jsx|js))?\1/g,
            "from $1./$2$1"
        )
        .replace(/from (["'])\.\.\/([^/"']+)\1/g, "from $1./$2$1")
        .replace(/components\/ui/g, ".");
}

function getDependencies(imports: Set<string>, dependencies: Set<string>) {
    const fileDependencies = new Set<string>();
    const npmDependencies = new Set<string>();

    for (const _import of Array.from(imports)) {
        if (isFileDependency(_import)) {
            fileDependencies.add(normalizeFileDependency(_import));
        } else if (isNpmDependency(dependencies, _import)) {
            const dependency = resolveDependency(_import, dependencies);
            if (dependency) {
                npmDependencies.add(dependency);
            }
        }
    }

    return { fileDependencies, npmDependencies };
}

function camelToKebabCase(str: string): string {
    return str.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}

function parseRecipeId(content: string): string[] {
    const recipeIds: string[] = [];

    const importMatches = content.matchAll(
        /import\s+\{([^}]+)\}\s+from\s+["']styled-system\/recipes["']/g
    );
    for (const importMatch of importMatches) {
        const imports = importMatch[1];
        const importList = imports.split(",").map((item) => item.trim());
        for (const item of importList) {
            if (item.startsWith("type ")) {
                continue;
            }
            const match = item.match(/^(\w+)/);
            if (match) {
                recipeIds.push(camelToKebabCase(match[1]));
            }
        }
    }

    const simpleImportMatches = content.matchAll(
        /import\s+(\w+)\s+from\s+["']styled-system\/recipes["']/g
    );
    for (const simpleImportMatch of simpleImportMatches) {
        recipeIds.push(camelToKebabCase(simpleImportMatch[1]));
    }

    return [...new Set(recipeIds)];
}

function parsePatternId(content: string): string[] {
    const patternIds: string[] = [];

    const importMatches = content.matchAll(
        /import\s+\{([^}]+)\}\s+from\s+["']styled-system\/patterns["']/g
    );
    for (const importMatch of importMatches) {
        const imports = importMatch[1];
        const importList = imports.split(",").map((item) => item.trim());
        for (const item of importList) {
            if (item.startsWith("type ")) {
                continue;
            }
            const match = item.match(/^(\w+)/);
            if (match) {
                patternIds.push(camelToKebabCase(match[1]));
            }
        }
    }

    const simpleImportMatches = content.matchAll(
        /import\s+(\w+)\s+from\s+["']styled-system\/patterns["']/g
    );
    for (const simpleImportMatch of simpleImportMatches) {
        patternIds.push(camelToKebabCase(simpleImportMatch[1]));
    }

    const specificPatternMatches = content.matchAll(
        /import\s+\{([^}]+)\}\s+from\s+["']styled-system\/patterns\/(\w+)["']/g
    );
    for (const specificPatternMatch of specificPatternMatches) {
        const imports = specificPatternMatch[1];
        const importList = imports.split(",").map((item) => item.trim());
        for (const item of importList) {
            if (item.startsWith("type ")) {
                continue;
            }
            const match = item.match(/^(\w+)/);
            if (match) {
                patternIds.push(camelToKebabCase(match[1]));
            }
        }
    }

    return [...new Set(patternIds)];
}

const setFileExtension = (file: string, ext: string) => basename(file, extname(file)) + ext;

const excludedDependencies = ["@dreamy-ui/react", "react", "react-dom", "motion"];

const camelCase = (str: string) => str.charAt(0).toUpperCase() + str.slice(1);

const getFileName = (file: string) => basename(file, extname(file));

const getComponentName = (file: string) => getFileName(file).split("-").map(camelCase).join("");

function isExcludedMetaFile(file: string): boolean {
    if (file.endsWith(".d.ts") || file.endsWith(".d.mts") || file.endsWith(".d.cts")) {
        return true;
    }
    return /\.(test|test-d|stories)\.(tsx|ts)$/.test(file);
}

function isRecipeFile(content: string) {
    return /defineRecipe|defineSlotRecipe/.test(content);
}

export function findColocatedRecipeIds(componentDir: string): string[] {
    if (!existsSync(componentDir)) {
        return [];
    }

    const recipeIds: string[] = [];
    for (const file of readdirSync(componentDir, { encoding: "utf-8" })) {
        if (!file.endsWith(".ts") || isExcludedMetaFile(file)) {
            continue;
        }
        const filePath = join(componentDir, file);
        if (!statSync(filePath).isFile()) {
            continue;
        }
        const content = readFileSync(filePath, "utf-8");
        if (isRecipeFile(content)) {
            recipeIds.push(getFileName(file));
        }
    }

    return recipeIds;
}

function isPatternFile(content: string) {
    return /definePattern/.test(content);
}

function generateRecipes(publicDir: string) {
    const recipes: Array<{
        path: string;
        data: {
            type: string;
            id: string;
            file: { name: string; content: string };
        };
    }> = [];

    for (const componentDir of getComponentDirectories()) {
        const files = readdirSync(componentDir, { encoding: "utf-8" }).filter(
            (file) => file.endsWith(".ts") && !isExcludedMetaFile(file)
        );

        for (const file of files) {
            const filePath = join(componentDir, file);
            if (!statSync(filePath).isFile()) {
                continue;
            }
            const content = readFileSync(filePath, "utf-8");
            if (!isRecipeFile(content)) {
                continue;
            }

            const recipeId = getFileName(file);
            recipes.push({
                path: join(publicDir, "recipes", setFileExtension(file, ".json")),
                data: {
                    type: "recipe",
                    id: recipeId,
                    file: {
                        name: file,
                        content: content.replace(/from "@\/recipes\//g, 'from "./')
                    }
                }
            });
        }
    }

    recipes.push({
        path: join(publicDir, "recipes", "index.json"),
        // @ts-expect-error
        data: recipes.map(({ data }) => ({
            type: data.type,
            id: data.id,
            file: data.file.name
        }))
    });

    return recipes;
}

function generatePatterns(publicDir: string) {
    const patterns: Array<{
        path: string;
        data: {
            type: string;
            id: string;
            file: { name: string; content: string };
        };
    }> = [];

    for (const componentDir of getComponentDirectories()) {
        const files = readdirSync(componentDir, { encoding: "utf-8" }).filter(
            (file) => file.endsWith(".ts") && !isExcludedMetaFile(file)
        );

        for (const file of files) {
            const filePath = join(componentDir, file);
            if (!statSync(filePath).isFile()) {
                continue;
            }
            const content = readFileSync(filePath, "utf-8");
            if (!isPatternFile(content)) {
                continue;
            }

            const patternId = getFileName(file);
            patterns.push({
                path: join(publicDir, "patterns", setFileExtension(file, ".json")),
                data: {
                    type: "pattern",
                    id: patternId,
                    file: {
                        name: file,
                        content: content.replace(/from "@\/patterns\//g, 'from "./')
                    }
                }
            });
        }
    }

    patterns.push({
        path: join(publicDir, "patterns", "index.json"),
        // @ts-expect-error
        data: patterns.map(({ data }) => ({
            type: data.type,
            id: data.id,
            file: data.file.name
        }))
    });

    return patterns;
}

function checkForRecipesOrPatterns(recipeIds: string[], patternIds: string[]) {
    const hasRecipe = !!recipeIds.length;
    const hasPattern = !!patternIds.length;

    return { hasRecipe, hasPattern };
}

function getComponentFiles() {
    const files: Array<{ componentId: string; filePath: string; fileName: string }> = [];

    for (const componentDir of getComponentDirectories()) {
        const componentId = basename(componentDir);
        const filePath = join(componentDir, "index.tsx");
        if (!existsSync(filePath)) {
            continue;
        }

        files.push({ componentId, filePath, fileName: `${componentId}.tsx` });
    }

    return files;
}

function isAuxiliarySourceFile(file: string, content: string) {
    if (file === "index.tsx") {
        return false;
    }

    if (isExcludedMetaFile(file)) {
        return false;
    }

    if (!file.endsWith(".tsx") && !file.endsWith(".ts")) {
        return false;
    }

    if (file.endsWith(".ts") && (isRecipeFile(content) || isPatternFile(content))) {
        return false;
    }

    return true;
}

function getModuleFiles() {
    const files: Array<{ moduleId: string; filePath: string; fileName: string }> = [];
    const seenModulePaths = new Map<string, string>();

    for (const componentDir of getComponentDirectories()) {
        const indexPath = join(componentDir, "index.tsx");
        if (!existsSync(indexPath)) {
            continue;
        }

        for (const file of readdirSync(componentDir, { encoding: "utf-8" })) {
            if (isExcludedMetaFile(file) || (!file.endsWith(".tsx") && !file.endsWith(".ts"))) {
                continue;
            }
            const filePath = join(componentDir, file);
            if (!statSync(filePath).isFile()) {
                continue;
            }
            const content = readFileSync(filePath, "utf-8");
            if (!isAuxiliarySourceFile(file, content)) {
                continue;
            }

            const moduleId = getFileName(file);
            const existing = seenModulePaths.get(moduleId);
            if (existing) {
                throw new Error(
                    `Duplicate auxiliary module id "${moduleId}": ${existing} and ${filePath}`
                );
            }
            seenModulePaths.set(moduleId, filePath);
            files.push({ moduleId, filePath, fileName: file });
        }
    }

    return files;
}

interface RegistryFileData {
    type: string;
    npmDependencies: string[];
    fileDependencies: string[];
    id: string;
    file: {
        name: string;
        content: string;
    };
    component: string;
    hasRecipe: boolean;
    hasPattern: boolean;
    recipeIds?: string[];
    patternIds?: string[];
}

function readJsonFile<T>(filePath: string): T {
    return JSON.parse(readFileSync(filePath, "utf-8")) as T;
}

interface PackageJsonShape {
    version?: string;
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
}

function buildManifest(opts: {
    registryPkg: PackageJsonShape;
    componentCount: number;
    moduleCount: number;
    recipeCount: number;
    patternCount: number;
}) {
    const reactPkgPath = join(MONOREPO_ROOT, "packages", "react", "package.json");
    const pandaPresetPkgPath = join(MONOREPO_ROOT, "packages", "panda-preset", "package.json");

    const reactPkg = existsSync(reactPkgPath) ? readJsonFile<PackageJsonShape>(reactPkgPath) : {};
    const pandaPresetPkg = existsSync(pandaPresetPkgPath)
        ? readJsonFile<PackageJsonShape>(pandaPresetPkgPath)
        : {};

    const registryVersion = opts.registryPkg.version ?? "0.0.0";
    const pandaVersion = opts.registryPkg.devDependencies?.["@pandacss/dev"] ?? "^2.8.0";
    const pandaViteVersion = pandaVersion;
    const motionVersion = opts.registryPkg.dependencies?.motion ?? "^15.0.3";
    const reactPkgVersion = reactPkg.version ? `^${reactPkg.version}` : `^${registryVersion}`;
    const pandaPresetVersion = pandaPresetPkg.version
        ? `^${pandaPresetPkg.version}`
        : `^${registryVersion}`;

    const rawDeps = opts.registryPkg.dependencies ?? {};
    const dependencies: Record<string, string> = {};
    for (const depName of Object.keys(rawDeps).sort()) {
        if (excludedDependencies.includes(depName)) {
            continue;
        }
        const version = rawDeps[depName];
        if (version && !version.startsWith("workspace:")) {
            dependencies[depName] = version;
        }
    }

    return {
        schemaVersion: 1,
        version: registryVersion,
        peerRequirements: {
            react: ">=18.0.0",
            "@pandacss/dev": pandaVersion,
            "@pandacss/postcss": pandaVersion,
            "@pandacss/vite": pandaViteVersion,
            "@dreamy-ui/react": reactPkgVersion,
            "@dreamy-ui/panda-preset": pandaPresetVersion,
            motion: motionVersion
        },
        dependencies,
        counts: {
            components: opts.componentCount,
            modules: opts.moduleCount,
            recipes: opts.recipeCount,
            patterns: opts.patternCount
        }
    };
}

export async function main() {
    const publicDir = getPublicDirectory();

    const registryPkg = readJsonFile<PackageJsonShape>(join(REGISTRY_DIR, "package.json"));

    const dependencies = new Set(
        Object.keys(registryPkg.dependencies || {}).filter(
            (dep) => !excludedDependencies.includes(dep)
        )
    );

    const files = getComponentFiles();

    console.log("Component directories:", getComponentDirectories().length);

    const components = files.map(({ componentId, filePath, fileName }) => {
        const content = readFileSync(filePath, "utf-8");
        const { fileDependencies, npmDependencies } = getDependencies(
            getImports(content),
            dependencies
        );

        const recipeIds = [
            ...new Set([
                ...parseRecipeId(content),
                ...findColocatedRecipeIds(join(REGISTRY_DIR, componentId))
            ])
        ];
        const patternIds = parsePatternId(content);

        const { hasRecipe, hasPattern } = checkForRecipesOrPatterns(recipeIds, patternIds);

        return {
            path: join(publicDir, "components", setFileExtension(fileName, ".json")),
            data: {
                type: "component",
                npmDependencies: Array.from(npmDependencies),
                fileDependencies: Array.from(fileDependencies),
                id: componentId,
                file: {
                    name: fileName,
                    content: transformContentForOutput(content)
                },
                component: getComponentName(fileName),
                hasRecipe,
                hasPattern,
                ...(recipeIds.length > 0 && { recipeIds }),
                ...(patternIds.length > 0 && { patternIds })
            } satisfies RegistryFileData
        };
    });

    const moduleFiles = getModuleFiles();
    const modules = moduleFiles.map(({ moduleId, filePath, fileName }) => {
        const content = readFileSync(filePath, "utf-8");
        const { fileDependencies, npmDependencies } = getDependencies(
            getImports(content),
            dependencies
        );
        const recipeIds = parseRecipeId(content);
        const patternIds = parsePatternId(content);
        const { hasRecipe, hasPattern } = checkForRecipesOrPatterns(recipeIds, patternIds);

        return {
            path: join(publicDir, "components", setFileExtension(fileName, ".json")),
            data: {
                type: "module",
                npmDependencies: Array.from(npmDependencies),
                fileDependencies: Array.from(fileDependencies),
                id: moduleId,
                file: {
                    name: fileName,
                    content: transformContentForOutput(content)
                },
                component: getComponentName(fileName),
                hasRecipe,
                hasPattern,
                ...(recipeIds.length > 0 && { recipeIds }),
                ...(patternIds.length > 0 && { patternIds })
            } satisfies RegistryFileData
        };
    });

    const registryCompositions: Array<{ path: string; data: RegistryFileData }> = [
        ...components,
        ...modules
    ];

    const indexFile = {
        path: join(publicDir, "components", "index.json"),
        data: registryCompositions.map(({ data }) => ({
            type: data.type,
            id: data.id,
            file: data.file.name,
            component: data.component,
            npmDependencies: data.npmDependencies,
            fileDependencies: data.fileDependencies,
            hasRecipe: data.hasRecipe,
            hasPattern: data.hasPattern,
            ...(data.recipeIds && { recipeIds: data.recipeIds }),
            ...(data.patternIds && { patternIds: data.patternIds })
        }))
    };

    const recipes = generateRecipes(publicDir);
    const patterns = generatePatterns(publicDir);

    const manifestFile = {
        path: join(publicDir, "manifest.json"),
        data: buildManifest({
            registryPkg,
            componentCount: components.length,
            moduleCount: modules.length,
            recipeCount: recipes.length - 1,
            patternCount: patterns.length - 1
        })
    };

    ensureDirSync(join(publicDir, "components"));
    ensureDirSync(join(publicDir, "recipes"));
    ensureDirSync(join(publicDir, "patterns"));

    const allFiles = [...registryCompositions, indexFile, manifestFile, ...recipes, ...patterns];
    const promises = allFiles.map(async ({ path, data }) => {
        const content = JSON.stringify(data, null, 2);
        if (!content.trim()) {
            throw new Error(`Refusing to write empty registry file: ${path}`);
        }
        if (existsSync(path)) {
            try {
                if (readFileSync(path, "utf-8") === content) {
                    return;
                }
            } catch {
                // Fall through and rewrite if reading fails.
            }
        }
        const tempPath = `${path}.${process.pid}.${randomUUID()}.tmp`;
        try {
            await writeFile(tempPath, content, "utf-8");
            await rename(tempPath, path);
        } catch (error) {
            try {
                await unlink(tempPath);
            } catch {
                // Ignore temp cleanup errors.
            }
            throw error;
        }
    });

    await Promise.all(promises);

    consola.success(
        `Generated ${components.length} components, ${modules.length} modules, ${
            recipes.length - 1
        } recipes, and ${patterns.length - 1} patterns 🎉. Happy coding!`
    );
}

const isMainModule =
    (import.meta as { main?: boolean }).main === true ||
    (typeof process !== "undefined" &&
        Boolean(process.argv[1]) &&
        basename(process.argv[1]).replace(/\.(ts|js|mjs|cjs)$/, "") === "components");

if (isMainModule) {
    main().catch((err) => {
        consola.error(err);
        process.exit(1);
    });
}
