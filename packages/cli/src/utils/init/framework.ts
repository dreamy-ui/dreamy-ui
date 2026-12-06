import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { globbySync } from "globby";
import type { DreamyFramework } from "../schema";

export interface FrameworkConfig {
    type: DreamyFramework;
    cssPath: string;
    cssImportPath: string;
    defaultComponentsDir: string;
    defaultProviderPath: string;
    includePattern: string;
}

function isTanStackProject(cwd: string): boolean {
    if (existsSync(join(cwd, ".cta.json"))) {
        return true;
    }

    const packageJsonPath = join(cwd, "package.json");
    if (existsSync(packageJsonPath)) {
        try {
            const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf-8"));
            const deps = {
                ...packageJson.dependencies,
                ...packageJson.devDependencies
            };
            if (deps["@tanstack/react-start"] || deps["@tanstack/solid-start"]) {
                return true;
            }
        } catch {
            // ignore invalid package.json
        }
    }

    const viteConfigFiles = globbySync(
        ["vite.config.ts", "vite.config.js", "vite.config.mts", "vite.config.mjs"],
        { cwd }
    );
    for (const file of viteConfigFiles) {
        const content = readFileSync(join(cwd, file), "utf-8");
        if (
            content.includes("tanstackStart") ||
            content.includes("@tanstack/react-start") ||
            content.includes("@tanstack/solid-start")
        ) {
            return true;
        }
    }

    return false;
}

export function createCustomFrameworkConfig(cwd: string, isTypeScript: boolean): FrameworkConfig {
    const hasSrcDir = existsSync(join(cwd, "src"));
    const ext = isTypeScript ? "tsx" : "jsx";
    return {
        type: "custom",
        cssPath: hasSrcDir ? "src/index.css" : "app.css",
        cssImportPath: hasSrcDir ? `src/main.${ext}` : `index.${ext}`,
        defaultComponentsDir: hasSrcDir ? "src/components/ui" : "components/ui",
        defaultProviderPath: hasSrcDir
            ? `src/components/dreamy-provider.${ext}`
            : `components/dreamy-provider.${ext}`,
        includePattern: hasSrcDir ? "./src/**/*.{js,jsx,ts,tsx}" : "./app/**/*.{js,jsx,ts,tsx}"
    };
}

export function detectFramework(cwd: string, isTypeScript: boolean): FrameworkConfig | null {
    const files = globbySync(["react-router.config.*", "next.config.*", "vite.config.*"], { cwd });
    const ext = isTypeScript ? "tsx" : "jsx";

    // Detect React Router v7
    if (files.find((file) => file.startsWith("react-router.config"))) {
        return {
            type: "react-router",
            cssPath: "app/app.css",
            cssImportPath: `app/root.${ext}`,
            defaultComponentsDir: "components/ui",
            defaultProviderPath: `components/dreamy-provider.${ext}`,
            includePattern: "./app/**/*.{js,jsx,ts,tsx}"
        };
    }

    // Detect Next.js
    if (files.find((file) => file.startsWith("next.config"))) {
        const hasSrcDir = existsSync(join(cwd, "src"));
        return {
            type: "nextjs",
            cssPath: hasSrcDir ? "src/app/globals.css" : "app/globals.css",
            cssImportPath: hasSrcDir ? `src/app/layout.${ext}` : `app/layout.${ext}`,
            defaultComponentsDir: hasSrcDir ? "src/components/ui" : "components/ui",
            defaultProviderPath: hasSrcDir
                ? `src/components/dreamy-provider.${ext}`
                : `components/dreamy-provider.${ext}`,
            includePattern: hasSrcDir ? "./src/**/*.{js,jsx,ts,tsx}" : "./app/**/*.{js,jsx,ts,tsx}"
        };
    }

    // Detect TanStack Start before generic Vite (both use vite.config)
    if (isTanStackProject(cwd)) {
        const hasSrcDir = existsSync(join(cwd, "src"));
        return {
            type: "tanstack",
            cssPath: hasSrcDir ? "src/styles.css" : "styles.css",
            cssImportPath: hasSrcDir ? `src/routes/__root.${ext}` : `routes/__root.${ext}`,
            defaultComponentsDir: hasSrcDir ? "src/components/ui" : "components/ui",
            defaultProviderPath: hasSrcDir
                ? `src/components/dreamy-provider.${ext}`
                : `components/dreamy-provider.${ext}`,
            includePattern: hasSrcDir
                ? "./src/**/*.{js,jsx,ts,tsx}"
                : "./routes/**/*.{js,jsx,ts,tsx}"
        };
    }

    // Detect Vite
    if (files.find((file) => file.startsWith("vite.config"))) {
        const hasSrcDir = existsSync(join(cwd, "src"));
        return {
            type: "vite",
            cssPath: "src/index.css",
            cssImportPath: `src/main.${ext}`,
            defaultComponentsDir: hasSrcDir ? "src/components/ui" : "components/ui",
            defaultProviderPath: hasSrcDir
                ? `src/components/dreamy-provider.${ext}`
                : `components/dreamy-provider.${ext}`,
            includePattern: "./src/**/*.{js,jsx,ts,tsx}"
        };
    }

    return null;
}

export function detectTailwind(cwd: string, cssPath?: string): boolean {
    if (cssPath) {
        const fullCssPath = join(cwd, cssPath);
        if (existsSync(fullCssPath)) {
            const css = readFileSync(fullCssPath, "utf-8");
            if (
                css.includes("@tailwind") ||
                css.includes("tailwindcss") ||
                /@import\s+["']tailwindcss["']/.test(css)
            ) {
                return true;
            }
        }
    }

    const viteConfigFiles = globbySync(
        ["vite.config.ts", "vite.config.js", "vite.config.mts", "vite.config.mjs"],
        { cwd }
    );
    for (const file of viteConfigFiles) {
        const content = readFileSync(join(cwd, file), "utf-8");
        if (content.includes("tailwindcss") || content.includes("@tailwindcss")) {
            return true;
        }
    }

    const postcssFiles = globbySync(["postcss.config.*"], { cwd });
    for (const file of postcssFiles) {
        const content = readFileSync(join(cwd, file), "utf-8");
        if (content.includes("tailwindcss")) {
            return true;
        }
    }

    const packageJsonPath = join(cwd, "package.json");
    if (existsSync(packageJsonPath)) {
        try {
            const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf-8"));
            const deps = {
                ...packageJson.dependencies,
                ...packageJson.devDependencies
            };
            if (
                deps.tailwindcss ||
                deps["@tailwindcss/vite"] ||
                deps["@tailwindcss/postcss"]
            ) {
                return true;
            }
        } catch {
            // ignore invalid package.json
        }
    }

    return false;
}
