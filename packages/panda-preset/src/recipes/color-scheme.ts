import type { SystemStyleObject } from "@pandacss/types";

const schemeNames = [
    "primary",
    "secondary",
    "success",
    "warning",
    "error",
    "info",
    "none"
] as const;

type SchemeName = (typeof schemeNames)[number];
type ColorSchemes = Record<SchemeName, string>;

const schemes: ColorSchemes = {
    primary: "{colors.primary}",
    secondary: "{colors.secondary}",
    success: "{colors.success}",
    warning: "{colors.warning}",
    error: "{colors.error}",
    info: "{colors.info}",
    none: "{colors.fg.max}"
};

export interface GetColorSchemesOptions {
    generateFg?: boolean;
    generateSubtle?: boolean;
}

export function getColorSchemes<T extends string | undefined = undefined>(
    cssVar: string,
    schemeProps?: (scheme: SchemeName) => SystemStyleObject,
    /**
     * if it is a slot recipe, select a main slot to apply the color scheme
     */
    slot?: T,
    generateFgOrOptions: boolean | GetColorSchemesOptions = false
): Record<
    SchemeName,
    T extends string ? Record<T, SystemStyleObject> : SystemStyleObject
> {
    const options: GetColorSchemesOptions =
        typeof generateFgOrOptions === "boolean"
            ? { generateFg: generateFgOrOptions }
            : generateFgOrOptions;
    const { generateFg = false, generateSubtle = false } = options;

    const entries = Object.fromEntries(
        schemeNames.map((scheme) => {
            const schemeVars = {
                [cssVar]: schemes[scheme],
                ...schemeProps?.(scheme),
                ...(generateFg ? { [`${cssVar}-fg`]: addFgToTheScheme(scheme) } : {}),
                ...(generateSubtle
                    ? {
                          [`${cssVar}-subtle`]: addSubtleToTheScheme(scheme),
                          [`${cssVar}-subtle-fg`]: addSubtleFgToTheScheme(scheme)
                      }
                    : {})
            };

            const val = slot ? { [slot]: schemeVars } : schemeVars;

            return [scheme, val];
        })
    );

    return Object.assign({}, entries) as Record<
        SchemeName,
        T extends string ? Record<T, SystemStyleObject> : SystemStyleObject
    >;
}

function addFgToTheScheme(scheme: SchemeName) {
    const s = schemes[scheme];

    if (scheme !== "none") {
        return s.replace("}", ".fg}");
    }

    return "{colors.bg}";
}

function addSubtleToTheScheme(scheme: SchemeName) {
    const s = schemes[scheme];

    if (scheme !== "none") {
        return s.replace("}", ".subtle}");
    }

    return "{colors.alpha.100}";
}

function addSubtleFgToTheScheme(scheme: SchemeName) {
    const s = schemes[scheme];

    if (scheme !== "none") {
        return s.replace("}", ".subtleFg}");
    }

    return "{colors.fg.max}";
}
