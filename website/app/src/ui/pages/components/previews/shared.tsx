import type { ReactNode } from "react";

export const C = {
    surface: "var(--colors-bg-surface)",
    panel: "var(--colors-bg-panel)",
    subtle: "var(--colors-bg-subtle)",
    muted: "var(--colors-bg-muted)",
    border: "var(--colors-border)",
    borderHover: "var(--colors-border-hover)",
    borderMuted: "var(--colors-border-muted)",
    fg: "var(--colors-fg)",
    fgMax: "var(--colors-fg-max)",
    fgMedium: "var(--colors-fg-medium)",
    fgDisabled: "var(--colors-fg-disabled)",
    primary: "var(--colors-primary)",
    primaryFg: "var(--colors-primary-fg)",
    primarySoft: "color-mix(in srgb, var(--colors-primary) 16%, transparent)",
    primaryBorder: "color-mix(in srgb, var(--colors-primary) 42%, transparent)",
    secondary: "var(--colors-secondary)",
    success: "var(--colors-success)",
    successSoft: "color-mix(in srgb, var(--colors-success) 18%, transparent)",
    warning: "var(--colors-warning)",
    warningSoft: "color-mix(in srgb, var(--colors-warning) 20%, transparent)",
    error: "var(--colors-error)",
    errorSoft: "color-mix(in srgb, var(--colors-error) 18%, transparent)",
    info: "var(--colors-info)",
    infoSoft: "color-mix(in srgb, var(--colors-info) 18%, transparent)",
    alpha100: "var(--colors-alpha-100)",
    alpha200: "var(--colors-alpha-200)",
    lineStrong: "color-mix(in srgb, var(--colors-fg) 68%, transparent)",
    line: "color-mix(in srgb, var(--colors-fg-medium) 45%, transparent)",
    lineSoft: "color-mix(in srgb, var(--colors-fg-medium) 22%, transparent)"
} as const;

export function PreviewSvg({ children }: { children: ReactNode }) {
    return (
        <svg
            aria-hidden="true"
            fill="none"
            height="100%"
            preserveAspectRatio="xMidYMid meet"
            style={{ display: "block", width: "100%", height: "100%" }}
            viewBox="0 0 240 132"
            width="100%"
            xmlns="http://www.w3.org/2000/svg"
        >
            {children}
        </svg>
    );
}
