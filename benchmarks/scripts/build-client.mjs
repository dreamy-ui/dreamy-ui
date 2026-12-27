import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import pandacss from "@pandacss/vite";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { build } from "vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BENCH_DIR = path.resolve(__dirname, "..");
const REPO_ROOT = path.resolve(BENCH_DIR, "..");
const DIST_CLIENT = path.join(BENCH_DIR, "dist-client");

const ALIASES = {
    "@/ui/button": path.join(REPO_ROOT, "components/button/index.tsx"),
    "@/ui": path.join(REPO_ROOT, "website/components/ui"),
    "styled-system": path.join(BENCH_DIR, "styled-system"),
    "@dreamy-ui/panda-preset": path.join(REPO_ROOT, "packages/panda-preset/dist/index.mjs"),
    "@dreamy-ui/react/rsc": path.join(REPO_ROOT, "packages/react/dist/rsc.mjs"),
    "@dreamy-ui/react": path.join(REPO_ROOT, "packages/react/dist/index.mjs"),
    cn: path.join(BENCH_DIR, "src/vendor/shadcn/utils.ts"),
    "@/utils/cx": path.join(BENCH_DIR, "src/vendor/untitledui/cx.ts"),
    "@/utils/is-react-component": path.join(BENCH_DIR, "src/vendor/untitledui/is-react-component.ts"),
    "@/components/foundations/dot-icon": path.join(BENCH_DIR, "src/vendor/untitledui/dot-icon.tsx"),
    "@/components/base/badges/badges": path.join(BENCH_DIR, "src/vendor/untitledui/badges.tsx"),
    "@/components/base/input/hint-text": path.join(BENCH_DIR, "src/vendor/untitledui/hint-text.tsx"),
    "@/components/base/input/label": path.join(BENCH_DIR, "src/vendor/untitledui/label.tsx"),
    "@/components/base/tooltip/tooltip": path.join(BENCH_DIR, "src/vendor/untitledui/tooltip.tsx")
};

const TARGETS = [
    { id: "dreamy-transform", label: "Dreamy UI (Panda transform: true)", entry: "src/client/main-dreamy.tsx", panda: true, transform: true },
    { id: "dreamy-runtime", label: "Dreamy UI (Panda transform: false)", entry: "src/client/main-dreamy.tsx", panda: true, transform: false },
    { id: "shadcn", label: "shadcn/ui v4 + Tailwind v4", entry: "src/client/main-shadcn.tsx", tailwind: true },
    { id: "untitledui", label: "Untitled UI + React Aria + Tailwind v4", entry: "src/client/main-untitledui.tsx", tailwind: true },
    { id: "chakra", label: "Chakra UI v3 + Emotion", entry: "src/client/main-chakra.tsx" },
    { id: "mui", label: "MUI v9 + Emotion", entry: "src/client/main-mui.tsx" },
    { id: "antd", label: "Ant Design v6 + cssinjs", entry: "src/client/main-antd.tsx" },
    { id: "plain", label: "Plain HTML + CSS", entry: "src/client/main-plain.tsx" }
];

function gzipBytes(buf) {
    return zlib.gzipSync(buf).length;
}

fs.rmSync(DIST_CLIENT, { recursive: true, force: true });
fs.mkdirSync(DIST_CLIENT, { recursive: true });

// Ensure workspace package symlinks exist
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

const pandaClientConfig = path.join(BENCH_DIR, "panda.client.config.ts");
console.log("Running panda codegen (client config)...");
execFileSync("bunx", ["panda", "codegen", "--config", pandaClientConfig], {
    cwd: BENCH_DIR,
    stdio: "inherit"
});

const pandaCssPath = path.join(DIST_CLIENT, "panda-client-static.css");
console.log("Generating used-only Panda CSS for client benchmark...");
execFileSync("bunx", ["panda", "cssgen", "--config", pandaClientConfig, "--outfile", pandaCssPath], {
    cwd: BENCH_DIR,
    stdio: "inherit"
});
const staticPandaCss = fs.readFileSync(pandaCssPath);

const manifest = [];

for (const target of TARGETS) {
    const outDir = path.join(DIST_CLIENT, target.id);
    fs.mkdirSync(outDir, { recursive: true });

    const htmlTemplate = path.join(outDir, "index.template.html");
    fs.writeFileSync(
        htmlTemplate,
        `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${target.label}</title>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/${target.entry}"></script>
</body>
</html>`
    );

    const plugins = [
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
        }
    ];

    if (target.panda) {
        plugins.push(
            pandacss({
                cwd: BENCH_DIR,
                configPath: pandaClientConfig,
                transform: target.transform,
                codegen: false
            })
        );
    } else if (target.tailwind) {
        plugins.push(tailwindcss());
    }

    plugins.push(react());

    const t0 = performance.now();
    console.log(`\nBuilding client bundle: ${target.id}...`);
    await build({
        root: BENCH_DIR,
        configFile: false,
        logLevel: "warn",
        define: {
            "process.env.NODE_ENV": JSON.stringify("production")
        },
        resolve: {
            alias: ALIASES,
            dedupe: ["react", "react-dom"]
        },
        plugins,
        build: {
            outDir,
            emptyOutDir: false,
            minify: true,
            target: "esnext",
            rollupOptions: {
                input: htmlTemplate
            }
        }
    });

    // Rename generated template html to index.html (Vite already bundles & links Panda CSS)
    const builtHtmlPath = path.join(outDir, "dist-client", target.id, "index.template.html");
    const finalHtmlPath = path.join(outDir, "index.html");
    const html = fs.existsSync(builtHtmlPath)
        ? fs.readFileSync(builtHtmlPath, "utf8")
        : fs.readFileSync(path.join(outDir, "index.template.html"), "utf8");
    fs.writeFileSync(finalHtmlPath, html);

    // Measure emitted JS and CSS assets
    let jsBytes = 0;
    let jsGzBytes = 0;
    let cssBytes = 0;
    let cssGzBytes = 0;
    const assetsDir = path.join(outDir, "assets");
    if (fs.existsSync(assetsDir)) {
        for (const f of fs.readdirSync(assetsDir)) {
            const full = path.join(assetsDir, f);
            const buf = fs.readFileSync(full);
            if (f.endsWith(".js")) {
                jsBytes += buf.length;
                jsGzBytes += gzipBytes(buf);
            } else if (f.endsWith(".css")) {
                cssBytes += buf.length;
                cssGzBytes += gzipBytes(buf);
            }
        }
    }

    const buildMs = Math.round(performance.now() - t0);
    console.log(
        `  Built in ${buildMs}ms | JS: ${(jsBytes / 1024).toFixed(1)} kB (${(jsGzBytes / 1024).toFixed(1)} gz) | CSS: ${(cssBytes / 1024).toFixed(1)} kB (${(cssGzBytes / 1024).toFixed(1)} gz)`
    );

    manifest.push({
        id: target.id,
        label: target.label,
        outDir,
        jsBytes,
        jsGzBytes,
        cssBytes,
        cssGzBytes,
        totalGzBytes: jsGzBytes + cssGzBytes,
        buildMs
    });
}

fs.writeFileSync(path.join(DIST_CLIENT, "manifest.json"), JSON.stringify(manifest, null, 2));
console.log("\nAll client benchmark bundles built successfully.");
