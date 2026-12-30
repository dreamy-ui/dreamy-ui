import { readFile } from "node:fs/promises";
import { createRequestLogger } from "evlog";
import { type MiddlewareFunction, createContext, redirect } from "react-router";
import redirects from "~/redirects";
import { getTimings, log, requestStorage } from "~/src/.server/als";
import { resolveSiteOrigin } from "~/src/functions/seo";
import { Docs, type Sections } from "./docs";
import {
    buildComponentsIndexMarkdown,
    buildHomeMarkdown,
    markdownResponse,
    wantsMarkdown
} from "./markdown";

const redirectMap = new Map<string, string>();

for (const entry of redirects) {
    const paths = Array.isArray(entry.path) ? entry.path : [entry.path];

    for (const path of paths) {
        redirectMap.set(path, entry.redirect);
    }
}

function normalizePathname(pathname: string) {
    if (pathname.length > 1 && pathname.endsWith("/")) {
        return pathname.slice(0, -1);
    }

    return pathname;
}

export const redirectsMiddleware: MiddlewareFunction = async ({ url }, next) => {
    const pathname = normalizePathname(url.pathname);
    const destination = redirectMap.get(pathname);

    if (destination) {
        throw redirect(destination);
    }

    return next();
};

export const requestMiddleware: MiddlewareFunction = async ({ context, request }, next) => {
    const start = performance.now();

    const log = createRequestLogger({
        method: request.method,
        path: new URL(request.url).pathname
    });
    log.set({ type: request.headers.get("sec-fetch-dest") === "document" ? "document" : "data" });

    const response = (await requestStorage.run(
        {
            timings: new Map(),
            request,
            context,
            log
        },
        next
    )) as Response;

    const end = performance.now();
    response.headers.set("X-Response-Time", (end - start).toFixed(2) + "ms");

    log.emit();

    return response;
};

export const timingsMiddleware: MiddlewareFunction = async (_, next) => {
    const response = (await next()) as Response;
    const timings = getTimings();

    let serverTiming = "";

    let index = 0;
    for (const [key, value] of timings.entries()) {
        serverTiming += `${key};dur=${value.toFixed(2)}${index < timings.size - 1 ? ", " : ""}`;
        index++;
    }

    if (serverTiming) {
        response.headers.append("Server-Timing", serverTiming);
    }

    return response;
};

export const prefetchCacheControlHeaderMiddleware: MiddlewareFunction = async (
    { request },
    next
) => {
    const response = (await next()) as Response;

    if (
        request.headers.get("sec-purpose") === "prefetch" &&
        !response.headers.has("Cache-Control")
    ) {
        response.headers.set("Cache-Control", "private, max-age=10");
    }

    return response;
};

export const sectionsContext = createContext<Sections | null>(null);

export const sectionsMiddleware: MiddlewareFunction = async ({ context }, _next) => {
    const start = performance.now();
    const sections = await Docs.getSections();
    const duration = performance.now() - start;
    getTimings().set("sections", duration);
    log().set({ sections: duration.toFixed(2) + "ms" });
    context.set(sectionsContext, sections);
};

const DOC_PAGE_PATTERN = /^\/docs\/([^/]+)\/([^/]+)$/;

export const markdownNegotiationMiddleware: MiddlewareFunction = async (
    { request, url },
    next
) => {
    const method = request.method.toUpperCase();
    if (method !== "GET" && method !== "HEAD") {
        return next();
    }

    if (!wantsMarkdown(request)) {
        return next();
    }

    const pathname = normalizePathname(url.pathname);
    const origin = resolveSiteOrigin(request);

    let response: Response | null = null;

    if (pathname === "/") {
        const [sections, packageJson] = await Promise.all([
            Docs.getSections(),
            readFile("package.json", "utf-8")
        ]);
        const version = JSON.parse(packageJson).version || "3";
        response = markdownResponse(buildHomeMarkdown(version, sections, origin));
    } else if (pathname === "/docs/components") {
        response = markdownResponse(buildComponentsIndexMarkdown(origin));
    } else {
        const match = DOC_PAGE_PATTERN.exec(pathname);
        if (match && !match[2].endsWith(".mdx") && !match[2].endsWith(".data")) {
            const [, rawSection, rawPage] = match;
            const section = decodeURIComponent(rawSection);
            const page = decodeURIComponent(rawPage);

            const startSections = performance.now();
            const sections = await Docs.getSections();
            getTimings().set("sections", performance.now() - startSections);

            const startDoc = performance.now();
            const doc = await Docs.getDoc(section, page, sections).catch((e) => {
                console.error(e);
                return null;
            });
            getTimings().set("doc", performance.now() - startDoc);

            if (doc?.content) {
                response = markdownResponse(doc.content);
            }
        }
    }

    if (!response) {
        return next();
    }

    if (method === "HEAD") {
        return new Response(null, {
            status: response.status,
            headers: response.headers
        });
    }

    return response;
};
