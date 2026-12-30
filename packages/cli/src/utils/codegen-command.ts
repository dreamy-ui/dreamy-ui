import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { detect } from "package-manager-detector";

const execFileAsync = promisify(execFile);

export type PackageManagerName = "npm" | "yarn" | "pnpm" | "bun";

interface PackageManagerSpec {
    run: (script: string, args: string) => string;
    add: (packages: string[], isDev?: boolean) => string;
    addBin: string;
    addArgs: (packages: string[], isDev?: boolean) => string[];
    install: string;
    codegen: string;
    codegenBin: string;
    codegenArgs: string[];
}

const commandMap: Record<PackageManagerName, PackageManagerSpec> = {
    npm: {
        run: (script: string, args: string) => `npm run ${script} -- ${args}`,
        add: (packages: string[], isDev?: boolean) =>
            ["npm", "install", ...(isDev ? ["-D"] : []), ...packages].join(" "),
        addBin: "npm",
        addArgs: (packages: string[], isDev?: boolean) => [
            "install",
            ...(isDev ? ["-D"] : []),
            ...packages
        ],
        install: "npm install",
        codegen: "npx panda codegen --log-level silent",
        codegenBin: "npx",
        codegenArgs: ["panda", "codegen", "--log-level", "silent"]
    },
    yarn: {
        run: (script: string, args: string) => `yarn ${script} ${args}`,
        add: (packages: string[], isDev?: boolean) =>
            ["yarn", "add", ...(isDev ? ["-D"] : []), ...packages].join(" "),
        addBin: "yarn",
        addArgs: (packages: string[], isDev?: boolean) => [
            "add",
            ...(isDev ? ["-D"] : []),
            ...packages
        ],
        install: "yarn",
        codegen: "yarn panda codegen --log-level silent",
        codegenBin: "yarn",
        codegenArgs: ["panda", "codegen", "--log-level", "silent"]
    },
    pnpm: {
        run: (script: string, args: string) => `pnpm run ${script} -- ${args}`,
        add: (packages: string[], isDev?: boolean) =>
            ["pnpm", "add", ...(isDev ? ["-D"] : []), ...packages].join(" "),
        addBin: "pnpm",
        addArgs: (packages: string[], isDev?: boolean) => [
            "add",
            ...(isDev ? ["-D"] : []),
            ...packages
        ],
        install: "pnpm install",
        codegen: "pnpm panda codegen --log-level silent",
        codegenBin: "pnpm",
        codegenArgs: ["panda", "codegen", "--log-level", "silent"]
    },
    bun: {
        run: (script: string, args: string) => `bun run ${script} -- ${args}`,
        add: (packages: string[], isDev?: boolean) =>
            ["bun", "add", ...(isDev ? ["-d"] : []), ...packages].join(" "),
        addBin: "bun",
        addArgs: (packages: string[], isDev?: boolean) => [
            "add",
            ...(isDev ? ["-d"] : []),
            ...packages
        ],
        install: "bun install",
        codegen: "bun panda codegen --log-level silent",
        codegenBin: "bun",
        codegenArgs: ["panda", "codegen", "--log-level", "silent"]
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

function assertNoNullByte(arg: string): string {
    if (arg.includes("\0")) {
        throw new Error(`Invalid command argument containing null byte: "${arg}"`);
    }
    return arg;
}

export function buildInstallArgs(
    agent: PackageManagerName,
    args: string[],
    isDev = false
): { bin: string; args: string[] } {
    let devFlag = isDev;
    const packages: string[] = [];

    for (const arg of args) {
        if (arg === "-D" || arg === "-d" || arg === "--save-dev") {
            devFlag = true;
            continue;
        }
        packages.push(assertNoNullByte(arg));
    }

    return {
        bin: commandMap[agent].addBin,
        args: commandMap[agent].addArgs(packages, devFlag)
    };
}

export function buildCodegenArgs(
    agent: PackageManagerName,
    options: { clean?: boolean } = {}
): { bin: string; args: string[] } {
    const spec = commandMap[agent];
    return {
        bin: spec.codegenBin,
        args: options.clean ? [...spec.codegenArgs, "--clean"] : [...spec.codegenArgs]
    };
}

export function resolveExecTarget(
    bin: string,
    args: string[],
    platform: NodeJS.Platform = process.platform
): { file: string; args: string[]; windowsHide?: boolean; windowsVerbatimArguments?: boolean } {
    if (platform === "win32") {
        // Run through cmd.exe without forcing .cmd so both .exe and .cmd/.bat shims (including bun) resolve via PATHEXT
        const cmdArgs = [bin, ...args].map((arg) =>
            /[\s^&|<>()%"!]/.test(arg) ? `"${arg.replace(/"/g, '""')}"` : arg
        );
        return {
            file: process.env.ComSpec || "cmd.exe",
            args: ["/d", "/s", "/c", ...cmdArgs],
            windowsHide: true,
            windowsVerbatimArguments: true
        };
    }

    return { file: bin, args };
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
    const { bin, args: cmdArgs } = buildInstallArgs(agent, args, isDev);
    const target = resolveExecTarget(bin, cmdArgs);
    const displayCmd = buildInstallCommand(agent, args, isDev);

    try {
        await execFileAsync(target.file, target.args, {
            cwd,
            encoding: "utf-8",
            windowsHide: target.windowsHide,
            windowsVerbatimArguments: target.windowsVerbatimArguments
        });
    } catch (error) {
        throw formatExecError(displayCmd, error);
    }
}

export async function pandaCodegenCommand(
    cwd?: string,
    options: { clean?: boolean } = {}
): Promise<void> {
    const detected = await detect({ cwd });
    const agent = normalizePackageManager(detected?.agent);
    const { bin, args: cmdArgs } = buildCodegenArgs(agent, options);
    const target = resolveExecTarget(bin, cmdArgs);
    const displayCmd = buildCodegenCommand(agent, options);

    try {
        await execFileAsync(target.file, target.args, {
            cwd,
            encoding: "utf-8",
            windowsHide: target.windowsHide,
            windowsVerbatimArguments: target.windowsVerbatimArguments
        });
    } catch (error) {
        throw formatExecError(displayCmd, error);
    }
}
