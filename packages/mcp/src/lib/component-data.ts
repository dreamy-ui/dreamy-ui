import {
	type ComponentItem,
	fetchComponentSafe,
	fetchDocsSafe,
	fetchPatternSafe,
	fetchRecipeSafe,
	type RegistryFile
} from "./fetch.js";
import {
	readLocalComponent,
	readLocalComponentDocs,
	readLocalPattern,
	readLocalRecipe
} from "./local.js";
import { getPrimaryExample, parseDocs, type ParsedDocs } from "./parse-docs.js";
import {
	parseComponentExports,
	parseComponentProps,
	selectPrimaryInterfaces,
	type ParsedExport,
	type ParsedInterface
} from "./parse-props.js";
import {
	parsePattern,
	parseRecipe,
	type ParsedPattern,
	type ParsedRecipe
} from "./parse-recipe.js";

export type SourceOrigin = "local" | "server";

export interface ComponentStyleSource {
	id: string;
	file: RegistryFile;
	origin: SourceOrigin;
}

export interface ComponentReference {
	id: string;
	component: string;
	description?: string;
	docsUrl: string;
	installCommand: string;
	npmDependencies: string[];
	fileDependencies: string[];
	hasRecipe: boolean;
	hasPattern: boolean;
	sourceOrigin: SourceOrigin;
	exports: ParsedExport[];
	interfaces: ParsedInterface[];
	recipe: ParsedRecipe | null;
	pattern: ParsedPattern | null;
	docs: ParsedDocs | null;
	primaryExampleCode?: string;
	warnings: string[];
}

export interface ComponentSourceBundle {
	id: string;
	component: string;
	installCommand: string;
	sourceOrigin: SourceOrigin;
	source: RegistryFile;
	recipes: ComponentStyleSource[];
	patterns: ComponentStyleSource[];
	warnings: string[];
}

function docsUrlFor(componentId: string): string {
	return `https://dreamy-ui.com/docs/components/${componentId}`;
}

async function resolveStyleSources(
	ids: string[] | undefined,
	componentId: string,
	localReader: (id: string, componentId?: string, projectDir?: string) => { id: string; fileName: string; content: string } | null,
	remoteFetcher: (id: string) => ReturnType<typeof fetchRecipeSafe>,
	projectDir?: string
): Promise<{ sources: ComponentStyleSource[]; warnings: string[] }> {
	if (!ids?.length) {
		return { sources: [], warnings: [] };
	}

	const results = await Promise.all(
		ids.map(async function (id) {
			const local = localReader(id, componentId, projectDir);
			if (local) {
				return {
					source: {
						id: local.id,
						file: {
							name: local.fileName,
							content: local.content
						},
						origin: "local" as const
					}
				};
			}

			const result = await remoteFetcher(id);
			if (!result.ok) {
				return {
					warning: `Failed to fetch style source "${id}": ${result.error}`
				};
			}

			return {
				source: {
					id: result.data.id,
					file: result.data.file,
					origin: "server" as const
				}
			};
		})
	);

	const sources: ComponentStyleSource[] = [];
	const warnings: string[] = [];

	for (const result of results) {
		if ("warning" in result && result.warning) {
			warnings.push(result.warning);
			continue;
		}

		if ("source" in result && result.source) {
			sources.push(result.source);
		}
	}

	return { sources, warnings };
}

function buildReference(
	component: ComponentItem,
	sourceOrigin: SourceOrigin,
	recipes: ComponentStyleSource[],
	patterns: ComponentStyleSource[],
	docs: ParsedDocs | null,
	warnings: string[]
): ComponentReference {
	const source = component.file.content;
	const interfaces = selectPrimaryInterfaces(
		parseComponentProps(source),
		component.component
	);
	const exportsList = parseComponentExports(source);

	const recipe =
		recipes[0] != null ? parseRecipe(recipes[0].id, recipes[0].file.content) : null;
	const pattern =
		patterns[0] != null ? parsePattern(patterns[0].id, patterns[0].file.content) : null;

	const description =
		docs?.frontmatter.description ??
		recipe?.description ??
		undefined;

	const primaryExample = docs ? getPrimaryExample(docs) : undefined;

	return {
		id: component.id,
		component: component.component,
		description,
		docsUrl: docsUrlFor(component.id),
		installCommand: `dreamy add ${component.id}`,
		npmDependencies: component.npmDependencies ?? [],
		fileDependencies: component.fileDependencies ?? [],
		hasRecipe: component.hasRecipe,
		hasPattern: component.hasPattern,
		sourceOrigin,
		exports: exportsList,
		interfaces,
		recipe,
		pattern,
		docs,
		primaryExampleCode: primaryExample?.code,
		warnings
	};
}

async function resolveComponentItem(
	componentId: string,
	projectDir?: string
): Promise<
	| { ok: true; item: ComponentItem; origin: SourceOrigin }
	| { ok: false; error: string }
> {
	const local = readLocalComponent(componentId, projectDir);
	if (local) {
		return {
			ok: true,
			origin: "local",
			item: {
				type: "component",
				id: local.id,
				component: local.component,
				file: {
					name: local.fileName,
					content: local.content
				},
				fileDependencies: local.fileDependencies,
				npmDependencies: local.npmDependencies,
				hasRecipe: local.recipeIds.length > 0,
				hasPattern: local.patternIds.length > 0,
				recipeIds: local.recipeIds,
				patternIds: local.patternIds
			}
		};
	}

	const componentResult = await fetchComponentSafe(componentId);
	if (!componentResult.ok) {
		return {
			ok: false,
			error: `Failed to fetch component "${componentId}": ${componentResult.error}`
		};
	}

	return {
		ok: true,
		origin: "server",
		item: componentResult.data
	};
}

async function resolveComponentDocs(
	componentId: string,
	projectDir?: string
): Promise<{ docs: ParsedDocs | null; warning?: string }> {
	const localMdx = readLocalComponentDocs(componentId, projectDir);
	if (localMdx) {
		return { docs: parseDocs(localMdx) };
	}

	const docsResult = await fetchDocsSafe(componentId);
	if (docsResult.ok) {
		return { docs: parseDocs(docsResult.data) };
	}

	return {
		docs: null,
		warning: `Docs unavailable: ${docsResult.error}`
	};
}

export async function getComponentReference(
	componentId: string,
	projectDir?: string
): Promise<{ ok: true; data: ComponentReference } | { ok: false; error: string }> {
	const resolved = await resolveComponentItem(componentId, projectDir);

	if (!resolved.ok) {
		return resolved;
	}

	const component = resolved.item;
	const [recipeResult, patternResult, docsResolution] = await Promise.all([
		resolveStyleSources(
			component.recipeIds,
			componentId,
			readLocalRecipe,
			fetchRecipeSafe,
			projectDir
		),
		resolveStyleSources(
			component.patternIds,
			componentId,
			readLocalPattern,
			fetchPatternSafe,
			projectDir
		),
		resolveComponentDocs(componentId, projectDir)
	]);

	const warnings = [...recipeResult.warnings, ...patternResult.warnings];
	if (docsResolution.warning) {
		warnings.push(docsResolution.warning);
	}

	return {
		ok: true,
		data: buildReference(
			component,
			resolved.origin,
			recipeResult.sources,
			patternResult.sources,
			docsResolution.docs,
			warnings
		)
	};
}

export async function getComponentSourceBundle(
	componentId: string,
	projectDir?: string
): Promise<{ ok: true; data: ComponentSourceBundle } | { ok: false; error: string }> {
	const resolved = await resolveComponentItem(componentId, projectDir);

	if (!resolved.ok) {
		return resolved;
	}

	const component = resolved.item;
	const [recipeResult, patternResult] = await Promise.all([
		resolveStyleSources(
			component.recipeIds,
			componentId,
			readLocalRecipe,
			fetchRecipeSafe,
			projectDir
		),
		resolveStyleSources(
			component.patternIds,
			componentId,
			readLocalPattern,
			fetchPatternSafe,
			projectDir
		)
	]);

	return {
		ok: true,
		data: {
			id: component.id,
			component: component.component,
			installCommand: `dreamy add ${component.id}`,
			sourceOrigin: resolved.origin,
			source: component.file,
			recipes: recipeResult.sources,
			patterns: patternResult.sources,
			warnings: [...recipeResult.warnings, ...patternResult.warnings]
		}
	};
}

/** @deprecated Use getComponentReference */
export async function getComponentData(componentId: string, projectDir?: string) {
	return getComponentSourceBundle(componentId, projectDir);
}
