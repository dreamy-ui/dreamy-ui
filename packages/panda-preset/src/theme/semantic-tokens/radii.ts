import { getPresetOptions } from "@/theme/preset";
import { type RadiiScaleKey, getRadiiScale } from "@/theme/radii-scale";
import { defineSemanticTokens } from "@pandacss/dev";

export default function createRadiiTokens() {
    const options = getPresetOptions();
    const scale = getRadiiScale(options.rounded);

    const entries = Object.fromEntries(
        (Object.entries(scale) as [RadiiScaleKey, string][]).map(([key, value]) => [
            key,
            { value }
        ])
    ) as Record<RadiiScaleKey, { value: string }>;

    return defineSemanticTokens.radii(entries);
}
