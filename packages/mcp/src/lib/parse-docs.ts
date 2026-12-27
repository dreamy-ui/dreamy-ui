export interface DocsFrontmatter {
	title?: string;
	description?: string;
	isServerComponent?: boolean;
}

export interface DocsExample {
	title: string;
	description?: string;
	code: string;
	language: string;
}

export interface ParsedDocs {
	frontmatter: DocsFrontmatter;
	examples: DocsExample[];
	importHint?: string;
}

function unquoteYamlValue(raw: string): string {
	const trimmed = raw.trim();
	if (
		(trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) ||
		(trimmed.startsWith("'") && trimmed.endsWith("'") && trimmed.length >= 2)
	) {
		return trimmed.slice(1, -1);
	}
	return trimmed;
}

function stripMdxTags(text: string): string {
	const inlineCode: string[] = [];
	const masked = text.replace(/`[^`\n]+`/g, function (snippet) {
		const index = inlineCode.length;
		inlineCode.push(snippet);
		return `@@CODE_${index}@@`;
	});

	// Preserve TS generics like `Array<string>` by only stripping JSX/HTML-like tags
	// (closing tags, self-closing tags, or opening tags preceded by line start/whitespace/punctuation
	// rather than an identifier char), and handle quoted attribute values containing `>`.
	const cleaned = masked
		.replace(/<Wrapper>[\s\S]*?<\/Wrapper>/g, "")
		.replace(/<(Token[A-Za-z]+)(?:\s+(?:"[^"]*"|'[^']*'|[^>"'])*)?\/>/g, "")
		.replace(/<(Token[A-Za-z]+)[\s\S]*?<\/\1>/g, "")
		.replace(/\{\s*\d+\s*-?\s*\d*\s*\}/g, "")
		.replace(/(?<![A-Za-z0-9_$])<\/?[A-Za-z][A-Za-z0-9._-]*(?:\s+(?:"[^"]*"|'[^']*'|[^>"'])*)?\/?>/g, "")
		.replace(/\n{3,}/g, "\n\n")
		.trim();

	return cleaned.replace(/@@CODE_(\d+)@@/g, function (_match, index) {
		return inlineCode[Number(index)] ?? "";
	});
}

function parseFrontmatter(mdx: string): { frontmatter: DocsFrontmatter; body: string } {
	const match = mdx.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);

	if (!match) {
		return { frontmatter: {}, body: mdx };
	}

	const frontmatter: DocsFrontmatter = {};
	const lines = match[1].split(/\r?\n/);

	for (const line of lines) {
		const separator = line.indexOf(":");

		if (separator === -1) {
			continue;
		}

		const key = line.slice(0, separator).trim();
		const value = unquoteYamlValue(line.slice(separator + 1));

		if (key === "title") {
			frontmatter.title = value;
		} else if (key === "description") {
			frontmatter.description = value;
		} else if (key === "isServerComponent") {
			frontmatter.isServerComponent = value === "true";
		}
	}

	return {
		frontmatter,
		body: mdx.slice(match[0].length)
	};
}

function stripMdxNoise(text: string): string {
	return stripMdxTags(text);
}


export function parseFrontmatterOnly(mdx: string): { frontmatter: DocsFrontmatter; body: string } {
	return parseFrontmatter(mdx);
}

/**
 * Strip MDX/JSX chrome for LLM consumption while keeping markdown and code fences.
 */
export function stripMdxForLlm(mdxBody: string): string {
	const fences: string[] = [];
	const withoutFences = mdxBody.replace(/```[\s\S]*?```/g, function (block) {
		const index = fences.length;
		fences.push(block);
		return `@@FENCE_${index}@@`;
	});

	const cleaned = stripMdxTags(withoutFences);

	return cleaned.replace(/@@FENCE_(\d+)@@/g, function (_match, index) {
		return fences[Number(index)] ?? "";
	});
}

/**
 * Parse MDX docs into structured usage examples for LLMs.
 */
export function parseDocs(mdx: string): ParsedDocs {
	const { frontmatter, body } = parseFrontmatter(mdx);
	const examples: DocsExample[] = [];

	// Mask fenced code blocks before scanning markdown headings so `## ` inside code fences
	// never splits sections erroneously.
	const fences: string[] = [];
	const maskedBody = body.replace(/```[\s\S]*?```/g, function (block) {
		const index = fences.length;
		fences.push(block);
		return `@@FENCE_${index}@@`;
	});

	function restoreFences(text: string): string {
		return text.replace(/@@FENCE_(\d+)@@/g, function (_match, index) {
			return fences[Number(index)] ?? "";
		});
	}

	const sectionRegex = /^(#{2,3})\s+(.+)$/gm;
	const sections: Array<{ title: string; start: number; end: number }> = [];
	let sectionMatch: RegExpExecArray | null;

	while ((sectionMatch = sectionRegex.exec(maskedBody)) !== null) {
		sections.push({
			title: sectionMatch[2].trim(),
			start: sectionMatch.index + sectionMatch[0].length,
			end: maskedBody.length
		});
	}

	for (let i = 0; i < sections.length; i++) {
		if (i + 1 < sections.length) {
			const nextHeadingLineStart = maskedBody.lastIndexOf("\n", sections[i + 1].start - 1);
			sections[i].end = nextHeadingLineStart === -1 ? sections[i + 1].start - 1 : nextHeadingLineStart;
		}
	}

	const firstHeading = maskedBody.search(/^#{2,3}\s+/m);
	const preamble = restoreFences(firstHeading === -1 ? maskedBody : maskedBody.slice(0, firstHeading));

	function collectExamples(title: string, content: string) {
		const codeBlockRegex = /```(\w+)?\r?\n([\s\S]*?)```/g;
		let codeMatch: RegExpExecArray | null;
		let blockIndex = 0;

		while ((codeMatch = codeBlockRegex.exec(content)) !== null) {
			const language = (codeMatch[1] || "tsx").toLowerCase();
			const code = codeMatch[2].trim();

			if (language === "bash" || language === "sh" || language === "shell") {
				continue;
			}

			if (!code) {
				continue;
			}

			const before = content.slice(0, codeMatch.index);
			const description = stripMdxNoise(before).slice(-400);

			examples.push({
				title: blockIndex === 0 ? title : `${title} (${blockIndex + 1})`,
				description: description || undefined,
				code,
				language
			});

			blockIndex++;
		}
	}

	if (preamble.includes("```")) {
		collectExamples("Usage", preamble);
	}

	for (const section of sections) {
		if (section.title.toLowerCase() === "installation") {
			continue;
		}

		const content = restoreFences(maskedBody.slice(section.start, section.end));
		collectExamples(section.title, content);
	}

	return {
		frontmatter,
		examples,
		importHint: 'import { ComponentName } from "@/ui";'
	};
}

export function getPrimaryExample(docs: ParsedDocs): DocsExample | undefined {
	const usage = docs.examples.find(function (example) {
		return example.title.toLowerCase() === "usage";
	});

	return usage ?? docs.examples[0];
}
