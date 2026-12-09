import * as p from "@clack/prompts";
import { Command } from "commander";
import { AddCommand } from "./commands/add";
import { AddMcpCommand } from "./commands/add-mcp";
import { AddSkillCommand } from "./commands/add-skill";
import { DiffCommand } from "./commands/diff";
import { DoctorCommand } from "./commands/doctor";
import { InitCommand } from "./commands/init";
import { ListCommand } from "./commands/list";
import { RemoveCommand } from "./commands/remove";

process.setMaxListeners(Number.POSITIVE_INFINITY);

export async function run() {
    const argv = process.argv.slice(2);
    const isJson = argv.includes("--json");
    const isInit = argv[0] === "init";
    if (!isJson && !isInit && process.stdin.isTTY) {
        p.intro("Dreamy UI CLI 💫");
    }
    const packageJson = await import("@dreamy-ui/cli/package.json");

    const program = new Command()
        .name("dreamy-ui")
        .description("The official CLI for Dreamy UI projects")
        .version(packageJson.version);

    program.addCommand(InitCommand);
    program.addCommand(AddCommand);
    program.addCommand(RemoveCommand);
    program.addCommand(DoctorCommand);
    program.addCommand(AddMcpCommand);
    program.addCommand(AddSkillCommand);
    program.addCommand(ListCommand);
    program.addCommand(DiffCommand);

    program.parse();
}
