import { defineConfig } from "tsdown";

export default defineConfig((options) => ({
    entry: ["src/index.ts", "src/runtime.ts"],
    format: "esm",
    dts: {
        generator: "oxc",
        compilerOptions: {
            isolatedDeclarations: true
        }
    },
    deps: {
        neverBundle: ["@pandacss/dev", "@pandacss/types"],
        onlyBundle: ["chalk"]
    },
    sourcemap: true,
    minify: true,
    clean: !options.watch,
    splitting: false,
    outDir: "dist",
    ...options
}));
