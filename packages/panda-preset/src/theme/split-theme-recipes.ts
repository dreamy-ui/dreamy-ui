export type ThemeRecipeKeys<T> = {
    [K in keyof T]-?: T[K] extends { slots: unknown } ? never : K;
}[keyof T];

export type ThemeSlotRecipeKeys<T> = {
    [K in keyof T]-?: T[K] extends { slots: unknown } ? K : never;
}[keyof T];

export interface SplitThemeRecipes<T extends Record<string, unknown>> {
    recipes: { [K in ThemeRecipeKeys<T>]?: T[K] };
    slotRecipes: { [K in ThemeSlotRecipeKeys<T>]?: T[K] };
}

/**
 * Panda v2 only emits slot CSS for definitions under `theme.slotRecipes`.
 * `defineSlotRecipe` configs include a `slots` array; everything else stays a recipe.
 */
export function splitThemeRecipes<T extends Record<string, unknown>>(
    definitions: T
): SplitThemeRecipes<T> {
    const recipes: Record<string, unknown> = {};
    const slotRecipes: Record<string, unknown> = {};

    for (const name of Object.keys(definitions)) {
        const definition = definitions[name];
        if (
            definition &&
            typeof definition === "object" &&
            "slots" in definition &&
            Array.isArray(definition.slots)
        ) {
            slotRecipes[name] = definition;
        } else {
            recipes[name] = definition;
        }
    }

    return { recipes, slotRecipes } as SplitThemeRecipes<T>;
}
