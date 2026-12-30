import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { env } from "~/src/.server/env";
import { Logger } from "~/src/.server/logger";
import { filenameToSlug } from "~/src/functions/string";
import { prisma } from "./db";
import {
    Docs,
    type LocalSection,
    type ValidDocsFile,
    compareDocPages,
    filenameToTitle,
    getIndex,
    removeIndex
} from "./docs";

const DOCS_DIR = path.join(process.cwd(), "docs");

// Bump when stored MDX compile format changes to force a database re-sync.
const MDX_STORAGE_VERSION = "mdx-jsx-v3";

const RICH_DESCRIPTION_PATTERN = /[`*_~[\]<>]/;

function needsMdxDescription(description: unknown): description is string {
    return typeof description === "string" && RICH_DESCRIPTION_PATTERN.test(description);
}

function extractSearchText(content: string) {
    const withoutFrontmatter = content.replace(/---[\s\S]*?---/, "");

    return withoutFrontmatter
        .replace(/```[\s\S]*?```/g, " ")
        .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
        .replace(/[#*`<>]/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase();
}

function hashContent(content: string) {
    return createHash("sha256")
        .update(content)
        .update(MDX_STORAGE_VERSION)
        .update(env.NODE_ENV)
        .digest("hex");
}

function diskFolderName(section: LocalSection) {
    return `${section.index}.${section.slugified}`;
}

export function resolveDocFilepath(folder: string, page: string, sections: LocalSection[]) {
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

    const pageIndexPrefix = pageEntry.index !== -1 ? `${pageEntry.index}.` : "";

    return `${diskFolderName(section)}/${pageIndexPrefix}${page}.mdx`;
}

export async function getSectionsFromFilesystem(): Promise<LocalSection[]> {
    let folderNames: string[];
    try {
        folderNames = await fs.readdir(DOCS_DIR);
    } catch (error) {
        Logger.error(`Failed to read docs directory: ${String(error)}`);
        throw error;
    }

    const sections: LocalSection[] = [];

    for (const folderName of folderNames) {
        const folderStat = await fs.stat(path.join(DOCS_DIR, folderName));
        if (!folderStat.isDirectory()) {
            continue;
        }

        const sectionIndex = getIndex(folderName);
        const sectionSlug = filenameToSlug(removeIndex(folderName));
        const sectionTitle = filenameToTitle(removeIndex(folderName));
        const filenames = await fs.readdir(path.join(DOCS_DIR, folderName));

        sections.push({
            title: sectionTitle,
            slugified: sectionSlug,
            index: sectionIndex,
            sections: filenames
                .filter((filename) => filename.endsWith(".mdx") || filename.endsWith(".md"))
                .map((filename) => {
                    const name = filenameToTitle(removeIndex(filename));
                    return {
                        name,
                        slug: `/docs/${sectionSlug}/${filenameToSlug(name)}`,
                        index: getIndex(filename)
                    };
                })
                .sort(compareDocPages)
        });
    }

    return sections.sort((a, b) => a.index - b.index);
}

async function upsertDocSection(sectionIndex: number, sectionTitle: string, sectionSlug: string) {
    const existingBySlug = await prisma.docSection.findUnique({
        where: { slug: sectionSlug }
    });

    const conflictingByIndex = await prisma.docSection.findUnique({
        where: { index: sectionIndex }
    });

    if (conflictingByIndex && conflictingByIndex.slug !== sectionSlug) {
        // Temporarily move the conflicting section's index out of the way so reordering sections never violates @unique(index).
        await prisma.docSection.update({
            where: { id: conflictingByIndex.id },
            data: { index: -(conflictingByIndex.id + 1000) }
        });
    }

    if (existingBySlug) {
        return prisma.docSection.update({
            where: { id: existingBySlug.id },
            data: {
                index: sectionIndex,
                title: sectionTitle,
                slug: sectionSlug
            }
        });
    }

    return prisma.docSection.create({
        data: {
            index: sectionIndex,
            title: sectionTitle,
            slug: sectionSlug
        }
    });
}

async function upsertDocPage(filepath: string, content: string) {
    const [folderName, filename] = filepath.split("/");

    const sectionIndex = getIndex(folderName);
    const sectionSlug = filenameToSlug(removeIndex(folderName));
    const sectionTitle = filenameToTitle(removeIndex(folderName));

    const section = await upsertDocSection(sectionIndex, sectionTitle, sectionSlug);

    const mdxContent =
        env.NODE_ENV === "development"
            ? await Docs.serialize(content)
            : await Docs.serialize(content, { forStorage: true });

    const mdxFrontmatterDescription = needsMdxDescription(mdxContent.frontmatter.description)
        ? env.NODE_ENV === "development"
            ? await Docs.serialize(mdxContent.frontmatter.description)
            : await Docs.serialize(mdxContent.frontmatter.description, { forStorage: true })
        : null;

    const pageIndex = getIndex(filename);
    const pageFilename = removeIndex(filename);
    const pageName = filenameToTitle(pageFilename);
    const pageTitle =
        typeof mdxContent.frontmatter.title === "string"
            ? mdxContent.frontmatter.title
            : pageName;
    const pageDescription =
        typeof mdxContent.frontmatter.description === "string"
            ? mdxContent.frontmatter.description
            : null;
    const headings = (mdxContent.scope.headings ?? []) as ValidDocsFile["headings"];
    const pageSlug = `/docs/${sectionSlug}/${filenameToSlug(pageName)}`;
    const contentHash = hashContent(content);

    const pageData = {
        sectionId: section.id,
        index: pageIndex,
        filename: pageFilename,
        name: pageName,
        title: pageTitle,
        description: pageDescription,
        slug: pageSlug,
        filepath,
        content,
        mdxContent: JSON.stringify(mdxContent),
        mdxFrontmatterDescription: mdxFrontmatterDescription
            ? JSON.stringify(mdxFrontmatterDescription)
            : null,
        headings: JSON.stringify(headings),
        searchText: extractSearchText(content),
        contentHash
    };

    const existingByFilepath = await prisma.docPage.findUnique({
        where: { filepath }
    });
    const existingBySlug = existingByFilepath
        ? null
        : await prisma.docPage.findUnique({
              where: { slug: pageSlug }
          });
    const existingBySectionFilename =
        existingByFilepath || existingBySlug
            ? null
            : await prisma.docPage.findUnique({
                  where: {
                      sectionId_filename: {
                          sectionId: section.id,
                          filename: pageFilename
                      }
                  }
              });

    const existing = existingByFilepath ?? existingBySlug ?? existingBySectionFilename;

    if (existing) {
        await prisma.docPage.update({
            where: { id: existing.id },
            data: pageData
        });
    } else {
        await prisma.docPage.create({
            data: pageData
        });
    }

    return {
        filename: pageFilename,
        content,
        mdxContent,
        index: pageIndex,
        mdxFrontmatterDescription,
        headings
    } satisfies ValidDocsFile;
}

export async function syncDocFromFilesystem(filepath: string): Promise<ValidDocsFile | null> {
    const fullPath = path.join(DOCS_DIR, filepath);

    let content: string;
    try {
        content = await fs.readFile(fullPath, "utf-8");
    } catch {
        return null;
    }

    return upsertDocPage(filepath, content);
}

export async function syncChangedDocsFromFilesystem() {
    let folderNames: string[];
    try {
        folderNames = await fs.readdir(DOCS_DIR);
    } catch (error) {
        Logger.error(`Failed to read docs directory: ${String(error)}`);
        throw error;
    }

    const existingHashes = new Map(
        (
            await prisma.docPage.findMany({
                select: { filepath: true, contentHash: true }
            })
        ).map((page) => [page.filepath, page.contentHash])
    );

    let changed = false;

    for (const folderName of folderNames) {
        const folderStat = await fs.stat(path.join(DOCS_DIR, folderName));
        if (!folderStat.isDirectory()) {
            continue;
        }

        const filenames = await fs.readdir(path.join(DOCS_DIR, folderName));

        for (const filename of filenames) {
            if (!filename.endsWith(".mdx") && !filename.endsWith(".md")) {
                continue;
            }

            const filepath = `${folderName}/${filename}`;
            const content = await fs.readFile(path.join(DOCS_DIR, filepath), "utf-8");
            const contentHash = hashContent(content);

            if (existingHashes.get(filepath) === contentHash) {
                continue;
            }

            await upsertDocPage(filepath, content);
            changed = true;
        }
    }

    if (changed) {
        Docs.clearCache();
    }
}

export async function syncDocsFromFilesystem() {
    const start = performance.now();

    let folderNames: string[];
    try {
        folderNames = await fs.readdir(DOCS_DIR);
    } catch (error) {
        Logger.error(`Failed to read docs directory: ${String(error)}`);
        throw error;
    }

    const existingHashes = new Map(
        (
            await prisma.docPage.findMany({
                select: { filepath: true, contentHash: true }
            })
        ).map((page) => [page.filepath, page.contentHash])
    );

    const syncedFilepaths = new Set<string>();
    let updatedCount = 0;

    for (const folderName of folderNames) {
        const folderStat = await fs.stat(path.join(DOCS_DIR, folderName));
        if (!folderStat.isDirectory()) {
            continue;
        }

        const filenames = await fs.readdir(path.join(DOCS_DIR, folderName));

        for (const filename of filenames) {
            if (!filename.endsWith(".mdx") && !filename.endsWith(".md")) {
                continue;
            }

            const filepath = `${folderName}/${filename}`;
            const content = await fs.readFile(path.join(DOCS_DIR, filepath), "utf-8");
            const contentHash = hashContent(content);

            if (existingHashes.get(filepath) === contentHash) {
                syncedFilepaths.add(filepath);
                continue;
            }

            await upsertDocPage(filepath, content);
            syncedFilepaths.add(filepath);
            updatedCount++;
        }
    }

    const stalePages = await prisma.docPage.findMany({
        where: {
            filepath: {
                notIn: [...syncedFilepaths]
            }
        },
        select: { id: true }
    });

    if (stalePages.length > 0) {
        await prisma.docPage.deleteMany({
            where: {
                id: {
                    in: stalePages.map((page) => page.id)
                }
            }
        });
    }

    const staleSections = await prisma.docSection.findMany({
        include: {
            _count: {
                select: { pages: true }
            }
        }
    });

    const emptySectionIds = staleSections
        .filter((section) => section._count.pages === 0)
        .map((section) => section.id);

    if (emptySectionIds.length > 0) {
        await prisma.docSection.deleteMany({
            where: {
                id: {
                    in: emptySectionIds
                }
            }
        });
    }

    Docs.clearCache();

    const duration = (performance.now() - start).toFixed(0);
    Logger.success(
        `Docs synced to database (${syncedFilepaths.size} pages, ${updatedCount} updated, ${duration}ms)`
    );
}
