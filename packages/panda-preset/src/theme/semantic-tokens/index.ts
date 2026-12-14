import { createColorTokens } from "@/theme/semantic-tokens/colors";
import createRadiiTokens from "@/theme/semantic-tokens/radii";
import { defineSemanticTokens } from "@pandacss/dev";
import { shadows } from "./shadows";

export function createSemanticTokens() {
    const radii = createRadiiTokens();
    const colors = createColorTokens();

    return defineSemanticTokens({
        colors,
        shadows,
        radii
    });
}
