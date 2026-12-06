import { afterEach, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import {
    checkPeerRequirements,
    deriveSiblingDirs,
    loadDreamyConfig,
    resolveMissingNpmDependencies,
    writeDreamyConfig
} from "../src/utils/config";
import { DEFAULT_REGISTRY_URL, DREAMY_SCHEMA_URL, type RegistryManifest } from "../src/utils/schema";

const tempDirs: string[] = [];

function createTempDir() {
    const dir = mkdtempSync(join(tmpdir(), "dreamy-cli-test-"));
    tempDirs.push(dir);
    return dir;
}

afterEach(() => {
    delete process.env.REGISTRY_URL;
    while (tempDirs.length > 0) {
        const dir = tempDirs.pop();
        if (dir) {
            rmSync(dir, { recursive: true, force: true });
        }
    }
});

describe("deriveSiblingDirs", () => {
    test("places recipes and patterns beside ui under components", () => {
        expect(deriveSiblingDirs("src/components/ui")).toEqual({
            recipes: "src/components/recipes",
            patterns: "src/components/patterns"
        });
    });

    test("places recipes and patterns as siblings when dir ends with /ui", () => {
        expect(deriveSiblingDirs("src/ui")).toEqual({
            recipes: "src/recipes",
            patterns: "src/patterns"
        });
    });

    test("falls back to nested folders for custom directory names", () => {
        expect(deriveSiblingDirs("src/design-system")).toEqual({
            recipes: "src/design-system/recipes",
            patterns: "src/design-system/patterns"
        });
    });
});

describe("loadDreamyConfig & writeDreamyConfig", () => {
    test("loads dreamy.json from parent directory and resolves custom paths, aliases, barrel, and local registry", async () => {
        const root = createTempDir();
        const nested = join(root, "src", "pages");
        mkdirSync(nested, { recursive: true });

        await writeDreamyConfig(root, {
            tsx: true,
            framework: "nextjs",
            paths: {
                components: "src/ui",
                recipes: "src/theme/recipes",
                patterns: "src/theme/patterns",
                provider: "src/providers/dreamy.tsx"
            },
            aliases: {
                ui: "~/ui",
                styledSystem: "@/styled-system"
            },
            barrel: {
                components: false,
                recipes: true,
                patterns: true
            },
            registry: "./local-registry"
        });

        const config = await loadDreamyConfig({ cwd: nested });

        expect(config.configPath).toBe(join(root, "dreamy.json"));
        expect(config.rootDir).toBe(root);
        expect(config.tsx).toBe(true);
        expect(config.framework).toBe("nextjs");
        expect(config.resolvedPaths.components).toBe(resolve(root, "src/ui"));
        expect(config.resolvedPaths.recipes).toBe(resolve(root, "src/theme/recipes"));
        expect(config.resolvedPaths.patterns).toBe(resolve(root, "src/theme/patterns"));
        expect(config.aliases).toEqual({
            ui: "~/ui",
            styledSystem: "@/styled-system"
        });
        expect(config.barrel).toEqual({
            components: false,
            recipes: true,
            patterns: true
        });
        expect(config.isLocalRegistry).toBe(true);
        expect(config.registry).toBe(resolve(root, "local-registry"));
    });

    test("respects CLI registry override over env and dreamy.json", async () => {
        const root = createTempDir();
        await writeDreamyConfig(root, {
            registry: "https://custom.example.com"
        });
        process.env.REGISTRY_URL = "http://localhost:3002";

        const fromEnv = await loadDreamyConfig({ cwd: root });
        expect(fromEnv.registry).toBe("http://localhost:3002");
        expect(fromEnv.isLocalRegistry).toBe(false);

        const fromFlag = await loadDreamyConfig({
            cwd: root,
            registry: "https://override.example.com/"
        });
        expect(fromFlag.registry).toBe("https://override.example.com");
    });

    test("falls back cleanly when dreamy.json is absent", async () => {
        const root = createTempDir();
        writeFileSync(join(root, "tsconfig.json"), "{}", "utf-8");

        const config = await loadDreamyConfig({ cwd: root });

        expect(config.configPath).toBeNull();
        expect(config.tsx).toBe(true);
        expect(config.registry).toBe(DEFAULT_REGISTRY_URL);
        expect(config.isLocalRegistry).toBe(false);
        expect(config.aliases.styledSystem).toBe("styled-system");
        expect(config.barrel).toEqual({ components: true, recipes: true, patterns: true });
    });

    test("throws a helpful validation error on malformed dreamy.json", async () => {
        const root = createTempDir();
        writeFileSync(
            join(root, "dreamy.json"),
            JSON.stringify({ framework: "unknown-framework" }),
            "utf-8"
        );

        await expect(loadDreamyConfig({ cwd: root })).rejects.toThrow("Invalid dreamy.json");
    });

    test("writeDreamyConfig includes $schema automatically", async () => {
        const root = createTempDir();
        const configPath = await writeDreamyConfig(root, { tsx: true });
        const raw = JSON.parse(await Bun.file(configPath).text());
        expect(raw.$schema).toBe(DREAMY_SCHEMA_URL);
    });
});

describe("manifest peer checks & dependency resolution", () => {
    const manifest: RegistryManifest = {
        schemaVersion: 1,
        version: "2.1.5",
        peerRequirements: {
            react: ">=18.0.0",
            "@pandacss/dev": "^2.0.0",
            motion: "^12.23.22"
        },
        dependencies: {
            "@ui-sdk/core": "0.1.0-beta.17",
            "@ui-sdk/react": "0.1.0-beta.17",
            "@tanstack/react-virtual": "^3.13.18"
        }
    };

    test("flags missing and incompatible peer requirements", () => {
        const root = createTempDir();
        writeFileSync(
            join(root, "package.json"),
            JSON.stringify({
                dependencies: {
                    react: "^19.2.0",
                    motion: "^11.0.0"
                }
            }),
            "utf-8"
        );

        const warnings = checkPeerRequirements(root, manifest);
        expect(warnings).toEqual([
            {
                pkg: "@pandacss/dev",
                required: "^2.0.0",
                installed: null,
                reason: "missing"
            },
            {
                pkg: "motion",
                required: "^12.23.22",
                installed: "^11.0.0",
                reason: "mismatch"
            }
        ]);
    });

    test("allows workspace:* and compatible semver ranges", () => {
        const root = createTempDir();
        writeFileSync(
            join(root, "package.json"),
            JSON.stringify({
                dependencies: {
                    react: "^19.2.0",
                    motion: "^12.42.0"
                },
                devDependencies: {
                    "@pandacss/dev": "workspace:*"
                }
            }),
            "utf-8"
        );

        expect(checkPeerRequirements(root, manifest)).toEqual([]);
    });

    test("filters already installed deps and pins missing deps from manifest", () => {
        const root = createTempDir();
        writeFileSync(
            join(root, "package.json"),
            JSON.stringify({
                dependencies: {
                    "@ui-sdk/core": "0.1.0-beta.17"
                }
            }),
            "utf-8"
        );

        const missing = resolveMissingNpmDependencies(
            root,
            ["@ui-sdk/core", "@ui-sdk/react", "@tanstack/react-virtual", "unlisted-pkg"],
            manifest
        );

        expect(missing).toEqual([
            "@ui-sdk/react@0.1.0-beta.17",
            "@tanstack/react-virtual@^3.13.18",
            "unlisted-pkg"
        ]);
    });
});
