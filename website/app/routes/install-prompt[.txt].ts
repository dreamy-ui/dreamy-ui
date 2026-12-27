import { captureServerEvent } from "~/src/.server/posthog";
import { INSTALL_PROMPT } from "~/src/functions/install-prompt";
import type { Route } from "./+types/install-prompt[.txt]";

export async function loader({ request }: Route.LoaderArgs) {
    captureServerEvent(request, "install_prompt_fetched");

    return new Response(INSTALL_PROMPT, {
        headers: {
            "Content-Type": "text/plain; charset=utf-8"
        }
    });
}
