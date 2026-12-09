import { buildSeoMeta, getOriginFromMatches } from "~/src/functions/seo";
import ThemeBuilderPage from "~/src/ui/pages/theme-builder/ThemeBuilderPage";
import type { Route } from "./+types/theme-builder";

export const meta: Route.MetaFunction = ({ matches }) => {
    return buildSeoMeta({
        title: "Theme Builder - Dreamy UI",
        description:
            "Design and preview your Dreamy UI Panda CSS preset in real time — configure backgrounds, brand colors, button contrast, typography, border radius, and OKLCH color tuning.",
        twitterDescription:
            "Interactive Theme Builder for @dreamy-ui/panda-preset with live OKLCH color tuning, WCAG contrast inspection, and panda.config.ts export.",
        ogImagePath: "/theme-builder/og-image",
        ogImageAlt: "Dreamy UI Theme Builder",
        pathname: "/theme-builder",
        origin: getOriginFromMatches(matches)
    });
};

export default function ThemeBuilderRoute() {
    return <ThemeBuilderPage />;
}
