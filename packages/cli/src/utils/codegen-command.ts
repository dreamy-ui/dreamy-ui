import { exec } from "node:child_process";
import { promisify } from "node:util";
import { detect } from "package-manager-detector";

const execAsync = promisify(exec);

export type PackageManagerName = "npm" | "yarn" | "pnpm" | "bun";

interface PackageManagerSpec {
    run: (script: string, args: string) => string;
    add: (packages: string[], isDev?: boolean) => string;
    install: string;
    codegen: string;
}

const commandMap: Record<PackageManagerName, PackageManagerSpec> = {
    npm: {
        run: (script: string, args: string) => `npm run ${script} -- ${args}`,
        add: (packages: string[], isDev?: boolean) =>
            ["npm", "install", ...(isDev ? ["-D"] : []), ...packages].join(" "),
        install: "npm install",
        codegen: "npx panda codegen --log-level silent"
    },
    yarn: {
        run: (script: string, args: string) => `yarn ${script} ${args}`,
        add: (packages: string[], isDev?: boolean) =>
            ["yarn", "add", ...(isDev ? ["-D"] : []), ...packages].join(" "),
        install: "yarn",
        codegen: "yarn panda codegen --log-level silent"
    },
    pnpm: {
        run: (script: string, args: string) => `pnpm run ${script} -- ${args}`,
        add: (packages: string[], isDev?: boolean) =>
            ["pnpm", "add", ...(isDev ? ["-D"] : []), ...packages].join(" "),
        install: "pnpm install",
        codegen: "pnpm panda codegen --log-level silent"
    },
    bun: {
        run: (script: string, args: string) => `bun run ${script} -- ${args}`,
        add: (packages: string[], isDev?: boolean) =>
            ["bun", "add", ...(isDev ? ["-d"] : []), ...packages].join(" "),
        install: "bun install",
        codegen: "bun panda codegen --log-level silent"
    }
};

export function normalizePackageManager(agent?: string | null): PackageManagerName {
    const base = agent?.split("@")[0];
    if (base === "npm" || base === "yarn" || base === "pnpm" || base === "bun") {
        return base;
    }
    return "npm";
}

function quotePackageArg(arg: string): string {
    if (/[\s^~><=*?]/.test(arg)) {
        return `"${arg}"`;
    }
    return arg;
}

export function buildInstallCommand(
    agent: PackageManagerName,
    args: string[],
    isDev = false
): string {
    let devFlag = isDev;
    const packages: string[] = [];

    for (const arg of args) {
        if (arg === "-D" || arg === "-d" || arg === "--save-dev") {
            devFlag = true;
            continue;
        }
        packages.push(quotePackageArg(arg));
    }

    return commandMap[agent].add(packages, devFlag);
}

export function buildCodegenCommand(
    agent: PackageManagerName,
    options: { clean?: boolean } = {}
): string {
    const base = commandMap[agent].codegen;
    return options.clean ? `${base} --clean` : base;
}

export interface InstallCommandOptions {
    cwd?: string;
    isDev?: boolean;
}

function formatExecError(command: string, error: unknown): Error {
    const execErr = error as { stderr?: string; stdout?: string; message?: string };
    const detail = execErr.stderr?.trim() || execErr.stdout?.trim() || execErr.message || String(error);
    return new Error(`Command failed: ${command}\n${detail}`);
}

export async function installCommand(
    args: string[],
    cwdOrOptions?: string | InstallCommandOptions
): Promise<void> {
    if (args.length === 0) {
        return;
    }

    const cwd = typeof cwdOrOptions === "string" ? cwdOrOptions : cwdOrOptions?.cwd;
    const isDev = typeof cwdOrOptions === "string" ? false : Boolean(cwdOrOptions?.isDev);

    const detected = await detect({ cwd });
    const agent = normalizePackageManager(detected?.agent);
    const cmd = buildInstallCommand(agent, args, isDev);

    try {
        await execAsync(cmd, { cwd, encoding: "utf-8" });
    } catch (error) {
        throw formatExecError(cmd, error);
    }
}

export async function pandaCodegenCommand(
    cwd?: string,
    options: { clean?: boolean } = {}
): Promise<void> {
    const detected = await detect({ cwd });
    const agent = normalizePackageManager(detected?.agent);
    const cmd = buildCodegenCommand(agent, options);

    try {
        await execAsync(cmd, { cwd, encoding: "utf-8" });
    } catch (error) {
        throw formatExecError(cmd, error);
    }
}
