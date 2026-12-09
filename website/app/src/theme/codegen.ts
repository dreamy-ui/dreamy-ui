import {
    type ModePair,
    type ThemeCustomizerState,
    buildRuntimeThemeCss,
    getFontPresetById,
    getMonoFontPresetById,
    resolveFontPresetName
} from "./presets";

function formatNumber(n: number): string {
    const rounded = Math.round(n * 1000) / 1000;
    return Object.is(rounded, -0) ? "0" : String(rounded);
}

function formatLightDarkColor(pair: ModePair<string>, indent: string): string {
    if (pair.light.trim().toLowerCase() === pair.dark.trim().toLowerCase()) {
        return JSON.stringify(pair.light);
    }
    return `{\n${indent}    light: ${JSON.stringify(pair.light)},\n${indent}    dark: ${JSON.stringify(pair.dark)}\n${indent}}`;
}

function formatLightDarkNumber(pair: ModePair<number>, indent: string): string {
    if (Math.abs(pair.light - pair.dark) < 1e-6) {
        return formatNumber(pair.light);
    }
    return `{\n${indent}    light: ${formatNumber(pair.light)},\n${indent}    dark: ${formatNumber(pair.dark)}\n${indent}}`;
}

function isPairNumDefault(pair: ModePair<number>, defaultVal: number): boolean {
    return (
        Math.abs(pair.light - defaultVal) < 1e-6 &&
        Math.abs(pair.dark - defaultVal) < 1e-6
    );
}

function buildPresetObjectBody(state: ThemeCustomizerState, baseIndent: string): string {
    const i1 = `${baseIndent}    `;
    const i2 = `${baseIndent}        `;
    const i3 = `${baseIndent}            `;
    const i4 = `${baseIndent}                `;
    const entries: string[] = [];

    // backgrounds
    entries.push(
        `${i1}backgrounds: {\n${i2}light: ${JSON.stringify(state.backgrounds.light)},\n${i2}dark: ${JSON.stringify(state.backgrounds.dark)}\n${i1}}`
    );

    // fonts
    const bodyFont = resolveFontPresetName(state.fonts.body, "body");
    const headingFont = state.fonts.matchBodyForHeading
        ? bodyFont
        : resolveFontPresetName(state.fonts.heading, "heading");
    const monoFont = resolveFontPresetName(state.fonts.mono, "mono");

    const fontLines: string[] = [`${i2}body: ${JSON.stringify(bodyFont)}`];
    if (!state.fonts.matchBodyForHeading && headingFont !== bodyFont) {
        fontLines.push(`${i2}heading: ${JSON.stringify(headingFont)}`);
    }
    if (monoFont !== "monospace") {
        fontLines.push(`${i2}mono: ${JSON.stringify(monoFont)}`);
    }
    entries.push(`${i1}fonts: {\n${fontLines.join(",\n")}\n${i1}}`);

    // brand colors
    entries.push(`${i1}primaryColor: ${formatLightDarkColor(state.primaryColor, i1)}`);
    entries.push(`${i1}secondaryColor: ${formatLightDarkColor(state.secondaryColor, i1)}`);

    if (state.buttonPrimaryTextColor.mode === "custom") {
        entries.push(
            `${i1}buttonPrimaryTextColor: ${formatLightDarkColor(
                {
                    light: state.buttonPrimaryTextColor.light,
                    dark: state.buttonPrimaryTextColor.dark
                },
                i1
            )}`
        );
    }

    if (state.buttonSecondaryTextColor.mode === "custom") {
        entries.push(
            `${i1}buttonSecondaryTextColor: ${formatLightDarkColor(
                {
                    light: state.buttonSecondaryTextColor.light,
                    dark: state.buttonSecondaryTextColor.dark
                },
                i1
            )}`
        );
    }

    // rounded
    entries.push(`${i1}rounded: ${JSON.stringify(state.radius)}`);

    // colorTuning (only emit non-default sections)
    const tuningSections: string[] = [];

    const fgLines: string[] = [];
    if (!isPairNumDefault(state.colorTuning.fg.chroma, 1)) {
        fgLines.push(`${i3}chroma: ${formatLightDarkNumber(state.colorTuning.fg.chroma, i3)}`);
    }
    const lightnessLines: string[] = [];
    for (const key of ["max", "normal", "medium", "disabled"] as const) {
        const val = state.colorTuning.fg.lightness[key];
        if (!isPairNumDefault(val, 0)) {
            lightnessLines.push(`${i4}${key}: ${formatLightDarkNumber(val, i4)}`);
        }
    }
    if (lightnessLines.length > 0) {
        fgLines.push(`${i3}lightness: {\n${lightnessLines.join(",\n")}\n${i3}}`);
    }
    if (fgLines.length > 0) {
        tuningSections.push(`${i2}fg: {\n${fgLines.join(",\n")}\n${i2}}`);
    }

    const alphaLines: string[] = [];
    const alphaChromaActive = !isPairNumDefault(state.colorTuning.alpha.chroma, 0);
    if (alphaChromaActive || !isPairNumDefault(state.colorTuning.alpha.hue, 245)) {
        alphaLines.push(`${i3}hue: ${formatLightDarkNumber(state.colorTuning.alpha.hue, i3)}`);
    }
    if (alphaChromaActive) {
        alphaLines.push(`${i3}chroma: ${formatLightDarkNumber(state.colorTuning.alpha.chroma, i3)}`);
    }
    if (alphaLines.length > 0) {
        tuningSections.push(`${i2}alpha: {\n${alphaLines.join(",\n")}\n${i2}}`);
    }

    if (tuningSections.length > 0) {
        entries.push(`${i1}colorTuning: {\n${tuningSections.join(",\n")}\n${i1}}`);
    }

    return entries.join(",\n");
}

/**
 * Generates just the `createDreamyPresets({ ... })` call for quick paste into an existing config.
 */
export function generatePresetSnippet(state: ThemeCustomizerState): string {
    const body = buildPresetObjectBody(state, "");
    return `createDreamyPresets({\n${body}\n})`;
}

/**
 * Generates a complete, drop-in `panda.config.ts` file.
 */
export function generatePandaConfigSnippet(state: ThemeCustomizerState): string {
    const body = buildPresetObjectBody(state, "    ");
    return `import { createDreamyPresets, dreamyPlugin, splitThemeRecipes } from "@dreamy-ui/panda-preset";
import { defineConfig } from "@pandacss/dev";
import { patterns } from "./components/patterns";
import { recipes as recipeDefinitions } from "./components/recipes";

const { recipes, slotRecipes } = splitThemeRecipes(recipeDefinitions);

export default defineConfig({
    preflight: true,
    jsxFramework: "react",
    jsxStyleProps: "all",
    jsxFactory: "dreamy",
    importMap: {
        css: ["styled-system/css"],
        recipes: ["styled-system/recipes"],
        patterns: ["styled-system/patterns"],
        jsx: ["styled-system/jsx", "@/ui"]
    },
    include: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
    presets: createDreamyPresets({
${body}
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
    plugins: [dreamyPlugin()]
});`;
}

/**
 * Generates formatted CSS custom properties corresponding to the current theme.
 */
export function generateCssVariablesSnippet(state: ThemeCustomizerState): string {
    const raw = buildRuntimeThemeCss(state);
    if (!raw.trim()) {
        return "/* Using default Dreamy UI theme tokens — no overrides needed. */";
    }
    return raw
        .split("\n")
        .map((block) => {
            const match = /^([^{]+)\{\s*(.*)\s*\}$/.exec(block);
            if (!match) return block;
            const selector = match[1].trim();
            const declarations = match[2]
                .split(";")
                .map((d) => d.trim())
                .filter(Boolean)
                .map((d) => `    ${d};`)
                .join("\n");
            return `${selector} {\n${declarations}\n}`;
        })
        .join("\n\n");
}

export interface FontSetupInstructions {
    packages: string[];
    imports: string[];
}

/**
 * Returns any `@fontsource-variable/*` packages needed for the selected fonts.
 */
export function getFontSetupInstructions(state: ThemeCustomizerState): FontSetupInstructions {
    const pkgs = new Set<string>();

    const bodyPreset = getFontPresetById(state.fonts.body);
    if (bodyPreset?.fontsourcePkg) pkgs.add(bodyPreset.fontsourcePkg);

    if (!state.fonts.matchBodyForHeading) {
        const headingPreset = getFontPresetById(state.fonts.heading);
        if (headingPreset?.fontsourcePkg) pkgs.add(headingPreset.fontsourcePkg);
    }

    const monoPreset = getMonoFontPresetById(state.fonts.mono);
    if (monoPreset?.fontsourcePkg) pkgs.add(monoPreset.fontsourcePkg);

    const packages = Array.from(pkgs);
    return {
        packages,
        imports: packages.map((pkg) => `import "${pkg}";`)
    };
}
