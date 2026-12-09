import { createError } from "evlog";
import { Docs } from "~/src/.server/docs";
import { sectionsContext } from "~/src/.server/middlewares";
import { getCachedOgImageResponse } from "~/src/.server/og-cache";
import { generateDocsOgImage } from "~/src/.server/og-image";
import type { Route } from "./+types/docs.$section.$page.og-image";

export async function loader({ params, context }: Route.LoaderArgs) {
    const section = params.section as string;
    const page = params.page as string;

    const sections = context.get(sectionsContext);
    if (!sections) {
        throw createError({
            message: "Sections not found",
            cause: new Error("Sections not found")
        });
    }

    const doc = await Docs.getDoc(section, page, sections).catch(() => null);
    if (!doc) {
        throw new Response(null, {
            status: 404
        });
    }

    const matchedSection = sections.find(
        (item) => item.slugified.toLowerCase() === section.toLowerCase()
    );

    const frontmatter = doc.mdxContent.frontmatter;
    const title = typeof frontmatter.title === "string" ? frontmatter.title : page;
    const description =
        typeof frontmatter.description === "string" ? frontmatter.description : null;
    const isServerComponent =
        typeof frontmatter.isServerComponent === "boolean"
            ? frontmatter.isServerComponent
            : undefined;

    return getCachedOgImageResponse(`docs:${section}:${page}`, () =>
        generateDocsOgImage({
            title,
            description,
            section,
            sectionTitle: matchedSection?.title,
            page,
            isServerComponent
        })
    );
}
