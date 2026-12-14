import type { MetaDescriptor } from "react-router";

export const OG_IMAGE_WIDTH = "1200";
export const OG_IMAGE_HEIGHT = "630";
export const DEFAULT_SITE_ORIGIN = "https://dreamy-ui.com";

export function resolveSiteOrigin(request: Request): string {
    const url = new URL(request.url);
    const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
    const forwardedProto =
        request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || "https";

    if (
        forwardedHost &&
        !forwardedHost.startsWith("localhost") &&
        !forwardedHost.startsWith("127.0.0.1")
    ) {
        return `${forwardedProto}://${forwardedHost}`;
    }

    if (process.env.NODE_ENV === "production") {
        return DEFAULT_SITE_ORIGIN;
    }

    if (url.hostname !== "localhost" && url.hostname !== "127.0.0.1") {
        const proto =
            request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
            url.protocol.replace(":", "");
        return `${proto}://${url.host}`;
    }

    return url.origin;
}

export function getOriginFromMatches(
    matches?: ReadonlyArray<{ id?: string; loaderData?: unknown; data?: unknown } | undefined>
): string {
    const rootMatch = matches?.find((match) => match?.id === "root");
    const rootData = (rootMatch?.loaderData ?? rootMatch?.data) as { origin?: string } | undefined;

    return rootData?.origin || DEFAULT_SITE_ORIGIN;
}

export interface BuildSeoMetaOptions {
    title: string;
    description?: string;
    ogImagePath?: string;
    ogImageAlt?: string;
    pathname?: string;
    origin?: string;
    ogTitle?: string;
    twitterDescription?: string;
}

export function buildSeoMeta({
    title,
    description,
    ogImagePath = "/og-image",
    ogImageAlt,
    pathname,
    origin = DEFAULT_SITE_ORIGIN,
    ogTitle,
    twitterDescription
}: BuildSeoMetaOptions): MetaDescriptor[] {
    const cleanOrigin = origin.replace(/\/$/, "");
    const normalizedImagePath = ogImagePath.startsWith("http")
        ? ogImagePath
        : `${cleanOrigin}${ogImagePath.startsWith("/") ? ogImagePath : `/${ogImagePath}`}`;
    const resolvedOgTitle = ogTitle ?? title;
    const resolvedAlt = ogImageAlt ?? resolvedOgTitle;
    const resolvedTwitterDesc = twitterDescription ?? description;

    const descriptors: MetaDescriptor[] = [
        { title },
        { property: "og:type", content: "website" },
        { property: "og:site_name", content: "Dreamy UI" },
        { property: "og:title", content: resolvedOgTitle },
        { property: "og:image", content: normalizedImagePath },
        { property: "og:image:width", content: OG_IMAGE_WIDTH },
        { property: "og:image:height", content: OG_IMAGE_HEIGHT },
        { property: "og:image:type", content: "image/png" },
        { property: "og:image:alt", content: resolvedAlt },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: resolvedOgTitle },
        { name: "twitter:image", content: normalizedImagePath },
        { name: "twitter:image:alt", content: resolvedAlt },
        { name: "twitter:image:width", content: OG_IMAGE_WIDTH },
        { name: "twitter:image:height", content: OG_IMAGE_HEIGHT }
    ];

    if (description) {
        descriptors.push({ name: "description", content: description });
        descriptors.push({ property: "og:description", content: description });
    }

    if (resolvedTwitterDesc) {
        descriptors.push({ name: "twitter:description", content: resolvedTwitterDesc });
    }

    if (pathname) {
        const canonicalUrl = `${cleanOrigin}${pathname.startsWith("/") ? pathname : `/${pathname}`}`;
        descriptors.push({ property: "og:url", content: canonicalUrl });
    }

    return descriptors;
}
