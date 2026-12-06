import { defineConfig } from "tsdown";

export default defineConfig((options) => ({
	entry: ["src/index.ts"],
	format: "esm",
	dts: true,
	sourcemap: false,
	treeshake: true,
	outDir: "dist",
	clean: !options.watch,
	minify: true,
	splitting: false,
	banner: {
		js: "import { createRequire as topLevelCreateRequire } from 'module';\n const require = topLevelCreateRequire(import.meta.url);"
	},
	...options
}));
