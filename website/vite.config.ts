import { execFile } from "node:child_process";
import { promisify } from "node:util";
import mdx from "@mdx-js/rollup";
import pandacss from '@pandacss/vite'
import { reactRouter } from "@react-router/dev/vite";
import babel from "@rolldown/plugin-babel";
import { reactCompilerPreset } from "@vitejs/plugin-react";
import { reactRouterDevTools } from "react-router-devtools";
import { defineConfig } from "vite";
import circleDependency from "vite-plugin-circular-dependency";
// import pandabox from "@pandabox/unplugin";
import Inspect from "vite-plugin-inspect";

function pandacssPlugin() {
    const plugin = pandacss({
        // transform: false
        transform: true
    });
    const originalTransform = plugin.transform;
    if (originalTransform && typeof originalTransform === "object" && "handler" in originalTransform) {
        const handler = originalTransform.handler;
        originalTransform.handler = function (code, id, options) {
            if (options?.ssr) {
                return handler.call(this, code, id, options);
            }
            // Panda's source transformer calls addWatchFile() on all static imports,
            // which Vite adds to _addedImports and resolves in import-analysis.
            // Skip .server modules in client transforms so React Router can strip them.
            const ctx = Object.create(this, {
                addWatchFile: {
                    value: (file: string) => {
                        if (/\.server(\.[cm]?[jt]sx?)?$|[/\\]\.server[/\\]/.test(file)) {
                            return;
                        }
                        return this.addWatchFile(file);
                    }
                }
            });
            return handler.call(ctx, code, id, options);
        };
    }
    return plugin;
}

const execFileAsync = promisify(execFile);

async function openInAntigravity(
    filePath: string,
    lineNumber: string | undefined,
    columnNumber?: string
) {
    // launch-editor does not map Antigravity IDE to -g goto args on Windows,
    // so files open without jumping to the line. Force the antigravity-ide CLI.
    const target = `${filePath}${lineNumber ? `:${lineNumber}` : ""}${columnNumber ? `:${columnNumber}` : ""}`;
    try {
        // Dev server sets NODE_OPTIONS=--import ./instrument.server.mjs. Antigravity IDE
        // is Electron and would inherit that, then crash on @sentry/profiling-node.
        const env = { ...process.env };
        delete env.NODE_OPTIONS;
        await execFileAsync("antigravity-ide", ["-r", "-g", target], { shell: true, env });
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.warn(`Failed to open ${filePath} in Antigravity IDE: ${message}`);
    }
}

export default defineConfig(({ mode }) => ({
    devtools: true,
    server: {
        allowedHosts: true
    },
    // css: {
    //     postcss: {
    //         plugins: [pandacss as any, autoprefixer]
    //     }
    // },
    environments: {
        ssr: {
            build: {
                target: "esnext",
                minify: true,
                rollupOptions: {
                    input: "./app/server.prod.ts",
                    external: ["@mdx-js/rollup", "next-mdx-remote"]
                }
            }
        }
    },
    plugins: [
        Inspect({
            build: false,
            open: true
        }),
        reactRouterDevTools({
            tanstackViteConfig: {
                editor: {
                    name: "Antigravity",
                    open: openInAntigravity
                },
                injectSource: {
                    enabled: true,
                    ignore: {
                        files: ["**/components/ui/**"]
                    }
                }
            }
        }),
        pandacssPlugin(),
        // remixDevTools(),
        circleDependency(),
        {
            enforce: "pre",
            ...mdx({
                development: mode === "development"
            })
        },
        // pandabox.vite({
        //     optimizeJs: "macro",
        //     exclude: [
        //         "./styled-system",
        //         "styled-system",
        //         "styled-system/*",
        //         "../packages/*",
        //         "@dreamy-ui/system",
        //         "@dreamy-ui/react"
        //     ]
        // }),
        reactRouter(),
        babel({
            presets: [reactCompilerPreset()],
            exclude: [/node_modules/, /packages[\\/]react[\\/]/]
        })
    ],
    optimizeDeps: {
        // rolldownOptions: {
        //     loader: {
        //         ".js": "jsx"
        //     }
        // },
        exclude: [
            "@dreamy-ui/panda-preset",
            "@dreamy-ui/panda-preset/runtime",
            "@dreamy-ui/react",
            "@dreamy-ui/react/rsc",
            "styled-system/css",
            "styled-system/jsx",
            "styled-system/patterns",
            "styled-system/recipes",
            "styled-system/token",
            "styled-system/types",
            "styled-system",
            "@resvg/resvg-js"
        ]
    },
    resolve: {
        tsconfigPaths: true
    }
}));
