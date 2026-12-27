import fs from "node:fs/promises";
import path from "node:path";
import { renderAsync } from "@resvg/resvg-js";
import type { ReactNode } from "react";
import satori, { type Font } from "satori";

export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

const BG_DARK = "#080808";
const SURFACE = "rgba(255, 255, 255, 0.035)";
const BORDER = "rgba(255, 255, 255, 0.1)";
const TEXT_PRIMARY = "#fafafa";
const TEXT_SECONDARY = "#a1a1aa";
const TEXT_MUTED = "#71717a";

const ACCENT_PRIMARY = "#74a6f8";
const ACCENT_SECONDARY = "#908efd";

export interface DocsOgImageOptions {
    title: string;
    description?: string | null;
    section: string;
    sectionTitle?: string;
    page: string;
    isServerComponent?: boolean;
}

const SECTION_META: Record<string, { label: string; badge: string; accent: string }> = {
    guide: {
        label: "Guide",
        badge: "DOCUMENTATION",
        accent: ACCENT_PRIMARY
    },
    frameworks: {
        label: "Frameworks",
        badge: "FRAMEWORK SETUP",
        accent: ACCENT_PRIMARY
    },
    theming: {
        label: "Theming",
        badge: "THEMING & TOKENS",
        accent: ACCENT_SECONDARY
    },
    "ai-agents": {
        label: "AI Agents",
        badge: "AI-NATIVE DX",
        accent: ACCENT_SECONDARY
    },
    components: {
        label: "Components",
        badge: "UI COMPONENT",
        accent: ACCENT_PRIMARY
    }
};

function cleanDescription(raw?: string | null, maxLength = 165): string {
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

function getTitleFontSize(title: string): number {
    const len = title.length;
    if (len <= 12) return 82;
    if (len <= 20) return 70;
    if (len <= 30) return 58;
    return 48;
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
                fill={ACCENT_PRIMARY}
                fillOpacity="0.2"
                stroke="none"
            />
            <path
                d="M177.64 68.121 C151.87 88.641 139.87 122.121 105.28 130.301 C95 132.741 84.3 134.001 74.49 138.001 C30.26 156.001 34.08 213.391 34.08 253.001 L34.08 264.581 L544.7 264.581 L544.7 253.001 C544.7 247.371 544.56 241.741 544.23 236.111 C541.79 194.001 528.07 151.851 493.8 125.001 C459.91 98.491 414 96.461 380 70.461 C349.47 47.131 311.35 33.781 273.1 34.001 C238.349 34.32 204.72 46.34 177.64 68.121 Z"
                fill="none"
                stroke={ACCENT_PRIMARY}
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
    footerCenter
}: {
    children: ReactNode;
    topRight?: ReactNode;
    footerLeft?: ReactNode;
    footerRight?: ReactNode;
    footerCenter?: ReactNode;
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
            {footerCenter ? (
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: "100%",
                        paddingTop: 22,
                        borderTop: "1px solid rgba(255, 255, 255, 0.08)",
                        position: "relative"
                    }}
                >
                    <div style={{ display: "flex", alignItems: "center" }}>{footerCenter}</div>
                </div>
            ) : (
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
                    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                        {footerLeft}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                        {footerRight}
                    </div>
                </div>
            )}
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
            footerCenter={
                <span style={{ fontSize: 16, color: TEXT_MUTED, fontWeight: 500 }}>
                    dreamy-ui.com
                </span>
            }
            topRight={<Pill>AI-First Component Library</Pill>}
        >
            <div
                style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    textAlign: "center",
                    width: "100%",
                    gap: 22
                }}
            >
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        padding: "6px 16px",
                        borderRadius: 9999,
                        backgroundColor: "rgba(116, 166, 248, 0.1)",
                        border: "1px solid rgba(116, 166, 248, 0.25)",
                        color: ACCENT_PRIMARY,
                        fontSize: 13,
                        fontWeight: 700,
                        letterSpacing: "0.06em"
                    }}
                >
                    <span>ZERO-RUNTIME CSS · OWNED SOURCE</span>
                </div>

                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center"
                    }}
                >
                    <span
                        style={{
                            fontSize: 68,
                            fontWeight: 700,
                            lineHeight: 1.06,
                            letterSpacing: "-0.035em",
                            color: TEXT_PRIMARY
                        }}
                    >
                        Craft interfaces for
                    </span>
                    <span
                        style={{
                            fontSize: 68,
                            fontWeight: 700,
                            lineHeight: 1.06,
                            letterSpacing: "-0.035em",
                            color: ACCENT_PRIMARY
                        }}
                    >
                        humans and AI agents
                    </span>
                </div>

                <p
                    style={{
                        fontSize: 23,
                        lineHeight: 1.48,
                        color: TEXT_SECONDARY,
                        margin: 0,
                        maxWidth: 740,
                        textAlign: "center"
                    }}
                >
                    Accessible React components powered by Panda CSS with full semantic token
                    control, native MCP, Skills, and llms.txt.
                </p>
            </div>
        </OgShell>
    );
}

function ThemeBuilderOgTemplate() {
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
                        maxWidth: 580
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
                            backgroundColor: "rgba(144, 142, 253, 0.12)",
                            border: "1px solid rgba(144, 142, 253, 0.3)",
                            color: ACCENT_SECONDARY,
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
                                color: ACCENT_PRIMARY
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
                            maxWidth: 540
                        }}
                    >
                        Customize backgrounds, semantic palettes, typography, radii, and button
                        contrast with instant Panda CSS preset export.
                    </p>
                </div>

                {/* Right: Monochrome Theme Showcase (border-radius: none) */}
                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        width: 448,
                        height: 336,
                        borderRadius: 0,
                        backgroundColor: "#09090b",
                        border: "1px solid rgba(255, 255, 255, 0.16)",
                        padding: 20,
                        position: "relative",
                        overflow: "hidden",
                        boxShadow: "0 24px 60px rgba(0, 0, 0, 0.7)"
                    }}
                >
                    {/* Card Header: Square Mark + Title + Sharp Segmented Tabs */}
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            width: "100%"
                        }}
                    >
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    width: 28,
                                    height: 28,
                                    borderRadius: 0,
                                    backgroundColor: "#ffffff",
                                    color: "#09090b",
                                    fontSize: 13,
                                    fontWeight: 700
                                }}
                            >
                                M
                            </div>
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                <span
                                    style={{
                                        fontSize: 14,
                                        fontWeight: 700,
                                        color: "#fafafa"
                                    }}
                                >
                                    Monochrome
                                </span>
                                <div
                                    style={{
                                        display: "flex",
                                        padding: "2px 6px",
                                        borderRadius: 0,
                                        backgroundColor: "rgba(255, 255, 255, 0.08)",
                                        border: "1px solid rgba(255, 255, 255, 0.14)",
                                        color: "#d4d4d8",
                                        fontSize: 10,
                                        fontWeight: 700
                                    }}
                                >
                                    0px
                                </div>
                            </div>
                        </div>

                        {/* Segmented Tabs (0px radius) */}
                        <div
                            style={{
                                display: "flex",
                                borderRadius: 0,
                                backgroundColor: "#0c0c0e",
                                border: "1px solid rgba(255, 255, 255, 0.12)"
                            }}
                        >
                            <div
                                style={{
                                    display: "flex",
                                    padding: "5px 11px",
                                    borderRadius: 0,
                                    backgroundColor: "#27272a",
                                    color: "#fafafa",
                                    fontSize: 11,
                                    fontWeight: 600
                                }}
                            >
                                Preview
                            </div>
                            <div
                                style={{
                                    display: "flex",
                                    padding: "5px 11px",
                                    borderRadius: 0,
                                    color: "#71717a",
                                    fontSize: 11,
                                    fontWeight: 500
                                }}
                            >
                                Tokens
                            </div>
                        </div>
                    </div>

                    {/* Stat Cards Row (0px radius) */}
                    <div style={{ display: "flex", gap: 10, width: "100%" }}>
                        <div
                            style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: 6,
                                flex: 1,
                                padding: "11px 12px",
                                borderRadius: 0,
                                backgroundColor: "#0d0d10",
                                border: "1px solid rgba(255, 255, 255, 0.1)"
                            }}
                        >
                            <span style={{ fontSize: 11, color: "#a1a1aa" }}>Net Revenue</span>
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between"
                                }}
                            >
                                <span style={{ fontSize: 18, fontWeight: 700, color: "#fafafa" }}>
                                    $142,840
                                </span>
                                <div
                                    style={{
                                        display: "flex",
                                        padding: "2px 6px",
                                        borderRadius: 0,
                                        backgroundColor: "rgba(34, 197, 94, 0.14)",
                                        color: "#4ade80",
                                        fontSize: 10,
                                        fontWeight: 700
                                    }}
                                >
                                    +18.4%
                                </div>
                            </div>
                        </div>

                        <div
                            style={{
                                display: "flex",
                                flexDirection: "column",
                                justifyContent: "space-between",
                                width: 158,
                                padding: "11px 12px",
                                borderRadius: 0,
                                backgroundColor: "#0d0d10",
                                border: "1px solid rgba(255, 255, 255, 0.1)"
                            }}
                        >
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between"
                                }}
                            >
                                <span style={{ fontSize: 11, color: "#a1a1aa" }}>Reserve</span>
                                <span style={{ fontSize: 13, fontWeight: 700, color: "#fafafa" }}>
                                    28%
                                </span>
                            </div>
                            <div
                                style={{
                                    display: "flex",
                                    width: "100%",
                                    height: 3,
                                    borderRadius: 0,
                                    backgroundColor: "#27272a"
                                }}
                            >
                                <div
                                    style={{
                                        display: "flex",
                                        width: "28%",
                                        height: 3,
                                        borderRadius: 0,
                                        backgroundColor: "#ffffff"
                                    }}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Input + Checkbox (0px radius) */}
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 10,
                            padding: "12px 14px",
                            borderRadius: 0,
                            backgroundColor: "#0d0d10",
                            border: "1px solid rgba(255, 255, 255, 0.1)"
                        }}
                    >
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                padding: "8px 10px",
                                borderRadius: 0,
                                backgroundColor: "#09090b",
                                border: "1px solid rgba(255, 255, 255, 0.16)"
                            }}
                        >
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                <svg
                                    aria-hidden="true"
                                    height="13"
                                    viewBox="0 0 16 16"
                                    width="13"
                                    xmlns="http://www.w3.org/2000/svg"
                                >
                                    <circle
                                        cx="7"
                                        cy="7"
                                        fill="none"
                                        r="4.5"
                                        stroke="#71717a"
                                        strokeWidth="1.5"
                                    />
                                    <path
                                        d="M10.5 10.5L13.5 13.5"
                                        stroke="#71717a"
                                        strokeLinecap="round"
                                        strokeWidth="1.5"
                                    />
                                </svg>
                                <span style={{ fontSize: 12, color: "#e4e4e7", fontWeight: 500 }}>
                                    Linear Labs
                                </span>
                            </div>
                            <div
                                style={{
                                    display: "flex",
                                    padding: "2px 6px",
                                    borderRadius: 0,
                                    backgroundColor: "#18181b",
                                    border: "1px solid rgba(255, 255, 255, 0.14)",
                                    color: "#a1a1aa",
                                    fontSize: 10,
                                    fontWeight: 600
                                }}
                            >
                                Ctrl K
                            </div>
                        </div>

                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between"
                            }}
                        >
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        width: 15,
                                        height: 15,
                                        borderRadius: 0,
                                        backgroundColor: "#ffffff"
                                    }}
                                >
                                    <svg
                                        aria-hidden="true"
                                        height="11"
                                        viewBox="0 0 16 16"
                                        width="11"
                                        xmlns="http://www.w3.org/2000/svg"
                                    >
                                        <path
                                            d="M3.5 8.5L6.5 11.5L12.5 4.5"
                                            fill="none"
                                            stroke="#09090b"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2.4"
                                        />
                                    </svg>
                                </div>
                                <span style={{ fontSize: 12, color: "#e4e4e7", fontWeight: 500 }}>
                                    Send automated PDF receipt
                                </span>
                            </div>
                            <span style={{ fontSize: 11, color: "#71717a" }}>radius: none</span>
                        </div>
                    </div>

                    {/* Footer: Outline + Solid Buttons (0px radius) */}
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            width: "100%"
                        }}
                    >
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                            <span style={{ fontSize: 11, color: "#a1a1aa", fontWeight: 500 }}>
                                Instant RTP
                            </span>
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    width: 13,
                                    height: 13,
                                    borderRadius: 9999,
                                    border: "1.5px solid #ffffff"
                                }}
                            >
                                <div
                                    style={{
                                        display: "flex",
                                        width: 6,
                                        height: 6,
                                        borderRadius: 9999,
                                        backgroundColor: "#ffffff"
                                    }}
                                />
                            </div>
                        </div>

                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <div
                                style={{
                                    display: "flex",
                                    padding: "7px 12px",
                                    borderRadius: 0,
                                    backgroundColor: "transparent",
                                    border: "1px solid rgba(255, 255, 255, 0.16)",
                                    color: "#e4e4e7",
                                    fontSize: 12,
                                    fontWeight: 500
                                }}
                            >
                                Export CSV
                            </div>
                            <div
                                style={{
                                    display: "flex",
                                    padding: "7px 14px",
                                    borderRadius: 0,
                                    backgroundColor: "#ffffff",
                                    color: "#09090b",
                                    fontSize: 12,
                                    fontWeight: 700
                                }}
                            >
                                + New Payout
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </OgShell>
    );
}

function DocsOgTemplate(options: DocsOgImageOptions) {
    const isComponent = options.section.toLowerCase() === "components";
    const meta = SECTION_META[options.section.toLowerCase()] ?? {
        label: options.sectionTitle ?? options.section,
        badge: "DOCUMENTATION",
        accent: ACCENT_PRIMARY
    };

    const sectionLabel = options.sectionTitle ?? meta.label;
    const description = cleanDescription(options.description);
    const titleSize = getTitleFontSize(options.title);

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
                        <span style={{ color: ACCENT_PRIMARY, fontSize: 14, fontWeight: 700 }}>
                            $
                        </span>
                        <span style={{ color: TEXT_PRIMARY, fontSize: 14, fontWeight: 500 }}>
                            bunx @dreamy-ui/cli add {options.page}
                        </span>
                    </div>
                ) : (
                    <span style={{ fontSize: 15, color: TEXT_SECONDARY, fontWeight: 500 }}>
                        Zero-Runtime · UI SDK · Panda CSS
                    </span>
                )
            }
            footerRight={
                <span style={{ fontSize: 15, color: TEXT_MUTED, fontWeight: 500 }}>
                    dreamy-ui.com/docs/{options.section}/{options.page}
                </span>
            }
            topRight={
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    {isComponent && typeof options.isServerComponent === "boolean" ? (
                        <Pill
                            bg={
                                options.isServerComponent
                                    ? "rgba(116, 166, 248, 0.12)"
                                    : "rgba(144, 142, 253, 0.12)"
                            }
                            borderColor={
                                options.isServerComponent
                                    ? "rgba(116, 166, 248, 0.28)"
                                    : "rgba(144, 142, 253, 0.28)"
                            }
                            color={options.isServerComponent ? ACCENT_PRIMARY : ACCENT_SECONDARY}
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
                    flexDirection: "column",
                    gap: 20,
                    maxWidth: 940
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
                        backgroundColor:
                            meta.accent === ACCENT_SECONDARY
                                ? "rgba(144, 142, 253, 0.12)"
                                : "rgba(116, 166, 248, 0.12)",
                        border:
                            meta.accent === ACCENT_SECONDARY
                                ? "1px solid rgba(144, 142, 253, 0.3)"
                                : "1px solid rgba(116, 166, 248, 0.28)",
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
                        lineHeight: 1.05,
                        letterSpacing: "-0.035em",
                        color: TEXT_PRIMARY,
                        margin: 0
                    }}
                >
                    {options.title}
                </h1>

                <p
                    style={{
                        fontSize: 26,
                        lineHeight: 1.46,
                        color: TEXT_SECONDARY,
                        margin: 0,
                        maxWidth: 860
                    }}
                >
                    {description}
                </p>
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
