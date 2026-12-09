import { getCachedOgImageResponse } from "~/src/.server/og-cache";
import { generateThemeBuilderOgImage } from "~/src/.server/og-image";

export async function loader() {
    return getCachedOgImageResponse("theme-builder", generateThemeBuilderOgImage);
}
