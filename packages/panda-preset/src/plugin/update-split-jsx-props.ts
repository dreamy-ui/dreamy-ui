import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { detectJsxExtensions } from "./system";

const patchLocks = new Map<string, Promise<void>>();

async function withFileLock(filePath: string, fn: () => Promise<void>) {
    const key = path.resolve(filePath);
    const prev = patchLocks.get(key) ?? Promise.resolve();
    let release!: () => void;
    const next = new Promise<void>((resolve) => {
        release = resolve;
    });
    patchLocks.set(key, prev.then(() => next));

    await prev;
    try {
        await fn();
    } finally {
        release();
        if (patchLocks.get(key) === next) {
            patchLocks.delete(key);
        }
    }
}

async function renameWithRetry(tmpPath: string, targetPath: string) {
    let lastError: unknown;
    for (let attempt = 0; attempt < 5; attempt++) {
        try {
            await fs.rename(tmpPath, targetPath);
            return;
        } catch (error) {
            const code = (error as NodeJS.ErrnoException)?.code;
            lastError = error;
            if (code !== "EPERM" && code !== "EBUSY" && code !== "EACCES") {
                throw error;
            }
            const current = await fs.readFile(targetPath, "utf8").catch(() => "");
            if (current.includes("dreamyUiIsDataProp")) {
                await fs.unlink(tmpPath).catch(() => {});
                return;
            }
            await new Promise((resolve) => setTimeout(resolve, 20 * (attempt + 1)));
        }
    }
    throw lastError;
}

async function patchHelperFile(helperPath: string) {
    return withFileLock(helperPath, async () => {
        const marker = "} else if (isCssProperty(key)) {";
        const replacement = "} else if (isCssProperty(key) && !dreamyUiIsDataProp(key, value)) {";
        const insertAfterRe = /const hasOwn = Object\.prototype\.hasOwnProperty;?\r?\n/;

        let content = "";
        for (let attempt = 0; attempt < 5; attempt++) {
            content = await fs.readFile(helperPath, "utf8");
            if (content.includes("dreamyUiIsDataProp")) {
                return;
            }
            if (content.includes(marker)) {
                break;
            }
            await new Promise((resolve) => setTimeout(resolve, 40));
        }

        if (content.includes("dreamyUiIsDataProp")) {
            return;
        }

        if (!content.includes(marker)) {
            throw new Error(`Could not patch splitJsxProps in ${path.basename(helperPath)}`);
        }

        const insertMatch = insertAfterRe.exec(content);
        if (!insertMatch) {
            throw new Error(
                `Could not find insertion marker for dreamyUiIsDataProp in ${path.basename(helperPath)}`
            );
        }

        content = content.replace(marker, replacement);

        const checksFn = `function dreamyUiIsDataProp(key, value) {
  if (key === "items" && Array.isArray(value)) return true
  return false
}

`;

        content = content.replace(insertAfterRe, `${insertMatch[0]}${checksFn}`);

        const tmpPath = `${helperPath}.${process.pid}.${Date.now()}.${randomUUID()}.tmp`;
        await fs.writeFile(tmpPath, content);
        try {
            await renameWithRetry(tmpPath, helperPath);
        } catch (error) {
            await fs.unlink(tmpPath).catch(() => {});
            throw error;
        }
    });
}

export async function updateSplitJsxProps(jsxFolder: string) {
    const exts = await detectJsxExtensions(jsxFolder);
    const targets: string[] = [];
    for (const ext of exts) {
        const candidate = path.join(jsxFolder, `helper.${ext}`);
        try {
            await fs.access(candidate);
            targets.push(candidate);
        } catch {}
    }
    if (targets.length === 0) {
        targets.push(path.join(jsxFolder, "helper.js"));
    }
    await Promise.all(targets.map(patchHelperFile));
}
