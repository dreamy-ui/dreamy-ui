import { StrictMode, startTransition } from "react";
import { hydrateRoot } from "react-dom/client";
import { HydratedRouter } from "react-router/dom";
import posthog from "posthog-js";
import { PostHogErrorBoundary, PostHogProvider } from "@posthog/react";

// Read the token without a fallback: when it is missing, PostHog stays uninitialized and the app still runs.
const posthogToken = import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
const posthogHost = import.meta.env.VITE_PUBLIC_POSTHOG_HOST?.trim();

if (posthogToken) {
    posthog.init(posthogToken, {
        api_host: posthogHost || undefined,
        ui_host: posthogHost?.includes("eu.") ? "https://eu.posthog.com" : undefined,
        defaults: "2026-08-30",
        tracing_headers: [window.location.hostname, "localhost"]
    });
} else if (import.meta.env.DEV) {
    console.error(
        "VITE_PUBLIC_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once VITE_PUBLIC_POSTHOG_PROJECT_TOKEN is configured"
    );
}

const app = (
    <StrictMode>
        <HydratedRouter />
    </StrictMode>
);

startTransition(() => {
    hydrateRoot(
        document,
        posthogToken ? (
            <PostHogProvider client={posthog}>
                <PostHogErrorBoundary>{app}</PostHogErrorBoundary>
            </PostHogProvider>
        ) : (
            app
        )
    );
});
