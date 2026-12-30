import { readFile } from "node:fs/promises";
import { ToastProvider } from "@/ui";
import { DreamyProvider } from "@dreamy-ui/react";
import { getColorModeHTMLProps, getSSRColorMode } from "@dreamy-ui/react/rsc";
import { Links, Meta, Outlet, Scripts, ScrollRestoration, useRouteLoaderData } from "react-router";
import type { Route } from "./+types/root";
import "./index.css";
import "./fonts";
import domMax from "./features";
import {
    markdownNegotiationMiddleware,
    prefetchCacheControlHeaderMiddleware,
    redirectsMiddleware,
    requestMiddleware,
    timingsMiddleware
} from "./src/.server/middlewares";
import { getServerCookie } from "./src/functions/cookies";
import { resolveSiteOrigin } from "./src/functions/seo";
import {
    THEME_CUSTOMIZER_COOKIE,
    buildRuntimeThemeCss,
    parseThemeCustomizerCookie
} from "./src/theme/presets";
import GlobalContextProvider from "./src/ui/global/GlobalContext";
import AppLayout from "./src/ui/global/Layout";
import { ThemeCustomizerProvider } from "./src/ui/global/ThemeCustomizerContext";

export const middleware = [
    redirectsMiddleware,
    requestMiddleware,
    timingsMiddleware,
    prefetchCacheControlHeaderMiddleware,
    markdownNegotiationMiddleware
];

export function links() {
    return [
        {
            rel: "icon",
            href: "/favicon.svg",
            type: "image/svg+xml"
        },
        {
            rel: "icon",
            href: "/favicon-48x48.png",
            type: "image/png",
            sizes: "48x48"
        },
        {
            rel: "icon",
            href: "/favicon-32x32.png",
            type: "image/png",
            sizes: "32x32"
        },
        {
            rel: "icon",
            href: "/favicon-16x16.png",
            type: "image/png",
            sizes: "16x16"
        },
        {
            rel: "icon",
            href: "/favicon.ico?v=3",
            sizes: "any"
        },
        {
            rel: "shortcut icon",
            href: "/favicon.ico?v=3"
        },
        {
            rel: "apple-touch-icon",
            href: "/apple-touch-icon.png",
            sizes: "180x180"
        },
        {
            rel: "manifest",
            href: "/site.webmanifest"
        },
        {
            rel: "preconnect",
            href: "https://fonts.gstatic.com",
            crossOrigin: "anonymous"
        },
        {
            rel: "preload",
            href: "https://fonts.gstatic.com/s/manrope/v15/xn7gYHE41ni1AdIRggexSg.woff2",
            as: "font",
            type: "font/woff2",
            crossOrigin: "anonymous"
        },
        {
            rel: "preload",
            href: "/Geist[wght].ttf",
            as: "font",
            type: "font/ttf",
            crossOrigin: "anonymous"
        }
    ];
}

export async function loader({ request }: Route.LoaderArgs) {
    const customTheme = parseThemeCustomizerCookie(
        getServerCookie(THEME_CUSTOMIZER_COOKIE, request)
    );
    const packageJson = await readFile("package.json", "utf-8");
    const version = (JSON.parse(packageJson) as { version?: string }).version || "3";

    return {
        colorMode: getSSRColorMode(request),
        isMac: getServerCookie("isMac", request) === "true",
        pm: getServerCookie("pm", request),
        dismissedBannerSlug: getServerCookie("dismissed_blog_banner", request) || null,
        customTheme,
        initialThemeCss: buildRuntimeThemeCss(customTheme),
        origin: resolveSiteOrigin(request),
        version
    };
}

export function shouldRevalidate() {
    return false;
}

const motionFeatures = domMax;

export function Layout({ children }: { children: React.ReactNode }) {
    const { colorMode, initialThemeCss } =
        useRouteLoaderData<Route.ComponentProps["loaderData"]>("root") ?? {};

    return (
        <html
            lang="en"
            suppressContentEditableWarning
            suppressHydrationWarning
            {...getColorModeHTMLProps(colorMode)}
        >
            <head>
                <meta charSet="utf-8" />
                <meta
                    content="width=device-width, initial-scale=1"
                    name="viewport"
                />
                {/* Discord uses the first theme-color tag as the embed's left border color */}
                <meta
                    content="#74a6f8"
                    name="theme-color"
                />
                <meta
                    content="Dreamy UI, CSS-in-JS, React, Component Library, UI Framework, UI Components, UI Library, Component library for React, Accessible, Performant, Next-gen DX, CSS-in-JS component library for React"
                    property="keywords"
                />
                <Meta />
                <Links />
                <style
                    dangerouslySetInnerHTML={{ __html: initialThemeCss ?? "" }}
                    id="dreamy-runtime-theme"
                    suppressHydrationWarning
                />
            </head>
            <body>
                <DreamyProvider
                    colorMode={colorMode}
                    motionFeatures={motionFeatures}
                    motionStrict
                    useUserPreferenceColorMode
                >
                    <ToastProvider>
                        <GlobalContextProvider>
                            <ThemeCustomizerProvider>
                                <AppLayout>{children}</AppLayout>
                            </ThemeCustomizerProvider>
                        </GlobalContextProvider>
                    </ToastProvider>
                </DreamyProvider>
                <ScrollRestoration />
                <Scripts />
            </body>
        </html>
    );
}

export default Outlet;
