export interface SetClientCookieOptions {
    path?: string;
    expires?: number;
    sameSite?: "strict" | "lax" | "none";
    secure?: boolean;
}

function getDefaultSecure(sameSite: "strict" | "lax" | "none") {
    if (sameSite === "none") {
        return true;
    }

    return typeof globalThis.location !== "undefined" && globalThis.location.protocol === "https:";
}

function buildCookieString(
    name: string,
    value: string,
    path: string,
    sameSite: "strict" | "lax" | "none",
    secure: boolean,
    expires?: number
) {
    let cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; path=${path}; SameSite=${sameSite}`;

    if (secure) {
        cookie += "; Secure";
    }

    if (expires !== undefined) {
        cookie += `; expires=${new Date(expires).toUTCString()}`;
    }

    return cookie;
}

export function setClientCookie(name: string, value: string, options: SetClientCookieOptions = {}) {
    const path = options.path ?? "/";
    const sameSite = options.sameSite ?? "lax";
    const secure = options.secure ?? getDefaultSecure(sameSite);

    if (typeof cookieStore !== "undefined") {
        return cookieStore
            .set({
                name: encodeURIComponent(name),
                value: encodeURIComponent(value),
                path,
                sameSite,
                expires: options.expires
            })
            .catch(() => {
                if (typeof document !== "undefined") {
                    document.cookie = buildCookieString(
                        name,
                        value,
                        path,
                        sameSite,
                        secure,
                        options.expires
                    );
                }
            });
    }

    if (typeof document !== "undefined") {
        document.cookie = buildCookieString(name, value, path, sameSite, secure, options.expires);
    }
}
