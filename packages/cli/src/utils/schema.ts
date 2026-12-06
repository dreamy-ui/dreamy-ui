import { z } from "zod";

export const DEFAULT_REGISTRY_URL = "https://dreamy-ui.com";
export const DREAMY_CONFIG_FILENAME = "dreamy.json";
export const DREAMY_SCHEMA_URL = "https://dreamy-ui.com/schema/dreamy.json";

export const frameworkSchema = z.enum([
    "nextjs",
    "react-router",
    "tanstack",
    "vite",
    "remix",
    "custom"
]);

export type DreamyFramework = z.infer<typeof frameworkSchema>;

export const dreamyPathsSchema = z.object({
    components: z.string().min(1).default("components/ui"),
    recipes: z.string().min(1).default("components/recipes"),
    patterns: z.string().min(1).default("components/patterns"),
    provider: z.string().min(1).default("components/dreamy-provider.tsx"),
    css: z.string().min(1).optional(),
    pandaConfig: z.string().min(1).default("panda.config.ts")
});

export const dreamyAliasesSchema = z.object({
    ui: z.string().min(1).default("@/ui"),
    styledSystem: z.string().min(1).default("styled-system")
});

export const dreamyBarrelSchema = z.object({
    components: z.boolean().default(true),
    recipes: z.boolean().default(true),
    patterns: z.boolean().default(true)
});

export const dreamyConfigSchema = z.object({
    $schema: z.string().optional(),
    tsx: z.boolean().optional(),
    framework: frameworkSchema.optional(),
    paths: dreamyPathsSchema.partial().optional(),
    aliases: dreamyAliasesSchema.partial().optional(),
    barrel: dreamyBarrelSchema.partial().optional(),
    registry: z.string().min(1).optional()
});

export type DreamyConfig = z.infer<typeof dreamyConfigSchema>;

export const registryManifestSchema = z.object({
    schemaVersion: z.number().int().positive(),
    version: z.string().min(1),
    peerRequirements: z.record(z.string(), z.string()),
    dependencies: z.record(z.string(), z.string()),
    counts: z
        .object({
            components: z.number().int().nonnegative(),
            modules: z.number().int().nonnegative(),
            recipes: z.number().int().nonnegative(),
            patterns: z.number().int().nonnegative()
        })
        .optional()
});

export interface RegistryManifest extends z.infer<typeof registryManifestSchema> {}

export const compositionFileSchema = z.object({
    type: z.string(),
    id: z.string(),
    file: z.object({
        name: z.string(),
        content: z.string()
    }),
    component: z.string(),
    npmDependencies: z.array(z.string()),
    fileDependencies: z.array(z.string()),
    hasRecipe: z.boolean(),
    hasPattern: z.boolean(),
    recipeIds: z.array(z.string()).optional(),
    patternIds: z.array(z.string()).optional()
});

export interface CompositionFile extends z.infer<typeof compositionFileSchema> {}

export const compositionIndexSchema = z.array(
    z.object({
        type: z.string(),
        id: z.string(),
        file: z.string(),
        component: z.string(),
        npmDependencies: z.array(z.string()),
        fileDependencies: z.array(z.string()),
        hasRecipe: z.boolean(),
        hasPattern: z.boolean(),
        recipeIds: z.array(z.string()).optional(),
        patternIds: z.array(z.string()).optional()
    })
);

export interface Compositions extends z.infer<typeof compositionIndexSchema> {}

export const recipeFileSchema = z.object({
    type: z.string(),
    id: z.string(),
    file: z.object({
        name: z.string(),
        content: z.string()
    })
});

export interface RecipeFile extends z.infer<typeof recipeFileSchema> {}

export const patternFileSchema = z.object({
    type: z.string(),
    id: z.string(),
    file: z.object({
        name: z.string(),
        content: z.string()
    })
});

export interface PatternFile extends z.infer<typeof patternFileSchema> {}

export const processEnvSchema = z.object({
    REGISTRY_URL: z.string().default(DEFAULT_REGISTRY_URL),
    HTTPS_PROXY: z.string().optional()
});

export const addCommandFlagsSchema = z.object({
    force: z.boolean().optional(),
    yes: z.boolean().optional(),
    dryRun: z.boolean().optional(),
    skipInstall: z.boolean().optional(),
    skipCodegen: z.boolean().optional(),
    outdir: z.string().optional(),
    cwd: z.string().optional(),
    registry: z.string().optional(),
    all: z.boolean().optional(),
    tsx: z.boolean().optional()
});

export interface AddCommandFlags extends z.infer<typeof addCommandFlagsSchema> {}
