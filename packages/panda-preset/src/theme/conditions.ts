import type { defineConfig } from "@pandacss/dev";

export const conditions: ReturnType<typeof defineConfig>["conditions"] = {
    extend: {
        light: "[data-theme=light] &",
        dark: "[data-theme=dark] &",
        md: "@media (min-width: 768px)",
        lg: "@media (min-width: 1024px)"
    }
};
