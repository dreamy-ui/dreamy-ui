type PackageManager = "npm" | "pnpm" | "yarn" | "bun";

const SHELL_LANGUAGES = new Set(["bash", "sh", "shell", "zsh", "fish", "powershell", "ps1"]);

function convertLine(line: string, pm: PackageManager): string {
	const trimmed = line.trim();
	if (!trimmed || trimmed.startsWith("#")) return line;

	// `npx ...` or `pnpm dlx ...` or `bunx ...`
	const dlxMatch = trimmed.match(/^(?:npx|pnpm\s+dlx|yarn\s+dlx|bunx)\s+(.+)$/);
	if (dlxMatch) {
		const sub = dlxMatch[1];
		switch (pm) {
			case "npm":
				return `npx ${sub}`;
			case "pnpm":
				return `pnpm dlx ${sub}`;
			case "yarn":
				return `yarn dlx ${sub}`;
			case "bun":
				return `bunx ${sub}`;
		}
	}

	// `pnpm dreamy ...` -> runner command
	const dreamyMatch = trimmed.match(/^pnpm\s+(dreamy\b.*)$/);
	if (dreamyMatch) {
		const sub = dreamyMatch[1];
		switch (pm) {
			case "npm":
				return `npx ${sub}`;
			case "pnpm":
				return `pnpm dlx ${sub}`;
			case "yarn":
				return `yarn dlx ${sub}`;
			case "bun":
				return `bunx ${sub}`;
		}
	}

	// `pnpm add [-D] ...` or `npm install [-D] ...` or `bun add [-d] ...`
	const addMatch = trimmed.match(
		/^(?:pnpm\s+add|npm\s+(?:install|i)|yarn\s+add|bun\s+add)\s+(.+)$/
	);
	if (addMatch) {
		const args = addMatch[1];
		switch (pm) {
			case "npm":
				return `npm install ${args}`;
			case "pnpm":
				return `pnpm add ${args}`;
			case "yarn":
				return `yarn add ${args}`;
			case "bun":
				return `bun add ${args.replace(/^-D\b/, "-d").replace(/\s-D\b/g, " -d")}`;
		}
	}

	// Generic `pnpm <cmd>` -> `<pm> <cmd>`
	const pnpmRunMatch = trimmed.match(/^pnpm\s+(.+)$/);
	if (pnpmRunMatch) {
		const sub = pnpmRunMatch[1];
		switch (pm) {
			case "npm":
				return `npm ${sub}`;
			case "pnpm":
				return `pnpm ${sub}`;
			case "yarn":
				return `yarn ${sub}`;
			case "bun":
				return `bun ${sub}`;
		}
	}

	return line;
}

function isConvertibleCommand(line: string): boolean {
	const trimmed = line.trim();
	return /^(?:npx|pnpm|bunx|npm\s+(?:install|i)|yarn\s+(?:add|dlx)|bun\s+add)\s+/.test(trimmed);
}

export function remarkDreamyPMTabs() {
	return function transformer(tree: any) {
		transformTree(tree);
	};
}

function transformTree(parent: any) {
	if (!parent || !Array.isArray(parent.children)) return;

	for (let i = 0; i < parent.children.length; i++) {
		const node = parent.children[i];

		if (node?.children) {
			transformTree(node);
		}

		if (!node || node.type !== "code" || typeof node.value !== "string") continue;

		const codeLang = node.lang?.toLowerCase() || "";
		if (!SHELL_LANGUAGES.has(codeLang)) continue;
		if (typeof node.meta === "string" && node.meta.includes("no-tabs")) continue;

		const lines = node.value.split("\n");
		const hasCommand = lines.some(isConvertibleCommand);
		if (!hasCommand) continue;

		const pms: PackageManager[] = ["npm", "pnpm", "yarn", "bun"];
		const children = pms.map((pm) => {
			const converted = lines.map((line: string) => convertLine(line, pm)).join("\n");
			return createMdxEl("PMTabs.Option", [text(converted)], [attr("name", pm)]);
		});

		parent.children[i] = createMdxEl("PMTabs", children);
	}
}

function text(value: string) {
	return { type: "text", value };
}

function attr(name: string, value: string) {
	return { type: "mdxJsxAttribute", name, value };
}

function createMdxEl(name: string, children: any[] = [], attributes: any[] = []) {
	return {
		type: "mdxJsxFlowElement",
		name,
		attributes,
		children
	};
}
