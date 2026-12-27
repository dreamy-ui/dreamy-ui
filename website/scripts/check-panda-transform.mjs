#!/usr/bin/env bun
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import pandacss from "@pandacss/vite";
import { build } from "vite";

const require = createRequire(import.meta.url);
const PANDA_DEV_ENTRY = require.resolve("@pandacss/dev");

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEBSITE_DIR = path.resolve(__dirname, "..");
const REPO_ROOT = path.resolve(WEBSITE_DIR, "..");
const COMPONENTS_DIR = path.join(REPO_ROOT, "components");
const PRESET_DIST = path.join(REPO_ROOT, "packages/panda-preset/dist/index.mjs");
const UI_INDEX_PATH = path.join(WEBSITE_DIR, "components/ui/index.ts");

const args = process.argv.slice(2);
const getArgValue = (flag) => {
    const idx = args.indexOf(flag);
    return idx >= 0 ? args[idx + 1] : undefined;
};
const jsonOut = getArgValue("--json");
const strict = args.includes("--strict");
const keepTmp = args.includes("--keep-tmp");

const IGNORED_DIRS = new Set(["node_modules", "scripts", "test", "assets"]);
const STYLE_PROP_RE = /\b(?:p|bg|color|mt)=["']/;

function camelCase(str) {
    return str.replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
}

function getComponentDirs() {
    return fs
        .readdirSync(COMPONENTS_DIR, { withFileTypes: true })
        .filter((d) => d.isDirectory() && !IGNORED_DIRS.has(d.name))
        .map((d) => d.name)
        .sort();
}

function collectDefinitionFiles(kindRegex) {
    const entries = [];
    for (const dir of getComponentDirs()) {
        const fullDir = path.join(COMPONENTS_DIR, dir);
        for (const file of fs.readdirSync(fullDir).sort()) {
            if (!file.endsWith(".ts") || file.endsWith(".d.ts")) continue;
            if (/\.(test|test-d|stories)\.ts$/.test(file)) continue;
            const fullPath = path.join(fullDir, file);
            const src = fs.readFileSync(fullPath, "utf8");
            if (!kindRegex.test(src)) continue;
            const exportMatch = src.match(/export\s+const\s+(\w+)\s*=/);
            if (!exportMatch) continue;
            entries.push({
                id: `${dir}/${file}`,
                exportName: exportMatch[1],
                alias: camelCase(path.basename(file, ".ts")),
                filePath: fullPath
            });
        }
    }
    return entries;
}

function collectUiExports() {
    const indexSrc = fs.readFileSync(UI_INDEX_PATH, "utf8");
    const namedFiles = [...indexSrc.matchAll(/export \* from "\.\/([^"]+)"/g)].map((m) => m[1]);
    const nsExports = [...indexSrc.matchAll(/export \* as (\w+) from "\.\/([^"]+)"/g)].map((m) => ({
        ns: m[1],
        file: m[2]
    }));

    function resolveSourceFile(file) {
        const direct = path.join(COMPONENTS_DIR, file, "index.tsx");
        if (fs.existsSync(direct)) return direct;
        // Check auxiliary files inside component dirs (e.g. menu-ui-context.tsx, toast-provider.tsx)
        for (const dir of getComponentDirs()) {
            const fullDir = path.join(COMPONENTS_DIR, dir);
            for (const f of [`${file}.tsx`, `${file}.ts`]) {
                const candidate = path.join(fullDir, f);
                if (fs.existsSync(candidate)) return candidate;
            }
        }
        const fallback = path.join(WEBSITE_DIR, "components/ui", `${file}.tsx`);
        return fs.existsSync(fallback) ? fallback : null;
    }

    function getExportedComponents(filePath) {
        if (!filePath) return [];
        const src = fs.readFileSync(filePath, "utf8");
        const out = new Set();
        for (const m of src.matchAll(/export\s+(?:function|const)\s+([A-Z]\w*)/g)) {
            out.add(m[1]);
        }
        for (const m of src.matchAll(/export\s+\{([^}]+)\}/g)) {
            for (const part of m[1].split(",")) {
                const t = part.trim();
                if (!t || t.startsWith("type ")) continue;
                const asMatch = t.match(/\bas\s+([A-Z]\w*)$/);
                const name = asMatch ? asMatch[1] : t.match(/^([A-Z]\w*)$/)?.[1];
                if (name) out.add(name);
            }
        }
        return [...out];
    }

    const targets = [];
    for (const file of namedFiles) {
        const fp = resolveSourceFile(file);
        for (const exp of getExportedComponents(fp)) {
            targets.push({
                display: exp,
                group: file,
                importName: exp,
                tag: exp,
                isCompound: false
            });
        }
    }
    for (const { ns, file } of nsExports) {
        const fp = resolveSourceFile(file);
        for (const exp of getExportedComponents(fp)) {
            targets.push({
                display: `${ns}.${exp}`,
                group: file,
                importName: ns,
                tag: `${ns}.${exp}`,
                isCompound: true
            });
        }
    }
    return targets;
}

function collectComponentSourceFiles() {
    const out = [];
    for (const dir of getComponentDirs()) {
        const fullDir = path.join(COMPONENTS_DIR, dir);
        for (const file of fs.readdirSync(fullDir).sort()) {
            if (!file.endsWith(".tsx")) continue;
            if (/\.(test|test-d|stories)\.tsx$/.test(file)) continue;
            out.push({
                relPath: `${dir}/${file}`,
                filePath: path.join(fullDir, file)
            });
        }
    }
    return out;
}

const EDGE_CASES = [
    {
        id: "link-basic",
        label: "Link with style props",
        importStmt: `import { Link } from "@/ui";`,
        jsx: `<Link href="/docs" color="primary" p="4">Docs</Link>`,
        check(code) {
            if (!code.includes("<Link")) return { ok: false, reason: "Tag was replaced instead of keeping <Link>" };
            if (STYLE_PROP_RE.test(code)) return { ok: false, reason: "Style props were not transformed" };
            if (!code.includes("className=")) return { ok: false, reason: "Missing generated className" };
            return { ok: true };
        }
    },
    {
        id: "link-external-render",
        label: "Link with isExternal, size, variant, render",
        importStmt: `import { Link } from "@/ui";`,
        jsx: `<Link isExternal size="lg" variant="link" color="primary" p="2" render={<a href="/x" />}>Ext</Link>`,
        check(code) {
            if (!code.includes("<Link")) return { ok: false, reason: "Tag was replaced instead of keeping <Link>" };
            if (!code.includes("isExternal") || !code.includes("render=")) return { ok: false, reason: "Dropped isExternal or render prop" };
            if (STYLE_PROP_RE.test(code)) return { ok: false, reason: "Style props were not transformed" };
            return { ok: true };
        }
    },
    {
        id: "motion-box",
        label: "MotionBox with initial/animate + style props",
        importStmt: `import { MotionBox } from "@/ui";`,
        jsx: `<MotionBox initial={{ opacity: 0 }} animate={{ opacity: 1 }} p="4" bg="primary">M</MotionBox>`,
        check(code) {
            if (!code.includes("<MotionBox")) return { ok: false, reason: "Tag was replaced instead of keeping <MotionBox>" };
            if (!code.includes("initial=") || !code.includes("animate=")) return { ok: false, reason: "Dropped motion props" };
            if (STYLE_PROP_RE.test(code)) return { ok: false, reason: "Style props were not transformed" };
            if (!code.includes("className=")) return { ok: false, reason: "Missing generated className" };
            return { ok: true };
        }
    },
    {
        id: "motion-flex",
        label: "MotionFlex with flex props + motion props + style props",
        importStmt: `import { MotionFlex } from "@/ui";`,
        jsx: `<MotionFlex direction="column" align="center" justify="between" gap="4" p="2" initial={{ x: 0 }}>MF</MotionFlex>`,
        check(code) {
            if (!code.includes("<MotionFlex")) return { ok: false, reason: "Tag was replaced instead of keeping <MotionFlex>" };
            if (!code.includes("initial=")) return { ok: false, reason: "Dropped motion props" };
            if (/\bp=["']2["']/.test(code)) return { ok: false, reason: "Style prop p was not transformed" };
            if (!code.includes("className=")) return { ok: false, reason: "Missing generated className" };
            return { ok: true };
        }
    },
    {
        id: "span",
        label: "Span with style props",
        importStmt: `import { Span } from "@/ui";`,
        jsx: `<Span color="fg.medium" p="2">Text</Span>`,
        check(code) {
            if (!code.includes("<Span")) return { ok: false, reason: "Tag was replaced instead of keeping <Span>" };
            if (STYLE_PROP_RE.test(code)) return { ok: false, reason: "Style props were not transformed" };
            return { ok: true };
        }
    },
    {
        id: "scale",
        label: "Scale with open + style props",
        importStmt: `import { Scale } from "@/ui";`,
        jsx: `<Scale open p="4" bg="bg.surface">S</Scale>`,
        check(code) {
            if (!code.includes("<Scale")) return { ok: false, reason: "Tag was replaced instead of keeping <Scale>" };
            if (STYLE_PROP_RE.test(code)) return { ok: false, reason: "Style props were not transformed" };
            return { ok: true };
        }
    },
    {
        id: "box-as-child",
        label: "Box with asChild (known Panda pattern caveat)",
        importStmt: `import { Box } from "@/ui";`,
        jsx: `<Box asChild p="4"><a href="/x">Link</a></Box>`,
        check(code) {
            if (/<div[^>]*\basChild\b/.test(code)) {
                return { ok: false, reason: "Pattern leaked asChild onto raw <div>" };
            }
            return { ok: true };
        }
    },
    {
        id: "box-unstyled",
        label: "Box with unstyled (known Panda pattern caveat)",
        importStmt: `import { Box } from "@/ui";`,
        jsx: `<Box unstyled p="4">Raw</Box>`,
        check(code) {
            if (/<div[^>]*\bunstyled\b/.test(code)) {
                return { ok: false, reason: "Pattern leaked unstyled onto raw <div>" };
            }
            return { ok: true };
        }
    },
    {
        id: "avatar-fn-classname",
        label: "Avatar with function className + style prop (known Panda caveat)",
        importStmt: `import { Avatar } from "@/ui";`,
        jsx: `<Avatar src="/a.png" p="4" className={(s) => (s.loaded ? "a" : "b")} />`,
        check(code) {
            if (code.includes(') + "') || code.includes(") + '")) {
                return { ok: false, reason: "Panda concatenated function className with string (+ \"...\")" };
            }
            return { ok: true };
        }
    },
    {
        id: "button-variant-class",
        label: "Button with variant, size, className, style props",
        importStmt: `import { Button } from "@/ui";`,
        jsx: `<Button variant="solid" size="md" className="extra" p="2" color="fg">Go</Button>`,
        check(code) {
            if (!code.includes("<Button")) return { ok: false, reason: "Tag was replaced" };
            if (STYLE_PROP_RE.test(code)) return { ok: false, reason: "Style props were not transformed" };
            if (!code.includes("extra")) return { ok: false, reason: "Dropped user className" };
            return { ok: true };
        }
    },
    {
        id: "card-compound",
        label: "Card compound subcomponents with variant + style props",
        importStmt: `import { Card } from "@/ui";`,
        jsx: `<Card.Root variant="elevated" p="4"><Card.Header p="2"><Card.Title color="fg">T</Card.Title></Card.Header></Card.Root>`,
        check(code) {
            if (!code.includes("<Card.Root") || !code.includes("<Card.Header") || !code.includes("<Card.Title")) {
                return { ok: false, reason: "Compound tag was replaced" };
            }
            if (STYLE_PROP_RE.test(code)) return { ok: false, reason: "Style props were not transformed" };
            return { ok: true };
        }
    },
    {
        id: "modal-alert-dialog",
        label: "Modal & AlertDialog compound subcomponents",
        importStmt: `import { Modal, AlertDialog } from "@/ui";`,
        jsx: `<><Modal.Root><Modal.Content p="4" /></Modal.Root><AlertDialog.Root><AlertDialog.Content p="4" /></AlertDialog.Root></>`,
        check(code) {
            if (!code.includes("<Modal.Content") || !code.includes("<AlertDialog.Content")) {
                return { ok: false, reason: "Compound tag was replaced" };
            }
            if (STYLE_PROP_RE.test(code)) return { ok: false, reason: "Style props were not transformed" };
            return { ok: true };
        }
    }
];

function createStubUiModule(targets) {
    const namedSet = new Set();
    const nsMap = new Map();
    for (const t of targets) {
        if (t.isCompound) {
            const [, part] = t.tag.split(".");
            if (!nsMap.has(t.importName)) nsMap.set(t.importName, new Set());
            nsMap.get(t.importName).add(part);
        } else {
            namedSet.add(t.importName);
        }
    }
    const lines = [`const Stub = ({ children, ...props }) => children ?? null;`];
    for (const name of [...namedSet].sort()) {
        lines.push(`export const ${name} = Stub;`);
    }
    for (const [ns, parts] of [...nsMap.entries()].sort()) {
        const body = [...parts].sort().map((p) => `  ${p}: Stub`).join(",\n");
        lines.push(`export const ${ns} = {\n${body}\n};`);
    }
    return lines.join("\n");
}

function writeTempWorkspace(tmpDir, recipes, patterns, targets, sourceFiles) {
    const srcDir = path.join(tmpDir, "src");
    const casesDir = path.join(srcDir, "cases");
    const edgeDir = path.join(srcDir, "edges");
    const uiSrcDir = path.join(srcDir, "ui-src");
    fs.mkdirSync(casesDir, { recursive: true });
    fs.mkdirSync(edgeDir, { recursive: true });
    fs.mkdirSync(uiSrcDir, { recursive: true });

    const recipeImports = recipes
        .map((r, i) => `import { ${r.exportName} as __r${i} } from ${JSON.stringify(r.filePath)};`)
        .join("\n");
    const recipeObj = recipes.map((r, i) => `  ${JSON.stringify(r.alias)}: __r${i}`).join(",\n");

    const patternImports = patterns
        .map((p, i) => `import { ${p.exportName} as __p${i} } from ${JSON.stringify(p.filePath)};`)
        .join("\n");
    const patternObj = patterns.map((p, i) => `  ${JSON.stringify(p.alias)}: __p${i}`).join(",\n");

    const pandaConfig = `
import { createDreamyPresets, dreamyPlugin, splitThemeRecipes } from ${JSON.stringify(PRESET_DIST)};
import { defineConfig } from ${JSON.stringify(PANDA_DEV_ENTRY)};
${recipeImports}
${patternImports}

const { recipes, slotRecipes } = splitThemeRecipes({
${recipeObj}
});

export default defineConfig({
  preflight: true,
  importMap: {
    css: ["styled-system/css"],
    recipes: ["styled-system/recipes"],
    patterns: ["styled-system/patterns"],
    jsx: ["styled-system/jsx", "@/ui"]
  },
  jsxFramework: "react",
  jsxStyleProps: "all",
  jsxFactory: "dreamy",
  outExtension: "js",
  include: ["./src/**/*.{ts,tsx}"],
  exclude: [],
  presets: createDreamyPresets({}),
  patterns: {
    extend: {
${patternObj}
    }
  },
  theme: {
    extend: {
      recipes,
      slotRecipes
    }
  },
  plugins: [dreamyPlugin({ cwd: ${JSON.stringify(tmpDir)} })],
  logLevel: "silent"
});
`;
    fs.writeFileSync(path.join(tmpDir, "panda.config.ts"), pandaConfig);
    fs.writeFileSync(path.join(tmpDir, "index.html"), `<!doctype html><html><body><script type="module" src="/src/main.tsx"></script></body></html>`);
    fs.writeFileSync(path.join(srcDir, "index.css"), `@layer reset, base, tokens, recipes, utilities;\n`);
    fs.writeFileSync(path.join(srcDir, "ui-stub.tsx"), createStubUiModule(targets));

    // One tiny module per exported component so we get exact, unambiguous Vite transform output
    const caseFiles = [];
    for (let i = 0; i < targets.length; i++) {
        const t = targets[i];
        const fileName = `case-${String(i).padStart(3, "0")}.tsx`;
        const filePath = path.join(casesDir, fileName);
        fs.writeFileSync(
            filePath,
            `import { ${t.importName} } from "@/ui";\nexport function Case${i}() { return <${t.tag} p="4" bg="bg.surface" color="fg" mt="2" />; }\n`
        );
        caseFiles.push({ target: t, filePath, exportName: `Case${i}` });
    }

    const edgeFiles = [];
    for (const ec of EDGE_CASES) {
        const filePath = path.join(edgeDir, `${ec.id}.tsx`);
        fs.writeFileSync(
            filePath,
            `${ec.importStmt}\nexport function Edge() { return ${ec.jsx}; }\n`
        );
        edgeFiles.push({ edge: ec, filePath });
    }

    // Copy component source files to verify Panda's transform on internal component code
    const copiedSources = [];
    for (const sf of sourceFiles) {
        const dest = path.join(uiSrcDir, sf.relPath.replaceAll("/", "__"));
        fs.writeFileSync(dest, fs.readFileSync(sf.filePath, "utf8"));
        copiedSources.push({ relPath: sf.relPath, filePath: dest });
    }

    // Entry imports all cases + edge cases so Vite builds EVERY single component through pandacss({ transform: true })
    const entryLines = [
        `import "./index.css";`,
        ...caseFiles.map((c, i) => `import { ${c.exportName} } from "./cases/${path.basename(c.filePath)}";`),
        ...edgeFiles.map((e, i) => `import { Edge as Edge${i} } from "./edges/${path.basename(e.filePath)}";`),
        `export const cases = [${caseFiles.map((c) => c.exportName).join(", ")}];`,
        `export const edges = [${edgeFiles.map((_, i) => `Edge${i}`).join(", ")}];`
    ];
    fs.writeFileSync(path.join(srcDir, "main.tsx"), `${entryLines.join("\n")}\n`);

    return { caseFiles, edgeFiles, copiedSources };
}

export async function runPandaTransformCheck(options = {}) {
    const start = performance.now();
    const keepTmpOption = options.keepTmp ?? false;
    const recipes = collectDefinitionFiles(/define(Slot)?Recipe/);
    const patterns = collectDefinitionFiles(/definePattern/);
    const targets = collectUiExports();
    const sourceFiles = collectComponentSourceFiles();

    const tmpDir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "dreamy-panda-transform-")));
    const capturedTransforms = new Map();
    const pandaWarnings = [];
    let generatedCss = "";

    try {
        const { caseFiles, edgeFiles, copiedSources } = writeTempWorkspace(
            tmpDir,
            recipes,
            patterns,
            targets,
            sourceFiles
        );

        const pandaPlugin = pandacss({
            cwd: tmpDir,
            configPath: path.join(tmpDir, "panda.config.ts"),
            transform: true,
            codegen: true
        });

        // Capture exact post-Panda code before Vite's JSX transform runs
        const origTransform = pandaPlugin.transform;
        const origHandler = origTransform.handler;
        origTransform.handler = function (code, id) {
            const wrappedCtx = Object.create(this, {
                warn: {
                    value: (msg) => {
                        pandaWarnings.push({ id, msg: String(msg) });
                    }
                }
            });
            const res = origHandler.call(wrappedCtx, code, id);
            const cleanId = id.split("?")[0];
            if (res && typeof res === "object" && "code" in res) {
                capturedTransforms.set(cleanId, { changed: true, code: res.code });
            } else {
                capturedTransforms.set(cleanId, { changed: false, code });
            }
            return res;
        };

        // Run a REAL Vite build with @pandacss/vite({ transform: true })
        await build({
            root: tmpDir,
            logLevel: "silent",
            configFile: false,
            resolve: {
                alias: {
                    "@/ui": path.join(tmpDir, "src/ui-stub.tsx"),
                    "styled-system": path.join(tmpDir, "styled-system")
                }
            },
            plugins: [
                pandaPlugin,
                {
                    name: "capture-css",
                    generateBundle(_, bundle) {
                        for (const asset of Object.values(bundle)) {
                            if (asset.type === "asset" && asset.fileName.endsWith(".css")) {
                                generatedCss += String(asset.source);
                            }
                        }
                    }
                }
            ],
            build: {
                write: false,
                minify: false,
                rollupOptions: {
                    input: path.join(tmpDir, "index.html"),
                    external: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime"]
                }
            }
        });

        // Also run Panda source transform on every copied component source file (checking internal source safety)
        const internalSourceResults = [];
        for (const sf of copiedSources) {
            const src = fs.readFileSync(sf.filePath, "utf8");
            const res = origHandler.call(
                {
                    addWatchFile() {},
                    warn(msg) {
                        pandaWarnings.push({ id: sf.relPath, msg: String(msg) });
                    }
                },
                src,
                sf.filePath
            );
            const changed = Boolean(res && typeof res === "object" && "code" in res);
            internalSourceResults.push({
                file: sf.relPath,
                changed,
                warnings: pandaWarnings.filter((w) => w.id === sf.relPath).map((w) => w.msg)
            });
        }

        // Classify every single component export
        const componentResults = caseFiles.map(({ target, filePath }) => {
            const entry = capturedTransforms.get(filePath);
            const code = entry?.code ?? "";
            const changed = entry?.changed ?? false;
            const keptTag = code.includes(`<${target.tag}`);
            const hasRemainingStyleProps = STYLE_PROP_RE.test(code);
            const hasClassName = code.includes("className=");
            const replacedWithDiv = !keptTag && /<div\b/.test(code);

            let status = "not-transformed";
            let note = "";

            if (changed && !keptTag) {
                status = "transformed-to-html";
                if (hasRemainingStyleProps) {
                    status = "partial";
                    note = "Replaced tag but left style props";
                }
            } else if (changed && keptTag && !hasRemainingStyleProps && hasClassName) {
                status = "transformed-style-props";
            } else if (changed && keptTag) {
                status = "partial";
                note = "Changed but style props remain or className missing";
            } else if (!changed) {
                status = "not-transformed";
            }
            if (replacedWithDiv && target.isCompound) {
                status = "broken";
                note = "Compound tag was destroyed and replaced with <div>";
            }

            return {
                component: target.display,
                group: target.group,
                isCompound: target.isCompound,
                status,
                note,
                transformed: code.replace(/\s+/g, " ").trim()
            };
        });

        const edgeResults = edgeFiles.map(({ edge, filePath }) => {
            const entry = capturedTransforms.get(filePath);
            const code = entry?.code ?? "";
            const check = edge.check(code);
            return {
                id: edge.id,
                label: edge.label,
                ok: check.ok,
                reason: check.reason ?? "",
                transformed: code.replace(/\s+/g, " ").trim()
            };
        });

        const counts = {
            total: componentResults.length,
            transformedToHtml: componentResults.filter((r) => r.status === "transformed-to-html").length,
            transformedStyleProps: componentResults.filter((r) => r.status === "transformed-style-props").length,
            partial: componentResults.filter((r) => r.status === "partial").length,
            notTransformed: componentResults.filter((r) => r.status === "not-transformed").length,
            broken: componentResults.filter((r) => r.status === "broken").length
        };

        const report = {
            durationMs: Math.round(performance.now() - start),
            recipeCount: recipes.length,
            patternCount: patterns.length,
            cssBytes: Buffer.byteLength(generatedCss, "utf8"),
            pandaWarnings,
            counts,
            components: componentResults,
            edgeCases: edgeResults,
            internalSources: internalSourceResults
        };

        return report;
    } finally {
        if (!keepTmpOption) {
            fs.rmSync(tmpDir, { recursive: true, force: true });
        } else {
            console.log(`\nKept temp dir: ${tmpDir}`);
        }
    }
}

async function runCli() {
    const report = await runPandaTransformCheck({ keepTmp: keepTmp });
    const { counts, edgeCases: edgeResults, internalSources: internalSourceResults } = report;

    if (jsonOut) {
        fs.mkdirSync(path.dirname(path.resolve(jsonOut)), { recursive: true });
        fs.writeFileSync(jsonOut, JSON.stringify(report, null, 2));
    }

    console.log(`\nPanda transform: true Vite build report (${report.durationMs}ms)`);
    console.log(`  Recipes loaded:   ${report.recipeCount}`);
    console.log(`  Patterns loaded:  ${report.patternCount}`);
    console.log(`  CSS emitted:      ${(report.cssBytes / 1024).toFixed(1)} kB`);
    console.log(`  Panda warnings:   ${report.pandaWarnings.length}`);
    console.log(`\nComponent exports (${counts.total} total):`);
    console.log(`  transformed-to-html:     ${counts.transformedToHtml}`);
    console.log(`  transformed-style-props: ${counts.transformedStyleProps}`);
    console.log(`  partial:                 ${counts.partial}`);
    console.log(`  not-transformed:         ${counts.notTransformed}`);
    console.log(`  broken:                  ${counts.broken}`);

    if (counts.broken > 0) {
        console.log(`\nBROKEN (${counts.broken}):`);
        for (const r of report.components.filter((x) => x.status === "broken")) {
            console.log(`  ✗ ${r.component}: ${r.note} -> ${r.transformed}`);
        }
    }
    if (counts.partial > 0) {
        console.log(`\nPARTIAL (${counts.partial}):`);
        for (const r of report.components.filter((x) => x.status === "partial")) {
            console.log(`  ~ ${r.component}: ${r.note} -> ${r.transformed}`);
        }
    }
    if (counts.notTransformed > 0) {
        console.log(`\nNOT TRANSFORMED (${counts.notTransformed}):`);
        for (const r of report.components.filter((x) => x.status === "not-transformed")) {
            console.log(`  - ${r.component} (${r.group})`);
        }
    }

    console.log(`\nEdge cases:`);
    for (const e of edgeResults) {
        console.log(`  ${e.ok ? "✓" : "⚠"} ${e.label}${e.ok ? "" : ` — ${e.reason}`}`);
    }

    const changedInternal = internalSourceResults.filter((s) => s.changed);
    console.log(`\nInternal component source files scanned: ${internalSourceResults.length} (${changedInternal.length} transformed)`);
    for (const s of changedInternal) {
        console.log(`  • ${s.file}${s.warnings.length ? ` (${s.warnings.length} warnings)` : ""}`);
    }

    if (report.pandaWarnings.length > 0) {
        console.log(`\nPANDA WARNINGS (${report.pandaWarnings.length}):`);
        for (const w of report.pandaWarnings) {
            console.log(`  ! ${w.id}: ${w.msg}`);
        }
    }

    if (strict && (counts.broken > 0 || counts.partial > 0 || report.pandaWarnings.length > 0)) {
        process.exitCode = 1;
    }
}

if (import.meta.main) {
    await runCli();
}
