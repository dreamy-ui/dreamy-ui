import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BENCH_DIR = path.resolve(__dirname, "..");
const DIST_CLIENT = path.join(BENCH_DIR, "dist-client");
const RESULTS_DIR = path.join(BENCH_DIR, "results");

fs.mkdirSync(RESULTS_DIR, { recursive: true });

const CHROME_PATH = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const manifest = JSON.parse(fs.readFileSync(path.join(DIST_CLIENT, "manifest.json"), "utf8"));

const MIME = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".json": "application/json"
};

function stats(samples) {
    if (!samples.length) return { mean: 0, p50: 0, p95: 0, max: 0 };
    const sorted = [...samples].sort((a, b) => a - b);
    const mean = sorted.reduce((a, b) => a + b, 0) / sorted.length;
    return {
        mean: +mean.toFixed(2),
        p50: +sorted[Math.floor(sorted.length * 0.5)].toFixed(2),
        p95: +sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))].toFixed(2),
        max: +sorted[sorted.length - 1].toFixed(2)
    };
}

function metricsToMap(metrics) {
    const out = {};
    for (const m of metrics) out[m.name] = m.value;
    return out;
}

function diffMetrics(before, after) {
    return {
        scriptMs: +(((after.ScriptDuration ?? 0) - (before.ScriptDuration ?? 0)) * 1000).toFixed(2),
        recalcStyleMs: +(((after.RecalcStyleDuration ?? 0) - (before.RecalcStyleDuration ?? 0)) * 1000).toFixed(2),
        layoutMs: +(((after.LayoutDuration ?? 0) - (before.LayoutDuration ?? 0)) * 1000).toFixed(2),
        taskMs: +(((after.TaskDuration ?? 0) - (before.TaskDuration ?? 0)) * 1000).toFixed(2)
    };
}

async function startFrameRecorder(page) {
    await page.evaluate(() => {
        window.__frames = [];
        window.__recordingFrames = true;
        let last = performance.now();
        function tick(now) {
            if (!window.__recordingFrames) return;
            window.__frames.push(now - last);
            last = now;
            requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
    });
}

async function stopFrameRecorder(page) {
    const frames = await page.evaluate(
        () =>
            new Promise((resolve) => {
                requestAnimationFrame(() => {
                    window.__recordingFrames = false;
                    resolve(window.__frames.slice(1));
                });
            })
    );
    const s = stats(frames);
    const totalMs = frames.reduce((a, b) => a + b, 0);
    return {
        count: frames.length,
        avgFps: totalMs > 0 ? +((frames.length / totalMs) * 1000).toFixed(1) : 0,
        frameP50: s.p50,
        frameP95: s.p95,
        frameMax: s.max,
        dropped16: frames.filter((d) => d > 16.7).length,
        long50: frames.filter((d) => d > 50).length
    };
}

async function waitTwoFrames(page) {
    await page.evaluate(
        () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    );
}

async function measurePhase(page, cdp, fn) {
    await waitTwoFrames(page);
    await startFrameRecorder(page);
    const m0 = metricsToMap((await cdp.send("Performance.getMetrics")).metrics);
    const t0 = performance.now();
    const extra = await fn();
    await waitTwoFrames(page);
    const elapsedMs = +(performance.now() - t0).toFixed(2);
    const m1 = metricsToMap((await cdp.send("Performance.getMetrics")).metrics);
    const frames = await stopFrameRecorder(page);
    return {
        elapsedMs,
        cdp: diffMetrics(m0, m1),
        frames,
        ...(extra ? extra : {})
    };
}

const server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(req) {
        const url = new URL(req.url);
        const parts = url.pathname.split("/").filter(Boolean);
        if (!parts.length) return new Response("ok");
        const targetId = parts[0];
        const rel = parts.slice(1).join("/") || "index.html";
        const filePath = path.join(DIST_CLIENT, targetId, rel);
        if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
            return new Response("Not Found", { status: 404 });
        }
        const ext = path.extname(filePath);
        return new Response(fs.readFileSync(filePath), {
            headers: { "content-type": MIME[ext] || "application/octet-stream" }
        });
    }
});

const baseUrl = `http://127.0.0.1:${server.port}`;
const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage"]
});

const report = {
    timestamp: new Date().toISOString(),
    browser: `Google Chrome ${browser.version()}`,
    platform: `${process.platform} ${process.arch}`,
    viewport: "1280x900",
    libraries: []
};

try {
    for (const item of manifest) {
        console.log(`\n=== ${item.label} ===`);
        const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
        const page = await context.newPage();
        const cdp = await context.newCDPSession(page);
        await cdp.send("Performance.enable");

        const errors = [];
        page.on("pageerror", (e) => errors.push(e.message));

        // Rewrite asset paths because each app is served under /<id>/
        await page.route(`${baseUrl}/assets/*`, async (route) => {
            const url = new URL(route.request().url());
            const assetPath = path.join(DIST_CLIENT, item.id, url.pathname.slice(1));
            if (fs.existsSync(assetPath)) {
                const ext = path.extname(assetPath);
                await route.fulfill({
                    body: fs.readFileSync(assetPath),
                    contentType: MIME[ext] || "application/octet-stream"
                });
            } else {
                await route.continue();
            }
        });

        await page.goto(`${baseUrl}/${item.id}/`, { waitUntil: "networkidle" });
        await waitTwoFrames(page);

        if (errors.length) {
            throw new Error(`Page errors in ${item.id}: ${errors.join("; ")}`);
        }

        const initial = await page.evaluate(() => ({
            mountMs: +(window.__benchMountMs ?? 0).toFixed(2),
            domNodes: document.querySelectorAll("*").length
        }));
        const initMetrics = metricsToMap((await cdp.send("Performance.getMetrics")).metrics);
        const heapMB = +((initMetrics.JSHeapUsedSize ?? 0) / (1024 * 1024)).toFixed(2);
        console.log(
            `  mount: ${initial.mountMs} ms | DOM: ${initial.domNodes} | heap: ${heapMB} MB | JS: ${(item.jsGzBytes / 1024).toFixed(1)} kB gz | CSS: ${(item.cssGzBytes / 1024).toFixed(1)} kB gz`
        );

        // 1. Bulk Card Toggle (200 cards x 6 flips)
        const bulkCardToggle = await measurePhase(page, cdp, async () => {
            const btn = page.getByTestId("bulk-toggle");
            const lat = [];
            for (let i = 0; i < 6; i++) {
                const t = performance.now();
                await btn.click();
                await waitTwoFrames(page);
                lat.push(performance.now() - t);
            }
            return { interaction: stats(lat) };
        });

        // 2. Live Filter typing (200 cards filtered per keystroke)
        const liveFilter = await measurePhase(page, cdp, async () => {
            const input = page.locator('input[placeholder="Filter cards..."]');
            await input.click();
            const steps = ["C", "a", "r", "d", " ", "1", "9", "", "C", "a", "r", "d", " ", "4", "2", ""];
            const lat = [];
            let cur = "";
            for (const ch of steps) {
                cur = ch === "" ? "" : cur + ch;
                const t = performance.now();
                await input.fill(cur);
                await waitTwoFrames(page);
                lat.push(performance.now() - t);
            }
            return { interaction: stats(lat) };
        });

        // 3. Tab Switching (4 tabs x 3 cycles = 12 switches, mounting 1000 boxes / 500 buttons / 100 switches)
        const tabSwitch = await measurePhase(page, cdp, async () => {
            const tabs = ["tab-boxes", "tab-buttons", "tab-controls", "tab-overview"];
            const lat = [];
            for (let cycle = 0; cycle < 3; cycle++) {
                for (const tid of tabs) {
                    const t = performance.now();
                    await page.getByTestId(tid).click();
                    await waitTwoFrames(page);
                    lat.push(performance.now() - t);
                }
            }
            return { interaction: stats(lat) };
        });

        // 4. 1000x Box Style Shift (5 clicks shifting all 1000 boxes)
        await page.getByTestId("tab-boxes").click();
        await waitTwoFrames(page);
        const boxShift = await measurePhase(page, cdp, async () => {
            const btn = page.getByTestId("flip-boxes");
            const lat = [];
            for (let i = 0; i < 5; i++) {
                const t = performance.now();
                await btn.click();
                await waitTwoFrames(page);
                lat.push(performance.now() - t);
            }
            return { interaction: stats(lat) };
        });

        // 5. Scroll 1000x Boxes FPS (60 rAF frames rapid scroll down/up)
        const scrollBoxes = await measurePhase(page, cdp, async () => {
            await page.evaluate(
                () =>
                    new Promise((resolve) => {
                        const maxY = Math.max(1000, document.documentElement.scrollHeight - window.innerHeight);
                        let i = 0;
                        function step() {
                            const progress = i / 60;
                            const y = progress < 0.5 ? maxY * (progress * 2) : maxY * ((1 - progress) * 2);
                            window.scrollTo(0, y);
                            i++;
                            if (i < 60) requestAnimationFrame(step);
                            else resolve(null);
                        }
                        requestAnimationFrame(step);
                    })
            );
            return null;
        });
        await page.evaluate(() => window.scrollTo(0, 0));

        // 6. Rapid Button Clicks (20 real clicks across buttons)
        await page.getByTestId("tab-buttons").click();
        await waitTwoFrames(page);
        const buttonClicks = await measurePhase(page, cdp, async () => {
            const lat = [];
            for (let i = 0; i < 20; i++) {
                const t = performance.now();
                await page.getByTestId(`bench-btn-${i}`).click();
                await waitTwoFrames(page);
                lat.push(performance.now() - t);
            }
            return { interaction: stats(lat) };
        });

        // 7. Toggle All 100 Switches (6 flips)
        await page.getByTestId("tab-controls").click();
        await waitTwoFrames(page);
        const switchToggle = await measurePhase(page, cdp, async () => {
            const btn = page.getByTestId("toggle-all-switches");
            const lat = [];
            for (let i = 0; i < 6; i++) {
                const t = performance.now();
                await btn.click();
                await waitTwoFrames(page);
                lat.push(performance.now() - t);
            }
            return { interaction: stats(lat) };
        });

        const entry = {
            id: item.id,
            label: item.label,
            errors,
            payload: {
                jsBytes: item.jsBytes,
                jsGzBytes: item.jsGzBytes,
                cssBytes: item.cssBytes,
                cssGzBytes: item.cssGzBytes,
                totalGzBytes: item.totalGzBytes
            },
            initial: {
                ...initial,
                heapMB,
                scriptMs: +(initMetrics.ScriptDuration * 1000).toFixed(2),
                recalcStyleMs: +(initMetrics.RecalcStyleDuration * 1000).toFixed(2),
                layoutMs: +(initMetrics.LayoutDuration * 1000).toFixed(2)
            },
            benchmarks: {
                bulkCardToggle,
                liveFilter,
                tabSwitch,
                boxShift,
                scrollBoxes,
                buttonClicks,
                switchToggle
            }
        };

        report.libraries.push(entry);
        for (const [k, v] of Object.entries(entry.benchmarks)) {
            const inter = v.interaction ? `p50 ${v.interaction.p50} ms | ` : "";
            console.log(
                `  ${k.padEnd(15)} | ${inter}style ${v.cdp.recalcStyleMs} ms | layout ${v.cdp.layoutMs} ms | script ${v.cdp.scriptMs} ms | fps ${v.frames.avgFps} | drop>16: ${v.frames.dropped16} | jank>50: ${v.frames.long50} | maxFrame: ${v.frames.frameMax} ms`
            );
        }

        await context.close();
    }
} finally {
    await browser.close();
    server.stop(true);
}

const outPath = path.join(RESULTS_DIR, "client-results.json");
fs.writeFileSync(outPath, JSON.stringify(report, null, 2));
console.log(`\nSaved client benchmark results to ${outPath}`);
