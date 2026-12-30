import * as build from "virtual:react-router/server-build";
import { serveStatic } from "@hono/bun";
import { initLogger } from "evlog";
import { Hono } from "hono";
import { compress } from "hono/compress";
import { createRequestHandler } from "react-router";
import { clearCache } from "~/src/.server/cache";
import { Docs } from "~/src/.server/docs";
import { syncDocsFromFilesystem } from "~/src/.server/docs-sync";
import { shutdownPostHog } from "~/src/.server/posthog";

initLogger({
    env: {
        service: "app",
        environment: process.env.NODE_ENV ?? "production"
    }
});

await syncDocsFromFilesystem();
await clearCache();
await Promise.all([Docs.getSections(), Docs.getSearchIndex()]);

const PORT = Number.parseInt(process.env.PORT || "3000", 10);

const app = new Hono();

app.use("*", compress());

console.log("Starting production server");
app.use(
    "/assets/*",
    serveStatic({
        root: "./build/client",
        onFound: (_path, c) => {
            c.header("Cache-Control", "public, max-age=31536000, immutable");
        }
    })
);
app.use(
    "*",
    serveStatic({
        root: "./build/client",
        onFound: (_path, c) => {
            c.header("Cache-Control", "public, max-age=3600");
        }
    })
);

const handleRequest = createRequestHandler(build, process.env.NODE_ENV ?? "production");

app.all("*", (c) => handleRequest(c.req.raw));

const server = Bun.serve({
    port: PORT,
    fetch: app.fetch
});

console.log(`Server is running on http://localhost:${server.port}`);

let isShuttingDown = false;

(["SIGINT", "SIGTERM"] as const).forEach((signal) => {
    process.on(signal, () => {
        if (isShuttingDown) return;
        isShuttingDown = true;
        void Promise.allSettled([server.stop(), shutdownPostHog()]).finally(() => {
            process.exit(0);
        });
    });
});
