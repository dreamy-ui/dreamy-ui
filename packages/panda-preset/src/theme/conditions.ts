import type { defineConfig } from "@pandacss/dev";

export const conditions: ReturnType<typeof defineConfig>["conditions"] = {
    extend: {
        light: "[data-theme=light] &",
        dark: "[data-theme=dark] &",
        md: "@media (min-width: 48rem)",
        lg: "@media (min-width: 64rem)"
    }
};
