import { INSTALL_PROMPT } from "~/src/functions/install-prompt";

export async function loader() {
    return new Response(INSTALL_PROMPT, {
        headers: {
            "Content-Type": "text/plain; charset=utf-8"
        }
    });
}
