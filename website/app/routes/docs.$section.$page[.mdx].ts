import { createError } from "evlog";
import { getTimings } from "~/src/.server/als";
import { Docs } from "~/src/.server/docs";
import { sectionsContext } from "~/src/.server/middlewares";
import { captureServerEvent } from "~/src/.server/posthog";
import type { Route } from "./+types/docs.$section.$page[.mdx]";

export async function loader({ params, context, request }: Route.LoaderArgs) {
    const section = params.section as string;
    const page = params.page as string;

    const sections = context.get(sectionsContext);
    if (!sections) {
        throw createError({
            message: "Sections not found",
            cause: new Error("Sections not found")
        });
    }

    const start = performance.now();
    const doc = await Docs.getDoc(section, page, sections).catch((e) => {
        console.error(e);
        return null;
    });
    const end = performance.now();
    getTimings().set("doc", end - start);

    if (!doc || !doc.content) {
        throw new Response(null, {
            status: 404,
            statusText: "Page Not Found"
        });
    }

    captureServerEvent(request, "doc_markdown_fetched", {
        section,
        page
    });

    return new Response(doc.content, {
        headers: {
            "Content-Type": "text/markdown; charset=utf-8"
        }
    });
}
