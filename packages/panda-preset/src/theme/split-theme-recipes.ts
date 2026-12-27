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
 * Panda CSS v2.8's source transformer (`transform: true`) ignores dot-notation
 * entries like `"Card.Root"` in `slotRecipe.jsx`, matching compound JSX tags only
 * when the root namespace name (e.g. `"Card"`) is present in `jsx`.
 */
function withCompoundNamespaceJsx<T extends Record<string, unknown>>(definition: T): T {
    const jsx = definition.jsx;
    if (!Array.isArray(jsx) || jsx.length === 0) {
        return definition;
    }

    const roots = new Set<string>();
    for (const entry of jsx) {
        if (typeof entry !== "string") continue;
        const dotIndex = entry.indexOf(".");
        if (dotIndex > 0) {
            roots.add(entry.slice(0, dotIndex));
        }
    }

    if (roots.size === 0) {
        return definition;
    }

    const missing = [...roots].filter((root) => !jsx.includes(root));
    if (missing.length === 0) {
        return definition;
    }

    return {
        ...definition,
        jsx: [...missing, ...jsx]
    };
}

/**
 * Panda v2 only emits slot CSS for definitions under `theme.slotRecipes`.
 * `defineSlotRecipe` configs include a `slots` array; everything else stays a recipe.
 * Also ensures compound slot recipes expose their root namespace in `jsx` so Panda's
 * build-time source transform (`transform: true`) rewrites `<Root.Part ... />` style props.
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
            slotRecipes[name] = withCompoundNamespaceJsx(
                definition as Record<string, unknown>
            );
        } else {
            recipes[name] = definition;
        }
    }

    return { recipes, slotRecipes } as SplitThemeRecipes<T>;
}
