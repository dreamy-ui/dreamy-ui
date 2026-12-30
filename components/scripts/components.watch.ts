import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { basename, extname, join, relative } from "node:path";
import { setTimeout as setTimeoutPromise } from "node:timers/promises";
import chokidar from "chokidar";
import { main } from "./components";
import { REGISTRY_DIR, WEBSITE_DIR, getPublicDirectory } from "./paths";

const REGISTRY_URL = process.env.REGISTRY_URL;

interface ComponentIndexItem {
    id: string;
    fileDependencies?: string[];
    recipeIds?: string[];
    patternIds?: string[];
}

interface RegistryChange {
    kind: "component" | "module" | "recipe" | "pattern";
    id: string;
    event: "add" | "change" | "unlink";
}

function isExcludedMetaFile(fileName: string): boolean {
    if (fileName.endsWith(".d.ts") || fileName.endsWith(".d.mts") || fileName.endsWith(".d.cts")) {
        return true;
    }
    return /\.(test|test-d|stories)\.(tsx|ts)$/.test(fileName);
}

function isRecipeFile(content: string) {
    return /defineRecipe|defineSlotRecipe/.test(content);
}

function isPatternFile(content: string) {
    return /definePattern/.test(content);
}

function shouldIgnorePath(watchedPath: string) {
    const relativePath = relative(REGISTRY_DIR, watchedPath).replaceAll("\\", "/");
    if (!relativePath || relativePath === ".") {
        return false;
    }

    if (relativePath === "package.json" || relativePath === "tsconfig.json") {
        return true;
    }

    if (relativePath === "scripts" || relativePath.startsWith("scripts/")) {
        return true;
    }

    if (relativePath === "node_modules" || relativePath.startsWith("node_modules/")) {
        return true;
    }

    return false;
}

// Only wait for a remote HTTP registry if REGISTRY_URL is explicitly configured;
// by default website/dreamy.json reads directly from ./public on disk.
if (REGISTRY_URL && /^https?:\/\//i.test(REGISTRY_URL)) {
    while (true) {
        try {
            const response = await fetch(REGISTRY_URL, {
                signal: AbortSignal.timeout(5000)
            });
            if (response.ok) {
                break;
            }
            console.log(`Waiting for ${REGISTRY_URL} (HTTP ${response.status})...`);
        } catch {
            console.log(`Waiting for ${REGISTRY_URL} to be running...`);
        }
        await setTimeoutPromise(1000);
    }
}

await main();

try {
    runAddAllComponents();
} catch (error) {
    console.error("❌ Initial component sync failed:", error);
}

const pendingChanges = new Map<string, RegistryChange>();
let debounceTimer: ReturnType<typeof setTimeout> | null = null;
let isFlushing = false;

function scheduleFlush() {
    if (debounceTimer) {
        clearTimeout(debounceTimer);
    }
    debounceTimer = setTimeout(() => {
        debounceTimer = null;
        void flushPendingChanges();
    }, 250);
}

async function flushPendingChanges() {
    if (isFlushing || pendingChanges.size === 0) {
        return;
    }

    isFlushing = true;
    try {
        while (pendingChanges.size > 0) {
            const batch = Array.from(pendingChanges.values());
            pendingChanges.clear();

            const summary = batch.map((item) => `${item.kind}:${item.id}`).join(", ");
            console.log(`🔄 Processing ${summary}`);

            await main();
            await setTimeoutPromise(150);

            const affectedSet = new Set<string>();
            let hasRecipeOrPattern = false;
            let hasUnlink = false;
            for (const change of batch) {
                if (change.kind === "recipe" || change.kind === "pattern") {
                    hasRecipeOrPattern = true;
                }
                if (change.event === "unlink") {
                    hasUnlink = true;
                    continue;
                }
                for (const id of getAffectedComponents(change)) {
                    affectedSet.add(id);
                }
            }

            if (hasUnlink) {
                console.log("ℹ️ File removed; rebuilt registry metadata");
            }

            const affectedComponents = Array.from(affectedSet);
            if (!affectedComponents.length) {
                if (!hasUnlink) {
                    console.log("ℹ️ No affected components detected; skipping add command");
                }
                continue;
            }

            runAddComponents(affectedComponents, hasRecipeOrPattern ? "recipe" : "component");
            console.log(`✅ Components synced (${affectedComponents.join(", ")})`);
        }
    } catch (error) {
        console.error("❌ Failed to sync components:", error);
    } finally {
        isFlushing = false;
        if (pendingChanges.size > 0) {
            scheduleFlush();
        }
    }
}

// chokidar v4 no longer supports globs; watch the registry directory recursively
chokidar
    .watch(REGISTRY_DIR, {
        ignoreInitial: true,
        ignored: shouldIgnorePath,
        awaitWriteFinish: {
            stabilityThreshold: 200,
            pollInterval: 100
        }
    })
    .on("change", (filePath) => onRegistryFileEvent(filePath, "change"))
    .on("add", (filePath) => onRegistryFileEvent(filePath, "add"))
    .on("unlink", (filePath) => onRegistryFileEvent(filePath, "unlink"));

function onRegistryFileEvent(filePath: string, event: RegistryChange["event"]) {
    const changed = parseRegistryChange(filePath, event);
    if (!changed) {
        return;
    }

    pendingChanges.set(`${changed.kind}:${changed.id}`, changed);
    scheduleFlush();
}

function parseRegistryChange(
    filePath: string,
    event: RegistryChange["event"]
): RegistryChange | null {
    const relativePath = relative(REGISTRY_DIR, filePath).replaceAll("\\", "/");
    const segments = relativePath.split("/");

    if (segments.length !== 2 || relativePath.startsWith("..") || relativePath.startsWith("/")) {
        return null;
    }

    const [folderName, fileName] = segments;
    if (folderName === "scripts" || folderName === "node_modules") {
        return null;
    }

    if (isExcludedMetaFile(fileName)) {
        return null;
    }

    const ext = extname(fileName);
    const fileId = basename(fileName, ext);

    if (ext === ".tsx" && fileName === "index.tsx") {
        return { kind: "component", id: folderName, event };
    }

    if (ext === ".ts" || ext === ".tsx") {
        if (event === "unlink") {
            return { kind: "module", id: fileId, event };
        }
        if (!existsSync(filePath) || !statSync(filePath).isFile()) {
            return null;
        }
        if (ext === ".ts") {
            const content = readFileSync(filePath, "utf-8");
            if (isRecipeFile(content)) {
                return { kind: "recipe", id: fileId, event };
            }
            if (isPatternFile(content)) {
                return { kind: "pattern", id: fileId, event };
            }
        }
        return { kind: "module", id: fileId, event };
    }

    return null;
}

function getAffectedComponents(change: RegistryChange): string[] {
    if (change.kind === "component") {
        return [change.id];
    }

    const componentIndexPath = join(getPublicDirectory(), "components", "index.json");
    if (!existsSync(componentIndexPath)) {
        return [];
    }

    const componentIndex = JSON.parse(
        readFileSync(componentIndexPath, "utf-8")
    ) as ComponentIndexItem[];

    if (change.kind === "module") {
        return componentIndex
            .filter((item) =>
                item.fileDependencies?.some(
                    (dep) => dep.replace(/^\.\//, "").replace(/\.(tsx|ts|jsx|js)$/, "") === change.id
                )
            )
            .map((item) => item.id);
    }

    if (change.kind === "recipe") {
        return componentIndex
            .filter((item) => item.recipeIds?.includes(change.id))
            .map((item) => item.id);
    }

    return componentIndex
        .filter((item) => item.patternIds?.includes(change.id))
        .map((item) => item.id);
}

function getDreamyAddEnv() {
    return REGISTRY_URL ? { ...process.env, REGISTRY_URL } : { ...process.env };
}

function runBun(args: string[]) {
    const options = {
        stdio: "inherit" as const,
        cwd: WEBSITE_DIR,
        env: getDreamyAddEnv()
    };

    if (process.platform === "win32") {
        // Resolve bun through cmd.exe so .cmd/.bat shims (e.g. pnpm/npm installs) work without DEP0190.
        execFileSync(process.env.ComSpec ?? "cmd.exe", ["/d", "/s", "/c", "bun", ...args], options);
        return;
    }

    execFileSync("bun", args, options);
}

function runAddComponents(componentIds: string[], changeKind: RegistryChange["kind"]) {
    const args = ["run", "dreamy", "add", ...componentIds, "--force", "--yes", "--skip-install"];
    if (changeKind === "component" || changeKind === "module") {
        args.push("--skip-codegen");
    }
    runBun(args);
}

function runAddAllComponents() {
    runBun(["run", "dreamy", "add", "--all", "--force", "--yes", "--skip-install"]);
}
