import { data } from "react-router";
import { CACHE_DURATION, CacheHeaders } from "~/src/.server/cache";
import { Docs } from "~/src/.server/docs";
import { captureServerEvent, captureServerException } from "~/src/.server/posthog";
import { invariant } from "~/src/functions/invariant";
import type { Route } from "./+types/api.docs.search";

export async function loader({ request }: Route.LoaderArgs) {
    try {
        const searchParams = new URL(request.url).searchParams;
        const query = searchParams.get("q");
        const mode = searchParams.get("mode");
        const headers = CacheHeaders.cache(CACHE_DURATION.DEFAULT, undefined, true);

        if (mode === "index" || query === null) {
            const index = await Docs.getSearchIndex();
            return Response.json({ index }, { headers });
        }

        const trimmed = query.trim();
        if (trimmed.length < 1 || trimmed.length > 100) {
            throw new Error("query must be between 1 and 100 characters");
        }

        const docs = await Docs.searchDocs(trimmed);

        captureServerEvent(request, "docs_search_performed", {
            query_length: trimmed.length,
            result_count: docs.length
        });

        return Response.json({ docs }, { headers });
    } catch (e) {
        captureServerException(e, request, { route: "api.docs.search" });
        if (e instanceof Error) {
            console.log(e);
            return data({ error: e.message }, { status: 500 });
        }
        throw e;
    }
}

export async function action({ request }: Route.ActionArgs) {
    try {
        const form = await request.formData();

        const query = form.get("query") as string;

        invariant(query, "query is required");

        if (query.length < 1 || query.length > 100) {
            throw new Error("query must be between 1 and 100 characters");
        }

        const docs = await Docs.searchDocs(query);

        captureServerEvent(request, "docs_search_performed", {
            query_length: query.trim().length,
            result_count: docs.length
        });

        return {
            docs
        };
    } catch (e) {
        captureServerException(e, request, { route: "api.docs.search" });
        if (e instanceof Error) {
            console.log(e);
            return data({ error: e.message }, { status: 500 });
        }
        throw e;
    }
}
