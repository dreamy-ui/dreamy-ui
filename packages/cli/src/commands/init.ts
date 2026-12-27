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
    createFrameworkConfigForType,
    detectFramework,
    detectTailwind
} from "../utils/init/framework";
import {
    type DetectedLinterType,
    detectLinter,
    setupPandaLint
} from "../utils/init/lint";
import {
    createCSSFile,
    createPandaConfig,
    ensureCSSImport,
    ensurePlaceholderBarrels,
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
    type DreamyFramework,
    type RegistryManifest,
    frameworkSchema
} from "../utils/schema";
import { runAddComponents } from "./add";
import { installDreamyMcp, parseMcpClients } from "./add-mcp";
import { OPTIONAL_SKILLS, installDreamySkills } from "./add-skill";

export function pinSpec(
    pkg: string,
    manifest: RegistryManifest | null,
    overrideVersion?: string
): string {
    if (overrideVersion) {
        return `${pkg}@${overrideVersion}`;
    }
    const range = manifest?.peerRequirements[pkg] ?? manifest?.dependencies[pkg];
    return range ? `${pkg}@${range}` : pkg;
}

function getPandaIntegrationPkg(framework: FrameworkConfig): string {
    if (framework.type === "nextjs" || framework.type === "custom") {
        return "@pandacss/postcss";
    }
    return "@pandacss/vite";
}

export function getInitDependencySpecs(
    framework: FrameworkConfig,
    manifest: RegistryManifest | null,
    dreamyVersion?: string
): { pandaIntegrationPkg: string; devPkgs: string[]; runtimePkgs: string[] } {
    const version = dreamyVersion?.trim() || undefined;
    const pandaIntegrationPkg = getPandaIntegrationPkg(framework);
    const devPkgs = [
        pinSpec("@pandacss/dev", manifest),
        pinSpec(pandaIntegrationPkg, manifest),
        pinSpec("@dreamy-ui/cli", null, version)
    ];
    const runtimePkgs = [
        pinSpec("@dreamy-ui/react", manifest, version),
        pinSpec("@dreamy-ui/panda-preset", manifest, version),
        pinSpec("@ui-sdk/react", manifest),
        pinSpec("@ui-sdk/core", manifest),
        pinSpec("motion", manifest)
    ];

    return { pandaIntegrationPkg, devPkgs, runtimePkgs };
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

async function installDependencies(
    cwd: string,
    framework: FrameworkConfig,
    manifest: RegistryManifest | null,
    silent = false,
    dreamyVersion?: string
): Promise<boolean> {
    const version = dreamyVersion?.trim() || undefined;
    const { pandaIntegrationPkg, devPkgs, runtimePkgs } = getInitDependencySpecs(
        framework,
        manifest,
        version
    );

    if (silent) {
        try {
            await installCommand(devPkgs, { cwd, isDev: true });
            await installCommand(runtimePkgs, { cwd });
            return true;
        } catch {
            return false;
        }
    }

    const s = p.spinner();
    try {
        s.start(
            version
                ? `Installing Panda CSS and @dreamy-ui/cli@${version}...`
                : "Installing Panda CSS dev dependencies..."
        );
        await installCommand(devPkgs, { cwd, isDev: true });
        s.message(
            version
                ? `Installing Dreamy UI packages (${version})...`
                : "Installing Dreamy UI packages..."
        );
        await installCommand(runtimePkgs, { cwd });
        s.stop("✓ Dependencies installed successfully");
        return true;
    } catch (error) {
        s.stop("✗ Failed to install dependencies");
        p.log.error(`${error instanceof Error ? error.message : String(error)}`);
        const pmCmd = await getPackageManagerInstallHint(cwd);
        const cliSpec = pinSpec("@dreamy-ui/cli", null, version);
        const reactSpec = version ? `@dreamy-ui/react@${version}` : "@dreamy-ui/react";
        const presetSpec = version
            ? `@dreamy-ui/panda-preset@${version}`
            : "@dreamy-ui/panda-preset";
        p.log.warn(
            "💡 You can manually install dependencies by running:\n" +
                `   ${pmCmd} -D @pandacss/dev ${pandaIntegrationPkg} ${cliSpec}\n` +
                `   ${pmCmd} ${reactSpec} ${presetSpec} @ui-sdk/react @ui-sdk/core motion`
        );
        return false;
    }
}

interface PromptProjectConfigOptions {
    framework: FrameworkConfig;
    isTypeScript: boolean;
    useDefaults: boolean;
    registryOverride?: string;
    componentsDir?: string;
    recipesDir?: string;
    patternsDir?: string;
    providerPath?: string;
    cssPath?: string;
    uiAlias?: string;
    styledSystemAlias?: string;
    barrel?: boolean;
}

async function promptForProjectConfig(opts: PromptProjectConfigOptions): Promise<DreamyConfig> {
    const { framework, isTypeScript, useDefaults, registryOverride } = opts;
    const defaultComponentsDir = (opts.componentsDir ?? framework.defaultComponentsDir).replaceAll(
        "\\",
        "/"
    );
    const defaultSiblings = deriveSiblingDirs(defaultComponentsDir);
    const defaultRecipesDir = (opts.recipesDir ?? defaultSiblings.recipes).replaceAll("\\", "/");
    const defaultPatternsDir = (opts.patternsDir ?? defaultSiblings.patterns).replaceAll("\\", "/");
    const defaultProviderPath = (opts.providerPath ?? framework.defaultProviderPath).replaceAll(
        "\\",
        "/"
    );
    const defaultCssPath = (opts.cssPath ?? framework.cssPath).replaceAll("\\", "/");
    const defaultUiAlias = opts.uiAlias ?? "@/ui";
    const defaultStyledSystemAlias = opts.styledSystemAlias ?? "styled-system";
    const defaultBarrel = opts.barrel ?? true;
    const defaultPandaConfig = isTypeScript ? "panda.config.ts" : "panda.config.js";

    if (useDefaults) {
        return {
            tsx: isTypeScript,
            framework: framework.type,
            paths: {
                components: defaultComponentsDir,
                recipes: defaultRecipesDir,
                patterns: defaultPatternsDir,
                provider: defaultProviderPath,
                css: defaultCssPath,
                pandaConfig: defaultPandaConfig
            },
            aliases: {
                ui: defaultUiAlias,
                styledSystem: defaultStyledSystemAlias
            },
            barrel: {
                components: defaultBarrel,
                recipes: defaultBarrel,
                patterns: defaultBarrel
            },
            ...(registryOverride ? { registry: registryOverride } : {})
        };
    }

    const componentsInput = opts.componentsDir
        ? opts.componentsDir
        : await p.text({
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

    const recipesInput = opts.recipesDir
        ? opts.recipesDir
        : await p.text({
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

    const patternsInput = opts.patternsDir
        ? opts.patternsDir
        : await p.text({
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

    const uiAliasInput = opts.uiAlias
        ? opts.uiAlias
        : await p.text({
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

    const styledSystemAliasInput = opts.styledSystemAlias
        ? opts.styledSystemAlias
        : await p.text({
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

    const componentsBarrel =
        opts.barrel !== undefined
            ? opts.barrel
            : await p.confirm({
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
            provider: defaultProviderPath,
            css: defaultCssPath,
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
    force?: boolean;
    cwd?: string;
    registry?: string;
    framework?: string;
    componentsDir?: string;
    recipesDir?: string;
    patternsDir?: string;
    providerPath?: string;
    cssPath?: string;
    uiAlias?: string;
    styledSystemAlias?: string;
    barrel?: boolean;
    tsx?: boolean;
    skills?: boolean;
    optionalSkills?: boolean;
    mcp?: boolean;
    lint?: boolean;
    client?: string;
    agent?: string;
    panda?: boolean;
    dreamyVersion?: string;
    skipInstall?: boolean;
    skipComponents?: boolean;
    skipCodegen?: boolean;
    json?: boolean;
}

export const InitCommand = new Command("init")
    .description("Initialize Dreamy UI in your project")
    .option("-y, --yes", "Skip all prompts and use defaults (auto-enabled in non-TTY)")
    .option("-f, --force", "Overwrite existing dreamy.json and panda.config without prompting")
    .option("--cwd <dir>", "Working directory to initialize Dreamy UI in")
    .option("--registry <url-or-path>", "Registry URL or local directory path")
    .option(
        "--framework <framework>",
        "Override framework detection (nextjs, react-router, tanstack, vite, custom)"
    )
    .option("--components-dir <dir>", "Directory for UI components")
    .option("--recipes-dir <dir>", "Directory for Panda recipes")
    .option("--patterns-dir <dir>", "Directory for Panda patterns")
    .option("--provider-path <path>", "Path for DreamyProvider component")
    .option("--css-path <path>", "Path for global CSS entry file")
    .option("--ui-alias <alias>", "Import alias for UI components (default: @/ui)")
    .option(
        "--styled-system-alias <alias>",
        "Import alias for Panda styled-system (default: styled-system)"
    )
    .option("--no-barrel", "Disable barrel index file generation")
    .option("--tsx", "Force TypeScript mode")
    .option("--no-tsx", "Force JavaScript mode")
    .option("--skills", "Install default agent skills (Dreamy UI, Panda CSS, UI SDK) non-interactively")
    .option("--no-skills", "Skip installing agent skills")
    .option(
        "--optional-skills",
        "Include optional recommended UI/UX design skills (implies --skills)"
    )
    .option("--no-optional-skills", "Skip optional recommended UI/UX design skills")
    .option("--mcp", "Configure Dreamy UI MCP server for AI clients")
    .option("--no-mcp", "Skip configuring Dreamy UI MCP server")
    .option("--lint", "Set up Panda CSS linting (@pandacss/eslint-plugin for ESLint or Oxlint)")
    .option("--no-lint", "Skip Panda CSS linting setup")
    .option(
        "--client <clients>",
        "AI clients for MCP setup (claude,cursor,vscode,windsurf,codex,all)"
    )
    .option("--agent <agents>", "Target AI agents for skills setup (e.g. claude-code,cursor,codex)")
    .option("--panda", "Include Panda CSS MCP server when configuring MCP")
    .option("--no-panda", "Exclude Panda CSS MCP server when configuring MCP")
    .option(
        "--dreamy-version <version>",
        "Version, dist-tag, or specifier to install for @dreamy-ui/* packages (e.g. latest, dev, 2.1.5, workspace:*)"
    )
    .option("--skip-install", "Skip dependency installation")
    .option("--skip-components", "Skip adding default components")
    .option("--skip-codegen", "Skip running panda codegen")
    .option("--json", "Output initialization summary as JSON (implies --yes)")
    .action(async (flags: InitCommandFlags) => {
        const cwd = resolve(flags.cwd ?? process.cwd());
        const useDefaults = Boolean(flags.yes || flags.json || !process.stdin.isTTY);
        const silent = Boolean(flags.json);
        const overwrite = Boolean(flags.force);

        if (!silent) {
            p.intro("🌙 Dreamy UI Initialization");
        }

        const dreamyVersion = flags.dreamyVersion?.trim();
        if (flags.dreamyVersion !== undefined && !dreamyVersion) {
            const msg =
                "Invalid --dreamy-version: expected a non-empty version, dist-tag, or specifier (e.g. latest, dev, 2.1.5, workspace:*).";
            if (silent) {
                console.log(JSON.stringify({ ok: false, error: msg }, null, 2));
            } else {
                p.log.error(msg);
            }
            process.exit(1);
        }

        const isTypeScript =
            flags.tsx !== undefined ? flags.tsx : existsSync(join(cwd, "tsconfig.json"));
        if (!silent) {
            p.log.info(`Using ${isTypeScript ? "TypeScript" : "JavaScript"}`);
        }

        let framework: FrameworkConfig | null = null;
        if (flags.framework) {
            const parsedFw = frameworkSchema.safeParse(flags.framework.trim().toLowerCase());
            if (!parsedFw.success) {
                const msg = `Invalid --framework "${flags.framework}". Expected one of: nextjs, react-router, tanstack, vite, remix, custom.`;
                if (silent) {
                    console.log(JSON.stringify({ ok: false, error: msg }, null, 2));
                } else {
                    p.log.error(msg);
                }
                process.exit(1);
            }
            framework = createFrameworkConfigForType(cwd, parsedFw.data as DreamyFramework, isTypeScript);
            if (!silent) {
                p.log.success(`✓ Using framework: ${framework.type}`);
            }
        } else {
            framework = detectFramework(cwd, isTypeScript);
            if (!framework) {
                if (useDefaults) {
                    framework = createCustomFrameworkConfig(cwd, isTypeScript);
                    if (!silent) {
                        p.log.warn(
                            "⚠ Could not detect a known framework; continuing with custom project defaults"
                        );
                    }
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
            } else if (!silent) {
                p.log.success(`✓ Detected framework: ${framework.type}`);
            }
        }

        const existingConfigPath = join(cwd, DREAMY_CONFIG_FILENAME);
        let shouldWriteConfig = true;
        const hasPathOverrides = Boolean(
            flags.componentsDir ||
                flags.recipesDir ||
                flags.patternsDir ||
                flags.providerPath ||
                flags.cssPath ||
                flags.uiAlias ||
                flags.styledSystemAlias ||
                flags.barrel === false ||
                flags.framework
        );

        if (existsSync(existingConfigPath) && !overwrite && !hasPathOverrides) {
            if (useDefaults) {
                shouldWriteConfig = false;
                if (!silent) {
                    p.log.info(`⊘ Using existing ${DREAMY_CONFIG_FILENAME}`);
                }
            } else {
                const overwritePrompt = await p.confirm({
                    message: `${DREAMY_CONFIG_FILENAME} already exists. Reconfigure it?`,
                    initialValue: false
                });
                if (p.isCancel(overwritePrompt)) {
                    p.cancel("Initialization cancelled");
                    process.exit(0);
                }
                shouldWriteConfig = overwritePrompt;
            }
        }

        if (shouldWriteConfig) {
            const draftedConfig = await promptForProjectConfig({
                framework,
                isTypeScript,
                useDefaults,
                registryOverride: flags.registry,
                componentsDir: flags.componentsDir,
                recipesDir: flags.recipesDir,
                patternsDir: flags.patternsDir,
                providerPath: flags.providerPath,
                cssPath: flags.cssPath,
                uiAlias: flags.uiAlias,
                styledSystemAlias: flags.styledSystemAlias,
                barrel: flags.barrel
            });
            await writeDreamyConfig(cwd, draftedConfig);
            if (!silent) {
                p.log.success(`✓ Created ${DREAMY_CONFIG_FILENAME}`);
            }
        } else if (!useDefaults && !silent) {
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

        let dependenciesInstalled = false;
        if (!flags.skipInstall) {
            dependenciesInstalled = await installDependencies(
                cwd,
                framework,
                manifest,
                silent,
                dreamyVersion
            );
        } else if (!silent) {
            p.log.info("⊘ Skipped dependency installation");
        }

        const cssRelPath = config.paths.css ?? framework.cssPath;
        const hasTailwind = detectTailwind(cwd, cssRelPath);

        if (hasTailwind) {
            const replaced = await replaceTailwindWithDreamy(
                cwd,
                cssRelPath,
                framework,
                useDefaults,
                silent
            );
            if (!replaced) {
                await setupPostCSS(cwd, framework, { skipConfirm: useDefaults, silent });
                await updateViteConfig(cwd, framework, { skipConfirm: useDefaults, silent });
                await createCSSFile(cwd, cssRelPath, framework, { skipConfirm: useDefaults, silent });
                await ensureCSSImport(cwd, cssRelPath, framework, {
                    skipConfirm: useDefaults,
                    silent
                });
            }
        } else {
            await setupPostCSS(cwd, framework, { skipConfirm: useDefaults, silent });
            await updateViteConfig(cwd, framework, { skipConfirm: useDefaults, silent });
            await createCSSFile(cwd, cssRelPath, framework, { skipConfirm: useDefaults, silent });
            await ensureCSSImport(cwd, cssRelPath, framework, { skipConfirm: useDefaults, silent });
        }

        if (config.tsx) {
            await updateTsConfig(config, { useDefaults, silent });
        }

        const providerCreated = await createDreamyProvider(config, framework, { silent });
        let rootConfigured = false;
        if (providerCreated && framework.type !== "custom") {
            rootConfigured = await configureAppRoot(config, framework, useDefaults, { silent });
        } else if (!silent) {
            printNextSteps(config, framework);
        }

        let componentsAdded: string[] = [];
        let componentsOk = true;
        if (!flags.skipComponents) {
            try {
                await runAddComponents({
                    components: RECOMMENDED_COMPONENTS,
                    config,
                    yes: true,
                    force: overwrite,
                    skipInstall: Boolean(flags.skipInstall),
                    skipCodegen: true,
                    silentOutro: true,
                    silent
                });
                componentsAdded = [...RECOMMENDED_COMPONENTS];
            } catch (error) {
                componentsOk = false;
                if (!silent) {
                    p.log.warn(
                        `⚠ Failed to add recommended components: ${
                            error instanceof Error ? error.message : String(error)
                        }`
                    );
                    p.log.info(
                        `💡 You can add them manually later:\n   bunx @dreamy-ui/cli add ${RECOMMENDED_COMPONENTS.join(" ")}`
                    );
                }
            }
        } else if (!silent) {
            p.log.info("⊘ Skipped adding default components");
        }

        // Ensure recipes/patterns barrels exist so panda.config.ts imports always resolve
        await ensurePlaceholderBarrels(config);
        const pandaConfigWritten = await createPandaConfig(config, framework, {
            useDefaults,
            overwrite,
            silent
        });

        await updatePackageJson(cwd, { useDefaults, silent });

        let codegenRan = false;
        if (!flags.skipCodegen && !flags.skipInstall) {
            codegenRan = await runPandaCodegen(cwd, { silent });
        } else if (!silent) {
            p.log.info("⊘ Skipped Panda CSS codegen");
        }

        const detectedLinter = detectLinter(cwd);
        let shouldSetupLint: boolean;
        if (flags.lint !== undefined) {
            shouldSetupLint = flags.lint;
        } else if (!detectedLinter) {
            shouldSetupLint = false;
        } else if (useDefaults) {
            shouldSetupLint = true;
        } else {
            const ans = await p.confirm({
                message: `Set up Panda CSS linting (@pandacss/eslint-plugin for ${detectedLinter.type === "oxlint" ? "Oxlint" : "ESLint"})?`,
                initialValue: true
            });
            shouldSetupLint = !p.isCancel(ans) && ans;
        }

        let linterConfigured: DetectedLinterType | null = null;
        let lintConfigured = false;
        if (shouldSetupLint) {
            const lintResult = await setupPandaLint(cwd, config, {
                manifest,
                skipInstall: Boolean(flags.skipInstall),
                useDefaults,
                silent
            });
            linterConfigured = lintResult.linter;
            lintConfigured = lintResult.configUpdated;
        } else if (!silent && flags.lint === false) {
            p.log.info(
                "⊘ Skipped Panda CSS linting. You can add it later with @pandacss/eslint-plugin."
            );
        } else if (!silent && !detectedLinter) {
            p.log.info(
                "⊘ No ESLint or Oxlint config detected; skipped @pandacss/eslint-plugin (pass --lint to set it up)."
            );
        }

        let shouldAddSkills: boolean;
        if (flags.skills !== undefined) {
            shouldAddSkills = flags.skills;
        } else if (flags.optionalSkills === true) {
            shouldAddSkills = true;
        } else if (useDefaults) {
            shouldAddSkills = false;
        } else {
            const ans = await p.confirm({
                message: "Add default agent skills (Dreamy UI, Panda CSS, UI SDK) to your project?",
                initialValue: true
            });
            shouldAddSkills = !p.isCancel(ans) && ans;
        }

        let includeOptionalSkills = false;
        let skillsAdded = false;
        let optionalSkillsAdded = false;
        if (shouldAddSkills) {
            if (flags.optionalSkills !== undefined) {
                includeOptionalSkills = flags.optionalSkills;
            } else if (useDefaults) {
                includeOptionalSkills = false;
            } else {
                const ans = await p.confirm({
                    message: `Also install optional recommended UI/UX skills (${OPTIONAL_SKILLS.join(", ")})?`,
                    initialValue: true
                });
                includeOptionalSkills = !p.isCancel(ans) && ans;
            }

            const agents = flags.agent
                ? flags.agent
                      .split(",")
                      .map((a) => a.trim())
                      .filter(Boolean)
                : undefined;
            skillsAdded = await installDreamySkills(cwd, {
                yes: useDefaults,
                agents,
                includeOptional: includeOptionalSkills,
                silent
            });
            optionalSkillsAdded = skillsAdded && includeOptionalSkills;
        } else if (!silent) {
            p.log.info(
                "⊘ Skipped skills. You can add them later with: bunx @dreamy-ui/cli add-skill --optional --yes"
            );
        }

        const parsedClients = parseMcpClients(flags.client);
        let shouldAddMcp: boolean;
        if (flags.mcp !== undefined) {
            shouldAddMcp = flags.mcp;
        } else if (parsedClients?.length) {
            shouldAddMcp = true;
        } else if (useDefaults) {
            shouldAddMcp = false;
        } else {
            const ans = await p.confirm({
                message: "Add Dreamy UI MCP server to your AI clients?",
                initialValue: true
            });
            shouldAddMcp = !p.isCancel(ans) && ans;
        }

        let mcpConfigured = false;
        if (shouldAddMcp) {
            mcpConfigured = await installDreamyMcp(cwd, {
                clients: parsedClients,
                includePanda: flags.panda,
                useDefaults,
                silent
            });
        } else if (!silent) {
            p.log.info(
                "⊘ Skipped MCP setup. You can add it later with: bunx @dreamy-ui/cli add-mcp --yes"
            );
        }

        const failedSteps: string[] = [];
        if (!flags.skipInstall && !dependenciesInstalled) {
            failedSteps.push("dependency installation");
        }
        if (!flags.skipComponents && !componentsOk) {
            failedSteps.push("adding recommended components");
        }
        if (!flags.skipCodegen && !flags.skipInstall && !codegenRan) {
            failedSteps.push("Panda CSS codegen");
        }
        const ok = failedSteps.length === 0;

        if (flags.json) {
            console.log(
                JSON.stringify(
                    {
                        ok,
                        ...(ok ? {} : { failedSteps }),
                        framework: framework.type,
                        tsx: config.tsx,
                        configPath: join(cwd, DREAMY_CONFIG_FILENAME),
                        paths: config.paths,
                        aliases: config.aliases,
                        dependenciesInstalled,
                        pandaConfigWritten,
                        providerCreated,
                        rootConfigured,
                        componentsAdded,
                        codegenRan,
                        linter: linterConfigured,
                        lintConfigured,
                        skillsAdded,
                        optionalSkillsAdded,
                        mcpConfigured
                    },
                    null,
                    2
                )
            );
            if (!ok) {
                process.exitCode = 1;
            }
            return;
        }

        if (!ok) {
            p.log.error(`Dreamy UI initialization completed with errors: ${failedSteps.join(", ")}.`);
            p.outro("⚠ Dreamy UI initialization finished with errors");
            process.exitCode = 1;
            return;
        }

        p.log.info(
            '💡 If you see TypeScript errors after init, restart the TS server: press F1, then run "TypeScript: Restart TS Server".'
        );
        p.outro("✨ Dreamy UI initialized successfully!");
    });
