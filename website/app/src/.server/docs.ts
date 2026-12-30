import { LRUCache } from "lru-cache";
import type { MDXRemoteSerializeResult } from "next-mdx-remote";
import { serialize } from "next-mdx-remote/serialize";
import rehypePrettyCode, { type Options } from "rehype-pretty-code";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { requestStorage } from "~/src/.server/als";
import { prisma } from "~/src/.server/db";
import {
    getSectionsFromFilesystem,
    resolveDocFilepath,
    syncChangedDocsFromFilesystem,
    syncDocFromFilesystem
} from "~/src/.server/docs-sync";
import { env } from "~/src/.server/env";
import {
    type DocSearchIndexEntry,
    type DocSearchResult,
    type PreparedDocSearchEntry,
    prepareDocSearchIndex,
    searchDocsIndex
} from "~/src/functions/doc-search";
import { capitalize, filenameToSlug } from "~/src/functions/string";
import { slugifyHeading } from "~/src/functions/string";
import { rehypeStaticCodeBlocks } from "./rehype-static-code";
import { remarkDreamyPMTabs } from "./remark-tabs";
import { cursorDarkTheme } from "./theme";

const DEV_SYNC_INTERVAL_MS = 15_000;

const docCache = new LRUCache<string, ValidDocsFile>({ max: 150 });
const searchResultsCache = new LRUCache<string, DocSearchResult[]>({ max: 200 });
const inFlightDocs = new Map<string, Promise<ValidDocsFile | null>>();
let sectionsCachePromise: Promise<LocalSection[]> | null = null;
let searchIndexCachePromise: Promise<DocSearchIndexEntry[]> | null = null;
let preparedSearchPagesCachePromise: Promise<PreparedDocSearchEntry[]> | null = null;
let lastDevSearchSyncAt = 0;
let devSearchSyncInFlight: Promise<void> | null = null;

function extractClientSearchText(content: string): string {
    return content
        .replace(/^---[\s\S]*?---/, "")
        .replace(/```[\s\S]*?```/g, " ")
        .replace(/<[A-Za-z][^>]*\/?>/g, " ")
        .replace(/<\/[A-Za-z]+>/g, " ")
        .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
        .replace(/[#*`]/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase();
}

function scheduleDevSearchSync() {
    if (env.NODE_ENV !== "development" || devSearchSyncInFlight) {
        return;
    }

    const now = Date.now();
    if (now - lastDevSearchSyncAt < DEV_SYNC_INTERVAL_MS) {
        return;
    }

    lastDevSearchSyncAt = now;
    devSearchSyncInFlight = syncChangedDocsFromFilesystem()
        .catch((error) => {
            console.error("Background docs sync failed:", error);
        })
        .finally(() => {
            devSearchSyncInFlight = null;
        });
}

export class Docs {
    public static clearCache() {
        sectionsCachePromise = null;
        searchIndexCachePromise = null;
        preparedSearchPagesCachePromise = null;
        searchResultsCache.clear();
        docCache.clear();
        inFlightDocs.clear();
    }

    public static async getSections(): Promise<LocalSection[]> {
        if (env.NODE_ENV === "development") {
            return getSectionsFromFilesystem();
        }

        if (!sectionsCachePromise) {
            sectionsCachePromise = prisma.docSection
                .findMany({
                    select: {
                        index: true,
                        slug: true,
                        title: true,
                        pages: {
                            select: {
                                name: true,
                                slug: true,
                                index: true
                            },
                            orderBy: [{ index: "asc" }, { name: "asc" }]
                        }
                    },
                    orderBy: { index: "asc" }
                })
                .then((sections) =>
                    sections.map((section) => ({
                        index: section.index,
                        slugified: section.slug,
                        title: section.title,
                        sections: section.pages
                            .map((page) => ({
                                name: page.name,
                                slug: page.slug,
                                index: page.index
                            }))
                            .sort(compareDocPages)
                    }))
                )
                .catch((error) => {
                    sectionsCachePromise = null;
                    throw error;
                });
        }

        return sectionsCachePromise;
    }

    public static async getDoc(
        folder: string,
        page: string,
        sectionsArg?: Sections
    ): Promise<ValidDocsFile | null> {
        const start = performance.now();

        const sections = sectionsArg ?? (await Docs.getSections());

        if (env.NODE_ENV === "development") {
            const filepath = resolveDocFilepath(folder, page, sections);

            if (!filepath) {
                return null;
            }

            const doc = await syncDocFromFilesystem(filepath);

            requestStorage.getStore()?.log.set({ doc: (performance.now() - start).toFixed(2) + "ms" });

            return doc;
        }

        const normalizedFolder = folder.replaceAll("-", " ").toLowerCase();

        const section = sections.find(
            (item) =>
                item.slugified.toLowerCase() === folder.toLowerCase() ||
                removeIndex(item.title).toLowerCase() === normalizedFolder
        );

        if (!section) {
            return null;
        }

        const pageEntry = section.sections.find(
            (item) =>
                filenameToSlug(item.name).toLowerCase() === page.toLowerCase() ||
                item.name.toLowerCase() === filenameToTitle(page).toLowerCase()
        );

        if (!pageEntry) {
            return null;
        }

        const cached = docCache.get(pageEntry.slug);
        if (cached) {
            requestStorage.getStore()?.log.set({ doc: (performance.now() - start).toFixed(2) + "ms" });
            return cached;
        }

        let pending = inFlightDocs.get(pageEntry.slug);
        if (!pending) {
            pending = prisma.docPage
                .findUnique({
                    where: {
                        slug: pageEntry.slug
                    },
                    select: {
                        filename: true,
                        content: true,
                        mdxContent: true,
                        mdxFrontmatterDescription: true,
                        headings: true,
                        index: true
                    }
                })
                .then((row) => {
                    if (!row) {
                        return null;
                    }
                    const mapped = Docs.mapDocPage(row);
                    docCache.set(pageEntry.slug, mapped);
                    return mapped;
                })
                .finally(() => {
                    inFlightDocs.delete(pageEntry.slug);
                });
            inFlightDocs.set(pageEntry.slug, pending);
        }

        const doc = await pending;

        if (!doc) {
            return null;
        }

        requestStorage.getStore()?.log.set({ doc: (performance.now() - start).toFixed(2) + "ms" });

        return doc;
    }

    public static async getAllDocContents(): Promise<string[]> {
        if (env.NODE_ENV === "development") {
            await syncChangedDocsFromFilesystem();
        }

        const pages = await prisma.docPage.findMany({
            select: {
                content: true,
                index: true,
                name: true,
                section: {
                    select: {
                        index: true
                    }
                }
            }
        });

        return pages
            .sort((a, b) => {
                if (a.section.index !== b.section.index) {
                    return a.section.index - b.section.index;
                }
                return compareDocPages(a, b);
            })
            .map((page) => page.content);
    }

    public static async getSearchIndex(): Promise<DocSearchIndexEntry[]> {
        if (env.NODE_ENV === "development") {
            scheduleDevSearchSync();
        }

        if (!searchIndexCachePromise) {
            searchIndexCachePromise = prisma.docPage
                .findMany({
                    select: {
                        title: true,
                        description: true,
                        content: true,
                        name: true,
                        slug: true,
                        section: {
                            select: {
                                title: true
                            }
                        }
                    }
                })
                .then((pages) =>
                    pages.map((page) => ({
                        title: page.title,
                        description: page.description,
                        sectionTitle: page.section.title,
                        path: page.slug,
                        filename: page.name,
                        searchText: extractClientSearchText(page.content)
                    }))
                )
                .catch((error) => {
                    searchIndexCachePromise = null;
                    throw error;
                });
        }

        return searchIndexCachePromise;
    }

    private static async getPreparedSearchPages(): Promise<PreparedDocSearchEntry[]> {
        if (env.NODE_ENV === "development") {
            scheduleDevSearchSync();
        }

        if (!preparedSearchPagesCachePromise) {
            preparedSearchPagesCachePromise = Docs.getSearchIndex()
                .then(prepareDocSearchIndex)
                .catch((error) => {
                    preparedSearchPagesCachePromise = null;
                    throw error;
                });
        }

        return preparedSearchPagesCachePromise;
    }

    public static async searchDocs(query: string, limit = 10): Promise<DocSearchResult[]> {
        const normalizedQuery = query.trim().toLowerCase();
        if (!normalizedQuery) {
            return [];
        }

        const cacheKey = `${limit}:${normalizedQuery}`;
        const cached = searchResultsCache.get(cacheKey);
        if (cached) {
            return cached;
        }

        const pages = await Docs.getPreparedSearchPages();
        const results = searchDocsIndex(pages, normalizedQuery, limit);
        searchResultsCache.set(cacheKey, results);
        return results;
    }

    public static async serialize(content: string, options?: { forStorage?: boolean }) {
        const headings = await extractHeadings(content);

        // forStorage is only used when persisting docs for production SSR (see docs-sync).
        // Never flip process.env.NODE_ENV here: concurrent dev requests would compile MDX with
        // production jsx while MDXRemote still uses the development jsx runtime.
        if (options?.forStorage && env.NODE_ENV !== "production") {
            throw new Error("Docs.serialize with forStorage requires NODE_ENV=production");
        }

        return serialize(content, {
            parseFrontmatter: true,
            scope: {
                headings
            },
            mdxOptions: {
                remarkPlugins: [remarkGfm, remarkDreamyPMTabs],
                rehypePlugins: [
                    [
                        rehypePrettyCode,
                        {
                            defaultLang: "tsx",
                            theme: cursorDarkTheme as any
                        } satisfies Options
                    ],
                    rehypeStaticCodeBlocks
                ]
            }
        });
    }

    private static mapDocPage(doc: {
        filename: string;
        content: string;
        mdxContent: string;
        mdxFrontmatterDescription: string | null;
        headings: string;
        index: number;
    }): ValidDocsFile {
        const mdxContent = JSON.parse(doc.mdxContent) as MdxContent;
        const mdxFrontmatterDescription = doc.mdxFrontmatterDescription
            ? (JSON.parse(doc.mdxFrontmatterDescription) as MdxContent)
            : null;
        const headings = JSON.parse(doc.headings) as Heading[];

        return {
            filename: doc.filename,
            content: doc.content,
            mdxContent,
            index: doc.index,
            mdxFrontmatterDescription,
            headings
        };
    }
}

export type { DocSearchIndexEntry, DocSearchResult };

export function filenameToTitle(filename: string) {
    return capitalize(filename.replaceAll("-", " ").replaceAll("/", "").replaceAll("?", ""));
}

export function removeIndex(filename: string) {
    if (Number.isNaN(Number.parseInt(filename[0]))) {
        return filename.split(".")[0];
    }

    return filename
        .slice(filename.indexOf(".") + 1)
        .replaceAll(".mdx", "")
        .replaceAll(".md", "");
}

export function getIndex(filename: string) {
    const num = Number.parseInt(filename.split(".")[0]);
    return Number.isNaN(num) ? -1 : num;
}

export function compareDocPages(
    a: { index: number; name: string },
    b: { index: number; name: string }
) {
    const aIndexed = a.index !== -1;
    const bIndexed = b.index !== -1;

    if (aIndexed && bIndexed && a.index !== b.index) {
        return a.index - b.index;
    }
    if (aIndexed !== bIndexed) {
        return aIndexed ? -1 : 1;
    }
    return a.name.localeCompare(b.name);
}

export function minToMs(minutes: number) {
    return minutes * 60 * 1000;
}

export function hourToMs(hours: number) {
    return hours * 60 * 60 * 1000;
}

export function daysToMs(days: number) {
    return days * 24 * 60 * 60 * 1000;
}

export interface MdxContent
    extends MDXRemoteSerializeResult<Record<string, unknown>, Record<string, unknown>> {}

export interface ISection {
    title: string;
    slugified: string;
    index?: number;
    sections: Page[];
}

interface Page {
    name: string;
    slug: string;
    index?: number;
}

interface LocalPage extends Page {
    index: number;
}

export interface LocalSection {
    index: number;
    slugified: string;
    title: string;
    sections: LocalPage[];
}

export type Sections = LocalSection[];

interface ValidDocsFile {
    filename: string;
    content: string;
    mdxContent: MdxContent;
    mdxFrontmatterDescription: MdxContent | null;
    index: number;
    headings: Heading[];
}

function extractNodeText(node: any): string {
    if (!node) return "";
    if (typeof node.value === "string") return node.value;
    if (Array.isArray(node.children)) {
        return node.children.map(extractNodeText).join("");
    }
    return "";
}

function getHeadings(tree: any) {
    const headings = new Array<Heading>();

    for (const node of tree.children) {
        if (node.type === "heading") {
            const text = extractNodeText(node).trim();
            if (!text) continue;

            if (node.depth === 2) {
                headings.push({
                    depth: node.depth,
                    text,
                    id: slugifyHeading(text),
                    headings: []
                });
            } else if (node.depth === 3) {
                const parent = headings[headings.length - 1];

                if (!parent || parent.depth === 3) {
                    headings.push({
                        depth: node.depth,
                        text,
                        id: slugifyHeading(text),
                        headings: []
                    });
                } else {
                    parent?.headings?.push({
                        depth: node.depth,
                        text,
                        id: slugifyHeading(text)
                    });
                }
            }
        }
    }

    return headings;
}

interface Heading {
    depth: number;
    text: string;
    id: string;
    headings?: Heading[];
}

async function extractHeadings(content: string) {
    const tree = unified().use(remarkParse).parse(removeFrontmatter(content));

    return getHeadings(tree);
}

function removeFrontmatter(content: string) {
    return content.replace(/---[\s\S]*?---/, "");
}

export type { ValidDocsFile };
