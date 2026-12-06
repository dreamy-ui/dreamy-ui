import { existsSync, readFileSync } from "node:fs";
import * as p from "@clack/prompts";
import { boxen } from "@visulima/boxen";
import { colorizeDiff, generateDiff } from "./diff";

export type ConflictDecision = "write" | "skip" | "unchanged";

export type ConflictPromptChoice = "overwrite" | "skip" | "diff" | "overwrite-all" | "skip-all";

export interface ConflictResolverOptions {
    force?: boolean;
    yes?: boolean;
    interactive?: boolean;
    promptFn?: (label: string) => Promise<ConflictPromptChoice | symbol>;
    showDiffFn?: (label: string, diffText: string) => void;
}

export interface ConflictTarget {
    filePath: string;
    label: string;
    incomingContent: string;
}

function normalizeForComparison(value: string): string {
    return value.replace(/\r\n/g, "\n").trimEnd();
}

function defaultShowDiff(label: string, diffText: string) {
    const boxText = boxen(colorizeDiff(diffText), {
        headerText: `Diff: ${label}\n`,
        padding: 1,
        borderStyle: "round"
    });
    p.log.info(boxText);
}

async function defaultPrompt(label: string): Promise<ConflictPromptChoice | symbol> {
    return p.select({
        message: `${label} already exists and has local changes. What would you like to do?`,
        options: [
            { value: "skip", label: "Skip", hint: "keep your local file" },
            { value: "overwrite", label: "Overwrite", hint: "replace with registry version" },
            { value: "diff", label: "Show diff", hint: "preview changes first" },
            { value: "overwrite-all", label: "Overwrite all", hint: "overwrite remaining conflicts" },
            { value: "skip-all", label: "Skip all", hint: "skip remaining conflicts" }
        ]
    });
}

export function createConflictResolver(options: ConflictResolverOptions = {}) {
    const force = Boolean(options.force);
    const yes = Boolean(options.yes);
    const interactive = options.interactive ?? Boolean(process.stdin.isTTY && process.stdout.isTTY);
    const promptFn = options.promptFn ?? defaultPrompt;
    const showDiffFn = options.showDiffFn ?? defaultShowDiff;

    let stickyMode: "overwrite-all" | "skip-all" | null = null;

    async function resolve(target: ConflictTarget): Promise<ConflictDecision> {
        if (!existsSync(target.filePath)) {
            return "write";
        }

        const existingContent = readFileSync(target.filePath, "utf-8");
        if (normalizeForComparison(existingContent) === normalizeForComparison(target.incomingContent)) {
            return force ? "write" : "unchanged";
        }

        if (force || stickyMode === "overwrite-all") {
            return "write";
        }

        if (stickyMode === "skip-all" || yes || !interactive) {
            return "skip";
        }

        while (true) {
            const choice = await promptFn(target.label);

            if (p.isCancel(choice)) {
                p.cancel("Operation cancelled");
                process.exit(0);
            }

            if (choice === "diff") {
                const diffText = generateDiff(
                    existingContent,
                    target.incomingContent,
                    target.label
                );
                showDiffFn(target.label, diffText);
                continue;
            }

            if (choice === "overwrite") {
                return "write";
            }

            if (choice === "skip") {
                return "skip";
            }

            if (choice === "overwrite-all") {
                stickyMode = "overwrite-all";
                return "write";
            }

            if (choice === "skip-all") {
                stickyMode = "skip-all";
                return "skip";
            }
        }
    }

    return { resolve };
}
