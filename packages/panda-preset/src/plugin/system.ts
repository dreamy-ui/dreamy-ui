import fs from "node:fs/promises";
import path from "node:path";
import chalk from "chalk";

export async function ensureStyledSystemExists(cwd: string, outdir = "styled-system") {
    const styledSystemFolder = path.isAbsolute(outdir) ? outdir : path.join(cwd, outdir);
    if (!(await fs.stat(styledSystemFolder)).isDirectory()) {
        console.error(chalk.blue(`❌ ${chalk.red(outdir)} folder does not exist.`));
        throw new Error(`${outdir} folder does not exist`);
    }

    return styledSystemFolder;
}

export async function detectJsxExtensions(jsxFolder: string): Promise<Array<"js" | "mjs">> {
    const [hasJs, hasMjs] = await Promise.all([
        fs.access(path.join(jsxFolder, "index.js")).then(() => true, () => false),
        fs.access(path.join(jsxFolder, "index.mjs")).then(() => true, () => false)
    ]);

    if (hasJs && hasMjs) return ["js", "mjs"];
    if (hasMjs) return ["mjs"];
    return ["js"];
}

export async function ensureTypesFolderExists(styledFolder: string) {
    const typesFolder = path.join(styledFolder, "types");
    if (!(await fs.stat(typesFolder)).isDirectory()) {
        console.error(chalk.blue(`❌ ${chalk.red("types")} folder does not exist in ${chalk.green(styledFolder)}.`));
        throw new Error("types folder does not exist");
    }

    return typesFolder;
}

export async function ensureJsxFolderExists(styledFolder: string) {
    const jsxFolder = path.join(styledFolder, "jsx");
    if (!(await fs.stat(jsxFolder)).isDirectory()) {
        console.error(
            chalk.blue(
                `❌ ${chalk.red(
                    "jsx"
                )} folder does not exist in styled-system. Did you forget to add ${chalk.green(
                    "jsxFramework: 'react'"
                )} to the ${chalk.green("panda.config.ts")}?`
            )
        );
        throw new Error("jsx folder does not exist");
    }

    return jsxFolder;
}
