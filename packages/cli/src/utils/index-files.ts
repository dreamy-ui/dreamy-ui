import { access, readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Debugger } from "debug";

const INDEX_FILENAMES = new Set(["index.ts", "index.tsx", "index.js", "index.jsx"]);

interface RecipePatternEntry {
    fileName: string;
    exportName: string;
}

function toCamelCase(str: string): string {
    return str.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
}

function toPascalCase(str: string): string {
    return str
        .split(/[-_]/)
        .filter(Boolean)
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join("");
}

function isIndexFile(file: string): boolean {
    return INDEX_FILENAMES.has(file);
}

function isDeclarationFile(file: string): boolean {
    return file.endsWith(".d.ts") || file.endsWith(".d.mts") || file.endsWith(".d.cts");
}

function isRecipeOrPatternSourceFile(file: string, jsx: boolean): boolean {
    if (isIndexFile(file) || isDeclarationFile(file)) {
        return false;
    }

    return (jsx && file.endsWith(".js")) || (!jsx && file.endsWith(".ts"));
}

function isComponentSourceFile(file: string, jsx: boolean): boolean {
    if (isIndexFile(file) || isDeclarationFile(file)) {
        return false;
    }

    return (
        (jsx && (file.endsWith(".jsx") || file.endsWith(".js"))) ||
        (!jsx && (file.endsWith(".tsx") || file.endsWith(".ts")))
    );
}

async function fileExists(filePath: string): Promise<boolean> {
    try {
        await access(filePath);
        return true;
    } catch {
        return false;
    }
}

function extractExportNames(fileContent: string, expectedExportName: string): string | undefined {
    const exportedNames = new Set<string>();

    for (const match of fileContent.matchAll(/export\s+(?:const|let|var|function|class)\s+(\w+)\b/g)) {
        exportedNames.add(match[1]);
    }

    for (const match of fileContent.matchAll(/export\s+\{([^}]+)\}/g)) {
        for (const rawPart of match[1].split(",")) {
            const part = rawPart.trim();
            if (!part || part.startsWith("type ")) continue;
            const aliasMatch = part.match(/^(\w+)\s+as\s+(\w+)$/);
            if (aliasMatch) {
                exportedNames.add(aliasMatch[2]);
            } else {
                const nameMatch = part.match(/^(\w+)$/);
                if (nameMatch) {
                    exportedNames.add(nameMatch[1]);
                }
            }
        }
    }

    return exportedNames.has(expectedExportName) ? expectedExportName : undefined;
}

function parseRecipePatternCustomEntries(
    content: string,
    objectName: "recipes" | "patterns",
    generatedExportNames: Set<string>
): RecipePatternEntry[] {
    const importMap = new Map<string, string>();
    const importRegex = /import\s+\{\s*(\w+)\s*\}\s+from\s+["']\.\/([^"']+)["'];?/g;

    for (const match of content.matchAll(importRegex)) {
        importMap.set(match[1], match[2]);
    }

    const objectRegex = new RegExp(`export\\s+const\\s+${objectName}\\s*=\\s*\\{([\\s\\S]*?)\\};?`);
    const objectMatch = content.match(objectRegex);
    if (!objectMatch) {
        return [];
    }

    const exportNames = objectMatch[1]
        .split(",")
        .map((segment) => segment.trim().replace(/\/\/.*$/, ""))
        .filter((segment) => /^\w+$/.test(segment));

    const customEntries: RecipePatternEntry[] = [];

    for (const exportName of exportNames) {
        if (generatedExportNames.has(exportName)) {
            continue;
        }

        const fileName = importMap.get(exportName);
        if (fileName) {
            customEntries.push({ fileName, exportName });
        }
    }

    return customEntries;
}

async function getCustomRecipePatternEntries(
    indexPath: string,
    objectName: "recipes" | "patterns",
    generatedEntries: RecipePatternEntry[],
    sourceDir: string,
    sourceExtension: string
): Promise<RecipePatternEntry[]> {
    if (!(await fileExists(indexPath))) {
        return [];
    }

    try {
        const content = await readFile(indexPath, "utf-8");
        const generatedExportNames = new Set(generatedEntries.map((entry) => entry.exportName));
        const customEntries = parseRecipePatternCustomEntries(
            content,
            objectName,
            generatedExportNames
        );

        const validCustomEntries: RecipePatternEntry[] = [];

        for (const entry of customEntries) {
            const sourcePath = join(sourceDir, `${entry.fileName}${sourceExtension}`);
            if (await fileExists(sourcePath)) {
                validCustomEntries.push(entry);
            }
        }

        return validCustomEntries;
    } catch {
        return [];
    }
}

function buildRecipePatternIndexContent(
    entries: RecipePatternEntry[],
    objectName: "recipes" | "patterns"
): string {
    if (entries.length === 0) {
        return `export const ${objectName} = {};\n`;
    }

    const imports = entries
        .map(({ fileName, exportName }) => {
            return `import { ${exportName} } from "./${fileName}";`;
        })
        .join("\n");

    const exports = entries.map(({ exportName }) => exportName).join(",\n    ");

    return `${imports}\n\nexport const ${objectName} = {\n    ${exports}\n};\n`;
}

async function collectRecipePatternEntries(
    sourceDir: string,
    jsx: boolean,
    debug: Debugger
): Promise<RecipePatternEntry[]> {
    let sourceFiles: string[] = [];

    try {
        const allFiles = await readdir(sourceDir);
        sourceFiles = allFiles.filter((file) => isRecipeOrPatternSourceFile(file, jsx)).sort();
    } catch {
        return [];
    }

    const entries: RecipePatternEntry[] = [];

    for (const file of sourceFiles) {
        try {
            const filePath = join(sourceDir, file);
            const fileContent = await readFile(filePath, "utf-8");
            const fileName = file.replace(/\.(ts|js)$/, "");
            const expectedExportName = toCamelCase(fileName);
            const exportName = extractExportNames(fileContent, expectedExportName);

            if (exportName) {
                entries.push({ fileName, exportName });
            } else {
                debug(`No export found for ${expectedExportName} in ${file}`);
            }
        } catch (error) {
            debug(`Failed to read source file ${file}:`, error);
        }
    }

    return entries;
}

async function writeRecipeOrPatternIndexFile(
    sourceDir: string,
    objectName: "recipes" | "patterns",
    jsx: boolean,
    debug: Debugger
) {
    const indexFilename = jsx ? "index.js" : "index.ts";
    const indexPath = join(sourceDir, indexFilename);
    const hasExistingIndex = await fileExists(indexPath);

    const generatedEntries = await collectRecipePatternEntries(sourceDir, jsx, debug);
    if (generatedEntries.length === 0 && !hasExistingIndex) {
        return;
    }

    const sourceExtension = jsx ? ".js" : ".ts";
    const customEntries = await getCustomRecipePatternEntries(
        indexPath,
        objectName,
        generatedEntries,
        sourceDir,
        sourceExtension
    );

    const allEntries = [...generatedEntries, ...customEntries];
    const indexContent = buildRecipePatternIndexContent(allEntries, objectName);

    await writeFile(indexPath, indexContent, "utf-8");
}

export async function writeRecipesIndexFile(recipesDir: string, jsx: boolean, debug: Debugger) {
    await writeRecipeOrPatternIndexFile(recipesDir, "recipes", jsx, debug);
}

export async function writePatternsIndexFile(patternsDir: string, jsx: boolean, debug: Debugger) {
    await writeRecipeOrPatternIndexFile(patternsDir, "patterns", jsx, debug);
}

async function parseCustomComponentExportLines(
    content: string,
    generatedExportLines: Set<string>,
    componentsDir: string
): Promise<string[]> {
    const customExportLines: string[] = [];
    const lines = content.split("\n");

    for (let i = 0; i < lines.length; i++) {
        const trimmedLine = lines[i].trim();
        if (!trimmedLine.startsWith("export ") || trimmedLine === "export {};") {
            continue;
        }

        // Accumulate multi-line export blocks (e.g. `export {\n  Foo,\n  Bar\n} from "./custom";`)
        let statement = trimmedLine;
        let braceDepth =
            (trimmedLine.match(/\{/g)?.length ?? 0) - (trimmedLine.match(/\}/g)?.length ?? 0);
        while (braceDepth > 0 && i + 1 < lines.length) {
            i++;
            const nextLine = lines[i];
            statement += `\n${nextLine}`;
            braceDepth +=
                (nextLine.match(/\{/g)?.length ?? 0) - (nextLine.match(/\}/g)?.length ?? 0);
        }

        const normalizedStatement = statement.trim();
        if (generatedExportLines.has(normalizedStatement)) {
            continue;
        }

        // If this re-exports a relative module (`./foo`), only preserve it if the file still exists
        const relativeTargetMatch = normalizedStatement.match(/from\s+["']\.\/([^"']+)["']/);
        if (relativeTargetMatch) {
            const targetStem = relativeTargetMatch[1].replace(/\.(tsx|ts|jsx|js)$/, "");
            const candidates = [
                `${targetStem}.tsx`,
                `${targetStem}.ts`,
                `${targetStem}.jsx`,
                `${targetStem}.js`,
                join(targetStem, "index.tsx"),
                join(targetStem, "index.ts"),
                join(targetStem, "index.jsx"),
                join(targetStem, "index.js")
            ];
            let targetExists = false;
            for (const candidate of candidates) {
                if (await fileExists(join(componentsDir, candidate))) {
                    targetExists = true;
                    break;
                }
            }
            if (!targetExists) {
                continue;
            }
        }

        customExportLines.push(normalizedStatement);
    }

    return customExportLines;
}

interface WriteComponentsIndexFileOptions {
    excludeFileStems?: Set<string>;
}

export async function writeComponentsIndexFile(
    componentsDir: string,
    jsx: boolean,
    debug: Debugger,
    options: WriteComponentsIndexFileOptions = {}
) {
    const excludeFileStems = options.excludeFileStems ?? new Set<string>();
    const indexFilename = jsx ? "index.js" : "index.ts";
    const indexPath = join(componentsDir, indexFilename);
    const hasExistingIndex = await fileExists(indexPath);

    let componentFiles: string[] = [];

    try {
        const allFiles = await readdir(componentsDir);
        componentFiles = allFiles.filter((file) => isComponentSourceFile(file, jsx)).sort();
    } catch {
        return;
    }

    if (componentFiles.length === 0 && !hasExistingIndex) {
        return;
    }

    const generatedExports: string[] = [];

    for (const file of componentFiles) {
        const fileName = file.replace(/\.(tsx|ts|jsx|js)$/, "");
        if (excludeFileStems.has(fileName)) {
            continue;
        }

        try {
            const filePath = join(componentsDir, file);
            const fileContent = await readFile(filePath, "utf-8");
            const componentName = toPascalCase(fileName);
            const hasRootExport =
                /\bexport\s+(?:const|function)\s+Root\b/.test(fileContent) ||
                /\bexport\s+\{[^}]*\b(?:as\s+)?Root\b/.test(fileContent);

            if (hasRootExport) {
                generatedExports.push(`export * as ${componentName} from "./${fileName}";`);
            } else {
                generatedExports.push(`export * from "./${fileName}";`);
            }
        } catch (error) {
            debug(`Failed to read component file ${file}:`, error);
        }
    }

    const generatedExportLines = new Set(generatedExports);
    let customExportLines: string[] = [];

    if (hasExistingIndex) {
        try {
            const existingContent = await readFile(indexPath, "utf-8");
            customExportLines = await parseCustomComponentExportLines(
                existingContent,
                generatedExportLines,
                componentsDir
            );
        } catch (error) {
            debug("Failed to read existing components index file:", error);
        }
    }

    const allExportLines = [...generatedExports, ...customExportLines];
    if (allExportLines.length === 0) {
        if (hasExistingIndex) {
            await writeFile(indexPath, "export {};\n", "utf-8");
        }
        return;
    }

    const indexContent = `${allExportLines.join("\n")}\n`;
    await writeFile(indexPath, indexContent, "utf-8");
}
