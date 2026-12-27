import { filenameToSlug } from "~/src/functions/string";
import { COMPONENT_GROUPS, COMPONENT_ITEMS, TOTAL_COMPONENTS } from "~/src/ui/pages/components/catalog";
import { CACHE_DURATION, CacheHeaders } from "./cache";
import type { Sections } from "./docs";

function parseQuality(rawValue: string | undefined): number {
    if (rawValue === undefined) {
        return 1;
    }

    const parsed = Number.parseFloat(rawValue);
    if (Number.isNaN(parsed) || parsed < 0 || parsed > 1) {
        return -1;
    }

    return parsed;
}

/**
 * Checks whether the request explicitly prefers `text/markdown` over HTML via the
 * HTTP `Accept` header (RFC 9110 quality-factor negotiation). Wildcard media
 * ranges never opt in.
 */
export function wantsMarkdown(request: Request): boolean {
    const pathname = new URL(request.url).pathname;
    if (pathname.endsWith(".data")) {
        return false;
    }

    const accept = request.headers.get("accept");
    if (!accept) {
        return false;
    }

    let markdownQ = 0;
    let htmlQ = 0;

    for (const part of accept.split(",")) {
        const [rawMediaType, ...params] = part.trim().split(";");
        const mediaType = rawMediaType?.trim().toLowerCase();
        if (!mediaType) continue;

        let qParam: string | undefined;
        for (const param of params) {
            const [key, value] = param.split("=");
            if (key?.trim().toLowerCase() === "q") {
                qParam = value?.trim();
                break;
            }
        }

        const q = parseQuality(qParam);
        if (q < 0) continue;

        if (mediaType === "text/markdown") {
            markdownQ = Math.max(markdownQ, q);
        } else if (mediaType === "text/html" || mediaType === "application/xhtml+xml") {
            htmlQ = Math.max(htmlQ, q);
        }
    }

    return markdownQ > 0 && markdownQ >= htmlQ;
}

export function markdownResponse(content: string, maxAge = CACHE_DURATION.DEFAULT): Response {
    const headers = new Headers(CacheHeaders.cache(maxAge, undefined, true));
    headers.set("Content-Type", "text/markdown; charset=utf-8");
    headers.set("Vary", "Accept, Accept-Encoding");

    return new Response(content, {
        status: 200,
        headers
    });
}

export function buildHomeMarkdown(version: string, sections: Sections, origin: string): string {
    const base = origin.replace(/\/$/, "");
    const lines: string[] = [
        "# Dreamy UI",
        "",
        "AI-First React component library built with Panda CSS, UI SDK, and Motion.",
        "",
        `- Version: ${version}`,
        `- Full LLM documentation: ${base}/llms.txt`,
        `- Install prompt: ${base}/install-prompt.txt`,
        `- Components catalog: ${base}/docs/components`,
        `- Sitemap: ${base}/sitemap.xml`,
        "",
        "## Agent Support",
        "",
        "Every documentation page returns raw Markdown when requested with `Accept: text/markdown` or by appending `.mdx` to the page URL (for example, `/docs/components/button.mdx`).",
        "",
        "## Documentation"
    ];

    for (const section of sections) {
        const sectionSlug = filenameToSlug(section.title);
        lines.push("", `### ${section.title}`, "");
        for (const page of section.sections) {
            const pageSlug = filenameToSlug(page.name);
            lines.push(`- [${page.name}](${base}/docs/${sectionSlug}/${pageSlug})`);
        }
    }

    return `${lines.join("\n")}\n`;
}

export function buildComponentsIndexMarkdown(origin: string): string {
    const base = origin.replace(/\/$/, "");
    const lines: string[] = [
        "# Components",
        "",
        `Browse all ${TOTAL_COMPONENTS} accessible, motion-ready Dreamy UI components organized by category.`
    ];

    for (const group of COMPONENT_GROUPS) {
        const items = COMPONENT_ITEMS.filter((item) => item.group === group.id);
        if (items.length === 0) continue;

        lines.push("", `## ${group.label}`, "", group.description, "");
        for (const item of items) {
            const badge = item.badge ? ` (${item.badge})` : "";
            lines.push(
                `- [${item.title}](${base}/docs/components/${item.slug})${badge}: ${item.description}`
            );
        }
    }

    return `${lines.join("\n")}\n`;
}
