export function capitalize(str: string) {
	return str
		.split(" ")
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
		.join(" ");
}

export function filenameToSlug(filename: string) {
	return (
		filename
			.replaceAll(" ", "-")
			// .replaceAll(".", "")
			.replaceAll("/", "")
			.replaceAll("?", "")
			.toLowerCase()
	);
}

export function slugifyHeading(text: string) {
	return text
		.trim()
		.replaceAll(" ", "-")
		.replaceAll(".", "")
		.replaceAll("/", "")
		.replaceAll("?", "")
		.toLowerCase();
}

const DOCS_LABEL_MAP: Record<string, string> = {
	guide: "Getting Started",
	"ai agents": "AI Agents",
	"ai-agents": "AI Agents",
	tanstack: "TanStack Start",
	"next.js": "Next.js",
	cli: "CLI",
	"mcp server": "MCP Server",
	"mcp-server": "MCP Server",
	llms: "LLMs",
	"llms.txt": "LLMs.txt",
	"styling & utilities": "Styling & Utilities",
	"forms & patterns": "Forms & Patterns"
};

export function formatDocsLabel(label: string) {
	const mapped = DOCS_LABEL_MAP[label.trim().toLowerCase()];
	return mapped ?? label;
}
