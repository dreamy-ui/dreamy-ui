import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BENCH_DIR = path.resolve(__dirname, "..");
const DIST_DIR = path.join(BENCH_DIR, "dist");
const RESULTS_DIR = path.join(BENCH_DIR, "results");

fs.mkdirSync(RESULTS_DIR, { recursive: true });

const manifest = JSON.parse(fs.readFileSync(path.join(DIST_DIR, "manifest.json"), "utf8"));

const SCENARIOS = [
    { name: "landing", label: "Landing Page", warmup: 8, runs: 50 },
    { name: "boxes-1000", label: "1000x Styled Boxes", warmup: 6, runs: 30 },
    { name: "buttons-1000", label: "1000x Buttons", warmup: 6, runs: 30 },
    { name: "cards-200", label: "200x Compound Cards", warmup: 6, runs: 30 }
];

function stats(samples) {
    const sorted = [...samples].sort((a, b) => a - b);
    const sum = sorted.reduce((acc, v) => acc + v, 0);
    const mean = sum / sorted.length;
    const p50 = sorted[Math.floor(sorted.length * 0.5)];
    const p95 = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))];
    const min = sorted[0];
    const max = sorted[sorted.length - 1];
    return {
        mean: +mean.toFixed(3),
        p50: +p50.toFixed(3),
        p95: +p95.toFixed(3),
        min: +min.toFixed(3),
        max: +max.toFixed(3),
        opsPerSec: +(1000 / mean).toFixed(1)
    };
}

function gzipSize(str) {
    return zlib.gzipSync(Buffer.from(str, "utf8")).length;
}

function countTags(html) {
    return (html.match(/<[a-z][a-z0-9-]*/gi) || []).length;
}

function measure(fn, warmup, runs) {
    for (let i = 0; i < warmup; i++) {
        fn();
    }
    const samples = [];
    for (let i = 0; i < runs; i++) {
        const t0 = performance.now();
        fn();
        const t1 = performance.now();
        samples.push(t1 - t0);
    }
    return stats(samples);
}

const runtimeName = typeof Bun !== "undefined" ? `Bun ${Bun.version}` : `Node ${process.version}`;
if (process.env.NODE_ENV !== "production") {
    throw new Error(`Expected NODE_ENV=production for accurate SSR benchmarks (got ${JSON.stringify(process.env.NODE_ENV)})`);
}
const report = {
    timestamp: new Date().toISOString(),
    runtime: runtimeName,
    platform: `${process.platform} ${process.arch}`,
    libraries: [],
    scenarios: {}
};

for (const scenario of SCENARIOS) {
    report.scenarios[scenario.name] = {
        label: scenario.label,
        warmup: scenario.warmup,
        runs: scenario.runs,
        results: []
    };
}

for (const item of manifest) {
    console.log(`\n=== ${item.label} ===`);
    const mod = await import(pathToFileURL(item.entryPath).href);
    const staticCss = item.cssPath && fs.existsSync(item.cssPath) ? fs.readFileSync(item.cssPath, "utf8") : "";
    const staticCssGzBytes = staticCss ? gzipSize(staticCss) : 0;

    report.libraries.push({
        id: item.id,
        label: item.label,
        hasRuntimeCssExtraction: mod.hasRuntimeCssExtraction,
        jsBytes: item.jsBytes,
        staticCssBytes: item.staticCssBytes,
        staticCssGzBytes,
        buildMs: item.buildMs,
        transformStats: item.transformStats
    });

    for (const scenario of SCENARIOS) {
        // First capture sample output and verify non-empty HTML
        const sample = mod.renderIsolated(scenario.name);
        if (!sample.html || sample.html.length < 100) {
            throw new Error(`Invalid HTML output for ${item.id} / ${scenario.name}`);
        }

        // Save sample HTML/CSS for inspection
        const sampleDir = path.join(RESULTS_DIR, "samples", scenario.name);
        fs.mkdirSync(sampleDir, { recursive: true });
        fs.writeFileSync(path.join(sampleDir, `${item.id}.html`), sample.html);
        if (sample.css) {
            fs.writeFileSync(path.join(sampleDir, `${item.id}.css`), sample.css);
        }

        const isolated = measure(() => mod.renderIsolated(scenario.name), scenario.warmup, scenario.runs);
        const warm = mod.hasRuntimeCssExtraction
            ? measure(() => mod.renderWarm(scenario.name), scenario.warmup, scenario.runs)
            : isolated;

        const htmlBytes = Buffer.byteLength(sample.html, "utf8");
        const htmlGzBytes = gzipSize(sample.html);
        const runtimeCssBytes = Buffer.byteLength(sample.css, "utf8");
        const runtimeCssGzBytes = sample.css ? gzipSize(sample.css) : 0;
        const domNodes = countTags(sample.html);

        const row = {
            id: item.id,
            label: item.label,
            hasRuntimeCssExtraction: mod.hasRuntimeCssExtraction,
            isolated,
            warm,
            htmlBytes,
            htmlGzBytes,
            runtimeCssBytes,
            runtimeCssGzBytes,
            staticCssBytes: item.staticCssBytes,
            staticCssGzBytes,
            totalPayloadBytes: htmlBytes + (mod.hasRuntimeCssExtraction ? runtimeCssBytes : item.staticCssBytes),
            totalPayloadGzBytes: htmlGzBytes + (mod.hasRuntimeCssExtraction ? runtimeCssGzBytes : staticCssGzBytes),
            domNodes
        };

        report.scenarios[scenario.name].results.push(row);
        console.log(
            `  ${scenario.name.padEnd(13)} | isolated: ${String(isolated.p50).padStart(7)} ms (mean ${String(isolated.mean).padStart(7)} ms) | warm: ${String(warm.p50).padStart(7)} ms | HTML: ${(htmlBytes / 1024).toFixed(1).padStart(6)} kB (${(htmlGzBytes / 1024).toFixed(1)} kB gz) | critCSS: ${(runtimeCssBytes / 1024).toFixed(1).padStart(5)} kB | nodes: ${domNodes}`
        );
    }
}

const runtimeTag = typeof Bun !== "undefined" ? "bun" : "node";
const outPath = path.join(RESULTS_DIR, `ssr-results-${runtimeTag}.json`);
fs.writeFileSync(outPath, JSON.stringify(report, null, 2));
console.log(`\nSaved results to ${outPath}`);
