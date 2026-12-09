import { existsSync, readFileSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { dirname, join, relative } from "node:path";
import * as p from "@clack/prompts";
import type { ResolvedDreamyConfig } from "../config";
import { ensureDir } from "../io";
import type { FrameworkConfig } from "./framework";

function getProviderImportPath(rootFilePath: string, providerFilePath: string): string {
    const importPath = relative(dirname(rootFilePath), providerFilePath)
        .replaceAll("\\", "/")
        .replace(/\.(jsx|tsx|js|ts)$/, "");

    return importPath.startsWith(".") ? importPath : `./${importPath}`;
}

function prependImport(content: string, importStatement: string, importedName: string): string {
    if (content.includes(importedName)) {
        return content;
    }

    return `${importStatement}\n${content}`;
}

function findFunctionBodyStart(content: string, functionName: string): number {
    const functionIndex = content.indexOf(`function ${functionName}`);
    if (functionIndex === -1) {
        return -1;
    }

    const parametersStart = content.indexOf("(", functionIndex);
    if (parametersStart === -1) {
        return -1;
    }

    let parentheses = 0;
    for (let index = parametersStart; index < content.length; index++) {
        if (content[index] === "(") {
            parentheses++;
        } else if (content[index] === ")") {
            parentheses--;
            if (parentheses === 0) {
                return content.indexOf("{", index);
            }
        }
    }

    return -1;
}

export async function createDreamyProvider(
    config: ResolvedDreamyConfig,
    framework: FrameworkConfig,
    options: { silent?: boolean } = {}
): Promise<boolean> {
    try {
        const providerPath = config.resolvedPaths.provider;
        ensureDir(dirname(providerPath));

        if (existsSync(providerPath)) {
            if (!options.silent) {
                p.log.info(`⊘ ${config.paths.provider} already exists`);
            }
            return true;
        }

        const isTypeScript = config.tsx;
        let providerContent = "";

        if (framework.type === "react-router" || framework.type === "tanstack") {
            providerContent = isTypeScript
                ? `"use client";

import { DreamyProvider as BaseDreamyProvider, type ColorMode } from "@dreamy-ui/react";
import { getColorModeHTMLProps, getSSRColorMode } from "@dreamy-ui/react/rsc";

const domMax = () => import("motion/react").then((mod) => mod.domMax);

interface DreamyProviderProps {
    children: React.ReactNode;
    colorMode?: ColorMode;
}

export function DreamyProvider({ children, colorMode }: DreamyProviderProps) {
    return (
        <BaseDreamyProvider
            motionFeatures={domMax}
            colorMode={colorMode}
            motionStrict
            useUserPreferenceColorMode
        >
            {children}
        </BaseDreamyProvider>
    );
}

export { getColorModeHTMLProps, getSSRColorMode };
`
                : `"use client";

import { DreamyProvider as BaseDreamyProvider } from "@dreamy-ui/react";
import { getColorModeHTMLProps, getSSRColorMode } from "@dreamy-ui/react/rsc";

const domMax = () => import("motion/react").then((mod) => mod.domMax);

export function DreamyProvider({ children, colorMode }) {
    return (
        <BaseDreamyProvider
            motionFeatures={domMax}
            colorMode={colorMode}
            motionStrict
            useUserPreferenceColorMode
        >
            {children}
        </BaseDreamyProvider>
    );
}

export { getColorModeHTMLProps, getSSRColorMode };
`;
        } else if (framework.type === "nextjs") {
            providerContent = isTypeScript
                ? `"use client";

import { DreamyProvider as BaseDreamyProvider, type ColorMode } from "@dreamy-ui/react";

const domMax = () => import("motion/react").then((mod) => mod.domMax);

interface DreamyProviderProps {
    children: React.ReactNode;
    colorMode?: ColorMode;
}

export function DreamyProvider({ children, colorMode }: DreamyProviderProps) {
    return (
        <BaseDreamyProvider
            motionFeatures={domMax}
            motionStrict
            colorMode={colorMode}
            useUserPreferenceColorMode
        >
            {children}
        </BaseDreamyProvider>
    );
}
`
                : `"use client";

import { DreamyProvider as BaseDreamyProvider } from "@dreamy-ui/react";

const domMax = () => import("motion/react").then((mod) => mod.domMax);

export function DreamyProvider({ children, colorMode }) {
    return (
        <BaseDreamyProvider
            motionFeatures={domMax}
            motionStrict
            colorMode={colorMode}
            useUserPreferenceColorMode
        >
            {children}
        </BaseDreamyProvider>
    );
}
`;
        } else {
            providerContent = isTypeScript
                ? `import { DreamyProvider as BaseDreamyProvider } from "@dreamy-ui/react";
import { domMax } from "motion/react";

interface DreamyProviderProps {
    children: React.ReactNode;
}

export function DreamyProvider({ children }: DreamyProviderProps) {
    return (
        <BaseDreamyProvider motionFeatures={domMax}>
            {children}
        </BaseDreamyProvider>
    );
}
`
                : `import { DreamyProvider as BaseDreamyProvider } from "@dreamy-ui/react";
import { domMax } from "motion/react";

export function DreamyProvider({ children }) {
    return (
        <BaseDreamyProvider motionFeatures={domMax}>
            {children}
        </BaseDreamyProvider>
    );
}
`;
        }

        await writeFile(providerPath, providerContent, "utf-8");
        if (!options.silent) {
            p.log.success(`✓ Created ${config.paths.provider}`);
        }
        return true;
    } catch (error) {
        if (!options.silent) {
            p.log.error(
                `✗ Failed to create DreamyProvider: ${error instanceof Error ? error.message : String(error)}`
            );
            p.log.warn(
                "💡 You can manually create the DreamyProvider component using the example from:\n" +
                    "   https://dreamy-ui.com/docs/guide/installation"
            );
        }
        return false;
    }
}

function addColorModeToReactRouterRoot(
    content: string,
    providerImportPath: string,
    isTypeScript: boolean
) {
    if (
        !content.includes("<html") ||
        !content.includes("{children}") ||
        findFunctionBodyStart(content, "Layout") === -1
    ) {
        return null;
    }

    let updatedContent = content;

    updatedContent = prependImport(
        updatedContent,
        `import { DreamyProvider, getColorModeHTMLProps, getSSRColorMode } from "${providerImportPath}";`,
        "DreamyProvider"
    );
    updatedContent = prependImport(
        updatedContent,
        'import { useRouteLoaderData } from "react-router";',
        "useRouteLoaderData"
    );

    if (isTypeScript) {
        updatedContent = prependImport(
            updatedContent,
            'import type { Route } from "./+types/root";',
            'from "./+types/root"'
        );
    }

    if (!updatedContent.includes("getSSRColorMode(request)")) {
        const loaderBodyStart = findFunctionBodyStart(updatedContent, "loader");

        if (loaderBodyStart === -1) {
            const layoutIndex = updatedContent.indexOf("export function Layout");
            if (layoutIndex === -1) {
                return null;
            }
            const loader = isTypeScript
                ? "export function loader({ request }: Route.LoaderArgs) {\n    return { colorMode: getSSRColorMode(request) };\n}\n\n"
                : "export function loader({ request }) {\n    return { colorMode: getSSRColorMode(request) };\n}\n\n";
            updatedContent =
                updatedContent.slice(0, layoutIndex) + loader + updatedContent.slice(layoutIndex);
        } else {
            const loaderSignature = updatedContent.slice(
                updatedContent.lastIndexOf("function loader", loaderBodyStart),
                loaderBodyStart
            );
            const returnIndex = updatedContent.indexOf("return", loaderBodyStart);
            const returnObjectStart =
                returnIndex === -1 ? -1 : updatedContent.indexOf("{", returnIndex);
            const returnPrefix =
                returnIndex === -1 || returnObjectStart === -1
                    ? ""
                    : updatedContent.slice(returnIndex + "return".length, returnObjectStart);

            if (
                !loaderSignature.includes("request") ||
                returnObjectStart === -1 ||
                returnPrefix.trim()
            ) {
                return null;
            }

            updatedContent =
                updatedContent.slice(0, returnObjectStart + 1) +
                "\n        colorMode: getSSRColorMode(request)," +
                updatedContent.slice(returnObjectStart + 1);
        }
    }

    const layoutBodyStart = findFunctionBodyStart(updatedContent, "Layout");
    if (
        !updatedContent.includes('useRouteLoaderData<Route.ComponentProps["loaderData"]>("root")')
    ) {
        const loaderData = isTypeScript
            ? '\n    const { colorMode } = useRouteLoaderData<Route.ComponentProps["loaderData"]>("root") ?? {};\n'
            : '\n    const { colorMode } = useRouteLoaderData("root") ?? {};\n';
        updatedContent =
            updatedContent.slice(0, layoutBodyStart + 1) +
            loaderData +
            updatedContent.slice(layoutBodyStart + 1);
    }

    if (!updatedContent.includes("{...getColorModeHTMLProps(colorMode)}")) {
        updatedContent = updatedContent.replace(
            "<html",
            "<html {...getColorModeHTMLProps(colorMode)}"
        );
    }

    if (!updatedContent.includes("<DreamyProvider colorMode={colorMode}>")) {
        const childrenIndex = updatedContent.indexOf("{children}", layoutBodyStart);
        if (childrenIndex === -1) {
            return null;
        }
        updatedContent =
            updatedContent.slice(0, childrenIndex) +
            "<DreamyProvider colorMode={colorMode}>{children}</DreamyProvider>" +
            updatedContent.slice(childrenIndex + "{children}".length);
    }

    return updatedContent;
}

function addColorModeToNextRoot(content: string, providerImportPath: string) {
    const rootLayoutBodyStart = findFunctionBodyStart(content, "RootLayout");
    if (
        rootLayoutBodyStart === -1 ||
        !content.includes("<html") ||
        !content.includes("{children}")
    ) {
        return null;
    }

    let updatedContent = content;
    updatedContent = prependImport(
        updatedContent,
        `import { DreamyProvider } from "${providerImportPath}";`,
        providerImportPath
    );
    updatedContent = prependImport(
        updatedContent,
        'import { getColorModeHTMLProps, getSSRColorMode } from "@dreamy-ui/react/rsc";',
        "getColorModeHTMLProps"
    );
    updatedContent = prependImport(
        updatedContent,
        'import { cookies } from "next/headers";',
        'from "next/headers"'
    );

    if (!/export\s+default\s+async\s+function\s+RootLayout/.test(updatedContent)) {
        updatedContent = updatedContent.replace(
            /export\s+default\s+function\s+RootLayout/,
            "export default async function RootLayout"
        );
    }

    const updatedRootLayoutBodyStart = findFunctionBodyStart(updatedContent, "RootLayout");
    if (!updatedContent.includes("getSSRColorMode((await cookies()).toString())")) {
        updatedContent =
            updatedContent.slice(0, updatedRootLayoutBodyStart + 1) +
            "\n    const colorMode = getSSRColorMode((await cookies()).toString());\n" +
            updatedContent.slice(updatedRootLayoutBodyStart + 1);
    }

    if (!updatedContent.includes("{...getColorModeHTMLProps(colorMode)}")) {
        updatedContent = updatedContent.replace(
            "<html",
            "<html {...getColorModeHTMLProps(colorMode)}"
        );
    }

    if (!updatedContent.includes("<DreamyProvider colorMode={colorMode}>")) {
        const childrenIndex = updatedContent.indexOf("{children}", updatedRootLayoutBodyStart);
        if (childrenIndex === -1) {
            return null;
        }
        updatedContent =
            updatedContent.slice(0, childrenIndex) +
            "<DreamyProvider colorMode={colorMode}>{children}</DreamyProvider>" +
            updatedContent.slice(childrenIndex + "{children}".length);
    }

    return updatedContent;
}

function addColorModeToTanStackRoot(content: string, providerImportPath: string) {
    if (!content.includes("createRootRoute") || !content.includes("shellComponent")) {
        return null;
    }

    let updatedContent = content;

    updatedContent = prependImport(
        updatedContent,
        `import { DreamyProvider, getColorModeHTMLProps, getSSRColorMode } from "${providerImportPath}";`,
        "DreamyProvider"
    );
    updatedContent = prependImport(
        updatedContent,
        'import { createServerFn } from "@tanstack/react-start";',
        "createServerFn"
    );
    updatedContent = prependImport(
        updatedContent,
        'import { getRequest } from "@tanstack/react-start/server";',
        "getRequest"
    );

    if (!updatedContent.includes("getSSRColorMode(getRequest())")) {
        const routeExportIndex = updatedContent.indexOf("export const Route");
        if (routeExportIndex === -1) {
            return null;
        }

        const colorModeServerFn = `const getColorMode = createServerFn({ method: "GET" }).handler(async () => {
  return getSSRColorMode(getRequest());
});

`;
        updatedContent =
            updatedContent.slice(0, routeExportIndex) +
            colorModeServerFn +
            updatedContent.slice(routeExportIndex);
    }

    if (!updatedContent.includes("beforeLoad:")) {
        updatedContent = updatedContent.replace(
            /createRootRoute\(\{\s*\n/,
            `createRootRoute({
  beforeLoad: async () => {
    const colorMode = await getColorMode();
    return { colorMode };
  },
`
        );
    } else if (!updatedContent.includes("await getColorMode()")) {
        const beforeLoadMatch = updatedContent.match(/beforeLoad:\s*async\s*\([^)]*\)\s*=>\s*\{/);
        if (!beforeLoadMatch) {
            return null;
        }
        const insertAt = updatedContent.indexOf(beforeLoadMatch[0]) + beforeLoadMatch[0].length;
        updatedContent =
            updatedContent.slice(0, insertAt) +
            "\n    const colorMode = await getColorMode();\n" +
            updatedContent.slice(insertAt);

        const returnObjectMatch = updatedContent.slice(insertAt).match(/return\s*(\{)/);
        if (returnObjectMatch && returnObjectMatch.index != null) {
            const returnBrace =
                insertAt + returnObjectMatch.index + returnObjectMatch[0].length - 1;
            updatedContent =
                updatedContent.slice(0, returnBrace + 1) +
                "\n      colorMode," +
                updatedContent.slice(returnBrace + 1);
        }
    }

    const rootDocumentMatch = updatedContent.match(
        /function\s+RootDocument\s*\(\s*\{\s*children\s*\}[^)]*\)\s*\{/
    );
    if (!rootDocumentMatch) {
        return null;
    }

    const rootDocumentBodyStart =
        updatedContent.indexOf(rootDocumentMatch[0]) + rootDocumentMatch[0].length;

    if (!updatedContent.includes("Route.useRouteContext()")) {
        updatedContent =
            updatedContent.slice(0, rootDocumentBodyStart) +
            "\n  const { colorMode } = Route.useRouteContext();\n" +
            updatedContent.slice(rootDocumentBodyStart);
    }

    if (!updatedContent.includes("{...getColorModeHTMLProps(colorMode)}")) {
        updatedContent = updatedContent.replace(
            /<html([^>]*)>/,
            "<html$1 {...getColorModeHTMLProps(colorMode)}>"
        );
    }

    updatedContent = updatedContent.replace(
        /\s*<script\s+dangerouslySetInnerHTML=\{\{\s*__html:\s*THEME_INIT_SCRIPT\s*\}\}\s*\/>\s*/g,
        "\n        "
    );
    updatedContent = updatedContent.replace(/const THEME_INIT_SCRIPT = `[\s\S]*?`;\n?/g, "");

    if (!updatedContent.includes("<DreamyProvider colorMode={colorMode}>")) {
        if (
            updatedContent.includes("<body") &&
            updatedContent.includes("</body>") &&
            !updatedContent.includes("<DreamyProvider")
        ) {
            updatedContent = updatedContent.replace(
                /<body([^>]*)>/,
                "<body$1>\n        <DreamyProvider colorMode={colorMode}>"
            );
            updatedContent = updatedContent.replace(
                /<\/body>/,
                "        </DreamyProvider>\n      </body>"
            );
        } else {
            const childrenIndex = updatedContent.indexOf("{children}", rootDocumentBodyStart);
            if (childrenIndex === -1) {
                return null;
            }
            updatedContent =
                updatedContent.slice(0, childrenIndex) +
                "<DreamyProvider colorMode={colorMode}>{children}</DreamyProvider>" +
                updatedContent.slice(childrenIndex + "{children}".length);
        }
    }

    return updatedContent;
}

function addProviderToViteRoot(content: string, providerImportPath: string) {
    const appMatch = content.match(/<App\s*\/>/);
    if (!appMatch) {
        return null;
    }

    let updatedContent = prependImport(
        content,
        `import { DreamyProvider } from "${providerImportPath}";`,
        providerImportPath
    );

    if (!updatedContent.includes("<DreamyProvider>")) {
        updatedContent = updatedContent.replace(
            /<App\s*\/>/,
            "<DreamyProvider>\n            <App />\n        </DreamyProvider>"
        );
    }

    return updatedContent;
}

export async function configureAppRoot(
    config: ResolvedDreamyConfig,
    framework: FrameworkConfig,
    useDefaults: boolean,
    options: { silent?: boolean } = {}
): Promise<boolean> {
    const rootPath = framework.cssImportPath;
    const absoluteRootPath = join(config.rootDir, rootPath);

    if (!existsSync(absoluteRootPath)) {
        if (!options.silent) {
            p.log.warn(`⚠ Could not find ${rootPath} to configure DreamyProvider`);
            printNextSteps(config, framework);
        }
        return false;
    }

    const currentContent = readFileSync(absoluteRootPath, "utf-8");
    if (currentContent.includes("<DreamyProvider")) {
        if (!options.silent) {
            p.log.info(`⊘ ${rootPath} already uses DreamyProvider`);
        }
        return true;
    }

    const shouldConfigure = useDefaults
        ? true
        : await p.confirm({
              message: `Update ${rootPath} to use DreamyProvider?`,
              initialValue: true
          });

    if (p.isCancel(shouldConfigure) || !shouldConfigure) {
        if (!options.silent) {
            p.log.warn(`⊘ Skipped DreamyProvider setup in ${rootPath}`);
            printNextSteps(config, framework);
        }
        return false;
    }

    try {
        const providerImportPath = getProviderImportPath(
            absoluteRootPath,
            config.resolvedPaths.provider
        );
        let updatedContent: string | null;

        if (framework.type === "react-router") {
            updatedContent = addColorModeToReactRouterRoot(
                currentContent,
                providerImportPath,
                config.tsx
            );
        } else if (framework.type === "nextjs") {
            updatedContent = addColorModeToNextRoot(currentContent, providerImportPath);
        } else if (framework.type === "tanstack") {
            updatedContent = addColorModeToTanStackRoot(currentContent, providerImportPath);
        } else {
            updatedContent = addProviderToViteRoot(currentContent, providerImportPath);
        }

        if (!updatedContent) {
            if (!options.silent) {
                p.log.warn(`⚠ Could not safely update ${rootPath} automatically`);
                printNextSteps(config, framework);
            }
            return false;
        }

        await writeFile(absoluteRootPath, updatedContent, "utf-8");
        if (!options.silent) {
            p.log.success(`✓ Updated ${rootPath} with DreamyProvider`);
        }
        return true;
    } catch (error) {
        if (!options.silent) {
            p.log.error(
                `✗ Failed to update ${rootPath}: ${error instanceof Error ? error.message : String(error)}`
            );
            printNextSteps(config, framework);
        }
        return false;
    }
}

export function printNextSteps(config: ResolvedDreamyConfig, framework: FrameworkConfig) {
    const providerImportPath = getProviderImportPath(
        join(config.rootDir, framework.cssImportPath),
        config.resolvedPaths.provider
    );

    p.log.info("\n📋 Next Steps:");
    p.log.info("━".repeat(50));

    p.log.info(
        `1. Wrap your app in DreamyProvider (imported from "${providerImportPath}") in ${framework.cssImportPath}`
    );
    p.log.info(
        "2. Start your development server and begin using Dreamy UI components:\n\n" +
            `   import { Button } from "${config.aliases.ui}";\n\n` +
            "   export default function Page() {\n" +
            '       return <Button variant="primary">Hello Dreamy UI! 🌙</Button>;\n' +
            "   }\n"
    );
    p.log.info("3. Visit https://dreamy-ui.com/docs for more information\n");
}
