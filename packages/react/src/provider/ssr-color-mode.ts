import type { ColorMode } from "@/provider";

export const DREAMY_COLOR_MODE_COOKIE_KEY = "dreamy-ui-color-mode";

export function getColorModeHTMLProps(ssrColorMode: ColorMode | undefined | null = "light") {
    return {
        style: {
            colorScheme: ssrColorMode || undefined
        },
        "data-theme": ssrColorMode || undefined
    } satisfies React.HTMLProps<HTMLHtmlElement> & {
        "data-theme"?: string | undefined;
    };
}

export function getSSRColorMode(
    cookiesOrRequest: string | Request | undefined,
    cookieKey: string = DREAMY_COLOR_MODE_COOKIE_KEY
): ColorMode | undefined {
    if (typeof cookiesOrRequest === "undefined") {
        return undefined;
    }

    const colorModeCookie = getCookie(cookieKey, cookiesOrRequest);

    if (!colorModeCookie) {
        return undefined;
    }

    if (colorModeCookie === "light" || colorModeCookie === "dark") {
        return colorModeCookie;
    }

    console.warn(
        `Invalid color mode cookie value provided in getSSRColorMode(): ${colorModeCookie}`
    );

    return undefined;
}

function getCookie(cname: string, requestOrCookie: Request | string) {
    const cookies =
        typeof requestOrCookie === "string"
            ? requestOrCookie
            : requestOrCookie.headers.get("Cookie") || "";
    const encodedName = `${encodeURIComponent(cname)}=`;
    const ca = cookies.split(";");
    for (let i = 0; i < ca.length; i++) {
        const c = ca[i].trim();
        if (c.startsWith(encodedName)) {
            const rawValue = c.slice(encodedName.length);
            try {
                return decodeURIComponent(rawValue);
            } catch {
                return "";
            }
        }
    }
    return "";
}
