import { remember } from "@epic-web/remember";
import { PostHog } from "posthog-node";

const DEFAULT_EU_HOST = "https://eu.i.posthog.com";
const MISSING_TOKEN_MESSAGE =
    "VITE_PUBLIC_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once VITE_PUBLIC_POSTHOG_PROJECT_TOKEN is configured";

let warnedMissingToken = false;

export function getPostHogClient(): PostHog | null {
    const token = process.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
    if (!token) {
        if (process.env.NODE_ENV !== "production" && !warnedMissingToken) {
            warnedMissingToken = true;
            console.warn(MISSING_TOKEN_MESSAGE);
        }
        return null;
    }

    const host = process.env.VITE_PUBLIC_POSTHOG_HOST?.trim() || DEFAULT_EU_HOST;

    return remember("posthog-node-client", () => {
        return new PostHog(token, {
            host,
            enableExceptionAutocapture: true
        });
    });
}

function getRequestCorrelation(request?: Request): {
    distinctId: string;
    sessionId?: string;
    hasClientDistinctId: boolean;
} {
    const headerDistinctId = request?.headers.get("x-posthog-distinct-id")?.trim();
    const headerSessionId = request?.headers.get("x-posthog-session-id")?.trim();

    if (headerDistinctId) {
        return {
            distinctId: headerDistinctId,
            sessionId: headerSessionId || undefined,
            hasClientDistinctId: true
        };
    }

    return {
        distinctId: "anonymous_server",
        sessionId: headerSessionId || undefined,
        hasClientDistinctId: false
    };
}

export function captureServerEvent(
    request: Request | undefined,
    event: string,
    properties?: Record<string, unknown>
): void {
    try {
        const client = getPostHogClient();
        if (!client) return;

        const { distinctId, sessionId, hasClientDistinctId } = getRequestCorrelation(request);

        client.capture({
            distinctId,
            event,
            properties: {
                ...properties,
                ...(sessionId ? { $session_id: sessionId } : {})
            },
            ...(hasClientDistinctId
                ? {}
                : {
                      options: {
                          process_person_profile: false
                      }
                  })
        });
    } catch {
        // Never let analytics errors affect server responses.
    }
}

export function captureServerException(
    error: unknown,
    request?: Request,
    properties?: Record<string, unknown>
): void {
    try {
        const client = getPostHogClient();
        if (!client) return;

        const { distinctId, sessionId, hasClientDistinctId } = getRequestCorrelation(request);

        client.captureException(error, {
            distinctId,
            properties: {
                ...properties,
                ...(sessionId ? { $session_id: sessionId } : {})
            },
            ...(hasClientDistinctId
                ? {}
                : {
                      options: {
                          process_person_profile: false
                      }
                  })
        });
    } catch {
        // Never let analytics errors affect server responses.
    }
}

export async function shutdownPostHog(timeoutMs = 2000): Promise<void> {
    try {
        const client = getPostHogClient();
        if (!client) return;

        await Promise.race([
            client.shutdown(),
            new Promise<void>((resolve) => {
                setTimeout(resolve, timeoutMs);
            })
        ]);
    } catch {
        // Keep shutdown resilient even if PostHog flush fails.
    }
}
