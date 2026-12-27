import "../index.css";
import { DreamyProvider } from "@dreamy-ui/react";
import { domAnimation } from "motion/react";
import { renderToString } from "react-dom/server";
import { Boxes1000, Buttons1000, Cards200, LandingPage } from "../scenarios/dreamy";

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
    const html = renderToString(
        <DreamyProvider colorMode="light" motionFeatures={domAnimation}>
            <Comp />
        </DreamyProvider>
    );
    return { html, css: "" };
}

export function renderWarm(scenario: ScenarioName) {
    return renderIsolated(scenario);
}
