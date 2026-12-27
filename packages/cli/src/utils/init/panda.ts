import { existsSync, readFileSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { dirname, join, relative } from "node:path";
import * as p from "@clack/prompts";
import { globbySync } from "globby";
import { pandaCodegenCommand } from "../codegen-command";
import type { ResolvedDreamyConfig } from "../config";
import { ensureDir } from "../io";
import type { FrameworkConfig } from "./framework";

function toRelativeImport(fromDir: string, targetPath: string): string {
    const rel = relative(fromDir, targetPath).replaceAll("\\", "/");
    return rel.startsWith(".") ? rel : `./${rel}`;
}

function buildIncludeGlobs(config: ResolvedDreamyConfig, includePattern: string): string[] {
    const globs = [includePattern];
    const normalizedComponents = config.paths.components
        .replaceAll("\\", "/")
        .replace(/^\.?\//, "")
        .replace(/\/+$/, "");

    // Determine whether includePattern already covers paths.components (e.g. "./src/**/*" covers "src/components/ui")
    const includePrefix = includePattern.replace(/^\.\//, "").split("/**")[0];
    const alreadyCovered =
        includePrefix.length > 0 &&
        (normalizedComponents === includePrefix ||
            normalizedComponents.startsWith(`${includePrefix}/`));

    if (!alreadyCovered && normalizedComponents) {
        globs.push(`./${normalizedComponents}/**/*.{js,jsx,ts,tsx}`);
    }

    return globs;
}

export function buildPandaConfigContent(
    config: ResolvedDreamyConfig,
    includePattern: string
): string {
    const configDir = dirname(config.resolvedPaths.pandaConfig);
    const patternsImport = toRelativeImport(configDir, config.resolvedPaths.patterns);
    const recipesImport = toRelativeImport(configDir, config.resolvedPaths.recipes);
    const includeGlobs = buildIncludeGlobs(config, includePattern);
    const includeLines = includeGlobs.map((glob) => `        "${glob}"`).join(",\n");

    const styledSystemAlias = config.aliases.styledSystem.replace(/\/+$/, "");
    const uiAlias = config.aliases.ui.replace(/\/+$/, "");

    return `import { createDreamyPresets, dreamyPlugin, splitThemeRecipes } from "@dreamy-ui/panda-preset";
import { defineConfig } from "@pandacss/dev";
import { patterns } from "${patternsImport}";
import { recipes as recipeDefinitions } from "${recipesImport}";

const { recipes, slotRecipes } = splitThemeRecipes(recipeDefinitions);

export default defineConfig({
    preflight: true,
    jsxFramework: "react",
    jsxStyleProps: "all",
    jsxFactory: "dreamy",
    importMap: {
        css: ["${styledSystemAlias}/css"],
        recipes: ["${styledSystemAlias}/recipes"],
        patterns: ["${styledSystemAlias}/patterns"],
        jsx: ["${styledSystemAlias}/jsx", "${uiAlias}"]
    },
    include: [
${includeLines}
    ],
    presets: createDreamyPresets(),
    plugins: [dreamyPlugin()],
    patterns: {
        extend: patterns
    },
    theme: {
        extend: {
            recipes,
            slotRecipes
        }
    },
    globalCss: {
        extend: {}
    },
    staticCss: {
        extend: {}
    }
});
`;
}

export async function ensurePlaceholderBarrels(config: ResolvedDreamyConfig): Promise<void> {
    const ext = config.tsx ? "ts" : "js";
    const recipesIndex = join(config.resolvedPaths.recipes, `index.${ext}`);
    const patternsIndex = join(config.resolvedPaths.patterns, `index.${ext}`);
    const componentsIndex = join(config.resolvedPaths.components, `index.${ext}`);

    ensureDir(config.resolvedPaths.components);
    ensureDir(config.resolvedPaths.recipes);
    ensureDir(config.resolvedPaths.patterns);

    if (!existsSync(recipesIndex)) {
        await writeFile(recipesIndex, "export const recipes = {};\n", "utf-8");
    }
    if (!existsSync(patternsIndex)) {
        await writeFile(patternsIndex, "export const patterns = {};\n", "utf-8");
    }
    if (config.barrel.components && !existsSync(componentsIndex)) {
        await writeFile(componentsIndex, "export {};\n", "utf-8");
    }
}

export async function createPandaConfig(
    config: ResolvedDreamyConfig,
    framework: FrameworkConfig,
    options: { useDefaults?: boolean; overwrite?: boolean; silent?: boolean } = {}
): Promise<boolean> {
    const configPath = config.resolvedPaths.pandaConfig;
    const configFile = config.paths.pandaConfig;

    try {
        if (existsSync(configPath) && !options.overwrite) {
            if (options.useDefaults) {
                if (!options.silent) {
                    p.log.info(`⊘ ${configFile} already exists, keeping existing config`);
                }
                return false;
            }

            const shouldOverwrite = await p.confirm({
                message: `${configFile} already exists. Do you want to overwrite it?`,
                initialValue: false
            });

            if (p.isCancel(shouldOverwrite) || !shouldOverwrite) {
                p.log.warn(`⊘ Skipped ${configFile} creation`);
                return false;
            }
        }

        const content = buildPandaConfigContent(config, framework.includePattern);
        ensureDir(dirname(configPath));
        await writeFile(configPath, content, "utf-8");
        if (!options.silent) {
            p.log.success(`✓ Created ${configFile}`);
        }
        return true;
    } catch (error) {
        if (!options.silent) {
            p.log.error(
                `✗ Failed to create ${configFile}: ${error instanceof Error ? error.message : String(error)}`
            );
            p.log.warn(
                "💡 You can manually create panda.config.ts using the example from:\n" +
                    "   https://dreamy-ui.com/docs/guide/installation"
            );
        }
        return false;
    }
}

export async function setupPostCSS(
    cwd: string,
    framework: FrameworkConfig,
    options: { skipConfirm?: boolean; silent?: boolean } = {}
): Promise<boolean> {
    try {
        if (framework.type !== "nextjs" && framework.type !== "custom") {
            return true;
        }

        const postcssPath = join(cwd, "postcss.config.mjs");

        if (existsSync(postcssPath)) {
            const content = readFileSync(postcssPath, "utf-8");
            if (content.includes("@pandacss/postcss") && !content.includes("tailwindcss")) {
                if (!options.silent) {
                    p.log.info("⊘ PostCSS already configured for Panda CSS");
                }
                return true;
            }

            if (!content.includes("tailwindcss")) {
                if (!options.silent) {
                    p.log.warn(
                        `⚠ postcss.config.mjs already exists with custom plugins. Please add "@pandacss/postcss": {} manually to avoid losing existing plugins.`
                    );
                }
                return false;
            }

            if (!options.skipConfirm) {
                const shouldUpdate = await p.confirm({
                    message: "postcss.config.mjs exists but doesn't include Panda CSS. Update it?",
                    initialValue: true
                });

                if (p.isCancel(shouldUpdate) || !shouldUpdate) {
                    p.log.warn("⊘ Skipped PostCSS configuration");
                    return false;
                }
            }
        }

        const postcssContent = `export default {
    plugins: {
        "@pandacss/postcss": {}
    }
};
`;

        await writeFile(postcssPath, postcssContent, "utf-8");
        if (!options.silent) {
            p.log.success("✓ Created postcss.config.mjs");
        }
        return true;
    } catch (error) {
        if (!options.silent) {
            p.log.error(
                `✗ Failed to setup PostCSS: ${error instanceof Error ? error.message : String(error)}`
            );
            p.log.warn(
                "💡 Manually create postcss.config.mjs with:\n" +
                    '   { "plugins": { "@pandacss/postcss": {} } }'
            );
        }
        return false;
    }
}

function stripTailwindFromViteConfig(content: string): string {
    let updated = content.replace(
        /import\s+tailwindcss\s+from\s+["']@tailwindcss\/vite["'];?\r?\n?/g,
        ""
    );
    updated = updated.replace(/tailwindcss\(\)\s*,?\s*/g, "");
    updated = updated.replace(/,\s*\]/g, "]");
    return updated;
}

export async function updateViteConfig(
    cwd: string,
    framework: FrameworkConfig,
    options: { skipConfirm?: boolean; silent?: boolean } = {}
): Promise<boolean> {
    try {
        if (
            framework.type !== "vite" &&
            framework.type !== "react-router" &&
            framework.type !== "tanstack" &&
            framework.type !== "remix"
        ) {
            return true;
        }

        const viteConfigFiles = globbySync(
            ["vite.config.ts", "vite.config.js", "vite.config.mts", "vite.config.mjs"],
            { cwd }
        );

        if (viteConfigFiles.length === 0) {
            if (!options.silent) {
                p.log.warn("⚠ Could not find vite.config file to update");
            }
            return false;
        }

        const viteConfigPath = join(cwd, viteConfigFiles[0]);
        let content = readFileSync(viteConfigPath, "utf-8");

        const hasPandaPlugin =
            content.includes("@pandacss/vite") ||
            /plugins:\s*\[[^\]]*pandacss[^\]]*\]/.test(content) ||
            /plugins:\s*\[[^\]]*@pandacss\/dev\/postcss[^\]]*\]/.test(content);
        const hasTailwindPlugin =
            content.includes("@tailwindcss/vite") || /tailwindcss\(\)/.test(content);

        if (hasPandaPlugin && !hasTailwindPlugin) {
            if (!options.silent) {
                p.log.info("⊘ Vite config already configured for Panda CSS");
            }
            return true;
        }

        if (!options.skipConfirm) {
            const shouldUpdate = await p.confirm({
                message: "Update vite.config to use @pandacss/vite plugin?",
                initialValue: true
            });

            if (p.isCancel(shouldUpdate) || !shouldUpdate) {
                p.log.warn("⊘ Skipped vite.config update");
                p.log.info(
                    "💡 Manually add @pandacss/vite to your vite.config:\n" +
                        '   import pandacss from "@pandacss/vite";\n' +
                        "   plugins: [pandacss({ transform: true }), ...]"
                );
                return false;
            }
        }

        content = stripTailwindFromViteConfig(content);

        if (!content.includes("@pandacss/vite") && !content.includes("@pandacss/dev/postcss")) {
            const importMatch = content.match(/import\s+.*?from\s+["'].*?["'];?/);
            if (importMatch) {
                const insertPosition = content.indexOf(importMatch[0]);
                content =
                    content.slice(0, insertPosition) +
                    'import pandacss from "@pandacss/vite";\n' +
                    content.slice(insertPosition);
            } else {
                content = `import pandacss from "@pandacss/vite";\n${content}`;
            }

            const pluginsMatch = content.match(/plugins\s*:\s*\[/);
            if (pluginsMatch && pluginsMatch.index != null) {
                const insertAt = pluginsMatch.index + pluginsMatch[0].length;
                const afterBracket = content.slice(insertAt).trimStart();
                const separator = afterBracket.startsWith("]") ? "" : ", ";
                content = `${content.slice(0, insertAt)}pandacss({ transform: true })${separator}${content.slice(insertAt)}`;
            } else {
                const defineConfigObjectMatch = content.match(/defineConfig\s*\(\s*\{/);
                if (defineConfigObjectMatch && defineConfigObjectMatch.index != null) {
                    const insertAt = defineConfigObjectMatch.index + defineConfigObjectMatch[0].length;
                    content = `${content.slice(0, insertAt)}\n    plugins: [pandacss({ transform: true })],${content.slice(insertAt)}`;
                } else {
                    const defineConfigCallbackMatch = content.match(
                        /defineConfig\s*\(\s*(?:async\s+)?(?:\([^)]*\)|[a-zA-Z_$][a-zA-Z0-9_$]*)\s*=>\s*(?:\(\s*\{|(\{))/
                    );
                    if (defineConfigCallbackMatch && defineConfigCallbackMatch.index != null) {
                        const matchStart = defineConfigCallbackMatch.index;
                        const bracePos = content.indexOf("{", matchStart);
                        if (bracePos !== -1) {
                            const afterBrace = content.slice(bracePos);
                            const returnMatch = afterBrace.match(/return\s*\{/);
                            const insertAt = returnMatch && returnMatch.index != null
                                ? bracePos + returnMatch.index + returnMatch[0].length
                                : bracePos + 1;
                            content = `${content.slice(0, insertAt)}\n        plugins: [pandacss({ transform: true })],${content.slice(insertAt)}`;
                        } else {
                            if (!options.silent) {
                                p.log.warn("⚠ Could not detect plugins array in vite.config");
                            }
                            return false;
                        }
                    } else {
                        if (!options.silent) {
                            p.log.warn("⚠ Could not detect defineConfig pattern in vite.config");
                            p.log.info(
                                "💡 Manually add @pandacss/vite to your vite.config:\n" +
                                    '   import pandacss from "@pandacss/vite";\n' +
                                    "   plugins: [pandacss({ transform: true }), ...]"
                            );
                        }
                        return false;
                    }
                }
            }
        }

        await writeFile(viteConfigPath, content, "utf-8");
        if (!options.silent) {
            p.log.success(`✓ Updated ${viteConfigFiles[0]} with @pandacss/vite plugin`);
        }
        return true;
    } catch (error) {
        if (!options.silent) {
            p.log.error(
                `✗ Failed to update vite.config: ${error instanceof Error ? error.message : String(error)}`
            );
            p.log.warn(
                "💡 Manually add @pandacss/vite to your vite.config:\n" +
                    '   import pandacss from "@pandacss/vite";\n' +
                    "   plugins: [pandacss({ transform: true }), ...]"
            );
        }
        return false;
    }
}

export async function createCSSFile(
    cwd: string,
    cssRelPath: string,
    framework: FrameworkConfig,
    options: { skipConfirm?: boolean; silent?: boolean } = {}
): Promise<boolean> {
    try {
        const cssPath = join(cwd, cssRelPath);
        ensureDir(dirname(cssPath));

        const cssLayerDirective = "@layer reset, base, tokens, recipes, utilities;\n";

        if (existsSync(cssPath)) {
            const content = readFileSync(cssPath, "utf-8");
            if (content.includes("@layer reset, base, tokens, recipes, utilities")) {
                if (!options.silent) {
                    p.log.info("⊘ CSS file already configured with Panda CSS layers");
                }
                return true;
            }

            if (!options.skipConfirm) {
                const shouldUpdate = await p.confirm({
                    message: `${cssRelPath} exists. Prepend Panda CSS layers?`,
                    initialValue: true
                });

                if (p.isCancel(shouldUpdate) || !shouldUpdate) {
                    p.log.warn("⊘ Skipped CSS file update");
                    return false;
                }
            }

            await writeFile(cssPath, `${cssLayerDirective}\n${content}`, "utf-8");
            if (!options.silent) {
                p.log.success(`✓ Updated ${cssRelPath} with Panda CSS layers`);
            }
        } else {
            await writeFile(cssPath, cssLayerDirective, "utf-8");
            if (!options.silent) {
                p.log.success(`✓ Created ${cssRelPath}`);
            }
        }

        return true;
    } catch (error) {
        if (!options.silent) {
            p.log.error(
                `✗ Failed to create CSS file: ${error instanceof Error ? error.message : String(error)}`
            );
            p.log.warn(
                `💡 Manually create ${cssRelPath} and add:\n` +
                    "   @layer reset, base, tokens, recipes, utilities;"
            );
        }
        return false;
    }
}

export async function ensureCSSImport(
    cwd: string,
    cssRelPath: string,
    framework: FrameworkConfig,
    options: { skipConfirm?: boolean; silent?: boolean } = {}
): Promise<boolean> {
    try {
        const importPath = join(cwd, framework.cssImportPath);

        if (!existsSync(importPath)) {
            if (!options.silent) {
                p.log.warn(
                    `⚠ Could not find ${framework.cssImportPath} to add CSS import automatically`
                );
                p.log.info(
                    "💡 Please manually import the CSS file in your app entry point:\n" +
                        `   import "./${cssRelPath.split("/").pop()}";`
                );
            }
            return false;
        }

        const content = readFileSync(importPath, "utf-8");
        const cssFileName = cssRelPath.split("/").pop() ?? "";

        if (cssFileName && content.includes(cssFileName)) {
            if (!options.silent) {
                p.log.info("⊘ CSS file is already imported");
            }
            return true;
        }

        if (framework.type === "tanstack") {
            if (!options.silent) {
                p.log.info(
                    "⊘ TanStack Start loads CSS via head links — ensure styles.css is linked in __root.tsx"
                );
            }
            return true;
        }

        if (!options.skipConfirm) {
            const shouldUpdate = await p.confirm({
                message: `Add CSS import to ${framework.cssImportPath}?`,
                initialValue: true
            });

            if (p.isCancel(shouldUpdate) || !shouldUpdate) {
                p.log.warn("⊘ Skipped CSS import");
                p.log.info(
                    `💡 Manually add this import to ${framework.cssImportPath}:\n` +
                        `   import "./${cssFileName}";`
                );
                return false;
            }
        }

        const relCss = toRelativeImport(dirname(importPath), join(cwd, cssRelPath));
        await writeFile(importPath, `import "${relCss}";\n${content}`, "utf-8");
        if (!options.silent) {
            p.log.success(`✓ Added CSS import to ${framework.cssImportPath}`);
        }
        return true;
    } catch (error) {
        if (!options.silent) {
            p.log.error(
                `✗ Failed to add CSS import: ${error instanceof Error ? error.message : String(error)}`
            );
        }
        return false;
    }
}

const TAILWIND_PACKAGES = ["tailwindcss", "@tailwindcss/vite", "@tailwindcss/postcss"];

async function stripTailwindPackagesFromPackageJson(cwd: string): Promise<string[]> {
    const packageJsonPath = join(cwd, "package.json");
    if (!existsSync(packageJsonPath)) {
        return [];
    }

    try {
        const raw = readFileSync(packageJsonPath, "utf-8");
        const packageJson = JSON.parse(raw) as {
            dependencies?: Record<string, string>;
            devDependencies?: Record<string, string>;
        };
        const removed: string[] = [];

        for (const section of ["dependencies", "devDependencies"] as const) {
            const deps = packageJson[section];
            if (!deps) continue;
            for (const pkg of TAILWIND_PACKAGES) {
                if (pkg in deps) {
                    delete deps[pkg];
                    if (!removed.includes(pkg)) {
                        removed.push(pkg);
                    }
                }
            }
        }

        if (removed.length === 0) {
            return [];
        }

        await writeFile(packageJsonPath, `${JSON.stringify(packageJson, null, 2)}\n`, "utf-8");
        return removed;
    } catch {
        return [];
    }
}

export async function replaceTailwindWithDreamy(
    cwd: string,
    cssRelPath: string,
    framework: FrameworkConfig,
    useDefaults: boolean,
    silent = false
): Promise<boolean> {
    const shouldReplace = useDefaults
        ? true
        : await p.confirm({
              message: "Tailwind CSS detected. Replace it with Dreamy UI and Panda CSS?",
              initialValue: true
          });

    if (p.isCancel(shouldReplace) || !shouldReplace) {
        if (!silent) {
            p.log.warn("⊘ Skipped Tailwind CSS replacement");
        }
        return false;
    }

    const cssPath = join(cwd, cssRelPath);
    ensureDir(dirname(cssPath));
    await writeFile(cssPath, "@layer reset, base, tokens, recipes, utilities;\n", "utf-8");
    if (!silent) {
        p.log.success(`✓ Replaced ${cssRelPath} with Panda CSS layers`);
    }

    await ensureCSSImport(cwd, cssRelPath, framework, { skipConfirm: true, silent });

    if (framework.type === "nextjs" || framework.type === "custom") {
        await setupPostCSS(cwd, framework, { skipConfirm: true, silent });
    } else {
        await updateViteConfig(cwd, framework, { skipConfirm: true, silent });
    }

    const removedTailwindPkgs = await stripTailwindPackagesFromPackageJson(cwd);
    if (removedTailwindPkgs.length > 0 && !silent) {
        p.log.success(
            `✓ Removed Tailwind packages from package.json (${removedTailwindPkgs.join(", ")})`
        );
    }

    return true;
}

export async function updatePackageJson(
    cwd: string,
    options: { useDefaults?: boolean; silent?: boolean } = {}
): Promise<boolean> {
    try {
        const packageJsonPath = join(cwd, "package.json");

        if (!existsSync(packageJsonPath)) {
            if (!options.silent) {
                p.log.warn("⚠ Could not find package.json to add prepare script");
                p.log.info(
                    '💡 Manually add this script to your package.json:\n   "prepare": "panda codegen"'
                );
            }
            return false;
        }

        const content = readFileSync(packageJsonPath, "utf-8");
        const packageJson = JSON.parse(content) as {
            type?: string;
            scripts?: Record<string, string>;
        };
        let modified = false;

        // Panda CSS v2 requires ESM ("type": "module") unless configs use .mjs/.mts
        if (!packageJson.type && !existsSync(join(cwd, "postcss.config.js"))) {
            const shouldSetModule = options.useDefaults
                ? true
                : await p.confirm({
                      message:
                          'Panda CSS v2 requires ESM. Add "type": "module" to package.json?',
                      initialValue: true
                  });
            if (!p.isCancel(shouldSetModule) && shouldSetModule) {
                packageJson.type = "module";
                modified = true;
            }
        }

        if (packageJson.scripts?.prepare) {
            if (packageJson.scripts.prepare.includes("panda codegen")) {
                if (!options.silent) {
                    p.log.info("⊘ prepare script already configured with panda codegen");
                }
            } else {
                let shouldUpdate = Boolean(options.useDefaults);
                if (!options.useDefaults) {
                    const ans = await p.confirm({
                        message: "prepare script exists but doesn't include 'panda codegen'. Update it?",
                        initialValue: true
                    });
                    if (p.isCancel(ans) || !ans) {
                        p.log.warn("⊘ Skipped package.json prepare script update");
                    } else {
                        shouldUpdate = true;
                    }
                }
                if (shouldUpdate) {
                    packageJson.scripts.prepare = `${packageJson.scripts.prepare} && panda codegen`;
                    modified = true;
                }
            }
        } else {
            packageJson.scripts = {
                ...packageJson.scripts,
                prepare: "panda codegen"
            };
            modified = true;
        }

        if (modified) {
            await writeFile(packageJsonPath, `${JSON.stringify(packageJson, null, 2)}\n`, "utf-8");
            if (!options.silent) {
                p.log.success("✓ Updated package.json (ESM + prepare script)");
            }
        }
        return true;
    } catch (error) {
        if (!options.silent) {
            p.log.error(
                `✗ Failed to update package.json: ${error instanceof Error ? error.message : String(error)}`
            );
        }
        return false;
    }
}

export async function runPandaCodegen(
    cwd: string,
    options: { clean?: boolean; silent?: boolean } = {}
): Promise<boolean> {
    if (options.silent) {
        try {
            await pandaCodegenCommand(cwd, { clean: options.clean });
            return true;
        } catch {
            return false;
        }
    }

    const s = p.spinner();
    try {
        s.start("Running Panda CSS codegen...");
        await pandaCodegenCommand(cwd, { clean: options.clean });
        s.stop("✓ Panda CSS codegen completed");
        return true;
    } catch (error) {
        s.stop("✗ Failed to run Panda codegen");
        p.log.error(`${error instanceof Error ? error.message : String(error)}`);
        p.log.warn("💡 You can manually run Panda codegen:\n   bunx panda codegen");
        return false;
    }
}
