import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import * as p from "@clack/prompts";
import { Command } from "commander";
import { type ParseError, parse as parseJsonc } from "jsonc-parser";
import {
	CLIENT_NAMES,
	detectExistingMcpClients,
	generateMcpConfig,
	getClientConfig,
	isValidClient,
	MCP_CLIENTS,
	type McpClient
} from "../utils/mcp-clients";

interface AddMcpCommandFlags {
	cwd?: string;
	client?: string | string[];
	panda?: boolean;
	yes?: boolean;
	json?: boolean;
}

export interface InstallDreamyMcpOptions {
	clients?: McpClient[];
	includePanda?: boolean;
	/** Skip interactive prompts and use defaults where possible */
	useDefaults?: boolean;
	silent?: boolean;
}

export function parseMcpClients(clientFlag: string | string[] | undefined): McpClient[] | undefined {
	if (!clientFlag) {
		return undefined;
	}

	const raw = (Array.isArray(clientFlag) ? clientFlag : [clientFlag])
		.flatMap(function splitClients(value) {
			return value.split(",");
		})
		.map(function trimClient(value) {
			return value.trim().toLowerCase();
		})
		.filter(Boolean);

	if (raw.includes("all")) {
		return [...CLIENT_NAMES];
	}

	return raw as McpClient[];
}

export async function installDreamyMcp(
	cwd: string,
	options: InstallDreamyMcpOptions = {}
): Promise<boolean> {
	let clients = options.clients;
	let includePanda = options.includePanda;
	const nonInteractive = Boolean(options.useDefaults || options.silent || !process.stdin.isTTY);

	if (includePanda === undefined) {
		if (nonInteractive) {
			includePanda = true;
		} else {
			const addPanda = await p.confirm({
				message: "Also add the Panda CSS MCP server?",
				initialValue: true
			});

			if (p.isCancel(addPanda)) {
				p.log.warn("⊘ Skipped MCP setup");
				return false;
			}

			includePanda = addPanda;
		}
	}

	if (!clients || clients.length === 0) {
		if (nonInteractive) {
			clients = detectExistingMcpClients(cwd);
		} else {
			const selected = await p.multiselect({
				message: "Select AI clients to configure:",
				options: CLIENT_NAMES.map(function mapClientOption(client) {
					return {
						value: client,
						label: MCP_CLIENTS[client].label
					};
				}),
				required: true
			});

			if (p.isCancel(selected)) {
				p.log.warn("⊘ Skipped MCP setup");
				return false;
			}

			clients = selected as McpClient[];
		}
	}

	const validClients = clients.filter(function filterValidClient(client) {
		if (!isValidClient(client)) {
			if (!options.silent) {
				p.log.warn(`Unknown client: ${client}`);
			}
			return false;
		}
		return true;
	});

	if (validClients.length === 0) {
		if (!options.silent) {
			p.log.error("No valid clients selected.");
		}
		return false;
	}

	const results: { client: McpClient; path: string }[] = [];

	for (const client of validClients) {
		const clientConfig = getClientConfig(client);
		const configPath = resolve(cwd, clientConfig.configPath);
		const configDir = dirname(configPath);

		if (!existsSync(configDir)) {
			mkdirSync(configDir, { recursive: true });
		}

		const newConfig = generateMcpConfig(clientConfig, { includePanda });
		let finalConfig: Record<string, unknown> = newConfig;

		if (existsSync(configPath)) {
			const existingContent = readFileSync(configPath, "utf-8");
			const parseErrors: ParseError[] = [];
			const parsed = parseJsonc(existingContent, parseErrors, { allowTrailingComma: true });

			if (
				parseErrors.length > 0 ||
				parsed === null ||
				typeof parsed !== "object" ||
				Array.isArray(parsed)
			) {
				if (!options.silent) {
					p.log.warn(
						`⚠ Skipping ${clientConfig.configPath}: existing file is invalid JSON/JSONC or not an object.`
					);
				}
				continue;
			}

			const existingConfig = parsed as Record<string, unknown>;
			const existingServers = existingConfig[clientConfig.configKey];
			if (
				existingServers !== undefined &&
				(existingServers === null ||
					typeof existingServers !== "object" ||
					Array.isArray(existingServers))
			) {
				if (!options.silent) {
					p.log.warn(
						`⚠ Skipping ${clientConfig.configPath}: "${clientConfig.configKey}" is not an object.`
					);
				}
				continue;
			}

			finalConfig = {
				...existingConfig,
				[clientConfig.configKey]: {
					...(existingServers as Record<string, unknown> | undefined),
					...newConfig[clientConfig.configKey]
				}
			};
		}

		writeFileSync(configPath, `${JSON.stringify(finalConfig, null, 2)}\n`);

		results.push({
			client,
			path: clientConfig.configPath
		});
	}

	if (!options.silent) {
		p.note(
			results
				.map(function formatResult(result) {
					return `${result.client}: ${result.path}`;
				})
				.join("\n"),
			"Created MCP configurations"
		);

		p.log.success(
			includePanda
				? "✓ MCP setup complete! Your AI assistants can now use Dreamy UI and Panda CSS tools."
				: "✓ MCP setup complete! Your AI assistants can now use Dreamy UI tools."
		);
	}

	return true;
}

export const AddMcpCommand = new Command("add-mcp")
	.description("Add the Dreamy UI MCP server to AI client configs")
	.option("--cwd <cwd>", "Current working directory", process.cwd())
	.option(
		"--client <clients>",
		"AI clients to configure (claude, cursor, vscode, windsurf, codex, all)"
	)
	.option("--panda", "Also add the Panda CSS MCP server")
	.option("--no-panda", "Do not add the Panda CSS MCP server")
	.option("-y, --yes", "Non-interactive mode: auto-detect clients or use defaults")
	.option("--json", "Output result as JSON (implies --yes)")
	.action(async function addMcpAction(flags: AddMcpCommandFlags) {
		const cwd = resolve(flags.cwd ?? process.cwd());
		const clients = parseMcpClients(flags.client);
		const useDefaults = Boolean(flags.yes || flags.json || !process.stdin.isTTY);
		const silent = Boolean(flags.json);

		if (!silent) {
			p.intro("Dreamy UI MCP Setup");
		}

		const success = await installDreamyMcp(cwd, {
			clients,
			includePanda: flags.panda,
			useDefaults,
			silent
		});

		if (flags.json) {
			const rawClients =
				clients && clients.length > 0 ? clients : detectExistingMcpClients(cwd);
			const configuredClients = rawClients.filter(isValidClient);
			console.log(
				JSON.stringify(
					{
						ok: success,
						clients: configuredClients,
						includePanda: flags.panda ?? true
					},
					null,
					2
				)
			);
			if (!success) {
				process.exit(1);
			}
			return;
		}

		if (!success) {
			p.cancel("Setup cancelled.");
			process.exit(0);
		}

		p.outro("MCP setup complete!");
	});
