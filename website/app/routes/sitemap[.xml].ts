import { cachified } from "~/src/.server/cache";
import { Docs, daysToMs } from "~/src/.server/docs";
import { env } from "~/src/.server/env";
import { getAllBlogPosts } from "~/src/data/blog";
import { resolveSiteOrigin } from "~/src/functions/seo";
import { filenameToSlug } from "~/src/functions/string";
import type { Route } from "./+types/sitemap[.xml]";

const STATIC_PATHS = [
    "/",
    "/blog",
    "/docs/components",
    "/playground",
    "/theme-builder",
    "/llms.txt",
    "/install-prompt.txt"
];

function escapeXml(value: string): string {
    return value
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&apos;");
}

async function buildSitemapXml(origin: string): Promise<string> {
    const sections = await Docs.getSections();
    const docPaths = sections.flatMap((section) => {
        const sectionSlug = filenameToSlug(section.title);
        return section.sections.map((page) => `/docs/${sectionSlug}/${filenameToSlug(page.name)}`);
    });

    const blogPaths = getAllBlogPosts().map((post) => `/blog/${post.slug}`);
    const urls = Array.from(new Set([...STATIC_PATHS, ...blogPaths, ...docPaths]));
    const entries = urls.map((pathname) => {
        const loc = escapeXml(`${origin}${pathname}`);
        return `  <url>\n    <loc>${loc}</loc>\n  </url>`;
    });

    return [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...entries,
        "</urlset>"
    ].join("\n");
}

export async function loader({ request }: Route.LoaderArgs) {
    const origin = resolveSiteOrigin(request).replace(/\/$/, "");
    const xml = await cachified({
        key: `sitemap.xml:${origin}`,
        getFreshValue: () => buildSitemapXml(origin),
        ttl: env.NODE_ENV === "production" ? daysToMs(1) : 0,
        swr: env.NODE_ENV === "production" ? daysToMs(7) : 0
    });

    return new Response(xml, {
        headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600"
        }
    });
}
