import { createDreamyPresets, dreamyPlugin, splitThemeRecipes } from "@dreamy-ui/panda-preset";
import { defineConfig } from "@pandacss/dev";
import { patterns } from "../website/components/patterns";
import { recipes as allRecipes } from "../website/components/recipes";

// Strip staticCss: ["*"] (which exists for MDX docs demos where Panda doesn't scan MDX)
// so Panda emits ONLY the recipe variants & utilities actually used by the scanned files.
const strippedRecipes = Object.fromEntries(
    Object.entries(allRecipes).map(([key, recipe]) => {
        const { staticCss: _ignored, ...rest } = recipe as Record<string, unknown>;
        return [key, rest];
    })
);

const { recipes, slotRecipes } = splitThemeRecipes(strippedRecipes as typeof allRecipes);

export default defineConfig({
    preflight: true,
    minify: true,
    importMap: {
        css: ["styled-system/css"],
        recipes: ["styled-system/recipes"],
        patterns: ["styled-system/patterns"],
        jsx: ["styled-system/jsx", "@/ui"]
    },
    jsxFramework: "react",
    jsxStyleProps: "all",
    jsxFactory: "dreamy",
    outExtension: "js",
    include: [
        "./src/scenarios/dreamy.tsx",
        "./src/entries/dreamy.tsx",
        // Scan only the UI components actually used by dreamy.tsx (with optimized Button source)
        "../components/button/index.tsx",
        "../website/components/ui/avatar.tsx",
        "../website/components/ui/badge.tsx",
        "../website/components/ui/box.tsx",
        "../website/components/ui/card.tsx",
        "../website/components/ui/divider.tsx",
        "../website/components/ui/flex.tsx",
        "../website/components/ui/grid.tsx",
        "../website/components/ui/heading.tsx",
        "../website/components/ui/icon.tsx",
        "../website/components/ui/input.tsx",
        "../website/components/ui/link.tsx",
        "../website/components/ui/spinner.tsx",
        "../website/components/ui/stack.tsx",
        "../website/components/ui/text.tsx"
    ],
    exclude: [],
    presets: createDreamyPresets({
        backgrounds: {
            dark: "#080808",
            light: "#FFF"
        },
        fonts: {
            body: "Geist",
            heading: "Manrope"
        },
        primaryColor: {
            light: "#3B82F6",
            dark: "#74a6f8"
        },
        secondaryColor: "#908efd",
        rounded: "lg"
    }),
    patterns: {
        extend: patterns
    },
    theme: {
        extend: {
            recipes,
            slotRecipes
        }
    },
    plugins: [dreamyPlugin()],
    logLevel: "silent"
});
