import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import pandacss from "@pandacss/vite";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { build } from "vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BENCH_DIR = path.resolve(__dirname, "..");
const REPO_ROOT = path.resolve(BENCH_DIR, "..");
const DIST_DIR = path.join(BENCH_DIR, "dist");

const ALIASES = {
    // Use the optimized Button source directly without modifying generated website/components/ui/button.tsx
    "@/ui/button": path.join(REPO_ROOT, "components/button/index.tsx"),
    "@/ui": path.join(REPO_ROOT, "website/components/ui"),
    "styled-system": path.join(BENCH_DIR, "styled-system"),
    "@dreamy-ui/panda-preset": path.join(REPO_ROOT, "packages/panda-preset/dist/index.mjs"),
    "@dreamy-ui/react/rsc": path.join(REPO_ROOT, "packages/react/dist/rsc.mjs"),
    "@dreamy-ui/react": path.join(REPO_ROOT, "packages/react/dist/index.mjs"),
    // shadcn/ui v4 alias
    cn: path.join(BENCH_DIR, "src/vendor/shadcn/utils.ts"),
    // Untitled UI React aliases
    "@/utils/cx": path.join(BENCH_DIR, "src/vendor/untitledui/cx.ts"),
    "@/utils/is-react-component": path.join(BENCH_DIR, "src/vendor/untitledui/is-react-component.ts"),
    "@/components/foundations/dot-icon": path.join(BENCH_DIR, "src/vendor/untitledui/dot-icon.tsx"),
    "@/components/base/input/hint-text": path.join(BENCH_DIR, "src/vendor/untitledui/hint-text.tsx"),
    "@/components/base/input/label": path.join(BENCH_DIR, "src/vendor/untitledui/label.tsx"),
    "@/components/base/tooltip/tooltip": path.join(BENCH_DIR, "src/vendor/untitledui/tooltip.tsx")
};

const TARGETS = [
    { id: "dreamy-transform", label: "Dreamy UI (Panda transform: true)", entry: "src/entries/dreamy.tsx", panda: true, transform: true },
    { id: "dreamy-runtime", label: "Dreamy UI (Panda transform: false)", entry: "src/entries/dreamy.tsx", panda: true, transform: false },
    { id: "shadcn", label: "shadcn/ui v4 + Tailwind v4", entry: "src/entries/shadcn.tsx", panda: false, tailwindCss: "src/shadcn.css" },
    { id: "untitledui", label: "Untitled UI + React Aria + Tailwind v4", entry: "src/entries/untitledui.tsx", panda: false, tailwindCss: "src/untitledui.css" },
    { id: "chakra", label: "Chakra UI v3 + Emotion", entry: "src/entries/chakra.tsx", panda: false },
    { id: "mui", label: "MUI v9 + Emotion", entry: "src/entries/mui.tsx", panda: false },
    { id: "antd", label: "Ant Design v6 + cssinjs", entry: "src/entries/antd.tsx", panda: false },
    { id: "plain", label: "Plain HTML + CSS", entry: "src/entries/plain.tsx", panda: false }
];

fs.rmSync(DIST_DIR, { recursive: true, force: true });
fs.mkdirSync(DIST_DIR, { recursive: true });

// Link workspace packages into benchmarks/node_modules so Panda CLI and recipes resolve them without copying
const scopedDir = path.join(BENCH_DIR, "node_modules", "@dreamy-ui");
fs.mkdirSync(scopedDir, { recursive: true });
for (const [pkg, target] of [
    ["panda-preset", path.join(REPO_ROOT, "packages/panda-preset")],
    ["react", path.join(REPO_ROOT, "packages/react")]
]) {
    const linkPath = path.join(scopedDir, pkg);
    if (!fs.existsSync(linkPath)) {
        fs.symlinkSync(target, linkPath, "dir");
    }
}

console.log("Running panda codegen...");
execFileSync("bunx", ["panda", "codegen"], {
    cwd: BENCH_DIR,
    stdio: "inherit"
});

const pandaCssOut = path.join(DIST_DIR, "panda-static.css");
console.log("Generating static Panda CSS...");
execFileSync("bunx", ["panda", "cssgen", "--outfile", pandaCssOut], {
    cwd: BENCH_DIR,
    stdio: "inherit"
});
const staticPandaCss = fs.readFileSync(pandaCssOut, "utf8");

const manifest = [];

for (const target of TARGETS) {
    const outDir = path.join(DIST_DIR, target.id);
    const start = performance.now();
    console.log(`\nBuilding ${target.id} (${target.label})...`);

    const plugins = [];
    let transformStats = null;

    if (target.panda) {
        const plugin = pandacss({
            cwd: BENCH_DIR,
            configPath: path.join(BENCH_DIR, "panda.config.ts"),
            transform: target.transform,
            codegen: false
        });
        if (target.transform && plugin.transform && typeof plugin.transform === "object" && "handler" in plugin.transform) {
            const orig = plugin.transform.handler;
            plugin.transform.handler = function (code, id, opts) {
                const res = orig.call(this, code, id, opts);
                if (id.includes("src/scenarios/dreamy.tsx")) {
                    const outCode = res && typeof res === "object" && "code" in res ? res.code : code;
                    transformStats = {
                        changed: Boolean(res && typeof res === "object" && "code" in res),
                        beforeBytes: Buffer.byteLength(code, "utf8"),
                        afterBytes: Buffer.byteLength(outCode, "utf8"),
                        remainingBoxTags: (outCode.match(/<Box\b/g) || []).length,
                        remainingFlexTags: (outCode.match(/<Flex\b/g) || []).length,
                        remainingGridTags: (outCode.match(/<Grid\b/g) || []).length,
                        remainingStackTags: (outCode.match(/<(?:VStack|HStack|Stack)\b/g) || []).length,
                        remainingHeadingTags: (outCode.match(/<Heading\b/g) || []).length,
                        remainingTextTags: (outCode.match(/<Text\b/g) || []).length,
                        remainingDividerTags: (outCode.match(/<Divider\b/g) || []).length,
                        buttonTags: (outCode.match(/<Button\b/g) || []).length,
                        cardTags: (outCode.match(/<Card\./g) || []).length
                    };
                    fs.mkdirSync(outDir, { recursive: true });
                    fs.writeFileSync(path.join(outDir, "dreamy.transformed.tsx"), outCode);
                }
                return res;
            };
        }
        plugins.push(plugin);
    }

    plugins.push(
        {
            name: "override-dreamy-button-source",
            resolveId(source, importer) {
                if (
                    importer &&
                    importer.includes("website/components/ui") &&
                    (source === "./button" || source === "./button.tsx")
                ) {
                    return path.join(REPO_ROOT, "components/button/index.tsx");
                }
                if (
                    importer &&
                    importer.includes("components/button/index.tsx") &&
                    source.startsWith("../")
                ) {
                    const name = source.slice(3);
                    const candidate = path.join(REPO_ROOT, "website/components/ui", `${name}.tsx`);
                    if (fs.existsSync(candidate)) return candidate;
                }
                return null;
            }
        },
        react(),
        {
            name: "strip-css-in-ssr",
            resolveId(id) {
                if (id.endsWith(".css")) return { id: "\0empty-css", moduleSideEffects: false };
                return null;
            },
            load(id) {
                if (id === "\0empty-css") return "";
                return null;
            }
        }
    );

    const buildRes = await build({
        root: BENCH_DIR,
        configFile: false,
        logLevel: "warn",
        define: {
            "process.env.NODE_ENV": JSON.stringify("production")
        },
        resolve: {
            alias: ALIASES,
            conditions: ["import", "module", "node", "default"]
        },
        ssr: {
            noExternal: true,
            external: [
                "react",
                "react-dom",
                "react-dom/server",
                "react/jsx-runtime",
                "react/jsx-dev-runtime"
            ]
        },
        plugins,
        build: {
            outDir,
            emptyOutDir: false,
            ssr: path.join(BENCH_DIR, target.entry),
            minify: true,
            target: "esnext",
            rollupOptions: {
                output: {
                    entryFileNames: "entry.mjs",
                    format: "esm"
                }
            }
        }
    });

    const jsPath = path.join(outDir, "entry.mjs");
    const jsBytes = fs.existsSync(jsPath) ? fs.statSync(jsPath).size : 0;

    let cssBytes = 0;
    let cssPath = null;
    if (target.panda) {
        cssPath = path.join(outDir, "styles.css");
        fs.writeFileSync(cssPath, staticPandaCss);
        cssBytes = Buffer.byteLength(staticPandaCss, "utf8");
    } else if (target.tailwindCss) {
        let twCss = "";
        await build({
            root: BENCH_DIR,
            configFile: false,
            logLevel: "silent",
            plugins: [
                tailwindcss(),
                {
                    name: "capture-tw-css",
                    generateBundle(_, bundle) {
                        for (const asset of Object.values(bundle)) {
                            if (asset.type === "asset" && asset.fileName.endsWith(".css")) {
                                twCss += String(asset.source);
                            }
                        }
                    }
                }
            ],
            build: {
                write: false,
                minify: true,
                rollupOptions: {
                    input: path.join(BENCH_DIR, target.tailwindCss)
                }
            }
        });
        cssPath = path.join(outDir, "styles.css");
        fs.writeFileSync(cssPath, twCss);
        cssBytes = Buffer.byteLength(twCss, "utf8");
    } else if (target.id === "plain") {
        const plainCss = fs.readFileSync(path.join(BENCH_DIR, "src/scenarios/plain.css"), "utf8");
        cssPath = path.join(outDir, "styles.css");
        fs.writeFileSync(cssPath, plainCss);
        cssBytes = Buffer.byteLength(plainCss, "utf8");
    }

    const durationMs = Math.round(performance.now() - start);
    console.log(`  Built in ${durationMs}ms | SSR JS: ${(jsBytes / 1024).toFixed(1)} kB | Static CSS: ${(cssBytes / 1024).toFixed(1)} kB`);
    if (transformStats) {
        console.log("  Panda transform stats on dreamy.tsx:", transformStats);
    }

    manifest.push({
        id: target.id,
        label: target.label,
        entryPath: jsPath,
        cssPath,
        jsBytes,
        staticCssBytes: cssBytes,
        buildMs: durationMs,
        transformStats
    });
}

fs.writeFileSync(path.join(DIST_DIR, "manifest.json"), JSON.stringify(manifest, null, 2));

// Build Bun AOT compiled runner if requested (always build it so `bench:aot` is ready)
const aotRunnerSrc = path.join(BENCH_DIR, "src/aot-runner.mjs");
const aotOut = path.join(DIST_DIR, "bench-aot.aot");
if (fs.existsSync(aotRunnerSrc)) {
    console.log("\nCompiling Bun AOT benchmark runner...");
    const aotStart = performance.now();
    execFileSync(
        "bun",
        [
            "compile",
            "--production",
            "--no-compile-runtime",
            "--no-compile-autoload-dotenv",
            aotRunnerSrc,
            "--outfile",
            aotOut
        ],
        { cwd: BENCH_DIR, stdio: "inherit" }
    );
    const aotSize = fs.statSync(aotOut).size;
    console.log(`  Compiled bench-aot.aot in ${Math.round(performance.now() - aotStart)}ms (${(aotSize / (1024 * 1024)).toFixed(2)} MB)`);
}

console.log("\nAll benchmark bundles built successfully.");
