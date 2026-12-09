import { spawn } from "node:child_process";
import { resolve } from "node:path";
import * as p from "@clack/prompts";
import { Command } from "commander";

interface AddSkillCommandFlags {
    cwd?: string;
    yes?: boolean;
    agent?: string;
    global?: boolean;
    json?: boolean;
}

export interface InstallDreamySkillsOptions {
    yes?: boolean;
    agents?: string[];
    global?: boolean;
    silent?: boolean;
}

const SKILLS = ["dreamy-ui", "dreamy-ui-frontend", "dreamy-ui-theming"] as const;

export async function installDreamySkills(
    cwd: string,
    options: InstallDreamySkillsOptions = {}
): Promise<boolean> {
    const skillArgs = SKILLS.flatMap(function mapSkillArg(skill) {
        return ["--skill", skill];
    });
    const extraArgs: string[] = [];

    if (options.agents?.length) {
        for (const agent of options.agents) {
            extraArgs.push("--agent", agent);
        }
    }
    if (options.global) {
        extraArgs.push("--global");
    }
    if (options.yes || !process.stdin.isTTY) {
        extraArgs.push("--yes");
    }

    const exitCode = await new Promise<number>(function runSkillsAdd(resolveExit) {
        const child = spawn(
            "npx",
            ["-y", "skills", "add", "dreamy-ui/dreamy-ui", ...skillArgs, ...extraArgs],
            {
                cwd,
                stdio: options.silent ? "pipe" : "inherit",
                shell: true
            }
        );

        child.on("error", function onSpawnError(error) {
            if (!options.silent) {
                p.log.error(error.message);
            }
            resolveExit(1);
        });

        child.on("close", function onClose(code) {
            resolveExit(code ?? 1);
        });
    });

    if (exitCode !== 0) {
        if (!options.silent) {
            p.log.error("Failed to add Dreamy UI skills.");
        }
        return false;
    }

    if (!options.silent) {
        p.log.success(
            "✓ Skill setup complete! Installed: dreamy-ui, dreamy-ui-frontend, dreamy-ui-theming."
        );
    }
    return true;
}

export const AddSkillCommand = new Command("add-skill")
    .description("Add the Dreamy UI agent skills to your project")
    .option("--cwd <cwd>", "Current working directory", process.cwd())
    .option("-y, --yes", "Non-interactive mode: skip confirmation prompts")
    .option("--agent <agents>", "Target AI agents (comma-separated, e.g. claude-code,cursor,codex)")
    .option("-g, --global", "Install skills globally instead of project-local")
    .option("--json", "Output result as JSON (implies --yes)")
    .action(async function addSkillAction(flags: AddSkillCommandFlags) {
        const cwd = resolve(flags.cwd ?? process.cwd());
        const yes = Boolean(flags.yes || flags.json || !process.stdin.isTTY);
        const agents = flags.agent
            ? flags.agent
                  .split(",")
                  .map((a) => a.trim())
                  .filter(Boolean)
            : undefined;
        const silent = Boolean(flags.json);

        if (!silent) {
            p.intro("Dreamy UI Skill Setup");
        }

        const success = await installDreamySkills(cwd, {
            yes,
            agents,
            global: flags.global,
            silent
        });

        if (flags.json) {
            console.log(
                JSON.stringify(
                    {
                        ok: success,
                        skills: [...SKILLS],
                        agents: agents ?? null,
                        global: Boolean(flags.global)
                    },
                    null,
                    2
                )
            );
            if (!success) {
                process.exit(1);
            }
            return;
        }

        if (!success) {
            p.cancel("Failed to add Dreamy UI skills.");
            process.exit(1);
        }

        p.outro(
            "Skill setup complete! Installed: dreamy-ui, dreamy-ui-frontend, dreamy-ui-theming."
        );
    });
