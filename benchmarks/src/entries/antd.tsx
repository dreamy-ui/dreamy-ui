import { StyleProvider, createCache, extractStyle } from "@ant-design/cssinjs";
import { ConfigProvider } from "antd";
import { renderToString } from "react-dom/server";
import { Boxes1000, Buttons1000, Cards200, LandingPage } from "../scenarios/antd";

export const scenarios = {
    landing: LandingPage,
    "boxes-1000": Boxes1000,
    "buttons-1000": Buttons1000,
    "cards-200": Cards200
} as const;

export type ScenarioName = keyof typeof scenarios;

export const hasRuntimeCssExtraction = true;

const warmCache = createCache();

export function renderIsolated(scenario: ScenarioName) {
    const Comp = scenarios[scenario];
    const cache = createCache();
    const html = renderToString(
        <StyleProvider cache={cache}>
            <ConfigProvider>
                <Comp />
            </ConfigProvider>
        </StyleProvider>
    );
    const css = extractStyle(cache, true);
    return { html, css };
}

export function renderWarm(scenario: ScenarioName) {
    const Comp = scenarios[scenario];
    const html = renderToString(
        <StyleProvider cache={warmCache}>
            <ConfigProvider>
                <Comp />
            </ConfigProvider>
        </StyleProvider>
    );
    return { html, css: "" };
}
