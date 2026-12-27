import { resolveSiteOrigin } from "~/src/functions/seo";
import type { Route } from "./+types/robots[.txt]";

export async function loader({ request }: Route.LoaderArgs) {
    const origin = resolveSiteOrigin(request).replace(/\/$/, "");
    const body = [
        "User-agent: *",
        "Allow: /",
        "Disallow: /testing",
        "Disallow: /api/",
        "",
        `Sitemap: ${origin}/sitemap.xml`
    ].join("\n");

    return new Response(body, {
        headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "public, max-age=86400"
        }
    });
}
