import ThemeBuilderPage from "~/src/ui/pages/theme-builder/ThemeBuilderPage";
import type { Route } from "./+types/theme-builder";

export const meta: Route.MetaFunction = () => {
    return [
        { title: "Theme Builder - Dreamy UI" },
        {
            name: "description",
            content:
                "Design and preview your Dreamy UI Panda CSS preset in real time — configure backgrounds, brand colors, button contrast, typography, border radius, and OKLCH color tuning."
        },
        {
            property: "og:title",
            content: "Theme Builder - Dreamy UI"
        },
        {
            property: "og:description",
            content:
                "Interactive Theme Builder for @dreamy-ui/panda-preset with live OKLCH color tuning, WCAG contrast inspection, and panda.config.ts export."
        }
    ];
};

export default function ThemeBuilderRoute() {
    return <ThemeBuilderPage />;
}
