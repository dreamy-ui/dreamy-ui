import { spawn } from "node:child_process";
import { resolve } from "node:path";
import * as p from "@clack/prompts";
import { Command } from "commander";

const SAFE_AGENT_NAME_RE = /^[a-z0-9._-]+$/i;
const SAFE_SKILL_SOURCE_RE = /^[a-z0-9._-]+\/[a-z0-9._-]+$/i;

export function isValidAgentName(agent: string): boolean {
    return SAFE_AGENT_NAME_RE.test(agent);
}

interface AddSkillCommandFlags {
    cwd?: string;
    yes?: boolean;
    agent?: string;
    global?: boolean;
    optional?: boolean;
    json?: boolean;
}

export interface InstallDreamySkillsOptions {
    yes?: boolean;
    agents?: string[];
    global?: boolean;
    includeOptional?: boolean;
    silent?: boolean;
}

export interface SkillSourceGroup {
    source: string;
    skills: readonly string[];
}

export const DEFAULT_SKILL_GROUPS: readonly SkillSourceGroup[] = [
    {
        source: "dreamy-ui/dreamy-ui",
        skills: [
            "dreamy-ui",
            "dreamy-ui-frontend",
            "dreamy-ui-theming",
            "tailwind-to-dreamy",
            "dreamy-ui-motion"
        ]
    },
    {
        source: "chakra-ui/panda",
        skills: ["panda-css", "panda-css-theming"]
    },
    {
        source: "vercel-labs/ui",
        skills: ["ui-sdk"]
    }
] as const;

export const OPTIONAL_SKILL_GROUPS: readonly SkillSourceGroup[] = [
    {
        source: "anthropics/skills",
        skills: ["frontend-design"]
    },
    {
        source: "emilkowalski/skills",
        skills: ["emil-design-eng", "break-ui"]
    },
    {
        source: "jakubkrehel/skills",
        skills: ["better-ui"]
    }
] as const;

export const ALL_SKILL_GROUPS: readonly SkillSourceGroup[] = [
    ...DEFAULT_SKILL_GROUPS,
    ...OPTIONAL_SKILL_GROUPS
];

export const DEFAULT_SKILLS: readonly string[] = DEFAULT_SKILL_GROUPS.flatMap((group) => [
    ...group.skills
]);

export const OPTIONAL_SKILLS: readonly string[] = OPTIONAL_SKILL_GROUPS.flatMap((group) => [
    ...group.skills
]);

export const ALL_SKILLS: readonly string[] = [...DEFAULT_SKILLS, ...OPTIONAL_SKILLS];

export function buildSkillsAddArgs(
    group: SkillSourceGroup,
    options: Pick<InstallDreamySkillsOptions, "yes" | "agents" | "global"> = {},
    isTTY = process.stdin.isTTY
): string[] {
    const skillArgs = group.skills.flatMap(function mapSkillArg(skill) {
        return ["--skill", skill];
    });
    const extraArgs: string[] = [];

    if (options.agents?.length) {
        for (const agent of options.agents) {
            if (!isValidAgentName(agent)) {
                throw new Error(
                    `Invalid agent name "${agent}". Only letters, numbers, dots, underscores, and hyphens are allowed.`
                );
            }
            extraArgs.push("--agent", agent);
        }
    }
    if (options.global) {
        extraArgs.push("--global");
    }
    if (options.yes || !isTTY) {
        extraArgs.push("--yes");
    }

    return ["-y", "skills", "add", group.source, ...skillArgs, ...extraArgs];
}

export async function installDreamySkills(
    cwd: string,
    options: InstallDreamySkillsOptions = {}
): Promise<boolean> {
    const groups = options.includeOptional ? ALL_SKILL_GROUPS : DEFAULT_SKILL_GROUPS;
    const installedSkills: string[] = [];
    const failedSources: string[] = [];

    for (const group of groups) {
        if (!SAFE_SKILL_SOURCE_RE.test(group.source)) {
            failedSources.push(group.source);
            if (!options.silent) {
                p.log.error(`Invalid skill source "${group.source}".`);
            }
            continue;
        }

        let args: string[];
        try {
            args = buildSkillsAddArgs(group, options);
        } catch (error) {
            failedSources.push(group.source);
            if (!options.silent) {
                p.log.error(error instanceof Error ? error.message : String(error));
            }
            return false;
        }

        const exitCode = await new Promise<number>(function runSkillsAdd(resolveExit) {
            const isWindows = process.platform === "win32";
            const command = isWindows ? process.env.ComSpec || "cmd.exe" : "npx";
            const spawnArgs = isWindows ? ["/d", "/s", "/c", "npx.cmd", ...args] : args;

            const child = spawn(command, spawnArgs, {
                cwd,
                stdio: options.silent ? "ignore" : "inherit",
                shell: false,
                windowsHide: isWindows
            });

            child.on("error", function onSpawnError(error) {
                if (!options.silent) {
                    p.log.error(`${group.source}: ${error.message}`);
                }
                resolveExit(1);
            });

            child.on("close", function onClose(code) {
                resolveExit(code ?? 1);
            });
        });

        if (exitCode !== 0) {
            failedSources.push(`${group.source} (${group.skills.join(", ")})`);
            if (!options.silent) {
                p.log.error(`Failed to add skills from ${group.source}: ${group.skills.join(", ")}.`);
            }
            continue;
        }

        installedSkills.push(...group.skills);
    }

    if (failedSources.length > 0) {
        if (!options.silent && installedSkills.length > 0) {
            p.log.warn(`Installed: ${installedSkills.join(", ")}.`);
        }
        return false;
    }

    if (!options.silent) {
        p.log.success(`✓ Skill setup complete! Installed: ${installedSkills.join(", ")}.`);
    }
    return true;
}

export const AddSkillCommand = new Command("add-skill")
    .description("Add Dreamy UI, Panda CSS, and UI SDK agent skills (plus optional UI/UX design skills)")
    .option("--cwd <cwd>", "Current working directory", process.cwd())
    .option("-y, --yes", "Non-interactive mode: skip confirmation prompts")
    .option("--optional", "Include optional recommended UI/UX design skills")
    .option("--no-optional", "Install only the default skill pack")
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

        const invalidAgent = agents?.find((agent) => !isValidAgentName(agent));
        if (invalidAgent) {
            const msg = `Invalid --agent "${invalidAgent}". Only letters, numbers, dots, underscores, and hyphens are allowed.`;
            if (flags.json) {
                console.log(JSON.stringify({ ok: false, error: msg }, null, 2));
            } else {
                p.log.error(msg);
            }
            process.exit(1);
        }

        if (!silent) {
            p.intro("Dreamy UI Skill Setup");
        }

        let includeOptional: boolean;
        if (flags.optional !== undefined) {
            includeOptional = flags.optional;
        } else if (yes) {
            includeOptional = false;
        } else {
            const ans = await p.confirm({
                message: `Also install optional recommended UI/UX skills (${OPTIONAL_SKILLS.join(", ")})?`,
                initialValue: true
            });
            if (p.isCancel(ans)) {
                p.cancel("Skill setup cancelled.");
                process.exit(0);
            }
            includeOptional = ans;
        }

        const selectedGroups = includeOptional ? ALL_SKILL_GROUPS : DEFAULT_SKILL_GROUPS;
        const selectedSkills = includeOptional ? ALL_SKILLS : DEFAULT_SKILLS;

        const success = await installDreamySkills(cwd, {
            yes,
            agents,
            global: flags.global,
            includeOptional,
            silent
        });

        if (flags.json) {
            console.log(
                JSON.stringify(
                    {
                        ok: success,
                        skills: [...selectedSkills],
                        defaultSkills: [...DEFAULT_SKILLS],
                        optionalSkills: includeOptional ? [...OPTIONAL_SKILLS] : [],
                        optionalIncluded: includeOptional,
                        sources: selectedGroups.map((group) => ({
                            source: group.source,
                            skills: [...group.skills]
                        })),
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
            p.cancel("Failed to add one or more agent skill groups.");
            process.exit(1);
        }

        p.outro(`Skill setup complete! Installed: ${selectedSkills.join(", ")}.`);
    });
