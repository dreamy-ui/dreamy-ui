import type { BorderRadius } from "../types";

export type RadiiScaleKey =
    | "l05"
    | "l1"
    | "l2"
    | "l3"
    | "p-2"
    | "p-3"
    | "p-4"
    | "p-5"
    | "p-6";

const RADII_SCALE_MAP: Record<BorderRadius, Record<RadiiScaleKey, string>> = {
    none: {
        l05: "{radii.none}",
        l1: "{radii.none}",
        l2: "{radii.none}",
        l3: "{radii.none}",
        "p-2": "{radii.none}",
        "p-3": "{radii.none}",
        "p-4": "{radii.none}",
        "p-5": "{radii.none}",
        "p-6": "{radii.none}"
    },
    xs: {
        l05: "{radii.none}",
        l1: "{radii.2xs}",
        l2: "{radii.xs}",
        l3: "{radii.sm}",
        "p-2": "0.375rem",
        "p-3": "0.525rem",
        "p-4": "0.625rem",
        "p-5": "0.775rem",
        "p-6": "0.875rem"
    },
    sm: {
        l05: "{radii.2xs}",
        l1: "{radii.xs}",
        l2: "{radii.sm}",
        l3: "{radii.md}",
        "p-2": "0.5rem",
        "p-3": "0.65rem",
        "p-4": "0.75rem",
        "p-5": "0.9rem",
        "p-6": "1rem"
    },
    md: {
        l05: "{radii.xs}",
        l1: "{radii.sm}",
        l2: "{radii.md}",
        l3: "{radii.lg}",
        "p-2": "0.625rem",
        "p-3": "0.775rem",
        "p-4": "0.875rem",
        "p-5": "1.025rem",
        "p-6": "1.125rem"
    },
    lg: {
        l05: "{radii.sm}",
        l1: "{radii.md}",
        l2: "{radii.lg}",
        l3: "{radii.xl}",
        "p-2": "0.75rem",
        "p-3": "0.9rem",
        "p-4": "1rem",
        "p-5": "1.15rem",
        "p-6": "1.25rem"
    },
    xl: {
        l05: "{radii.md}",
        l1: "{radii.lg}",
        l2: "{radii.xl}",
        l3: "{radii.2xl}",
        "p-2": "1rem",
        "p-3": "1.15rem",
        "p-4": "1.25rem",
        "p-5": "1.4rem",
        "p-6": "1.5rem"
    },
    "2xl": {
        l05: "{radii.lg}",
        l1: "{radii.xl}",
        l2: "{radii.2xl}",
        l3: "{radii.3xl}",
        "p-2": "1.25rem",
        "p-3": "1.4rem",
        "p-4": "1.5rem",
        "p-5": "1.65rem",
        "p-6": "1.75rem"
    }
};

/**
 * Returns the semantic radius token values (`l05`–`l3` and `p-2`–`p-6`) for a base `rounded` preset.
 */
export function getRadiiScale(borderRadius: BorderRadius): Record<RadiiScaleKey, string> {
    return RADII_SCALE_MAP[borderRadius];
}
