import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, dirname, join, resolve, sep } from "node:path";

const SAFE_LOCAL_ID_RE = /^[a-z0-9][a-z0-9-]*$/i;

export function isValidLocalId(id: string): boolean {
	return SAFE_LOCAL_ID_RE.test(id);
}

function isPathInside(baseDir: string, targetPath: string): boolean {
	const resolvedBase = resolve(baseDir);
	const resolvedTarget = resolve(targetPath);
	return resolvedTarget.startsWith(resolvedBase + sep);
}

export interface LocalProjectPaths {
	rootDir: string;
	tsx: boolean;
	componentsDir: string;
	recipesDir: string;
	patternsDir: string;
	isMonorepo: boolean;
	monorepoComponentsDir?: string;
}

export interface LocalComponentSource {
	id: string;
	component: string;
	fileName: string;
	filePath: string;
	content: string;
	recipeIds: string[];
	patternIds: string[];
	fileDependencies: string[];
	npmDependencies: string[];
}

export interface LocalStyleSource {
	id: string;
	fileName: string;
	filePath: string;
	content: string;
}

interface DreamyJsonShape {
	tsx?: boolean;
	paths?: {
		components?: string;
		recipes?: string;
		patterns?: string;
	};
	aliases?: {
		styledSystem?: string;
	};
}

function toPascalCase(id: string): string {
	return id
		.split("-")
		.filter(Boolean)
		.map(function cap(part) {
			return part.charAt(0).toUpperCase() + part.slice(1);
		})
		.join("");
}

function camelToKebabCase(str: string): string {
	return str.replace(/[A-Z]/g, function toKebab(letter) {
		return `-${letter.toLowerCase()}`;
	});
}

function findFileUpwards(filename: string, startDir: string): string | null {
	let current = resolve(startDir);
	while (true) {
		const candidate = join(current, filename);
		if (existsSync(candidate)) {
			return candidate;
		}
		const parent = dirname(current);
		if (parent === current) {
			return null;
		}
		current = parent;
	}
}

export function resolveLocalProjectPaths(projectDir?: string): LocalProjectPaths | null {
	const startDir = resolve(
		projectDir || process.env.DREAMY_UI_PROJECT_DIR || process.env.DREAMY_UI_CWD || process.cwd()
	);

	const configPath = findFileUpwards("dreamy.json", startDir);
	if (configPath) {
		const rootDir = dirname(configPath);
		try {
			const parsed = JSON.parse(readFileSync(configPath, "utf-8")) as DreamyJsonShape;
			const tsx = parsed.tsx ?? existsSync(join(rootDir, "tsconfig.json"));
			const componentsRel = parsed.paths?.components ?? "components/ui";
			const recipesRel = parsed.paths?.recipes ?? "components/recipes";
			const patternsRel = parsed.paths?.patterns ?? "components/patterns";

			const monorepoCandidate = resolve(rootDir, "..", "components");
			const isMonorepo =
				existsSync(join(monorepoCandidate, "scripts", "components.ts")) &&
				existsSync(join(monorepoCandidate, "button", "index.tsx"));

			return {
				rootDir,
				tsx,
				componentsDir: resolve(rootDir, componentsRel),
				recipesDir: resolve(rootDir, recipesRel),
				patternsDir: resolve(rootDir, patternsRel),
				isMonorepo,
				monorepoComponentsDir: isMonorepo ? monorepoCandidate : undefined
			};
		} catch {
			// fall through to heuristic lookup
		}
	}

	const pkgPath = findFileUpwards("package.json", startDir);
	const rootDir = pkgPath ? dirname(pkgPath) : startDir;
	const tsx = existsSync(join(rootDir, "tsconfig.json"));

	// Check monorepo root directly
	const monorepoDirect = join(rootDir, "components");
	if (
		existsSync(join(monorepoDirect, "scripts", "components.ts")) &&
		existsSync(join(monorepoDirect, "button", "index.tsx"))
	) {
		return {
			rootDir,
			tsx,
			componentsDir: join(rootDir, "website", "components", "ui"),
			recipesDir: join(rootDir, "website", "components", "recipes"),
			patternsDir: join(rootDir, "website", "components", "patterns"),
			isMonorepo: true,
			monorepoComponentsDir: monorepoDirect
		};
	}

	// Standard consumer layout fallbacks
	const candidateBases = ["src/components", "components"];
	for (const base of candidateBases) {
		const uiDir = join(rootDir, base, "ui");
		if (existsSync(uiDir)) {
			return {
				rootDir,
				tsx,
				componentsDir: uiDir,
				recipesDir: join(rootDir, base, "recipes"),
				patternsDir: join(rootDir, base, "patterns"),
				isMonorepo: false
			};
		}
	}

	return null;
}

function parseRecipeIds(content: string): string[] {
	const ids = new Set<string>();
	const namedMatches = content.matchAll(
		/import\s+\{([^}]+)\}\s+from\s+["'][^"']*\/recipes["']/g
	);
	for (const match of namedMatches) {
		for (const rawItem of match[1].split(",")) {
			const item = rawItem.trim();
			if (!item || item.startsWith("type ")) continue;
			const nameMatch = item.match(/^(\w+)/);
			if (nameMatch) {
				ids.add(camelToKebabCase(nameMatch[1]));
			}
		}
	}
	const defaultMatches = content.matchAll(
		/import\s+(\w+)\s+from\s+["'][^"']*\/recipes["']/g
	);
	for (const match of defaultMatches) {
		ids.add(camelToKebabCase(match[1]));
	}
	return Array.from(ids);
}

function parsePatternIds(content: string): string[] {
	const ids = new Set<string>();
	const namedMatches = content.matchAll(
		/import\s+\{([^}]+)\}\s+from\s+["'][^"']*\/patterns(?:\/(\w+))?["']/g
	);
	for (const match of namedMatches) {
		for (const rawItem of match[1].split(",")) {
			const item = rawItem.trim();
			if (!item || item.startsWith("type ")) continue;
			const nameMatch = item.match(/^(\w+)/);
			if (nameMatch) {
				ids.add(camelToKebabCase(nameMatch[1]));
			}
		}
	}
	const defaultMatches = content.matchAll(
		/import\s+(\w+)\s+from\s+["'][^"']*\/patterns["']/g
	);
	for (const match of defaultMatches) {
		ids.add(camelToKebabCase(match[1]));
	}
	return Array.from(ids);
}

function parseImports(content: string): { fileDependencies: string[]; npmDependencies: string[] } {
	const fileDeps = new Set<string>();
	const npmDeps = new Set<string>();
	const excluded = new Set(["react", "react-dom", "@dreamy-ui/react", "motion"]);

	for (const match of content.matchAll(/from\s+["']([^"']+)["']/g)) {
		const spec = match[1];
		if (spec.startsWith(".") || spec.startsWith("@/ui")) {
			fileDeps.add(spec);
		} else if (!spec.includes("styled-system")) {
			const parts = spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0];
			if (!excluded.has(parts)) {
				npmDeps.add(parts);
			}
		}
	}

	return {
		fileDependencies: Array.from(fileDeps),
		npmDependencies: Array.from(npmDeps)
	};
}

export function readLocalComponent(
	componentId: string,
	projectDir?: string
): LocalComponentSource | null {
	if (!isValidLocalId(componentId)) {
		return null;
	}

	const paths = resolveLocalProjectPaths(projectDir);
	if (!paths) {
		return null;
	}

	const candidates: Array<{ filePath: string; baseDir: string }> = [
		{ filePath: join(paths.componentsDir, `${componentId}.tsx`), baseDir: paths.componentsDir },
		{ filePath: join(paths.componentsDir, `${componentId}.jsx`), baseDir: paths.componentsDir },
		...(paths.monorepoComponentsDir
			? [
					{
						filePath: join(paths.monorepoComponentsDir, componentId, "index.tsx"),
						baseDir: paths.monorepoComponentsDir
					}
				]
			: [])
	];

	for (const { filePath, baseDir } of candidates) {
		if (!isPathInside(baseDir, filePath) || !existsSync(filePath)) {
			continue;
		}
		const content = readFileSync(filePath, "utf-8");
		const fileName =
			basename(filePath) === "index.tsx" ? `${componentId}.tsx` : basename(filePath);
		const { fileDependencies, npmDependencies } = parseImports(content);

		return {
			id: componentId,
			component: toPascalCase(componentId),
			fileName,
			filePath,
			content,
			recipeIds: parseRecipeIds(content),
			patternIds: parsePatternIds(content),
			fileDependencies,
			npmDependencies
		};
	}

	return null;
}

export function readLocalRecipe(
	recipeId: string,
	componentId?: string,
	projectDir?: string
): LocalStyleSource | null {
	if (!isValidLocalId(recipeId)) {
		return null;
	}
	if (componentId !== undefined && !isValidLocalId(componentId)) {
		return null;
	}

	const paths = resolveLocalProjectPaths(projectDir);
	if (!paths) {
		return null;
	}

	const candidates: Array<{ filePath: string; baseDir: string }> = [
		{ filePath: join(paths.recipesDir, `${recipeId}.ts`), baseDir: paths.recipesDir },
		{ filePath: join(paths.recipesDir, `${recipeId}.js`), baseDir: paths.recipesDir }
	];

	if (paths.monorepoComponentsDir) {
		if (componentId) {
			candidates.push({
				filePath: join(paths.monorepoComponentsDir, componentId, `${recipeId}.ts`),
				baseDir: paths.monorepoComponentsDir
			});
		}
		const dirEntries = readdirSync(paths.monorepoComponentsDir, { withFileTypes: true });
		for (const ent of dirEntries) {
			if (!ent.isDirectory()) continue;
			candidates.push({
				filePath: join(paths.monorepoComponentsDir, ent.name, `${recipeId}.ts`),
				baseDir: paths.monorepoComponentsDir
			});
		}
	}

	for (const { filePath, baseDir } of candidates) {
		if (!isPathInside(baseDir, filePath) || !existsSync(filePath)) continue;
		const content = readFileSync(filePath, "utf-8");
		if (!/defineRecipe|defineSlotRecipe/.test(content)) continue;
		return {
			id: recipeId,
			fileName: basename(filePath),
			filePath,
			content
		};
	}

	return null;
}

export function readLocalPattern(
	patternId: string,
	componentId?: string,
	projectDir?: string
): LocalStyleSource | null {
	if (!isValidLocalId(patternId)) {
		return null;
	}
	if (componentId !== undefined && !isValidLocalId(componentId)) {
		return null;
	}

	const paths = resolveLocalProjectPaths(projectDir);
	if (!paths) {
		return null;
	}

	const candidates: Array<{ filePath: string; baseDir: string }> = [
		{ filePath: join(paths.patternsDir, `${patternId}.ts`), baseDir: paths.patternsDir },
		{ filePath: join(paths.patternsDir, `${patternId}.js`), baseDir: paths.patternsDir }
	];

	if (paths.monorepoComponentsDir) {
		if (componentId) {
			candidates.push({
				filePath: join(paths.monorepoComponentsDir, componentId, `${patternId}.ts`),
				baseDir: paths.monorepoComponentsDir
			});
		}
		const dirEntries = readdirSync(paths.monorepoComponentsDir, { withFileTypes: true });
		for (const ent of dirEntries) {
			if (!ent.isDirectory()) continue;
			candidates.push({
				filePath: join(paths.monorepoComponentsDir, ent.name, `${patternId}.ts`),
				baseDir: paths.monorepoComponentsDir
			});
		}
	}

	for (const { filePath, baseDir } of candidates) {
		if (!isPathInside(baseDir, filePath) || !existsSync(filePath)) continue;
		const content = readFileSync(filePath, "utf-8");
		if (!/definePattern/.test(content)) continue;
		return {
			id: patternId,
			fileName: basename(filePath),
			filePath,
			content
		};
	}

	return null;
}

export function listLocalComponentIds(projectDir?: string): string[] {
	const paths = resolveLocalProjectPaths(projectDir);
	if (!paths) {
		return [];
	}

	const ids = new Set<string>();

	if (existsSync(paths.componentsDir)) {
		for (const file of readdirSync(paths.componentsDir)) {
			if (file.startsWith("index.")) continue;
			if (!/\.(tsx|jsx)$/.test(file)) continue;
			ids.add(file.replace(/\.(tsx|jsx)$/, ""));
		}
	}

	if (ids.size === 0 && paths.monorepoComponentsDir && existsSync(paths.monorepoComponentsDir)) {
		for (const ent of readdirSync(paths.monorepoComponentsDir, { withFileTypes: true })) {
			if (!ent.isDirectory()) continue;
			if (existsSync(join(paths.monorepoComponentsDir, ent.name, "index.tsx"))) {
				ids.add(ent.name);
			}
		}
	}

	return Array.from(ids).sort();
}

export function readLocalComponentDocs(componentId: string, projectDir?: string): string | null {
	if (!isValidLocalId(componentId)) {
		return null;
	}

	const paths = resolveLocalProjectPaths(projectDir);
	if (!paths?.isMonorepo) {
		return null;
	}

	const docsDir = join(paths.rootDir, "website", "docs", "5.components");
	const mdxPath = join(docsDir, `${componentId}.mdx`);
	if (isPathInside(docsDir, mdxPath) && existsSync(mdxPath)) {
		return readFileSync(mdxPath, "utf-8");
	}
	return null;
}
