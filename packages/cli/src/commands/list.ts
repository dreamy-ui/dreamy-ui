import * as p from "@clack/prompts";
import { Command } from "commander";
import { loadDreamyConfig } from "../utils/config";
import { createRegistryClient } from "../utils/fetch";

export const ListCommand = new Command("list")
    .description("List all available components")
    .option("--cwd <dir>", "Working directory to resolve dreamy.json from")
    .option("--registry <url-or-path>", "Registry URL or local directory path")
    .action(async (flags: { cwd?: string; registry?: string }) => {
        let config: Awaited<ReturnType<typeof loadDreamyConfig>>;
        try {
            config = await loadDreamyConfig({
                cwd: flags.cwd,
                registry: flags.registry
            });
        } catch (error) {
            p.log.error(error instanceof Error ? error.message : String(error));
            process.exit(1);
        }
        const client = createRegistryClient(config.registry);
        const { default: Table } = await import("cli-table");

        const table = new Table({
            head: ["name", "dependencies", "recipes", "patterns"],
            colWidths: [20, 30, 20, 20],
            style: { compact: true }
        });

        const items = (await client.fetchCompositions()).filter(
            (item) => item.type === "component"
        );

        if (!Array.isArray(items)) {
            throw new Error("[dreamy-ui] invalid json response");
        }

        for (const item of items) {
            const deps = item.fileDependencies;
            const depsString = deps.length ? deps.join(", ") : "-";
            const recipesString =
                item.recipeIds && item.recipeIds.length > 0 ? item.recipeIds.join(", ") : "-";
            const patternsString =
                item.patternIds && item.patternIds.length > 0 ? item.patternIds.join(", ") : "-";
            table.push([item.id, depsString, recipesString, patternsString]);
        }

        p.log.info(`Found ${items.length} components`);

        p.log.info(table.toString());

        p.outro("🎉 Done!");
    });
