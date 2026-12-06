export interface DocsCatalogEntry {
	id: string;
	section: string;
	page: string;
	title: string;
	description: string;
	path: string;
}

/**
 * Non-component documentation pages (guide, frameworks, theming, ai-agents).
 * Component docs are served via get_component / get_component_examples.
 */
export const DOCS_CATALOG: DocsCatalogEntry[] = [
	{
		id: "guide/introduction",
		section: "guide",
		page: "introduction",
		title: "Introduction",
		description: "What Dreamy UI is, how it works with Panda CSS, and why to use it.",
		path: "/docs/guide/introduction"
	},
	{
		id: "guide/installation",
		section: "guide",
		page: "installation",
		title: "Installation",
		description: "CLI and manual setup for Dreamy UI.",
		path: "/docs/guide/installation"
	},
	{
		id: "guide/cli",
		section: "guide",
		page: "cli",
		title: "CLI Reference",
		description: "dreamy CLI commands, flags, and troubleshooting.",
		path: "/docs/guide/cli"
	},
	{
		id: "guide/styling",
		section: "guide",
		page: "styling",
		title: "Styling & Utilities",
		description: "Boolean style props, polymorphic rendering (render/as/asChild), layout shortcuts, and lazy Motion.",
		path: "/docs/guide/styling"
	},
	{
		id: "guide/forms",
		section: "guide",
		page: "forms",
		title: "Forms & Validation",
		description: "Building accessible forms with Field, Fieldset, and validation.",
		path: "/docs/guide/forms"
	},
	{
		id: "guide/hooks",
		section: "guide",
		page: "hooks",
		title: "Hooks",
		description: "Utility and state hooks exported by @dreamy-ui/react.",
		path: "/docs/guide/hooks"
	},
	{
		id: "guide/charts",
		section: "guide",
		page: "charts",
		title: "Charts",
		description: "Theme-aware charts with Recharts and Panda CSS tokens.",
		path: "/docs/guide/charts"
	},
	{
		id: "frameworks/next.js",
		section: "frameworks",
		page: "next.js",
		title: "Next.js",
		description: "Dreamy UI setup and SSR color mode with Next.js App Router.",
		path: "/docs/frameworks/next.js"
	},
	{
		id: "frameworks/react-router",
		section: "frameworks",
		page: "react-router",
		title: "React Router",
		description: "Dreamy UI setup and SSR color mode with React Router v7.",
		path: "/docs/frameworks/react-router"
	},
	{
		id: "frameworks/tanstack",
		section: "frameworks",
		page: "tanstack",
		title: "TanStack Start",
		description: "Dreamy UI setup and SSR color mode with TanStack Start.",
		path: "/docs/frameworks/tanstack"
	},
	{
		id: "frameworks/vite",
		section: "frameworks",
		page: "vite",
		title: "Vite",
		description: "Dreamy UI setup with Vite SPA.",
		path: "/docs/frameworks/vite"
	},
	{
		id: "theming/customization",
		section: "theming",
		page: "customization",
		title: "Customization",
		description: "Extend Panda config, component recipes, and Motion variants.",
		path: "/docs/theming/customization"
	},
	{
		id: "theming/panda-preset",
		section: "theming",
		page: "panda-preset",
		title: "Panda Preset",
		description: "createDreamyPresets options and OKLCH color generation.",
		path: "/docs/theming/panda-preset"
	},
	{
		id: "theming/tokens",
		section: "theming",
		page: "tokens",
		title: "Tokens",
		description: "Design and semantic tokens shipped with the Dreamy UI Panda preset.",
		path: "/docs/theming/tokens"
	},
	{
		id: "theming/fonts",
		section: "theming",
		page: "fonts",
		title: "Fonts",
		description: "Custom local and Google Fonts with Dreamy UI and Panda CSS.",
		path: "/docs/theming/fonts"
	},
	{
		id: "ai-agents/mcp-server",
		section: "ai-agents",
		page: "mcp-server",
		title: "MCP Server",
		description: "Dreamy UI Model Context Protocol server setup and tools.",
		path: "/docs/ai-agents/mcp-server"
	},
	{
		id: "ai-agents/skills",
		section: "ai-agents",
		page: "skills",
		title: "Agent Skills",
		description: "Installable agent skills for Dreamy UI.",
		path: "/docs/ai-agents/skills"
	},
	{
		id: "ai-agents/llms",
		section: "ai-agents",
		page: "llms",
		title: "LLMs & Markdown",
		description: "llms.txt and per-page .mdx endpoints for AI coding tools.",
		path: "/docs/ai-agents/llms"
	}
];

export function getDocsCatalogIds(): string[] {
	return DOCS_CATALOG.map(function (entry) {
		return entry.id;
	});
}

export function resolveDocsEntry(input: string): DocsCatalogEntry | null {
	const normalized = input.trim().toLowerCase().replace(/^\/docs\//, "").replace(/\.mdx$/, "");

	if (normalized === "theming/gotchas" || normalized === "gotchas") {
		return DOCS_CATALOG.find((entry) => entry.id === "guide/styling") ?? null;
	}

	if (normalized === "hooks" || normalized.startsWith("hooks/")) {
		return DOCS_CATALOG.find((entry) => entry.id === "guide/hooks") ?? null;
	}

	for (const entry of DOCS_CATALOG) {
		if (entry.id === normalized) {
			return entry;
		}

		if (entry.page === normalized) {
			return entry;
		}

		if (entry.path.replace(/^\/docs\//, "") === normalized) {
			return entry;
		}
	}

	return null;
}
