import { getCachedOgImageResponse } from "~/src/.server/og-cache";
import { generateGenericOgImage } from "~/src/.server/og-image";

export async function loader() {
    return getCachedOgImageResponse("generic", generateGenericOgImage);
}
