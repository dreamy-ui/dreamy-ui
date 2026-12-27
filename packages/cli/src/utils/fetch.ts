import { readFile } from "node:fs/promises";
import { resolve, sep } from "node:path";
import { HttpsProxyAgent } from "https-proxy-agent";
import fetch from "node-fetch";
import { isRemoteRegistry } from "./config";
import { isValidRegistryId, normalizeCompositionId } from "./normalize-composition-id";
import {
    type CompositionFile,
    type Compositions,
    DEFAULT_REGISTRY_URL,
    type PatternFile,
    type RecipeFile,
    type RegistryManifest,
    compositionFileSchema,
    compositionIndexSchema,
    patternFileSchema,
    processEnvSchema,
    recipeFileSchema,
    registryManifestSchema
} from "./schema";

export interface RegistryClient {
    readonly source: string;
    readonly isLocal: boolean;
    fetchManifest(): Promise<RegistryManifest | null>;
    fetchCompositions(): Promise<Compositions>;
    fetchComposition(id: string): Promise<CompositionFile>;
    fetchRecipes(): Promise<Array<{ type: string; id: string; file: string }>>;
    fetchPatterns(): Promise<Array<{ type: string; id: string; file: string }>>;
    fetchRecipe(id: string): Promise<RecipeFile | null>;
    fetchPattern(id: string): Promise<PatternFile | null>;
    getRecipesForComponent(componentId: string): Promise<Array<{ id: string; content: string }>>;
    getPatternsForComponent(componentId: string): Promise<Array<{ id: string; content: string }>>;
}

function getProxyAgent() {
    const proxy =
        process.env.HTTPS_PROXY ||
        process.env.https_proxy ||
        process.env.HTTP_PROXY ||
        process.env.http_proxy ||
        undefined;
    return proxy ? new HttpsProxyAgent(proxy) : undefined;
}

class HttpStatusError extends Error {
    readonly status: number;

    constructor(status: number, url: string) {
        super(`HTTP ${status} fetching ${url}`);
        this.name = "HttpStatusError";
        this.status = status;
    }
}

const DEFAULT_FETCH_TIMEOUT_MS = 15_000;

async function fetchRemoteJson(url: string, retries = 3): Promise<unknown> {
    const agent = getProxyAgent();
    let lastError: unknown;
    for (let attempt = 0; attempt < retries; attempt++) {
        try {
            const res = await fetch(url, {
                agent,
                signal: AbortSignal.timeout(DEFAULT_FETCH_TIMEOUT_MS)
            });
            if (!res.ok) {
                throw new HttpStatusError(res.status, url);
            }
            const text = await res.text();
            if (!text.trim()) {
                throw new SyntaxError(`Empty response body from ${url}`);
            }
            return JSON.parse(text);
        } catch (error) {
            lastError = error;
            // Do not retry non-transient 4xx responses (except timeout/rate-limit)
            if (
                error instanceof HttpStatusError &&
                error.status >= 400 &&
                error.status < 500 &&
                error.status !== 408 &&
                error.status !== 429
            ) {
                break;
            }
            if (attempt < retries - 1) {
                await new Promise((resolve) => setTimeout(resolve, 150 * (attempt + 1)));
            }
        }
    }
    throw lastError;
}

async function readLocalJson(baseDir: string, relativePath: string): Promise<unknown> {
    const resolvedBase = resolve(baseDir);
    const filePath = resolve(resolvedBase, ...relativePath.split("/"));
    if (filePath !== resolvedBase && !filePath.startsWith(resolvedBase + sep)) {
        throw new Error(`Invalid registry path "${relativePath}": escapes registry root`);
    }
    const text = await readFile(filePath, "utf-8");
    if (!text.trim()) {
        throw new SyntaxError(`Empty JSON file at ${filePath}`);
    }
    return JSON.parse(text);
}

export function createRegistryClient(source: string): RegistryClient {
    const isLocal = !isRemoteRegistry(source);
    const normalizedSource = isLocal ? source : source.replace(/\/+$/, "");

    const jsonCache = new Map<string, Promise<unknown>>();

    function readJson(relativePath: string): Promise<unknown> {
        const cached = jsonCache.get(relativePath);
        if (cached) {
            return cached;
        }

        const promise = isLocal
            ? readLocalJson(normalizedSource, relativePath)
            : fetchRemoteJson(`${normalizedSource}/${relativePath}`);

        // Evict failed promises from cache so retries/fallbacks aren't stuck
        promise.catch(() => {
            jsonCache.delete(relativePath);
        });

        jsonCache.set(relativePath, promise);
        return promise;
    }

    async function fetchManifest(): Promise<RegistryManifest | null> {
        try {
            const json = await readJson("manifest.json");
            return registryManifestSchema.parse(json);
        } catch {
            return null;
        }
    }

    async function fetchCompositions(): Promise<Compositions> {
        const json = await readJson("components/index.json");
        return compositionIndexSchema.parse(json);
    }

    async function fetchComposition(id: string): Promise<CompositionFile> {
        try {
            const compositionId = normalizeCompositionId(id);
            if (!isValidRegistryId(compositionId)) {
                throw new Error(`Invalid composition id "${id}"`);
            }
            const json = await readJson(`components/${compositionId}.json`);
            return compositionFileSchema.parse(json);
        } catch (error) {
            const reason = error instanceof Error ? error.message : String(error);
            throw new Error(
                `Failed to fetch composition "${id}" from ${normalizedSource} (${reason}). Make sure the id is correct or run "dreamy list" to see available components.`
            );
        }
    }

    async function fetchRecipes(): Promise<Array<{ type: string; id: string; file: string }>> {
        try {
            const json = await readJson("recipes/index.json");
            return json as Array<{ type: string; id: string; file: string }>;
        } catch {
            console.warn("Failed to fetch recipes from registry");
            return [];
        }
    }

    async function fetchPatterns(): Promise<Array<{ type: string; id: string; file: string }>> {
        try {
            const json = await readJson("patterns/index.json");
            return json as Array<{ type: string; id: string; file: string }>;
        } catch {
            console.warn("Failed to fetch patterns from registry");
            return [];
        }
    }

    async function fetchRecipe(id: string): Promise<RecipeFile | null> {
        if (!isValidRegistryId(id)) {
            console.warn(`Invalid recipe id "${id}"`);
            return null;
        }
        try {
            const json = await readJson(`recipes/${id}.json`);
            return recipeFileSchema.parse(json);
        } catch {
            console.warn(`Failed to fetch recipe "${id}" from registry`);
            return null;
        }
    }

    async function fetchPattern(id: string): Promise<PatternFile | null> {
        if (!isValidRegistryId(id)) {
            console.warn(`Invalid pattern id "${id}"`);
            return null;
        }
        try {
            const json = await readJson(`patterns/${id}.json`);
            return patternFileSchema.parse(json);
        } catch {
            console.warn(`Failed to fetch pattern "${id}" from registry`);
            return null;
        }
    }

    async function getRecipesForComponent(
        componentId: string
    ): Promise<Array<{ id: string; content: string }>> {
        try {
            const component = await fetchComposition(componentId);

            if (!component.hasRecipe || !component.recipeIds || component.recipeIds.length === 0) {
                return [];
            }

            const recipes = await Promise.all(
                component.recipeIds.map(async (recipeId) => {
                    const recipe = await fetchRecipe(recipeId);
                    return recipe?.file ? { id: recipe.id, content: recipe.file.content } : null;
                })
            );

            return recipes.filter(Boolean) as Array<{ id: string; content: string }>;
        } catch {
            console.warn(`Failed to fetch recipes for component ${componentId}`);
        }

        return [];
    }

    async function getPatternsForComponent(
        componentId: string
    ): Promise<Array<{ id: string; content: string }>> {
        try {
            const component = await fetchComposition(componentId);

            if (
                !component.hasPattern ||
                !component.patternIds ||
                component.patternIds.length === 0
            ) {
                return [];
            }

            const patterns = await Promise.all(
                component.patternIds.map(async (patternId) => {
                    const pattern = await fetchPattern(patternId);
                    return pattern?.file ? { id: pattern.id, content: pattern.file.content } : null;
                })
            );

            return patterns.filter(Boolean) as Array<{ id: string; content: string }>;
        } catch {
            console.warn(`Failed to fetch patterns for component ${componentId}`);
        }

        return [];
    }

    return {
        source: normalizedSource,
        isLocal,
        fetchManifest,
        fetchCompositions,
        fetchComposition,
        fetchRecipes,
        fetchPatterns,
        fetchRecipe,
        fetchPattern,
        getRecipesForComponent,
        getPatternsForComponent
    };
}

function getDefaultClient(): RegistryClient {
    const env = processEnvSchema.parse({
        REGISTRY_URL: process.env.REGISTRY_URL || DEFAULT_REGISTRY_URL,
        HTTPS_PROXY: process.env.HTTPS_PROXY || undefined
    });
    return createRegistryClient(env.REGISTRY_URL);
}

export async function fetchManifest() {
    return getDefaultClient().fetchManifest();
}

export async function fetchCompositions() {
    return getDefaultClient().fetchCompositions();
}

export async function fetchComposition(id: string) {
    return getDefaultClient().fetchComposition(id);
}

export async function fetchRecipes() {
    return getDefaultClient().fetchRecipes();
}

export async function fetchPatterns() {
    return getDefaultClient().fetchPatterns();
}

export async function fetchRecipe(id: string): Promise<RecipeFile | null> {
    return getDefaultClient().fetchRecipe(id);
}

export async function fetchPattern(id: string): Promise<PatternFile | null> {
    return getDefaultClient().fetchPattern(id);
}

export async function getRecipeForComponent(
    componentId: string,
    _recipesDir?: string
): Promise<Array<{ id: string; content: string }>> {
    return getDefaultClient().getRecipesForComponent(componentId);
}

export async function getPatternForComponent(
    componentId: string,
    _patternsDir?: string
): Promise<Array<{ id: string; content: string }>> {
    return getDefaultClient().getPatternsForComponent(componentId);
}
