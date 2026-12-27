import { ChakraProvider, defaultSystem } from "@chakra-ui/react";
import createCache from "@emotion/cache";
import { CacheProvider } from "@emotion/react";
import createEmotionServer from "@emotion/server/create-instance";
import { renderToString } from "react-dom/server";
import { Boxes1000, Buttons1000, Cards200, LandingPage } from "../scenarios/chakra";

export const scenarios = {
    landing: LandingPage,
    "boxes-1000": Boxes1000,
    "buttons-1000": Buttons1000,
    "cards-200": Cards200
} as const;

export type ScenarioName = keyof typeof scenarios;

export const hasRuntimeCssExtraction = true;

const warmCache = createCache({ key: "chakra" });

export function renderIsolated(scenario: ScenarioName) {
    const Comp = scenarios[scenario];
    const cache = createCache({ key: "chakra" });
    const { extractCriticalToChunks, constructStyleTagsFromChunks } = createEmotionServer(cache);
    const html = renderToString(
        <CacheProvider value={cache}>
            <ChakraProvider value={defaultSystem}>
                <Comp />
            </ChakraProvider>
        </CacheProvider>
    );
    const chunks = extractCriticalToChunks(html);
    const css = constructStyleTagsFromChunks(chunks);
    return { html, css };
}

export function renderWarm(scenario: ScenarioName) {
    const Comp = scenarios[scenario];
    const html = renderToString(
        <CacheProvider value={warmCache}>
            <ChakraProvider value={defaultSystem}>
                <Comp />
            </ChakraProvider>
        </CacheProvider>
    );
    return { html, css: "" };
}
