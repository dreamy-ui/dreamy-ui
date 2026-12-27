import { readFileSync } from "node:fs";
import { join } from "node:path";
import { globbySync } from "globby";
import { lookItUpSync } from "look-it-up";

export interface ProjectScope {
    framework: "next" | "remix" | "react-router" | "vite" | "tanstack" | null;
    componentsDir: string;
}

export interface ProjectContext {
    isTypeScript: boolean;
    cwd: string;
    scope: ProjectScope;
}

export interface ProjectContextOptions {
    cwd?: string;
    tsx?: boolean;
}

function getFramework(files: string[], cwd: string) {
    if (files.find((file) => file.startsWith("next.config"))) {
        return "next";
    }

    // Check for React Router v7 config first
    if (files.find((file) => file.startsWith("react-router.config"))) {
        return "react-router";
    }

    if (files.find((file) => file.startsWith("vite.config"))) {
        const [viteConfigPath] = globbySync(
            [
                "vite.config.ts",
                "vite.config.js",
                "vite.config.mjs",
                "vite.config.mts",
                "vite.config.cts",
                "vite.config.cjs"
            ],
            {
                cwd
            }
        );
        if (!viteConfigPath) {
            return "vite";
        }
        const viteConfig = readFileSync(join(cwd, viteConfigPath), "utf-8");
        if (
            viteConfig?.includes("tanstackStart") ||
            viteConfig?.includes("@tanstack/react-start")
        ) {
            return "tanstack";
        }
        const isRemix =
            !!viteConfig?.includes("@remix-run/dev") ||
            !!viteConfig?.includes("@react-router/dev/vite");
        return isRemix ? "remix" : "vite";
    }

    if (files.find((file) => file === ".cta.json" || file.startsWith(".cta.json"))) {
        return "tanstack";
    }

    return null;
}

function getComponentsDir(scope: ProjectScope, cwd: string) {
    const basePath = join("components", "ui");

    // if (scope.framework === "remix" || scope.framework === "react-router") {
    //     return join("app", basePath);
    // }

    // if (scope.framework === "next") {
    //     const isSrcDir = existsSync(join(cwd, "src"));
    //     return join(isSrcDir ? "src" : "", basePath);
    // }

    // return join("", basePath);
    return basePath;
}

export async function getProjectContext(opts: ProjectContextOptions) {
    const { cwd = process.cwd(), tsx } = opts;

    const isTypeScript = tsx != null ? tsx : !!lookItUpSync("tsconfig.json", cwd);

    const scope: ProjectScope = {
        framework: "next",
        componentsDir: join("src", "components", "ui")
    };

    const files = globbySync(
        ["next.config.*", "vite.config.*", "react-router.config.*", ".cta.json"],
        { cwd }
    );

    if (files.length > 0) {
        scope.framework = getFramework(files, cwd);

        if (scope.framework) {
            scope.componentsDir = getComponentsDir(scope, cwd);
        }
    }

    return {
        isTypeScript,
        cwd,
        scope
    };
}
