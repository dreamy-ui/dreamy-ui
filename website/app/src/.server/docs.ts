import { matchSorter } from "match-sorter";
import type { MDXRemoteSerializeResult } from "next-mdx-remote";
import { serialize } from "next-mdx-remote/serialize";
import rehypePrettyCode, { type Options } from "rehype-pretty-code";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { log } from "~/src/.server/als";
import { prisma } from "~/src/.server/db";
import {
    getSectionsFromFilesystem,
    resolveDocFilepath,
    syncChangedDocsFromFilesystem,
    syncDocFromFilesystem
} from "~/src/.server/docs-sync";
import { env } from "~/src/.server/env";
import { capitalize, filenameToSlug } from "~/src/functions/string";
import { createHId } from "~/src/ui/docs/MDXContent";
import { remarkDreamyPMTabs } from "./remark-tabs";
import { cursorDarkTheme } from "./theme";

export class Docs {
    public static async getSections(): Promise<LocalSection[]> {
        if (env.NODE_ENV === "development") {
            return getSectionsFromFilesystem();
        }

        const sections = await prisma.docSection.findMany({
            include: {
                pages: {
                    orderBy: [{ index: "asc" }, { name: "asc" }]
                }
            },
            orderBy: { index: "asc" }
        });

        return sections.map((section) => ({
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
        }));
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

            log().set({ doc: (performance.now() - start).toFixed(2) + "ms" });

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

        const doc = await prisma.docPage.findUnique({
            where: {
                slug: pageEntry.slug
            },
            include: {
                section: true
            }
        });

        if (!doc) {
            return null;
        }

        log().set({ doc: (performance.now() - start).toFixed(2) + "ms" });

        return Docs.mapDocPage(doc);
    }

    public static async searchDocs(query: string, limit = 10): Promise<DocSearchResult[]> {
        const trimmedQuery = query.trim();
        if (!trimmedQuery) {
            return [];
        }

        if (env.NODE_ENV === "development") {
            await syncChangedDocsFromFilesystem();
        }

        const pages = await prisma.docPage.findMany({
            include: {
                section: true
            }
        });

        const ranked = matchSorter(pages, trimmedQuery, {
            keys: [
                { key: "title", threshold: matchSorter.rankings.CONTAINS },
                { key: "description", threshold: matchSorter.rankings.CONTAINS },
                { key: "searchText", threshold: matchSorter.rankings.CONTAINS },
                { key: "name", threshold: matchSorter.rankings.CONTAINS }
            ]
        }).slice(0, limit);

        return ranked.map((page) => ({
            title: page.title,
            description: page.description,
            sectionTitle: page.section.title,
            path: page.slug,
            filename: page.name
        }));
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
                    ]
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

export interface DocSearchResult {
    title: string;
    description: string | null;
    sectionTitle: string;
    path: string;
    filename: string;
}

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
                    id: createHId(text) as string,
                    headings: []
                });
            } else if (node.depth === 3) {
                const parent = headings[headings.length - 1];

                if (!parent || parent.depth === 3) {
                    headings.push({
                        depth: node.depth,
                        text,
                        id: createHId(text) as string,
                        headings: []
                    });
                } else {
                    parent?.headings?.push({
                        depth: node.depth,
                        text,
                        id: createHId(text) as string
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
