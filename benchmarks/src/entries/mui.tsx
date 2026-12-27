import createCache from "@emotion/cache";
import { CacheProvider } from "@emotion/react";
import createEmotionServer from "@emotion/server/create-instance";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { renderToString } from "react-dom/server";
import { Boxes1000, Buttons1000, Cards200, LandingPage } from "../scenarios/mui";

export const scenarios = {
    landing: LandingPage,
    "boxes-1000": Boxes1000,
    "buttons-1000": Buttons1000,
    "cards-200": Cards200
} as const;

export type ScenarioName = keyof typeof scenarios;

export const hasRuntimeCssExtraction = true;

const theme = createTheme();
const warmCache = createCache({ key: "mui" });

export function renderIsolated(scenario: ScenarioName) {
    const Comp = scenarios[scenario];
    const cache = createCache({ key: "mui" });
    const { extractCriticalToChunks, constructStyleTagsFromChunks } = createEmotionServer(cache);
    const html = renderToString(
        <CacheProvider value={cache}>
            <ThemeProvider theme={theme}>
                <Comp />
            </ThemeProvider>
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
            <ThemeProvider theme={theme}>
                <Comp />
            </ThemeProvider>
        </CacheProvider>
    );
    return { html, css: "" };
}
