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
    const importMapBlock =
        styledSystemAlias !== "styled-system"
            ? `    importMap: {
        css: ["${styledSystemAlias}/css"],
        recipes: ["${styledSystemAlias}/recipes"],
        patterns: ["${styledSystemAlias}/patterns"],
        jsx: ["${styledSystemAlias}/jsx", "${config.aliases.ui}"]
    },
`
            : "";

    return `import { createDreamyPresets, dreamyPlugin, splitThemeRecipes } from "@dreamy-ui/panda-preset";
import { defineConfig } from "@pandacss/dev";
import { patterns } from "${patternsImport}";
import { recipes as recipeDefinitions } from "${recipesImport}";

const { recipes, slotRecipes } = splitThemeRecipes(recipeDefinitions);

export default defineConfig({
    preflight: true,
    jsxFramework: "react",
    jsxStyleProps: "all",
    outExtension: "js",
    jsxFactory: "dreamy",
${importMapBlock}    include: [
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

export async function createPandaConfig(
    config: ResolvedDreamyConfig,
    framework: FrameworkConfig,
    options: { useDefaults?: boolean } = {}
): Promise<boolean> {
    const configPath = config.resolvedPaths.pandaConfig;
    const configFile = config.paths.pandaConfig;

    try {
        if (existsSync(configPath)) {
            if (options.useDefaults) {
                p.log.info(`⊘ ${configFile} already exists, keeping existing config`);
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
        p.log.success(`✓ Created ${configFile}`);
        return true;
    } catch (error) {
        p.log.error(
            `✗ Failed to create ${configFile}: ${error instanceof Error ? error.message : String(error)}`
        );
        p.log.warn(
            "💡 You can manually create panda.config.ts using the example from:\n" +
                "   https://dreamy-ui.com/docs/guide/installation"
        );
        return false;
    }
}

export async function setupPostCSS(
    cwd: string,
    framework: FrameworkConfig,
    options: { skipConfirm?: boolean } = {}
): Promise<boolean> {
    try {
        if (framework.type !== "nextjs") {
            return true;
        }

        const postcssPath = join(cwd, "postcss.config.mjs");

        if (existsSync(postcssPath)) {
            const content = readFileSync(postcssPath, "utf-8");
            if (content.includes("@pandacss/postcss") && !content.includes("tailwindcss")) {
                p.log.info("⊘ PostCSS already configured for Panda CSS");
                return true;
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
        p.log.success("✓ Created postcss.config.mjs");
        return true;
    } catch (error) {
        p.log.error(
            `✗ Failed to setup PostCSS: ${error instanceof Error ? error.message : String(error)}`
        );
        p.log.warn(
            "💡 For Next.js, manually create postcss.config.mjs with:\n" +
                '   { "plugins": { "@pandacss/postcss": {} } }'
        );
        return false;
    }
}

export async function updateViteConfig(
    cwd: string,
    framework: FrameworkConfig,
    options: { skipConfirm?: boolean } = {}
): Promise<boolean> {
    try {
        if (
            framework.type !== "vite" &&
            framework.type !== "react-router" &&
            framework.type !== "tanstack"
        ) {
            return true;
        }

        const viteConfigFiles = globbySync(
            ["vite.config.ts", "vite.config.js", "vite.config.mts", "vite.config.mjs"],
            { cwd }
        );

        if (viteConfigFiles.length === 0) {
            p.log.warn("⚠ Could not find vite.config file to update");
            return false;
        }

        const viteConfigPath = join(cwd, viteConfigFiles[0]);
        let content = readFileSync(viteConfigPath, "utf-8");

        const hasPandaPlugin =
            /plugins:\s*\[[^\]]*pandacss[^\]]*\]/.test(content) ||
            /plugins:\s*\[[^\]]*@pandacss\/dev\/postcss[^\]]*\]/.test(content);
        const hasTailwindPlugin =
            content.includes("@tailwindcss/vite") || /tailwindcss\(\)/.test(content);

        if (hasPandaPlugin && !hasTailwindPlugin) {
            p.log.info("⊘ Vite config already configured for Panda CSS");
            return true;
        }

        if (!options.skipConfirm) {
            const shouldUpdate = await p.confirm({
                message: "Update vite.config to use Panda CSS PostCSS plugin?",
                initialValue: true
            });

            if (p.isCancel(shouldUpdate) || !shouldUpdate) {
                p.log.warn("⊘ Skipped vite.config update");
                p.log.info(
                    "💡 Manually add Panda CSS PostCSS plugin to your vite.config:\n" +
                        '   import pandacss from "@pandacss/dev/postcss";\n' +
                        "   css: { postcss: { plugins: [pandacss] } }"
                );
                return false;
            }
        }

        content = content.replace(
            /import\s+tailwindcss\s+from\s+["']@tailwindcss\/vite["'];?\n?/g,
            ""
        );
        content = content.replace(/tailwindcss\(\)\s*,?\s*/g, "");

        if (!content.includes("@pandacss/dev/postcss")) {
            const importMatch = content.match(/import\s+.*?from\s+["'].*?["'];?/);
            if (importMatch) {
                const insertPosition = content.indexOf(importMatch[0]);
                content =
                    content.slice(0, insertPosition) +
                    'import pandacss from "@pandacss/dev/postcss";\n' +
                    content.slice(insertPosition);
            } else {
                content = `import pandacss from "@pandacss/dev/postcss";\n${content}`;
            }
        }

        const hasCssProperty = /css\s*:\s*\{/.test(content);

        if (hasCssProperty) {
            const postcssIndex = content.search(/postcss\s*:\s*\{/);
            const hasPostcssPlugins =
                postcssIndex !== -1 &&
                content.slice(postcssIndex).search(/plugins\s*:\s*\[/) !== -1;

            if (hasPostcssPlugins) {
                const pluginsArrayMatch = content.match(/plugins\s*:\s*\[([^\]]*)\]/);
                if (pluginsArrayMatch) {
                    const pluginsContent = pluginsArrayMatch[1];
                    if (!pluginsContent.includes("pandacss")) {
                        const arrayStart = content.indexOf(pluginsArrayMatch[0]);
                        const pluginsStart =
                            arrayStart + content.slice(arrayStart).indexOf("[") + 1;
                        const insertPosition = pluginsStart + pluginsContent.trim().length;
                        const separator = pluginsContent.trim() ? ", " : "";
                        content =
                            content.slice(0, insertPosition) +
                            separator +
                            "pandacss" +
                            content.slice(insertPosition);
                    }
                }
            } else {
                const cssMatch = content.match(/css\s*:\s*\{/);
                if (cssMatch) {
                    const cssStart = content.indexOf(cssMatch[0]);
                    const cssBraceStart = cssStart + cssMatch[0].length - 1;
                    const afterBrace = content.slice(cssBraceStart + 1);
                    let braceCount = 1;
                    let nextBracePos = -1;
                    for (let i = 0; i < afterBrace.length; i++) {
                        if (afterBrace[i] === "{") braceCount++;
                        if (afterBrace[i] === "}") braceCount--;
                        if (braceCount === 0) {
                            nextBracePos = i;
                            break;
                        }
                    }
                    const cssContent = nextBracePos > 0 ? afterBrace.slice(0, nextBracePos) : "";
                    const needsComma =
                        cssContent.trim().length > 0 && !cssContent.trim().endsWith(",");
                    const insertPosition = cssBraceStart + 1;
                    const postcssConfig = `${needsComma ? ", " : ""}postcss: { plugins: [pandacss] }`;
                    content =
                        content.slice(0, insertPosition) +
                        postcssConfig +
                        content.slice(insertPosition);
                }
            }
        } else {
            const defineConfigObjectMatch = content.match(/defineConfig\s*\(\s*\{/);
            if (defineConfigObjectMatch) {
                const insertPosition =
                    content.indexOf(defineConfigObjectMatch[0]) + defineConfigObjectMatch[0].length;
                const cssConfig = `
    css: {
        postcss: {
            plugins: [pandacss]
        }
    },`;
                content =
                    content.slice(0, insertPosition) + cssConfig + content.slice(insertPosition);
            } else {
                const defineConfigCallbackMatch = content.match(
                    /defineConfig\s*\(\s*(?:async\s+)?(?:\([^)]*\)|[a-zA-Z_$][a-zA-Z0-9_$]*)\s*=>\s*(\{|\()/
                );
                if (defineConfigCallbackMatch) {
                    const callbackStart = content.indexOf(defineConfigCallbackMatch[0]);
                    const arrowIndex = content.indexOf("=>", callbackStart);
                    const isImplicitReturn = defineConfigCallbackMatch[1] === "(";

                    if (isImplicitReturn) {
                        const matchEnd = callbackStart + defineConfigCallbackMatch[0].length;
                        const braceInParen = content.indexOf("{", matchEnd);
                        if (braceInParen !== -1) {
                            const insertPosition = braceInParen + 1;
                            const cssConfig = `
        css: {
            postcss: {
                plugins: [pandacss]
            }
        },`;
                            content =
                                content.slice(0, insertPosition) +
                                cssConfig +
                                content.slice(insertPosition);
                        } else {
                            p.log.warn("⚠ Could not find config object in implicit return");
                            return false;
                        }
                    } else {
                        const firstBrace = content.indexOf("{", arrowIndex + 2);
                        if (firstBrace === -1) {
                            p.log.warn("⚠ Could not find callback body");
                            return false;
                        }
                        const callbackBody = content.slice(firstBrace);
                        const returnMatch = callbackBody.match(/return\s*\{/);
                        const insertPosition = returnMatch
                            ? firstBrace +
                              callbackBody.indexOf(returnMatch[0]) +
                              returnMatch[0].length
                            : firstBrace + 1;
                        const cssConfig = `
        css: {
            postcss: {
                plugins: [pandacss]
            }
        },`;
                        content =
                            content.slice(0, insertPosition) +
                            cssConfig +
                            content.slice(insertPosition);
                    }
                } else {
                    p.log.warn("⚠ Could not detect defineConfig pattern in vite.config");
                    p.log.info(
                        "💡 Manually add Panda CSS PostCSS plugin to your vite.config:\n" +
                            '   import pandacss from "@pandacss/dev/postcss";\n' +
                            "   css: { postcss: { plugins: [pandacss] } }"
                    );
                    return false;
                }
            }
        }

        await writeFile(viteConfigPath, content, "utf-8");
        p.log.success(`✓ Updated ${viteConfigFiles[0]} with Panda CSS PostCSS plugin`);
        return true;
    } catch (error) {
        p.log.error(
            `✗ Failed to update vite.config: ${error instanceof Error ? error.message : String(error)}`
        );
        p.log.warn(
            "💡 Manually add Panda CSS PostCSS plugin to your vite.config:\n" +
                '   import pandacss from "@pandacss/dev/postcss";\n' +
                "   css: { postcss: { plugins: [pandacss] } }"
        );
        return false;
    }
}

export async function createCSSFile(
    cwd: string,
    cssRelPath: string,
    framework: FrameworkConfig,
    options: { skipConfirm?: boolean } = {}
): Promise<boolean> {
    try {
        const cssPath = join(cwd, cssRelPath);
        ensureDir(dirname(cssPath));

        const cssLayerDirective = "@layer reset, base, tokens, recipes, utilities;\n";

        if (existsSync(cssPath)) {
            const content = readFileSync(cssPath, "utf-8");
            if (content.includes("@layer reset, base, tokens, recipes, utilities")) {
                p.log.info("⊘ CSS file already configured with Panda CSS layers");
                return true;
            }

            if (!options.skipConfirm) {
                const shouldUpdate = await p.confirm({
                    message: `${cssRelPath} exists. Replace with Panda CSS layers?`,
                    initialValue: true
                });

                if (p.isCancel(shouldUpdate) || !shouldUpdate) {
                    p.log.warn("⊘ Skipped CSS file update");
                    return false;
                }
            }

            if (framework.type === "nextjs" || framework.type === "tanstack") {
                await writeFile(cssPath, cssLayerDirective, "utf-8");
                p.log.success(`✓ Replaced ${cssRelPath} with Panda CSS layers`);
            } else {
                await writeFile(cssPath, `${cssLayerDirective}\n${content}`, "utf-8");
                p.log.success(`✓ Updated ${cssRelPath} with Panda CSS layers`);
            }
        } else {
            await writeFile(cssPath, cssLayerDirective, "utf-8");
            p.log.success(`✓ Created ${cssRelPath}`);
        }

        return true;
    } catch (error) {
        p.log.error(
            `✗ Failed to create CSS file: ${error instanceof Error ? error.message : String(error)}`
        );
        p.log.warn(
            `💡 Manually create ${cssRelPath} and add:\n` +
                "   @layer reset, base, tokens, recipes, utilities;"
        );
        return false;
    }
}

export async function ensureCSSImport(
    cwd: string,
    cssRelPath: string,
    framework: FrameworkConfig,
    options: { skipConfirm?: boolean } = {}
): Promise<boolean> {
    try {
        const importPath = join(cwd, framework.cssImportPath);

        if (!existsSync(importPath)) {
            p.log.warn(
                `⚠ Could not find ${framework.cssImportPath} to add CSS import automatically`
            );
            p.log.info(
                "💡 Please manually import the CSS file in your app entry point:\n" +
                    `   import "./${cssRelPath.split("/").pop()}";`
            );
            return false;
        }

        const content = readFileSync(importPath, "utf-8");
        const cssFileName = cssRelPath.split("/").pop() ?? "";

        if (cssFileName && content.includes(cssFileName)) {
            p.log.info("⊘ CSS file is already imported");
            return true;
        }

        if (framework.type === "tanstack") {
            p.log.info(
                "⊘ TanStack Start loads CSS via head links — ensure styles.css is linked in __root.tsx"
            );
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

        await writeFile(importPath, `import "./${cssFileName}";\n${content}`, "utf-8");
        p.log.success(`✓ Added CSS import to ${framework.cssImportPath}`);
        return true;
    } catch (error) {
        p.log.error(
            `✗ Failed to add CSS import: ${error instanceof Error ? error.message : String(error)}`
        );
        return false;
    }
}

export async function replaceTailwindWithDreamy(
    cwd: string,
    cssRelPath: string,
    framework: FrameworkConfig,
    useDefaults: boolean
): Promise<boolean> {
    const shouldReplace = useDefaults
        ? true
        : await p.confirm({
              message: "Tailwind CSS detected. Replace it with Dreamy UI and Panda CSS?",
              initialValue: true
          });

    if (p.isCancel(shouldReplace) || !shouldReplace) {
        p.log.warn("⊘ Skipped Tailwind CSS replacement");
        return false;
    }

    const cssPath = join(cwd, cssRelPath);
    ensureDir(dirname(cssPath));
    await writeFile(cssPath, "@layer reset, base, tokens, recipes, utilities;\n", "utf-8");
    p.log.success(`✓ Replaced ${cssRelPath} with Panda CSS layers`);

    await ensureCSSImport(cwd, cssRelPath, framework, { skipConfirm: true });

    if (framework.type === "nextjs") {
        await setupPostCSS(cwd, framework, { skipConfirm: true });
    } else {
        await updateViteConfig(cwd, framework, { skipConfirm: true });
    }

    return true;
}

export async function updatePackageJson(
    cwd: string,
    options: { useDefaults?: boolean } = {}
): Promise<boolean> {
    try {
        const packageJsonPath = join(cwd, "package.json");

        if (!existsSync(packageJsonPath)) {
            p.log.warn("⚠ Could not find package.json to add prepare script");
            p.log.info(
                '💡 Manually add this script to your package.json:\n   "prepare": "panda codegen"'
            );
            return false;
        }

        const content = readFileSync(packageJsonPath, "utf-8");
        const packageJson = JSON.parse(content) as { scripts?: Record<string, string> };

        if (packageJson.scripts?.prepare) {
            if (packageJson.scripts.prepare.includes("panda codegen")) {
                p.log.info("⊘ prepare script already configured with panda codegen");
                return true;
            }

            if (!options.useDefaults) {
                const shouldUpdate = await p.confirm({
                    message: "prepare script exists but doesn't include 'panda codegen'. Update it?",
                    initialValue: true
                });

                if (p.isCancel(shouldUpdate) || !shouldUpdate) {
                    p.log.warn("⊘ Skipped package.json prepare script update");
                    return false;
                }
            }

            packageJson.scripts.prepare = `${packageJson.scripts.prepare} && panda codegen`;
        } else {
            packageJson.scripts = {
                ...packageJson.scripts,
                prepare: "panda codegen"
            };
        }

        await writeFile(packageJsonPath, `${JSON.stringify(packageJson, null, 2)}\n`, "utf-8");
        p.log.success("✓ Added prepare script to package.json");
        return true;
    } catch (error) {
        p.log.error(
            `✗ Failed to update package.json: ${error instanceof Error ? error.message : String(error)}`
        );
        return false;
    }
}

export async function runPandaCodegen(cwd: string): Promise<boolean> {
    const s = p.spinner();
    try {
        s.start("Running Panda CSS codegen...");
        await pandaCodegenCommand(cwd);
        s.stop("✓ Panda CSS codegen completed");
        return true;
    } catch (error) {
        s.stop("✗ Failed to run Panda codegen");
        p.log.error(`${error instanceof Error ? error.message : String(error)}`);
        p.log.warn("💡 You can manually run Panda codegen:\n   npx panda codegen");
        return false;
    }
}
