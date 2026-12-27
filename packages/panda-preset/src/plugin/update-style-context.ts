import fs from "node:fs/promises";
import path from "node:path";
import { detectJsxExtensions } from "./system";

const createStyleContextTemplate = (ext: "js" | "mjs") => `"use client";

import { createContext, createElement, forwardRef, useContext } from "react";
import { cx, sva } from "../css/index.${ext}";
import { dreamy } from "./factory.${ext}";
import { getDisplayName, mergeDefaultProps } from "./helper.${ext}";

function createSafeContext(contextName) {
    const Context = createContext(undefined);
    const useStyleContext = (componentName, slot) => {
        const context = useContext(Context);
        if (context === undefined) {
            const componentInfo = componentName ? \`Component "\${componentName}"\` : "A component";
            const slotInfo = slot ? \` (slot: "\${slot}")\` : "";
            throw new Error(
                \`\${componentInfo}\${slotInfo} cannot access \${contextName} because it's missing its Provider.\`
            );
        }
        return context;
    };
    return [Context, useStyleContext];
}

function resolveSlotRecipe(recipe) {
    if (recipe == null) throw new Error("createStyleContext requires a slot recipe");
    if (typeof recipe.splitVariantProps === "function") return recipe;
    if (recipe.slots) return recipe;
    throw new Error("createStyleContext requires a slot recipe");
}

export function createStyleContext(recipeInput, styleContextOptions = {}) {
    const forwardVariants = styleContextOptions.forwardVariants ?? [];
    const recipe = resolveSlotRecipe(recipeInput);
    const isRuntimeRecipe = typeof recipe.splitVariantProps === "function";
    const isConfigSlotRecipe = isRuntimeRecipe && recipe.__recipe__ === false;
    const isConfigSingleRecipe = isRuntimeRecipe && recipe.__recipe__ === true;
    const isConfigRecipe = isConfigSlotRecipe || isConfigSingleRecipe;
    const recipeName = isRuntimeRecipe && recipe.__name__ ? recipe.__name__ : undefined;
    const contextName = recipeName ? \`createStyleContext("\${recipeName}")\` : "createStyleContext";
    const [SlotStylesContext, useSlotStylesContext] = createSafeContext(contextName);
    const slotRecipeFn = isRuntimeRecipe ? recipe : sva(recipe.config ?? recipe);

    function resolveSlots(variantProps, slot) {
        if (isConfigSingleRecipe) {
            const cls = slotRecipeFn(variantProps);
            return slot ? { [slot]: cls } : { root: cls };
        }
        return isConfigSlotRecipe ? slotRecipeFn(variantProps) : slotRecipeFn.raw(variantProps);
    }

    function getForwardedVariantProps(variantProps) {
        if (!forwardVariants.length) return {};
        return forwardVariants.reduce((accumulator, variantKey) => {
            if (variantProps[variantKey] !== undefined) {
                accumulator[variantKey] = variantProps[variantKey];
            }
            return accumulator;
        }, {});
    }

    const resolveProps = (props, slotStyles) => {
        const { unstyled, ...restProps } = props;
        if (unstyled) return restProps;
        if (isConfigRecipe) return { ...restProps, className: cx(slotStyles, restProps.className) };
        return { ...slotStyles, ...restProps };
    };

    const withRootProvider = (Component, options) => {
        const WithRootProvider = (props) => {
            const [variantProps, otherProps] = slotRecipeFn.splitVariantProps(props);
            const forwardedVariantProps = getForwardedVariantProps(variantProps);
            const resolvedSlots = resolveSlots(variantProps);
            const mergedProps = options?.defaultProps
                ? { ...mergeDefaultProps(options.defaultProps, otherProps), ...forwardedVariantProps }
                : { ...otherProps, ...forwardedVariantProps };
            if (options?.defaultProps?.className && otherProps.className) {
                mergedProps.className = cx(options.defaultProps.className, otherProps.className);
            }
            return createElement(SlotStylesContext.Provider, {
                value: resolvedSlots,
                children: createElement(Component, mergedProps)
            });
        };
        const componentName = getDisplayName(Component);
        WithRootProvider.displayName = \`withRootProvider(\${componentName})\`;
        return WithRootProvider;
    };

    const withProvider = (Component, slot, options) => {
        const StyledComponent = dreamy(Component, {}, options);
        const WithProvider = forwardRef(function WithProvider(props, ref) {
            const [variantProps, restProps] = slotRecipeFn.splitVariantProps(props);
            const forwardedVariantProps = getForwardedVariantProps(variantProps);
            const resolvedSlots = resolveSlots(variantProps, slot);
            const resolvedProps = resolveProps(
                {
                    ...restProps,
                    ...forwardedVariantProps
                },
                resolvedSlots[slot]
            );
            options?.forwardProps?.forEach((key) => {
                if (key in variantProps) resolvedProps[key] = variantProps[key];
            });
            return createElement(SlotStylesContext.Provider, {
                value: resolvedSlots,
                children: createElement(StyledComponent, {
                    ...resolvedProps,
                    "data-slot": slot,
                    ref
                })
            });
        });
        const componentName = getDisplayName(Component);
        WithProvider.displayName = \`withProvider(\${componentName})\`;
        return WithProvider;
    };

    const withContext = (Component, slot, options) => {
        const StyledComponent = dreamy(Component, {}, options);
        const componentName = getDisplayName(Component);
        const WithContext = forwardRef(function WithContext(props, ref) {
            const resolvedSlots = useSlotStylesContext(componentName, slot);
            const resolvedProps = resolveProps(props, resolvedSlots[slot]);
            return createElement(StyledComponent, {
                ...resolvedProps,
                "data-slot": slot,
                ref
            });
        });
        WithContext.displayName = \`withContext(\${componentName})\`;
        return WithContext;
    };

    return {
        withRootProvider,
        withProvider,
        withContext
    };
}
`;

export async function writeDreamyStyleContext(jsxFolder: string) {
    const exts = await detectJsxExtensions(jsxFolder);
    await Promise.all(
        exts.map((ext) =>
            fs.writeFile(
                path.join(jsxFolder, `create-style-context.${ext}`),
                createStyleContextTemplate(ext)
            )
        )
    );
}

export async function updateStyleContextTypes(jsxFolder: string) {
    const slotDts = path.join(jsxFolder, "create-slot-recipe-context.d.ts");
    const dtsPath = path.join(jsxFolder, "create-style-context.d.ts");

    let content: string;
    try {
        content = await fs.readFile(slotDts, "utf-8");
    } catch {
        try {
            content = await fs.readFile(dtsPath, "utf-8");
        } catch (error) {
            if ((error as NodeJS.ErrnoException).code === "ENOENT") return;
            throw error;
        }
    }

    content = content.replace(/createSlotRecipeContext/g, "createStyleContext");
    content = content.replace(/SlotRecipeContextInput/g, "StyleContextInput");
    content = content.replace(/SlotRecipeContext/g, "StyleContext");

    if (!/\bRecipeRuntimeFn\b/.test(content.split("\n")[0] ?? "")) {
        const nextImport = content.replace(
            /import type \{([^}]+)\} from '\.\.\/types\/recipe';/,
            (match, imports: string) =>
                /\bRecipeRuntimeFn\b/.test(imports)
                    ? match
                    : `import type { RecipeRuntimeFn, ${imports.trim()} } from '../types/recipe';`
        );
        if (nextImport === content) {
            throw new Error("Could not patch RecipeRuntimeFn import in create-style-context.d.ts");
        }
        content = nextImport;
    }

    if (!content.includes("| RecipeRuntimeFn<")) {
        const nextInput = content.replace(
            /type StyleContextInput = SlotRecipeRuntimeFn<string, any, any(?:, any)?> \| RuntimeSlotRecipeFn \| AnySlotRecipeDefinition/,
            "$& | RecipeRuntimeFn<any, any>"
        );
        if (nextInput === content) {
            throw new Error("Could not patch StyleContextInput in create-style-context.d.ts");
        }
        content = nextInput;

        const nextProps = content.replace(
            /(: R extends SlotRecipeRuntimeFn<any, infer P, any(?:, any)?>\s*\?\s*P)/,
            "$1 : R extends RecipeRuntimeFn<infer P, any> ? P"
        );
        if (nextProps === content) {
            throw new Error("Could not patch SlotRecipePropsOf in create-style-context.d.ts");
        }
        content = nextProps;
    }

    if (!content.includes("interface StyleContextOptions")) {
        content = content.replace(
            "export interface StyleContext<R extends StyleContextInput>",
            `interface StyleContextOptions {
  forwardVariants?: string[] | undefined
}

export interface StyleContext<R extends StyleContextInput>`
        );
    }

    content = content.replace(
        /export declare function createStyleContext<R extends StyleContextInput>\(\s*(?:recipe|recipeInput):\s*R\s*\): StyleContext<R>;?/,
        "export declare function createStyleContext<R extends StyleContextInput>(recipeInput: R, options?: StyleContextOptions | undefined): StyleContext<R>;"
    );

    if (!content.includes("ComponentAsProps")) {
        content = content.replace(
            /import type \{([^}]+)\} from '\.\.\/types\/jsx';/,
            (match, imports: string) =>
                `import type {${imports.replace(/\bAsProps\b/, "ComponentAsProps")}} from '../types/jsx';`
        );
        content = content.replace(
            /ComponentProps<T> & UnstyledProps & AsProps/g,
            "ComponentProps<T> & UnstyledProps & ComponentAsProps<T>"
        );
    }

    await fs.writeFile(dtsPath, content);
}
