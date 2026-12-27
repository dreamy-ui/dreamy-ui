import { renderToString } from "react-dom/server";
import { Boxes1000, Buttons1000, Cards200, LandingPage } from "../scenarios/untitledui";

export const scenarios = {
    landing: LandingPage,
    "boxes-1000": Boxes1000,
    "buttons-1000": Buttons1000,
    "cards-200": Cards200
} as const;

export type ScenarioName = keyof typeof scenarios;

export const hasRuntimeCssExtraction = false;

export function renderIsolated(scenario: ScenarioName) {
    const Comp = scenarios[scenario];
    const html = renderToString(<Comp />);
    return { html, css: "" };
}

export function renderWarm(scenario: ScenarioName) {
    return renderIsolated(scenario);
}
