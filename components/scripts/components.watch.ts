import { execSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { basename, extname, join, relative } from "node:path";
import { setTimeout as setTimeoutPromise } from "node:timers/promises";
import chokidar from "chokidar";
import { main } from "./components";
import { REGISTRY_DIR, WEBSITE_DIR, getPublicDirectory } from "./paths";

const REGISTRY_URL = process.env.REGISTRY_URL;

interface ComponentIndexItem {
    id: string;
    recipeIds?: string[];
    patternIds?: string[];
}

interface RegistryChange {
    kind: "component" | "recipe" | "pattern";
    id: string;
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
            execSync(`curl -s ${REGISTRY_URL}`);
            break;
        } catch {
            console.log(`Waiting for ${REGISTRY_URL} to be running...`);
            await setTimeoutPromise(1000);
        }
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
            for (const change of batch) {
                if (change.kind !== "component") {
                    hasRecipeOrPattern = true;
                }
                for (const id of getAffectedComponents(change)) {
                    affectedSet.add(id);
                }
            }

            const affectedComponents = Array.from(affectedSet);
            if (!affectedComponents.length) {
                console.log("ℹ️ No affected components detected; skipping add command");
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
    .on("change", onRegistryFileEvent)
    .on("add", onRegistryFileEvent);

function onRegistryFileEvent(filePath: string) {
    const changed = parseRegistryChange(filePath);
    if (!changed) {
        return;
    }

    pendingChanges.set(`${changed.kind}:${changed.id}`, changed);
    scheduleFlush();
}

function parseRegistryChange(filePath: string): RegistryChange | null {
    const relativePath = relative(REGISTRY_DIR, filePath).replaceAll("\\", "/");
    const segments = relativePath.split("/");

    if (segments.length !== 2 || relativePath.startsWith("..") || relativePath.startsWith("/")) {
        return null;
    }

    const [folderName, fileName] = segments;
    if (folderName === "scripts" || folderName === "node_modules") {
        return null;
    }

    const ext = extname(fileName);
    const fileId = basename(fileName, ext);

    if (ext === ".tsx" && fileName === "index.tsx") {
        return { kind: "component", id: folderName };
    }

    if (ext === ".ts") {
        const content = readFileSync(filePath, "utf-8");
        if (isRecipeFile(content)) {
            return { kind: "recipe", id: fileId };
        }
        if (isPatternFile(content)) {
            return { kind: "pattern", id: fileId };
        }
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

function runAddComponents(componentIds: string[], changeKind: RegistryChange["kind"]) {
    const skipCodegen = changeKind === "component" ? " --skip-codegen" : "";
    const command = `bun run dreamy add ${componentIds.join(" ")} --force --yes --skip-install${skipCodegen}`;
    execSync(command, { stdio: "inherit", cwd: WEBSITE_DIR, env: getDreamyAddEnv() });
}

function runAddAllComponents() {
    execSync("bun run dreamy add --all --force --yes --skip-install", {
        stdio: "inherit",
        cwd: WEBSITE_DIR,
        env: getDreamyAddEnv()
    });
}
