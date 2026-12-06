import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import * as p from "@clack/prompts";
import { Command } from "commander";
import { detect } from "package-manager-detector";
import { installCommand, normalizePackageManager } from "../utils/codegen-command";
import { RECOMMENDED_COMPONENTS } from "../utils/components";
import {
    deriveSiblingDirs,
    loadDreamyConfig,
    writeDreamyConfig
} from "../utils/config";
import { createRegistryClient } from "../utils/fetch";
import {
    type FrameworkConfig,
    createCustomFrameworkConfig,
    detectFramework,
    detectTailwind
} from "../utils/init/framework";
import {
    createCSSFile,
    createPandaConfig,
    ensureCSSImport,
    replaceTailwindWithDreamy,
    runPandaCodegen,
    setupPostCSS,
    updatePackageJson,
    updateViteConfig
} from "../utils/init/panda";
import {
    configureAppRoot,
    createDreamyProvider,
    printNextSteps
} from "../utils/init/provider";
import { updateTsConfig } from "../utils/init/tsconfig";
import {
    DEFAULT_REGISTRY_URL,
    DREAMY_CONFIG_FILENAME,
    type DreamyConfig,
    type RegistryManifest
} from "../utils/schema";
import { runAddComponents } from "./add";
import { installDreamyMcp } from "./add-mcp";
import { installDreamySkills } from "./add-skill";

function pinSpec(pkg: string, manifest: RegistryManifest | null): string {
    const range = manifest?.peerRequirements[pkg];
    return range ? `${pkg}@${range}` : pkg;
}

async function getPackageManagerInstallHint(cwd: string): Promise<string> {
    const res = await detect({ cwd });
    const agent = normalizePackageManager(res?.agent);
    const map = {
        npm: "npm install",
        yarn: "yarn add",
        pnpm: "pnpm add",
        bun: "bun add"
    };
    return map[agent];
}

async function installDependencies(cwd: string, manifest: RegistryManifest | null): Promise<boolean> {
    const s = p.spinner();
    const devPkgs = [
        pinSpec("@pandacss/dev", manifest),
        pinSpec("@pandacss/postcss", manifest),
        "@dreamy-ui/cli"
    ];
    const runtimePkgs = [
        pinSpec("@dreamy-ui/react", manifest),
        pinSpec("@dreamy-ui/panda-preset", manifest),
        pinSpec("motion", manifest)
    ];

    try {
        s.start("Installing Panda CSS dev dependencies...");
        await installCommand(devPkgs, { cwd, isDev: true });
        s.message("Installing Dreamy UI packages...");
        await installCommand(runtimePkgs, { cwd });
        s.stop("✓ Dependencies installed successfully");
        return true;
    } catch (error) {
        s.stop("✗ Failed to install dependencies");
        p.log.error(`${error instanceof Error ? error.message : String(error)}`);
        const pmCmd = await getPackageManagerInstallHint(cwd);
        p.log.warn(
            "💡 You can manually install dependencies by running:\n" +
                `   ${pmCmd} -D @pandacss/dev @pandacss/postcss @dreamy-ui/cli\n` +
                `   ${pmCmd} @dreamy-ui/react @dreamy-ui/panda-preset motion`
        );
        return false;
    }
}

async function promptForProjectConfig(opts: {
    framework: FrameworkConfig;
    isTypeScript: boolean;
    useDefaults: boolean;
    registryOverride?: string;
}): Promise<DreamyConfig> {
    const { framework, isTypeScript, useDefaults, registryOverride } = opts;
    const defaultComponentsDir = framework.defaultComponentsDir;
    const defaultSiblings = deriveSiblingDirs(defaultComponentsDir);
    const defaultPandaConfig = isTypeScript ? "panda.config.ts" : "panda.config.js";

    if (useDefaults) {
        return {
            tsx: isTypeScript,
            framework: framework.type,
            paths: {
                components: defaultComponentsDir,
                recipes: defaultSiblings.recipes,
                patterns: defaultSiblings.patterns,
                provider: framework.defaultProviderPath,
                css: framework.cssPath,
                pandaConfig: defaultPandaConfig
            },
            aliases: {
                ui: "@/ui",
                styledSystem: "styled-system"
            },
            barrel: {
                components: true,
                recipes: true,
                patterns: true
            },
            ...(registryOverride ? { registry: registryOverride } : {})
        };
    }

    const componentsInput = await p.text({
        message: "Where should UI components be placed?",
        initialValue: defaultComponentsDir,
        placeholder: defaultComponentsDir,
        validate: (v) => (!v?.trim() ? "Components path is required" : undefined)
    });
    if (p.isCancel(componentsInput)) {
        p.cancel("Initialization cancelled");
        process.exit(0);
    }
    const componentsDir = componentsInput.trim().replaceAll("\\", "/");
    const derivedSiblings = deriveSiblingDirs(componentsDir);

    const recipesInput = await p.text({
        message: "Where should Panda recipes be placed?",
        initialValue: derivedSiblings.recipes,
        placeholder: derivedSiblings.recipes,
        validate: (v) => (!v?.trim() ? "Recipes path is required" : undefined)
    });
    if (p.isCancel(recipesInput)) {
        p.cancel("Initialization cancelled");
        process.exit(0);
    }
    const recipesDir = recipesInput.trim().replaceAll("\\", "/");

    const patternsInput = await p.text({
        message: "Where should Panda patterns be placed?",
        initialValue: derivedSiblings.patterns,
        placeholder: derivedSiblings.patterns,
        validate: (v) => (!v?.trim() ? "Patterns path is required" : undefined)
    });
    if (p.isCancel(patternsInput)) {
        p.cancel("Initialization cancelled");
        process.exit(0);
    }
    const patternsDir = patternsInput.trim().replaceAll("\\", "/");

    const uiAliasInput = await p.text({
        message: "What import alias should point to your UI components?",
        initialValue: "@/ui",
        placeholder: "@/ui",
        validate: (v) => (!v?.trim() ? "UI alias is required" : undefined)
    });
    if (p.isCancel(uiAliasInput)) {
        p.cancel("Initialization cancelled");
        process.exit(0);
    }
    const uiAlias = uiAliasInput.trim();

    const styledSystemAliasInput = await p.text({
        message: "What import alias should be used for Panda styled-system?",
        initialValue: "styled-system",
        placeholder: "styled-system",
        validate: (v) => (!v?.trim() ? "styled-system alias is required" : undefined)
    });
    if (p.isCancel(styledSystemAliasInput)) {
        p.cancel("Initialization cancelled");
        process.exit(0);
    }
    const styledSystemAlias = styledSystemAliasInput.trim();

    const componentsBarrel = await p.confirm({
        message: "Generate a barrel index file in your components directory?",
        initialValue: true
    });
    if (p.isCancel(componentsBarrel)) {
        p.cancel("Initialization cancelled");
        process.exit(0);
    }

    return {
        tsx: isTypeScript,
        framework: framework.type,
        paths: {
            components: componentsDir,
            recipes: recipesDir,
            patterns: patternsDir,
            provider: framework.defaultProviderPath,
            css: framework.cssPath,
            pandaConfig: defaultPandaConfig
        },
        aliases: {
            ui: uiAlias,
            styledSystem: styledSystemAlias
        },
        barrel: {
            components: componentsBarrel,
            recipes: true,
            patterns: true
        },
        ...(registryOverride ? { registry: registryOverride } : {})
    };
}

interface InitCommandFlags {
    yes?: boolean;
    cwd?: string;
    registry?: string;
    skipInstall?: boolean;
    skipComponents?: boolean;
    skipCodegen?: boolean;
}

export const InitCommand = new Command("init")
    .description("Initialize Dreamy UI in your project")
    .option("-y, --yes", "Skip all prompts and use defaults")
    .option("--cwd <dir>", "Working directory to initialize Dreamy UI in")
    .option("--registry <url-or-path>", "Registry URL or local directory path")
    .option("--skip-install", "Skip dependency installation")
    .option("--skip-components", "Skip adding default components")
    .option("--skip-codegen", "Skip running panda codegen")
    .action(async (flags: InitCommandFlags) => {
        const cwd = resolve(flags.cwd ?? process.cwd());
        const useDefaults = flags.yes ?? false;

        p.intro("🌙 Dreamy UI Initialization");

        const isTypeScript = existsSync(join(cwd, "tsconfig.json"));
        p.log.info(`Using ${isTypeScript ? "TypeScript" : "JavaScript"}`);

        let framework = detectFramework(cwd, isTypeScript);
        if (!framework) {
            if (useDefaults) {
                framework = createCustomFrameworkConfig(cwd, isTypeScript);
                p.log.warn(
                    "⚠ Could not detect a known framework; continuing with custom project defaults"
                );
            } else {
                const continueCustom = await p.confirm({
                    message:
                        "Could not detect Next.js, React Router v7, TanStack Start, or Vite. Continue with a custom setup?",
                    initialValue: true
                });

                if (p.isCancel(continueCustom) || !continueCustom) {
                    p.outro("Initialization cancelled");
                    process.exit(1);
                }

                framework = createCustomFrameworkConfig(cwd, isTypeScript);
            }
        } else {
            p.log.success(`✓ Detected framework: ${framework.type}`);
        }

        // Prompt for paths/aliases and persist dreamy.json
        const existingConfigPath = join(cwd, DREAMY_CONFIG_FILENAME);
        let shouldWriteConfig = true;
        if (existsSync(existingConfigPath) && !useDefaults) {
            const overwrite = await p.confirm({
                message: `${DREAMY_CONFIG_FILENAME} already exists. Reconfigure it?`,
                initialValue: false
            });
            if (p.isCancel(overwrite)) {
                p.cancel("Initialization cancelled");
                process.exit(0);
            }
            shouldWriteConfig = overwrite;
        }

        if (shouldWriteConfig) {
            const draftedConfig = await promptForProjectConfig({
                framework,
                isTypeScript,
                useDefaults,
                registryOverride: flags.registry
            });
            await writeDreamyConfig(cwd, draftedConfig);
            p.log.success(`✓ Created ${DREAMY_CONFIG_FILENAME}`);
        } else {
            p.log.info(`⊘ Using existing ${DREAMY_CONFIG_FILENAME}`);
        }

        const config = await loadDreamyConfig({
            cwd,
            registry: flags.registry
        });

        // Best-effort manifest fetch to install exact compatible peer versions
        const registryClient = createRegistryClient(
            config.registry || process.env.REGISTRY_URL || DEFAULT_REGISTRY_URL
        );
        const manifest = await registryClient.fetchManifest();

        if (!flags.skipInstall) {
            await installDependencies(cwd, manifest);
        } else {
            p.log.info("⊘ Skipped dependency installation");
        }

        await createPandaConfig(config, framework, { useDefaults });
        await updatePackageJson(cwd, { useDefaults });

        const cssRelPath = config.paths.css ?? framework.cssPath;
        const hasTailwind = detectTailwind(cwd, cssRelPath);

        if (hasTailwind) {
            const replaced = await replaceTailwindWithDreamy(cwd, cssRelPath, framework, useDefaults);
            if (!replaced) {
                await setupPostCSS(cwd, framework, { skipConfirm: useDefaults });
                await updateViteConfig(cwd, framework, { skipConfirm: useDefaults });
                await createCSSFile(cwd, cssRelPath, framework, { skipConfirm: useDefaults });
                await ensureCSSImport(cwd, cssRelPath, framework, { skipConfirm: useDefaults });
            }
        } else {
            await setupPostCSS(cwd, framework, { skipConfirm: useDefaults });
            await updateViteConfig(cwd, framework, { skipConfirm: useDefaults });
            await createCSSFile(cwd, cssRelPath, framework, { skipConfirm: useDefaults });
            await ensureCSSImport(cwd, cssRelPath, framework, { skipConfirm: useDefaults });
        }

        if (config.tsx) {
            await updateTsConfig(config, { useDefaults });
        }

        const providerCreated = await createDreamyProvider(config, framework);
        if (providerCreated && framework.type !== "custom") {
            await configureAppRoot(config, framework, useDefaults);
        } else {
            printNextSteps(config, framework);
        }

        if (!flags.skipComponents) {
            try {
                await runAddComponents({
                    components: RECOMMENDED_COMPONENTS,
                    config,
                    yes: true,
                    skipInstall: Boolean(flags.skipInstall),
                    skipCodegen: true,
                    silentOutro: true
                });
            } catch (error) {
                p.log.warn(
                    `⚠ Failed to add recommended components: ${
                        error instanceof Error ? error.message : String(error)
                    }`
                );
                p.log.info(
                    `💡 You can add them manually later:\n   npx dreamy add ${RECOMMENDED_COMPONENTS.join(" ")}`
                );
            }
        } else {
            p.log.info("⊘ Skipped adding default components");
        }

        if (!flags.skipCodegen && !flags.skipInstall) {
            await runPandaCodegen(cwd);
        } else {
            p.log.info("⊘ Skipped Panda CSS codegen");
        }

        const shouldAddSkills = useDefaults
            ? false
            : await p.confirm({
                  message: "Add Dreamy UI agent skills to your project?",
                  initialValue: true
              });

        if (!p.isCancel(shouldAddSkills) && shouldAddSkills) {
            await installDreamySkills(cwd);
        } else {
            p.log.info(
                "⊘ Skipped skills. You can add them later with: npx @dreamy-ui/cli add-skill"
            );
        }

        const shouldAddMcp = useDefaults
            ? false
            : await p.confirm({
                  message: "Add Dreamy UI MCP server to your AI clients?",
                  initialValue: true
              });

        if (!p.isCancel(shouldAddMcp) && shouldAddMcp) {
            await installDreamyMcp(cwd, { useDefaults });
        } else {
            p.log.info(
                "⊘ Skipped MCP setup. You can add it later with: npx @dreamy-ui/cli add-mcp"
            );
        }

        p.log.info(
            '💡 If you see TypeScript errors after init, restart the TS server: press F1, then run "TypeScript: Restart TS Server".'
        );
        p.outro("✨ Dreamy UI initialized successfully!");
    });
