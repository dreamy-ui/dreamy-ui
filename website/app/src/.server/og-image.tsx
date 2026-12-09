import fs from "node:fs/promises";
import path from "node:path";
import { renderAsync } from "@resvg/resvg-js";
import type { ReactNode } from "react";
import satori, { type Font } from "satori";
import { renderComponentPreview } from "./og-component-previews";

export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

const BG_DARK = "#080808";
const SURFACE = "rgba(255, 255, 255, 0.035)";
const BORDER = "rgba(255, 255, 255, 0.1)";
const TEXT_PRIMARY = "#fafafa";
const TEXT_SECONDARY = "#a1a1aa";
const TEXT_MUTED = "#71717a";

const ACCENT_BLUE = "#74a6f8";
const ACCENT_PINK = "#fd8ebc";
const ACCENT_AMBER = "#fbb36a";
const ACCENT_GREEN = "#4ade80";

export interface DocsOgImageOptions {
    title: string;
    description?: string | null;
    section: string;
    sectionTitle?: string;
    page: string;
    isServerComponent?: boolean;
}

const SECTION_META: Record<
    string,
    { label: string; badge: string; accent: string; secondaryAccent: string }
> = {
    guide: {
        label: "Guide",
        badge: "DOCUMENTATION",
        accent: ACCENT_BLUE,
        secondaryAccent: ACCENT_PINK
    },
    frameworks: {
        label: "Frameworks",
        badge: "FRAMEWORK SETUP",
        accent: "#38bdf8",
        secondaryAccent: ACCENT_BLUE
    },
    theming: {
        label: "Theming",
        badge: "THEMING & TOKENS",
        accent: ACCENT_PINK,
        secondaryAccent: ACCENT_AMBER
    },
    "ai-agents": {
        label: "AI Agents",
        badge: "AI-NATIVE DX",
        accent: ACCENT_AMBER,
        secondaryAccent: ACCENT_PINK
    },
    components: {
        label: "Components",
        badge: "UI COMPONENT",
        accent: ACCENT_BLUE,
        secondaryAccent: ACCENT_PINK
    }
};

function cleanDescription(raw?: string | null, maxLength = 140): string {
    if (!raw) {
        return "Zero-runtime React components powered by Panda CSS and built for humans and AI agents.";
    }

    const normalized = raw
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/`/g, "")
        .replace(/\s+/g, " ")
        .trim();

    if (normalized.length <= maxLength) {
        return normalized;
    }

    const sliced = normalized.slice(0, maxLength - 1);
    const lastSpace = sliced.lastIndexOf(" ");
    return `${lastSpace > 40 ? sliced.slice(0, lastSpace) : sliced}…`;
}

function getTitleFontSize(title: string, hasRightPanel: boolean): number {
    const len = title.length;
    if (hasRightPanel) {
        if (len <= 10) return 72;
        if (len <= 16) return 62;
        if (len <= 24) return 52;
        return 44;
    }

    if (len <= 14) return 76;
    if (len <= 24) return 64;
    if (len <= 34) return 54;
    return 46;
}

function DreamyLogoMark({ width = 42 }: { width?: number }) {
    const height = Math.round((width * 298.58) / 578.74);
    return (
        <svg
            aria-hidden="true"
            height={height}
            viewBox="0 0 578.74 298.58"
            width={width}
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M177.64 68.12 C151.87 88.64 139.87 122.12 105.28 130.3 C95 132.74 84.3 134 74.49 138 C30.26 156 34.08 213.39 34.08 253 L34.08 264.58 L544.7 264.58 L544.7 253 C544.7 247.37 544.56 241.74 544.23 236.11 C541.79 194 528.07 151.85 493.8 125 C459.91 98.49 414 96.46 380 70.46 C349.47 47.13 311.35 33.78 273.1 34 C238.349 34.319 204.72 46.339 177.64 68.12 Z"
                fill="#74a6f8"
                fillOpacity="0.2"
                stroke="none"
            />
            <path
                d="M177.64 68.121 C151.87 88.641 139.87 122.121 105.28 130.301 C95 132.741 84.3 134.001 74.49 138.001 C30.26 156.001 34.08 213.391 34.08 253.001 L34.08 264.581 L544.7 264.581 L544.7 253.001 C544.7 247.371 544.56 241.741 544.23 236.111 C541.79 194.001 528.07 151.851 493.8 125.001 C459.91 98.491 414 96.461 380 70.461 C349.47 47.131 311.35 33.781 273.1 34.001 C238.349 34.32 204.72 46.34 177.64 68.121 Z"
                fill="none"
                stroke="#74a6f8"
                strokeMiterlimit="10"
                strokeWidth="68"
            />
        </svg>
    );
}

function DotGridBackdrop() {
    const cols = 38;
    const rows = 20;
    const spacing = 32;
    const dots: { cx: number; cy: number }[] = [];

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            dots.push({ cx: 16 + c * spacing, cy: 16 + r * spacing });
        }
    }

    return (
        <div
            style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: OG_IMAGE_WIDTH,
                height: OG_IMAGE_HEIGHT,
                display: "flex",
                overflow: "hidden"
            }}
        >
            {/* Subtle dot-matrix grid matching HeroBackdrop */}
            <svg
                aria-hidden="true"
                height={OG_IMAGE_HEIGHT}
                style={{ position: "absolute", top: 0, left: 0 }}
                viewBox={`0 0 ${OG_IMAGE_WIDTH} ${OG_IMAGE_HEIGHT}`}
                width={OG_IMAGE_WIDTH}
                xmlns="http://www.w3.org/2000/svg"
            >
                {dots.map((dot) => (
                    <circle
                        cx={dot.cx}
                        cy={dot.cy}
                        fill="rgba(255, 255, 255, 0.11)"
                        key={`${dot.cx}-${dot.cy}`}
                        r="1.15"
                    />
                ))}
            </svg>
        </div>
    );
}

function OgShell({
    children,
    topRight,
    footerLeft,
    footerRight,
    headerTag
}: {
    children: ReactNode;
    topRight?: ReactNode;
    footerLeft?: ReactNode;
    footerRight?: ReactNode;
    headerTag?: string;
}) {
    return (
        <div
            style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                width: OG_IMAGE_WIDTH,
                height: OG_IMAGE_HEIGHT,
                backgroundColor: BG_DARK,
                color: TEXT_PRIMARY,
                fontFamily: "Geist",
                padding: "52px 64px",
                position: "relative",
                overflow: "hidden"
            }}
        >
            <DotGridBackdrop />

            {/* Top header */}
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    width: "100%",
                    position: "relative"
                }}
            >
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <DreamyLogoMark width={40} />
                    <span
                        style={{
                            fontSize: 24,
                            fontWeight: 700,
                            letterSpacing: "-0.02em",
                            color: TEXT_PRIMARY
                        }}
                    >
                        Dreamy UI
                    </span>
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            padding: "4px 10px",
                            borderRadius: 9999,
                            backgroundColor: "rgba(116, 166, 248, 0.14)",
                            border: "1px solid rgba(116, 166, 248, 0.28)",
                            color: ACCENT_BLUE,
                            fontSize: 13,
                            fontWeight: 700
                        }}
                    >
                        {headerTag ?? "v2"}
                    </div>
                </div>

                {topRight ? <div style={{ display: "flex" }}>{topRight}</div> : null}
            </div>

            {/* Centerpiece */}
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    width: "100%",
                    flex: 1,
                    position: "relative"
                }}
            >
                {children}
            </div>

            {/* Bottom bar */}
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    width: "100%",
                    paddingTop: 22,
                    borderTop: "1px solid rgba(255, 255, 255, 0.08)",
                    position: "relative"
                }}
            >
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>{footerLeft}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>{footerRight}</div>
            </div>
        </div>
    );
}

function Pill({
    children,
    color = TEXT_SECONDARY,
    bg = SURFACE,
    borderColor = BORDER
}: {
    children: ReactNode;
    color?: string;
    bg?: string;
    borderColor?: string;
}) {
    return (
        <div
            style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "7px 14px",
                borderRadius: 9999,
                backgroundColor: bg,
                border: `1px solid ${borderColor}`,
                color,
                fontSize: 14,
                fontWeight: 500
            }}
        >
            {children}
        </div>
    );
}

function GenericOgTemplate() {
    return (
        <OgShell
            footerRight={
                <span style={{ fontSize: 15, color: TEXT_MUTED, fontWeight: 500 }}>
                    dreamy-ui.com
                </span>
            }
            topRight={<Pill>AI-First Component Library</Pill>}
        >
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    width: "100%",
                    gap: 44
                }}
            >
                {/* Left copy */}
                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 20,
                        maxWidth: 660
                    }}
                >
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                            alignSelf: "flex-start",
                            padding: "6px 14px",
                            borderRadius: 9999,
                            backgroundColor: "rgba(116, 166, 248, 0.1)",
                            border: "1px solid rgba(116, 166, 248, 0.25)",
                            color: ACCENT_BLUE,
                            fontSize: 13,
                            fontWeight: 700,
                            letterSpacing: "0.06em"
                        }}
                    >
                        <span>ZERO-RUNTIME CSS · OWNED SOURCE</span>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column" }}>
                        <span
                            style={{
                                fontSize: 58,
                                fontWeight: 700,
                                lineHeight: 1.08,
                                letterSpacing: "-0.035em",
                                color: TEXT_PRIMARY
                            }}
                        >
                            Craft interfaces for
                        </span>
                        <span
                            style={{
                                fontSize: 58,
                                fontWeight: 700,
                                lineHeight: 1.08,
                                letterSpacing: "-0.035em",
                                color: ACCENT_BLUE
                            }}
                        >
                            humans and AI agents
                        </span>
                    </div>

                    <p
                        style={{
                            fontSize: 22,
                            lineHeight: 1.48,
                            color: TEXT_SECONDARY,
                            margin: 0,
                            maxWidth: 610
                        }}
                    >
                        Accessible React components powered by Panda CSS with full semantic token
                        control, native MCP, Skills, and llms.txt.
                    </p>
                </div>

                {/* Right minimalist UI composition */}
                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        width: 356,
                        height: 296,
                        borderRadius: 24,
                        backgroundColor: "#0e0e12",
                        border: `1px solid ${BORDER}`,
                        padding: 24,
                        position: "relative",
                        overflow: "hidden",
                        boxShadow: "0 24px 60px rgba(0, 0, 0, 0.55)"
                    }}
                >
                    <div
                        style={{
                            position: "absolute",
                            top: 0,
                            left: 32,
                            right: 32,
                            height: 1,
                            background: `linear-gradient(90deg, transparent, ${ACCENT_BLUE}, ${ACCENT_PINK}, transparent)`,
                            opacity: 0.6
                        }}
                    />

                    {/* Card header */}
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between"
                        }}
                    >
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    width: 34,
                                    height: 34,
                                    borderRadius: 10,
                                    backgroundColor: "rgba(116, 166, 248, 0.14)",
                                    border: "1px solid rgba(116, 166, 248, 0.25)"
                                }}
                            >
                                <DreamyLogoMark width={20} />
                            </div>
                            <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
                                <span
                                    style={{ fontSize: 14, fontWeight: 700, color: TEXT_PRIMARY }}
                                >
                                    Dreamy System
                                </span>
                                <span style={{ fontSize: 12, color: TEXT_MUTED }}>
                                    @dreamy-ui/react
                                </span>
                            </div>
                        </div>
                        <div
                            style={{
                                display: "flex",
                                padding: "4px 9px",
                                borderRadius: 9999,
                                backgroundColor: "rgba(74, 222, 128, 0.14)",
                                color: ACCENT_GREEN,
                                fontSize: 12,
                                fontWeight: 600
                            }}
                        >
                            SSR Ready
                        </div>
                    </div>

                    {/* Feature toggle rows */}
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                        {[
                            { label: "Zero-runtime Panda CSS", color: ACCENT_BLUE },
                            { label: "MCP + Agent Skills", color: ACCENT_PINK }
                        ].map((row) => (
                            <div
                                key={row.label}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    padding: "11px 14px",
                                    borderRadius: 12,
                                    backgroundColor: SURFACE,
                                    border: "1px solid rgba(255, 255, 255, 0.07)"
                                }}
                            >
                                <span
                                    style={{ fontSize: 13, color: TEXT_PRIMARY, fontWeight: 500 }}
                                >
                                    {row.label}
                                </span>
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "flex-end",
                                        width: 38,
                                        height: 22,
                                        padding: 3,
                                        borderRadius: 9999,
                                        backgroundColor: row.color
                                    }}
                                >
                                    <div
                                        style={{
                                            display: "flex",
                                            width: 16,
                                            height: 16,
                                            borderRadius: 9999,
                                            backgroundColor: BG_DARK
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* CLI pill */}
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            padding: "10px 14px",
                            borderRadius: 11,
                            backgroundColor: "#14141a",
                            border: `1px solid ${BORDER}`
                        }}
                    >
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <span style={{ color: ACCENT_BLUE, fontSize: 13, fontWeight: 700 }}>
                                $
                            </span>
                            <span style={{ color: TEXT_PRIMARY, fontSize: 13, fontWeight: 500 }}>
                                npx @dreamy-ui/cli init
                            </span>
                        </div>
                        <span style={{ fontSize: 11, color: TEXT_MUTED }}>CLI</span>
                    </div>
                </div>
            </div>
        </OgShell>
    );
}

function ThemeBuilderOgTemplate() {
    const swatches = ["#3B82F6", ACCENT_BLUE, "#a78bfa", ACCENT_PINK, ACCENT_AMBER, ACCENT_GREEN];

    return (
        <OgShell
            footerLeft={
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <Pill color={TEXT_PRIMARY}>OKLCH Color Tuning</Pill>
                    <Pill>WCAG Contrast</Pill>
                    <Pill>panda.config.ts Export</Pill>
                </div>
            }
            footerRight={
                <span style={{ fontSize: 15, color: TEXT_MUTED, fontWeight: 500 }}>
                    dreamy-ui.com/theme-builder
                </span>
            }
            headerTag="Theme Builder"
            topRight={<Pill>@dreamy-ui/panda-preset</Pill>}
        >
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    width: "100%",
                    gap: 44
                }}
            >
                {/* Left */}
                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 20,
                        maxWidth: 610
                    }}
                >
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                            alignSelf: "flex-start",
                            padding: "6px 14px",
                            borderRadius: 9999,
                            backgroundColor: "rgba(253, 142, 188, 0.12)",
                            border: "1px solid rgba(253, 142, 188, 0.28)",
                            color: ACCENT_PINK,
                            fontSize: 13,
                            fontWeight: 700,
                            letterSpacing: "0.06em"
                        }}
                    >
                        <span>INTERACTIVE THEME STUDIO</span>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column" }}>
                        <span
                            style={{
                                fontSize: 58,
                                fontWeight: 700,
                                lineHeight: 1.08,
                                letterSpacing: "-0.035em",
                                color: TEXT_PRIMARY
                            }}
                        >
                            Design your theme
                        </span>
                        <span
                            style={{
                                fontSize: 58,
                                fontWeight: 700,
                                lineHeight: 1.08,
                                letterSpacing: "-0.035em",
                                color: ACCENT_PINK
                            }}
                        >
                            in real time
                        </span>
                    </div>

                    <p
                        style={{
                            fontSize: 22,
                            lineHeight: 1.48,
                            color: TEXT_SECONDARY,
                            margin: 0,
                            maxWidth: 570
                        }}
                    >
                        Customize backgrounds, semantic palettes, typography, radii, and button
                        contrast with instant Panda CSS preset export.
                    </p>
                </div>

                {/* Right Theme Studio Card */}
                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        width: 406,
                        height: 304,
                        borderRadius: 24,
                        backgroundColor: "#0e0e12",
                        border: `1px solid ${BORDER}`,
                        padding: 24,
                        position: "relative",
                        overflow: "hidden",
                        boxShadow: "0 24px 60px rgba(0, 0, 0, 0.55)"
                    }}
                >
                    <div
                        style={{
                            position: "absolute",
                            top: 0,
                            left: 32,
                            right: 32,
                            height: 1,
                            background: `linear-gradient(90deg, transparent, ${ACCENT_PINK}, ${ACCENT_AMBER}, transparent)`,
                            opacity: 0.65
                        }}
                    />

                    {/* Card Header */}
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between"
                        }}
                    >
                        <span style={{ fontSize: 15, fontWeight: 700, color: TEXT_PRIMARY }}>
                            Semantic Tokens
                        </span>
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 6,
                                padding: "4px 10px",
                                borderRadius: 9999,
                                backgroundColor: "rgba(74, 222, 128, 0.14)",
                                color: ACCENT_GREEN,
                                fontSize: 12,
                                fontWeight: 700
                            }}
                        >
                            <span>WCAG AA · 7.4:1</span>
                        </div>
                    </div>

                    {/* Swatches */}
                    <div style={{ display: "flex", gap: 10 }}>
                        {swatches.map((hex, i) => (
                            <div
                                key={hex}
                                style={{
                                    display: "flex",
                                    flex: 1,
                                    height: 48,
                                    borderRadius: 12,
                                    backgroundColor: hex,
                                    border:
                                        i === 1
                                            ? "2px solid #ffffff"
                                            : "1px solid rgba(255,255,255,0.14)"
                                }}
                            />
                        ))}
                    </div>

                    {/* Radius & Fonts Controls */}
                    <div style={{ display: "flex", gap: 10 }}>
                        <div
                            style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: 8,
                                flex: 1,
                                padding: "10px 12px",
                                borderRadius: 12,
                                backgroundColor: SURFACE,
                                border: "1px solid rgba(255,255,255,0.07)"
                            }}
                        >
                            <span style={{ fontSize: 11, color: TEXT_MUTED, fontWeight: 600 }}>
                                RADIUS
                            </span>
                            <div style={{ display: "flex", gap: 6 }}>
                                {["sm", "md", "lg", "xl"].map((r) => (
                                    <div
                                        key={r}
                                        style={{
                                            display: "flex",
                                            flex: 1,
                                            justifyContent: "center",
                                            padding: "4px 0",
                                            borderRadius: 6,
                                            backgroundColor:
                                                r === "lg" ? ACCENT_PINK : "transparent",
                                            color: r === "lg" ? BG_DARK : TEXT_SECONDARY,
                                            fontSize: 12,
                                            fontWeight: r === "lg" ? 700 : 500
                                        }}
                                    >
                                        {r}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div
                            style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: 8,
                                width: 132,
                                padding: "10px 12px",
                                borderRadius: 12,
                                backgroundColor: SURFACE,
                                border: "1px solid rgba(255,255,255,0.07)"
                            }}
                        >
                            <span style={{ fontSize: 11, color: TEXT_MUTED, fontWeight: 600 }}>
                                FONTS
                            </span>
                            <span style={{ fontSize: 13, color: TEXT_PRIMARY, fontWeight: 600 }}>
                                Geist / Manrope
                            </span>
                        </div>
                    </div>

                    {/* Code snippet bar */}
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            padding: "10px 14px",
                            borderRadius: 11,
                            backgroundColor: "#14141a",
                            border: `1px solid ${BORDER}`
                        }}
                    >
                        <div
                            style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}
                        >
                            <span style={{ color: ACCENT_PINK, fontWeight: 600 }}>
                                createDreamyPresets
                            </span>
                            <span style={{ color: TEXT_MUTED }}>(</span>
                            <span style={{ color: ACCENT_AMBER }}>theme</span>
                            <span style={{ color: TEXT_MUTED }}>)</span>
                        </div>
                        <span style={{ fontSize: 11, color: TEXT_MUTED }}>panda.config.ts</span>
                    </div>
                </div>
            </div>
        </OgShell>
    );
}

function DocsSectionVisual({
    section,
    page,
    accent,
    secondaryAccent
}: {
    section: string;
    page: string;
    accent: string;
    secondaryAccent: string;
}) {
    const items =
        section === "frameworks"
            ? [
                  { label: "Next.js App Router", match: ["next.js", "nextjs"] },
                  { label: "React Router v7", match: ["react-router"] },
                  { label: "TanStack Start", match: ["tanstack"] },
                  { label: "Vite", match: ["vite"] }
              ]
            : section === "theming"
              ? [
                    { label: "Customization", match: ["customization"] },
                    { label: "Panda Preset", match: ["panda-preset"] },
                    { label: "Semantic Tokens", match: ["tokens"] },
                    { label: "Fonts & Typography", match: ["fonts"] }
                ]
              : section === "ai-agents"
                ? [
                      { label: "@dreamy-ui/mcp", match: ["mcp-server"] },
                      { label: "Agent Skills", match: ["skills"] },
                      { label: "/llms.txt Index", match: ["llms"] },
                      { label: "Raw .mdx Routes", match: ["llms"] }
                  ]
                : [
                      { label: "Zero-Runtime CSS", match: ["introduction", "styling"] },
                      { label: "CLI & Registry", match: ["installation", "cli"] },
                      { label: "Forms & Hooks", match: ["forms", "hooks"] },
                      { label: "Themeable Charts", match: ["charts"] }
                  ];

    const normalizedPage = page.toLowerCase();
    const matchedIdx = items.findIndex((item) => item.match.includes(normalizedPage));
    const activeIdx = matchedIdx === -1 ? 0 : matchedIdx;

    return (
        <div
            style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                width: 344,
                height: 292,
                borderRadius: 24,
                backgroundColor: "#0e0e12",
                border: `1px solid ${BORDER}`,
                padding: 24,
                position: "relative",
                overflow: "hidden",
                boxShadow: "0 24px 60px rgba(0, 0, 0, 0.55)"
            }}
        >
            <div
                style={{
                    position: "absolute",
                    top: 0,
                    left: 32,
                    right: 32,
                    height: 1,
                    background: `linear-gradient(90deg, transparent, ${accent}, ${secondaryAccent}, transparent)`,
                    opacity: 0.6
                }}
            />

            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between"
                }}
            >
                <span style={{ fontSize: 13, color: TEXT_MUTED, fontWeight: 600 }}>OVERVIEW</span>
                <div
                    style={{
                        display: "flex",
                        width: 8,
                        height: 8,
                        borderRadius: 9999,
                        backgroundColor: accent
                    }}
                />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {items.map((item, idx) => {
                    const isActive = idx === activeIdx;
                    return (
                        <div
                            key={item.label}
                            style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                padding: "10px 14px",
                                borderRadius: 11,
                                backgroundColor: isActive ? `${accent}18` : SURFACE,
                                border: `1px solid ${isActive ? `${accent}48` : "rgba(255,255,255,0.07)"}`
                            }}
                        >
                            <span
                                style={{
                                    fontSize: 14,
                                    color: isActive ? TEXT_PRIMARY : TEXT_SECONDARY,
                                    fontWeight: isActive ? 600 : 500
                                }}
                            >
                                {item.label}
                            </span>
                            <div
                                style={{
                                    display: "flex",
                                    width: 6,
                                    height: 6,
                                    borderRadius: 9999,
                                    backgroundColor: isActive ? accent : "rgba(255,255,255,0.18)"
                                }}
                            />
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

function DocsOgTemplate(options: DocsOgImageOptions) {
    const isComponent = options.section.toLowerCase() === "components";
    const meta = SECTION_META[options.section.toLowerCase()] ?? {
        label: options.sectionTitle ?? options.section,
        badge: "DOCUMENTATION",
        accent: ACCENT_BLUE,
        secondaryAccent: ACCENT_PINK
    };

    const sectionLabel = options.sectionTitle ?? meta.label;
    const description = cleanDescription(options.description);
    const titleSize = getTitleFontSize(options.title, true);

    return (
        <OgShell
            footerLeft={
                isComponent ? (
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                            padding: "7px 14px",
                            borderRadius: 10,
                            backgroundColor: "#131318",
                            border: `1px solid ${BORDER}`
                        }}
                    >
                        <span style={{ color: ACCENT_BLUE, fontSize: 14, fontWeight: 700 }}>$</span>
                        <span style={{ color: TEXT_PRIMARY, fontSize: 14, fontWeight: 500 }}>
                            bunx dreamy add {options.page}
                        </span>
                    </div>
                ) : (
                    <span style={{ fontSize: 15, color: TEXT_SECONDARY, fontWeight: 500 }}>
                        Zero-Runtime · React 19 · Panda CSS
                    </span>
                )
            }
            footerRight={
                <span style={{ fontSize: 15, color: TEXT_MUTED, fontWeight: 500 }}>
                    dreamy-ui.com/docs/{options.section}/{options.page}
                </span>
            }
            headerTag="Docs"
            topRight={
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    {isComponent && typeof options.isServerComponent === "boolean" ? (
                        <Pill
                            bg={
                                options.isServerComponent
                                    ? "rgba(116, 166, 248, 0.12)"
                                    : "rgba(253, 142, 188, 0.12)"
                            }
                            borderColor={
                                options.isServerComponent
                                    ? "rgba(116, 166, 248, 0.28)"
                                    : "rgba(253, 142, 188, 0.28)"
                            }
                            color={options.isServerComponent ? ACCENT_BLUE : ACCENT_PINK}
                        >
                            {options.isServerComponent ? "Server Component" : "Client Component"}
                        </Pill>
                    ) : null}
                    <Pill>
                        <span>Docs</span>
                        <span style={{ color: TEXT_MUTED }}>/</span>
                        <span style={{ color: TEXT_PRIMARY }}>{sectionLabel}</span>
                    </Pill>
                </div>
            }
        >
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    width: "100%",
                    gap: 44
                }}
            >
                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 18,
                        maxWidth: 660
                    }}
                >
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                            alignSelf: "flex-start",
                            padding: "6px 14px",
                            borderRadius: 9999,
                            backgroundColor: `${meta.accent}18`,
                            border: `1px solid ${meta.accent}42`,
                            color: meta.accent,
                            fontSize: 13,
                            fontWeight: 700,
                            letterSpacing: "0.06em"
                        }}
                    >
                        <span>{meta.badge}</span>
                    </div>

                    <h1
                        style={{
                            fontSize: titleSize,
                            fontWeight: 700,
                            lineHeight: 1.06,
                            letterSpacing: "-0.035em",
                            color: TEXT_PRIMARY,
                            margin: 0
                        }}
                    >
                        {options.title}
                    </h1>

                    <p
                        style={{
                            fontSize: 23,
                            lineHeight: 1.46,
                            color: TEXT_SECONDARY,
                            margin: 0,
                            maxWidth: 620
                        }}
                    >
                        {description}
                    </p>
                </div>

                {isComponent ? (
                    renderComponentPreview(options.page)
                ) : (
                    <DocsSectionVisual
                        accent={meta.accent}
                        page={options.page}
                        secondaryAccent={meta.secondaryAccent}
                        section={options.section}
                    />
                )}
            </div>
        </OgShell>
    );
}

async function renderTemplateToPng(template: ReactNode): Promise<Buffer> {
    const fonts = await getFonts();
    const svg = await satori(template, {
        width: OG_IMAGE_WIDTH,
        height: OG_IMAGE_HEIGHT,
        fonts
    });
    const rendered = await renderAsync(svg);
    return rendered.asPng();
}

export async function generateGenericOgImage(): Promise<Buffer> {
    return renderTemplateToPng(<GenericOgTemplate />);
}

export async function generateThemeBuilderOgImage(): Promise<Buffer> {
    return renderTemplateToPng(<ThemeBuilderOgTemplate />);
}

export async function generateDocsOgImage(options: DocsOgImageOptions): Promise<Buffer> {
    return renderTemplateToPng(<DocsOgTemplate {...options} />);
}

let cachedFonts: Font[] | null = null;
async function getFonts(): Promise<Font[]> {
    if (cachedFonts) {
        return cachedFonts;
    }

    const publicDir = path.resolve(process.cwd(), "public");
    const [geistRegular, geistBold] = await Promise.all([
        fs.readFile(path.join(publicDir, "Geist-Regular.ttf")),
        fs.readFile(path.join(publicDir, "Geist-Bold.ttf"))
    ]);

    cachedFonts = [
        {
            data: geistRegular,
            name: "Geist",
            weight: 400,
            style: "normal"
        },
        {
            data: geistRegular,
            name: "Geist",
            weight: 500,
            style: "normal"
        },
        {
            data: geistBold,
            name: "Geist",
            weight: 600,
            style: "normal"
        },
        {
            data: geistBold,
            name: "Geist",
            weight: 700,
            style: "normal"
        },
        {
            data: geistBold,
            name: "Geist",
            weight: 800,
            style: "normal"
        }
    ];

    return cachedFonts;
}
