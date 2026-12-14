import { cachified } from "./cache";
import { env } from "./env";

const OG_CACHE_VERSION = "v10";

export async function getCachedOgImageResponse(
    cacheKey: string,
    generate: () => Promise<Buffer>
): Promise<Response> {
    const base64 = await cachified({
        key: `og-image:${OG_CACHE_VERSION}:${cacheKey}`,
        getFreshValue: async () => {
            const png = await generate();
            return png.toString("base64");
        }
    });

    const pngBuffer = Buffer.from(base64, "base64");

    return new Response(new Uint8Array(pngBuffer), {
        headers: {
            "Content-Type": "image/png",
            "Content-Length": String(pngBuffer.byteLength),
            "Cache-Control":
                env.NODE_ENV === "production"
                    ? "public, max-age=86400, s-maxage=31536000, stale-while-revalidate=604800"
                    : "no-store"
        }
    });
}
