import type { MetaFunction } from "react-router";
import { CACHE_DURATION, CacheHeaders } from "~/src/.server/cache";
import { buildSeoMeta, getOriginFromMatches } from "~/src/functions/seo";
import ComponentsIndexPage from "~/src/ui/pages/components/ComponentsIndexPage";
import { TOTAL_COMPONENTS } from "~/src/ui/pages/components/catalog";
import type { Route } from "./+types/docs.components._index";

export function headers() {
    return CacheHeaders.cache(CACHE_DURATION.DEFAULT);
}

export function meta({ matches }: Route.MetaArgs) {
    return buildSeoMeta({
        title: "Components - Dreamy UI",
        description: `Browse all ${TOTAL_COMPONENTS} accessible, motion-ready Dreamy UI components organized by category with quick visual previews.`,
        ogImagePath: "/og-image",
        ogImageAlt: "Dreamy UI Components",
        pathname: "/docs/components",
        origin: getOriginFromMatches(matches)
    }) satisfies ReturnType<MetaFunction>;
}

export default function DocsComponentsIndexRoute() {
    return <ComponentsIndexPage />;
}
