import type { ReactNode } from "react";
import { CONTROL_PREVIEWS } from "./controls";
import { CORE_PREVIEWS } from "./core";
import { DISPLAY_PREVIEWS } from "./display";
import { C, PreviewSvg } from "./shared";

export const COMPONENT_PREVIEWS: Record<string, () => ReactNode> = {
    ...CORE_PREVIEWS,
    ...CONTROL_PREVIEWS,
    ...DISPLAY_PREVIEWS
};

export function ComponentPreview({ slug }: { slug: string }) {
    const render = COMPONENT_PREVIEWS[slug];
    if (render) {
        return <>{render()}</>;
    }

    return (
        <PreviewSvg>
            <rect
                x="70"
                y="34"
                width="100"
                height="64"
                rx="10"
                fill={C.surface}
                stroke={C.border}
                strokeWidth="1.5"
            />
            <rect x="92" y="59" width="56" height="6" rx="3" fill={C.primary} opacity="0.6" />
            <rect x="102" y="71" width="36" height="5" rx="2.5" fill={C.lineSoft} />
        </PreviewSvg>
    );
}
