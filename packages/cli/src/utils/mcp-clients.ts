import { existsSync } from "node:fs";
import { join } from "node:path";

export type McpClient = "claude" | "cursor" | "vscode" | "windsurf" | "codex";

export interface McpClientConfig {
	name: string;
	label: string;
	configPath: string;
	configKey: "mcpServers" | "servers";
}

export const MCP_CLIENTS: Record<McpClient, McpClientConfig> = {
	claude: {
		name: "claude",
		label: "Claude (.mcp.json)",
		configPath: ".mcp.json",
		configKey: "mcpServers"
	},
	cursor: {
		name: "cursor",
		label: "Cursor (.cursor/mcp.json)",
		configPath: ".cursor/mcp.json",
		configKey: "mcpServers"
	},
	vscode: {
		name: "vscode",
		label: "VS Code (.vscode/mcp.json)",
		configPath: ".vscode/mcp.json",
		configKey: "servers"
	},
	windsurf: {
		name: "windsurf",
		label: "Windsurf (.codeium/windsurf/mcp_config.json)",
		configPath: ".codeium/windsurf/mcp_config.json",
		configKey: "mcpServers"
	},
	codex: {
		name: "codex",
		label: "Codex (.codex/mcp.json)",
		configPath: ".codex/mcp.json",
		configKey: "mcpServers"
	}
};

export const CLIENT_NAMES = Object.keys(MCP_CLIENTS) as McpClient[];

export function isValidClient(client: string): client is McpClient {
	return CLIENT_NAMES.includes(client as McpClient);
}

export function getClientConfig(client: McpClient): McpClientConfig {
	return MCP_CLIENTS[client];
}

/**
 * Detect AI client config directories/files already present in the workspace.
 * Falls back to `["claude", "cursor"]` when none are detected in non-interactive runs.
 */
export function detectExistingMcpClients(cwd: string): McpClient[] {
	const detected: McpClient[] = [];

	if (existsSync(join(cwd, ".mcp.json")) || existsSync(join(cwd, ".claude"))) {
		detected.push("claude");
	}
	if (existsSync(join(cwd, ".cursor"))) {
		detected.push("cursor");
	}
	if (existsSync(join(cwd, ".vscode"))) {
		detected.push("vscode");
	}
	if (existsSync(join(cwd, ".codeium")) || existsSync(join(cwd, ".windsurf"))) {
		detected.push("windsurf");
	}
	if (existsSync(join(cwd, ".codex"))) {
		detected.push("codex");
	}

	return detected.length > 0 ? detected : ["claude", "cursor"];
}

export interface GenerateMcpConfigOptions {
	includePanda?: boolean;
}

export function generateMcpConfig(
	clientConfig: McpClientConfig,
	options: GenerateMcpConfigOptions = {}
) {
	const servers: Record<string, { command: string; args: string[] }> = {
		"dreamy-ui": {
			command: "npx",
			args: ["-y", "@dreamy-ui/mcp"]
		}
	};

	if (options.includePanda) {
		servers.panda = {
			command: "npx",
			args: ["panda", "mcp"]
		};
	}

	return {
		[clientConfig.configKey]: servers
	};
}
