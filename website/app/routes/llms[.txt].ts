import { cachified } from "~/src/.server/cache";
import { daysToMs } from "~/src/.server/docs";
import { env } from "~/src/.server/env";
import { getFullLLMDocs } from "~/src/.server/llms";
import { captureServerEvent } from "~/src/.server/posthog";
import type { Route } from "./+types/llms[.txt]";

export async function loader({ request }: Route.LoaderArgs) {
    const docs = await cachified({
        key: "llms.txt",
        getFreshValue: getFullLLMDocs,
        ttl: env.NODE_ENV === "production" ? daysToMs(1) : 0,
        swr: env.NODE_ENV === "production" ? daysToMs(7) : 0
    });

    captureServerEvent(request, "llms_txt_fetched");

    return new Response(docs, {
        headers: {
            "Content-Type": "text/plain"
        }
    });
}
