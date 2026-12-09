import type { ReactNode } from "react";

const ACCENT_BLUE = "#74a6f8";
const ACCENT_PINK = "#fd8ebc";
const ACCENT_AMBER = "#fbb36a";
const ACCENT_GREEN = "#4ade80";

const SURFACE = "rgba(255, 255, 255, 0.04)";
const SURFACE_STRONG = "rgba(255, 255, 255, 0.08)";
const BORDER = "rgba(255, 255, 255, 0.11)";
const BORDER_SUBTLE = "rgba(255, 255, 255, 0.07)";
const TEXT_MAIN = "#f4f4f5";
const TEXT_MUTED = "#a1a1aa";
const TEXT_DIM = "#71717a";

function hexToRgba(hex: string, alpha: number): string {
    const clean = hex.replace("#", "");
    const r = Number.parseInt(clean.slice(0, 2), 16);
    const g = Number.parseInt(clean.slice(2, 4), 16);
    const b = Number.parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function PreviewFrame({
    children,
    accent = ACCENT_BLUE
}: {
    children: ReactNode;
    accent?: string;
}) {
    return (
        <div
            style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                width: 344,
                height: 300,
                borderRadius: 24,
                backgroundColor: "#0d0d11",
                border: `1px solid ${BORDER}`,
                position: "relative",
                overflow: "hidden",
                padding: 28,
                boxShadow: "0 24px 60px rgba(0, 0, 0, 0.55)"
            }}
        >
            {/* Subtle top hairline shimmer */}
            <div
                style={{
                    position: "absolute",
                    top: 0,
                    left: 36,
                    right: 36,
                    height: 1,
                    background: `linear-gradient(90deg, rgba(13, 13, 17, 0), ${accent}, rgba(13, 13, 17, 0))`,
                    opacity: 0.55
                }}
            />
            {/* Soft inner ambient glow */}
            <div
                style={{
                    position: "absolute",
                    top: -60,
                    right: -60,
                    width: 240,
                    height: 240,
                    borderRadius: 9999,
                    backgroundImage: `radial-gradient(circle, ${hexToRgba(accent, 0.16)} 0%, rgba(13, 13, 17, 0) 70%)`
                }}
            />
            <div
                style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "100%",
                    height: "100%"
                }}
            >
                {children}
            </div>
        </div>
    );
}

function SkeletonLine({
    width = "100%",
    height = 10,
    color = SURFACE_STRONG
}: {
    width?: number | string;
    height?: number;
    color?: string;
}) {
    return (
        <div
            style={{
                display: "flex",
                width,
                height,
                borderRadius: 9999,
                backgroundColor: color
            }}
        />
    );
}

function CheckIcon({ color = "#080808", size = 12 }: { color?: string; size?: number }) {
    return (
        <svg
            aria-hidden="true"
            height={size}
            viewBox="0 0 16 16"
            width={size}
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M3.5 8.5L6.5 11.5L12.5 4.5"
                fill="none"
                stroke={color}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.2"
            />
        </svg>
    );
}

function ChevronIcon({
    direction = "down",
    color = TEXT_MUTED,
    size = 14
}: {
    direction?: "up" | "down" | "right" | "left";
    color?: string;
    size?: number;
}) {
    const path =
        direction === "up"
            ? "M4 10L8 6L12 10"
            : direction === "right"
              ? "M6 4L10 8L6 12"
              : direction === "left"
                ? "M10 4L6 8L10 12"
                : "M4 6L8 10L12 6";

    return (
        <svg
            aria-hidden="true"
            height={size}
            viewBox="0 0 16 16"
            width={size}
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d={path}
                fill="none"
                stroke={color}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.8"
            />
        </svg>
    );
}

export function renderComponentPreview(slug: string): ReactNode {
    switch (slug) {
        case "button":
            return (
                <PreviewFrame accent={ACCENT_BLUE}>
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 14,
                            width: "100%",
                            alignItems: "center"
                        }}
                    >
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: 10,
                                padding: "14px 28px",
                                borderRadius: 12,
                                backgroundColor: ACCENT_BLUE,
                                color: "#080808",
                                fontSize: 18,
                                fontWeight: 700,
                                boxShadow: "0 8px 24px rgba(116, 166, 248, 0.28)"
                            }}
                        >
                            <span>Continue</span>
                            <ChevronIcon
                                color="#080808"
                                direction="right"
                                size={16}
                            />
                        </div>
                        <div style={{ display: "flex", gap: 10 }}>
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    padding: "10px 18px",
                                    borderRadius: 10,
                                    backgroundColor: SURFACE,
                                    border: `1px solid ${BORDER}`,
                                    color: TEXT_MAIN,
                                    fontSize: 14,
                                    fontWeight: 500
                                }}
                            >
                                Outline
                            </div>
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    padding: "10px 18px",
                                    borderRadius: 10,
                                    backgroundColor: "rgba(253, 142, 188, 0.14)",
                                    border: "1px solid rgba(253, 142, 188, 0.28)",
                                    color: ACCENT_PINK,
                                    fontSize: 14,
                                    fontWeight: 500
                                }}
                            >
                                Secondary
                            </div>
                        </div>
                    </div>
                </PreviewFrame>
            );

        case "close-button":
            return (
                <PreviewFrame accent={ACCENT_PINK}>
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 16
                        }}
                    >
                        {[36, 48, 60].map((sz, i) => (
                            <div
                                key={sz}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    width: sz,
                                    height: sz,
                                    borderRadius: 12,
                                    backgroundColor: i === 1 ? SURFACE_STRONG : SURFACE,
                                    border: `1px solid ${i === 1 ? "rgba(255,255,255,0.22)" : BORDER}`
                                }}
                            >
                                <svg
                                    aria-hidden="true"
                                    height={sz * 0.4}
                                    viewBox="0 0 16 16"
                                    width={sz * 0.4}
                                    xmlns="http://www.w3.org/2000/svg"
                                >
                                    <path
                                        d="M4 4L12 12M12 4L4 12"
                                        stroke={i === 1 ? TEXT_MAIN : TEXT_MUTED}
                                        strokeLinecap="round"
                                        strokeWidth="1.8"
                                    />
                                </svg>
                            </div>
                        ))}
                    </div>
                </PreviewFrame>
            );

        case "action-bar":
            return (
                <PreviewFrame accent={ACCENT_BLUE}>
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 16,
                            width: "100%",
                            alignItems: "center"
                        }}
                    >
                        <div style={{ display: "flex", gap: 8, width: "100%" }}>
                            <SkeletonLine
                                color={SURFACE}
                                height={42}
                                width="50%"
                            />
                            <SkeletonLine
                                color={SURFACE}
                                height={42}
                                width="50%"
                            />
                        </div>
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                width: "100%",
                                padding: "12px 16px",
                                borderRadius: 14,
                                backgroundColor: "#141419",
                                border: `1px solid ${BORDER}`,
                                boxShadow: "0 12px 30px rgba(0,0,0,0.45)"
                            }}
                        >
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 8,
                                    fontSize: 13,
                                    color: TEXT_MAIN,
                                    fontWeight: 500
                                }}
                            >
                                <div
                                    style={{
                                        display: "flex",
                                        padding: "3px 8px",
                                        borderRadius: 6,
                                        backgroundColor: "rgba(116,166,248,0.16)",
                                        color: ACCENT_BLUE,
                                        fontSize: 12,
                                        fontWeight: 700
                                    }}
                                >
                                    3
                                </div>
                                <span>selected</span>
                            </div>
                            <div style={{ display: "flex", gap: 8 }}>
                                <div
                                    style={{
                                        display: "flex",
                                        padding: "6px 12px",
                                        borderRadius: 8,
                                        backgroundColor: SURFACE_STRONG,
                                        color: TEXT_MAIN,
                                        fontSize: 12
                                    }}
                                >
                                    Share
                                </div>
                                <div
                                    style={{
                                        display: "flex",
                                        padding: "6px 12px",
                                        borderRadius: 8,
                                        backgroundColor: "rgba(253,142,188,0.16)",
                                        color: ACCENT_PINK,
                                        fontSize: 12,
                                        fontWeight: 600
                                    }}
                                >
                                    Delete
                                </div>
                            </div>
                        </div>
                    </div>
                </PreviewFrame>
            );

        case "input":
        case "field":
        case "fieldset":
        case "editable":
            return (
                <PreviewFrame accent={ACCENT_BLUE}>
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 10,
                            width: "100%"
                        }}
                    >
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                            <span style={{ fontSize: 13, color: TEXT_MAIN, fontWeight: 500 }}>
                                Workspace URL
                            </span>
                            <span style={{ fontSize: 12, color: ACCENT_BLUE }}>Required</span>
                        </div>
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                padding: "12px 14px",
                                borderRadius: 12,
                                backgroundColor: "#131318",
                                border: `1.5px solid ${ACCENT_BLUE}`,
                                boxShadow: "0 0 0 3px rgba(116, 166, 248, 0.14)"
                            }}
                        >
                            <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
                                <span style={{ fontSize: 15, color: TEXT_MAIN }}>dreamy-ui</span>
                                <div
                                    style={{
                                        display: "flex",
                                        width: 2,
                                        height: 18,
                                        backgroundColor: ACCENT_BLUE
                                    }}
                                />
                            </div>
                            <span style={{ fontSize: 12, color: TEXT_DIM }}>.com</span>
                        </div>
                        <span style={{ fontSize: 12, color: TEXT_DIM }}>
                            Zero-runtime styles with ARIA wiring
                        </span>
                    </div>
                </PreviewFrame>
            );

        case "textarea":
            return (
                <PreviewFrame accent={ACCENT_BLUE}>
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "space-between",
                            width: "100%",
                            height: 136,
                            padding: 16,
                            borderRadius: 14,
                            backgroundColor: "#131318",
                            border: "1.5px solid rgba(116, 166, 248, 0.55)"
                        }}
                    >
                        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                            <SkeletonLine
                                color={TEXT_MAIN}
                                height={8}
                                width="78%"
                            />
                            <SkeletonLine
                                color={SURFACE_STRONG}
                                height={8}
                                width="92%"
                            />
                            <SkeletonLine
                                color={SURFACE_STRONG}
                                height={8}
                                width="54%"
                            />
                        </div>
                        <div style={{ display: "flex", justifyContent: "flex-end" }}>
                            <svg
                                aria-hidden="true"
                                height="14"
                                viewBox="0 0 14 14"
                                width="14"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <path
                                    d="M12 4L4 12M12 8.5L8.5 12"
                                    stroke={TEXT_DIM}
                                    strokeLinecap="round"
                                    strokeWidth="1.5"
                                />
                            </svg>
                        </div>
                    </div>
                </PreviewFrame>
            );

        case "pin-input":
            return (
                <PreviewFrame accent={ACCENT_BLUE}>
                    <div style={{ display: "flex", gap: 12 }}>
                        {["4", "8", "2", ""].map((digit, idx) => (
                            <div
                                key={`${idx}-${digit}`}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    width: 56,
                                    height: 64,
                                    borderRadius: 14,
                                    backgroundColor: "#131318",
                                    border:
                                        idx === 3
                                            ? `1.5px solid ${ACCENT_BLUE}`
                                            : `1px solid ${BORDER}`,
                                    color: TEXT_MAIN,
                                    fontSize: 24,
                                    fontWeight: 700,
                                    boxShadow:
                                        idx === 3 ? "0 0 0 3px rgba(116, 166, 248, 0.14)" : "none"
                                }}
                            >
                                {idx === 3 ? (
                                    <div
                                        style={{
                                            display: "flex",
                                            width: 2,
                                            height: 22,
                                            backgroundColor: ACCENT_BLUE
                                        }}
                                    />
                                ) : (
                                    digit
                                )}
                            </div>
                        ))}
                    </div>
                </PreviewFrame>
            );

        case "time-input":
            return (
                <PreviewFrame accent={ACCENT_BLUE}>
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            width: "100%",
                            padding: "14px 18px",
                            borderRadius: 14,
                            backgroundColor: "#131318",
                            border: `1px solid ${BORDER}`
                        }}
                    >
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <div
                                style={{
                                    display: "flex",
                                    padding: "6px 10px",
                                    borderRadius: 8,
                                    backgroundColor: "rgba(116,166,248,0.16)",
                                    color: ACCENT_BLUE,
                                    fontSize: 20,
                                    fontWeight: 700
                                }}
                            >
                                14
                            </div>
                            <span style={{ fontSize: 20, color: TEXT_DIM, fontWeight: 700 }}>
                                :
                            </span>
                            <div
                                style={{
                                    display: "flex",
                                    padding: "6px 10px",
                                    borderRadius: 8,
                                    backgroundColor: SURFACE,
                                    color: TEXT_MAIN,
                                    fontSize: 20,
                                    fontWeight: 700
                                }}
                            >
                                30
                            </div>
                        </div>
                        <svg
                            aria-hidden="true"
                            height="20"
                            viewBox="0 0 24 24"
                            width="20"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <circle
                                cx="12"
                                cy="12"
                                fill="none"
                                r="9"
                                stroke={TEXT_MUTED}
                                strokeWidth="1.8"
                            />
                            <path
                                d="M12 7V12L15.5 14"
                                fill="none"
                                stroke={ACCENT_BLUE}
                                strokeLinecap="round"
                                strokeWidth="1.8"
                            />
                        </svg>
                    </div>
                </PreviewFrame>
            );

        case "file-upload":
            return (
                <PreviewFrame accent={ACCENT_BLUE}>
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 12,
                            width: "100%",
                            height: 170,
                            borderRadius: 16,
                            border: "1.5px dashed rgba(116, 166, 248, 0.42)",
                            backgroundColor: "rgba(116, 166, 248, 0.04)"
                        }}
                    >
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                width: 44,
                                height: 44,
                                borderRadius: 12,
                                backgroundColor: "rgba(116, 166, 248, 0.14)"
                            }}
                        >
                            <svg
                                aria-hidden="true"
                                height="22"
                                viewBox="0 0 24 24"
                                width="22"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <path
                                    d="M12 16V4M12 4L7.5 8.5M12 4L16.5 8.5M4 17V18C4 19.1 4.9 20 6 20H18C19.1 20 20 19.1 20 18V17"
                                    fill="none"
                                    stroke={ACCENT_BLUE}
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                />
                            </svg>
                        </div>
                        <span style={{ fontSize: 14, color: TEXT_MAIN, fontWeight: 500 }}>
                            Drop files here to upload
                        </span>
                        <span style={{ fontSize: 12, color: TEXT_DIM }}>PNG, JPG up to 10MB</span>
                    </div>
                </PreviewFrame>
            );

        case "select":
        case "autocomplete":
        case "menu":
            return (
                <PreviewFrame accent={ACCENT_BLUE}>
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 8,
                            width: "100%"
                        }}
                    >
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                padding: "10px 14px",
                                borderRadius: 11,
                                backgroundColor: "#141419",
                                border: `1px solid ${ACCENT_BLUE}88`,
                                color: TEXT_MAIN,
                                fontSize: 14,
                                fontWeight: 500
                            }}
                        >
                            <span>{slug === "menu" ? "Actions" : "React 19"}</span>
                            <ChevronIcon
                                color={ACCENT_BLUE}
                                direction="up"
                            />
                        </div>
                        <div
                            style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: 4,
                                padding: 6,
                                borderRadius: 12,
                                backgroundColor: "#141419",
                                border: `1px solid ${BORDER}`
                            }}
                        >
                            {[
                                { label: slug === "menu" ? "New File" : "React 19", active: true },
                                {
                                    label: slug === "menu" ? "Duplicate" : "Panda CSS",
                                    active: false
                                },
                                { label: slug === "menu" ? "Archive" : "TypeScript", active: false }
                            ].map((item) => (
                                <div
                                    key={item.label}
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        padding: "8px 10px",
                                        borderRadius: 8,
                                        backgroundColor: item.active
                                            ? "rgba(116, 166, 248, 0.14)"
                                            : "transparent",
                                        color: item.active ? ACCENT_BLUE : TEXT_MUTED,
                                        fontSize: 13,
                                        fontWeight: item.active ? 600 : 400
                                    }}
                                >
                                    <span>{item.label}</span>
                                    {item.active ? (
                                        <CheckIcon
                                            color={ACCENT_BLUE}
                                            size={14}
                                        />
                                    ) : null}
                                </div>
                            ))}
                        </div>
                    </div>
                </PreviewFrame>
            );

        case "checkbox":
        case "checkbox-card":
            return (
                <PreviewFrame accent={ACCENT_BLUE}>
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 10,
                            width: "100%"
                        }}
                    >
                        {[
                            { title: "Zero-runtime CSS", checked: true },
                            { title: "Accessible ARIA", checked: true },
                            { title: "Custom tokens", checked: false }
                        ].map((item) => (
                            <div
                                key={item.title}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 12,
                                    padding: "12px 14px",
                                    borderRadius: 12,
                                    backgroundColor: item.checked
                                        ? "rgba(116, 166, 248, 0.08)"
                                        : SURFACE,
                                    border: `1px solid ${item.checked ? "rgba(116, 166, 248, 0.35)" : BORDER_SUBTLE}`
                                }}
                            >
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        width: 20,
                                        height: 20,
                                        borderRadius: 6,
                                        backgroundColor: item.checked ? ACCENT_BLUE : "transparent",
                                        border: item.checked ? "none" : `1.5px solid ${TEXT_DIM}`
                                    }}
                                >
                                    {item.checked ? <CheckIcon size={12} /> : null}
                                </div>
                                <span
                                    style={{
                                        fontSize: 14,
                                        color: item.checked ? TEXT_MAIN : TEXT_MUTED,
                                        fontWeight: 500
                                    }}
                                >
                                    {item.title}
                                </span>
                            </div>
                        ))}
                    </div>
                </PreviewFrame>
            );

        case "radio":
        case "radio-card":
            return (
                <PreviewFrame accent={ACCENT_PINK}>
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 12,
                            width: "100%"
                        }}
                    >
                        {[
                            { title: "Pro Plan", meta: "Unlimited themes", selected: true },
                            { title: "Starter", meta: "Core primitives", selected: false }
                        ].map((item) => (
                            <div
                                key={item.title}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    padding: "14px 16px",
                                    borderRadius: 14,
                                    backgroundColor: item.selected
                                        ? "rgba(253, 142, 188, 0.08)"
                                        : SURFACE,
                                    border: `1px solid ${item.selected ? "rgba(253, 142, 188, 0.38)" : BORDER_SUBTLE}`
                                }}
                            >
                                <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                                    <span
                                        style={{ fontSize: 14, color: TEXT_MAIN, fontWeight: 600 }}
                                    >
                                        {item.title}
                                    </span>
                                    <span style={{ fontSize: 12, color: TEXT_MUTED }}>
                                        {item.meta}
                                    </span>
                                </div>
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        width: 20,
                                        height: 20,
                                        borderRadius: 9999,
                                        border: `2px solid ${item.selected ? ACCENT_PINK : TEXT_DIM}`
                                    }}
                                >
                                    {item.selected ? (
                                        <div
                                            style={{
                                                display: "flex",
                                                width: 10,
                                                height: 10,
                                                borderRadius: 9999,
                                                backgroundColor: ACCENT_PINK
                                            }}
                                        />
                                    ) : null}
                                </div>
                            </div>
                        ))}
                    </div>
                </PreviewFrame>
            );

        case "switch":
            return (
                <PreviewFrame accent={ACCENT_BLUE}>
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 16,
                            width: "100%"
                        }}
                    >
                        {[
                            { label: "Dark Mode", on: true, color: ACCENT_BLUE },
                            { label: "Reduced Motion", on: false, color: SURFACE_STRONG }
                        ].map((row) => (
                            <div
                                key={row.label}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    padding: "14px 16px",
                                    borderRadius: 14,
                                    backgroundColor: SURFACE,
                                    border: `1px solid ${BORDER_SUBTLE}`
                                }}
                            >
                                <span style={{ fontSize: 15, color: TEXT_MAIN, fontWeight: 500 }}>
                                    {row.label}
                                </span>
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: row.on ? "flex-end" : "flex-start",
                                        width: 52,
                                        height: 28,
                                        padding: 3,
                                        borderRadius: 9999,
                                        backgroundColor: row.on
                                            ? row.color
                                            : "rgba(255,255,255,0.14)"
                                    }}
                                >
                                    <div
                                        style={{
                                            display: "flex",
                                            width: 22,
                                            height: 22,
                                            borderRadius: 9999,
                                            backgroundColor: row.on ? "#080808" : TEXT_MAIN
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </PreviewFrame>
            );

        case "slider":
        case "range-slider":
            return (
                <PreviewFrame accent={ACCENT_BLUE}>
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 18,
                            width: "100%"
                        }}
                    >
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                            <span style={{ fontSize: 13, color: TEXT_MUTED }}>
                                {slug === "range-slider" ? "Price Range" : "Opacity"}
                            </span>
                            <span style={{ fontSize: 13, color: ACCENT_BLUE, fontWeight: 600 }}>
                                {slug === "range-slider" ? "$24 – $78" : "72%"}
                            </span>
                        </div>
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                position: "relative",
                                width: "100%",
                                height: 24
                            }}
                        >
                            <div
                                style={{
                                    display: "flex",
                                    width: "100%",
                                    height: 8,
                                    borderRadius: 9999,
                                    backgroundColor: SURFACE_STRONG
                                }}
                            />
                            <div
                                style={{
                                    position: "absolute",
                                    left: slug === "range-slider" ? "24%" : "0%",
                                    width: slug === "range-slider" ? "54%" : "72%",
                                    height: 8,
                                    borderRadius: 9999,
                                    background: `linear-gradient(90deg, ${ACCENT_BLUE}, ${ACCENT_PINK})`
                                }}
                            />
                            {slug === "range-slider" ? (
                                <div
                                    style={{
                                        position: "absolute",
                                        left: "21%",
                                        width: 20,
                                        height: 20,
                                        borderRadius: 9999,
                                        backgroundColor: TEXT_MAIN,
                                        border: `3px solid ${ACCENT_BLUE}`
                                    }}
                                />
                            ) : null}
                            <div
                                style={{
                                    position: "absolute",
                                    left: slug === "range-slider" ? "74%" : "68%",
                                    width: 20,
                                    height: 20,
                                    borderRadius: 9999,
                                    backgroundColor: TEXT_MAIN,
                                    border: `3px solid ${slug === "range-slider" ? ACCENT_PINK : ACCENT_BLUE}`
                                }}
                            />
                        </div>
                    </div>
                </PreviewFrame>
            );

        case "date-picker":
        case "date-range-picker": {
            const isRange = slug === "date-range-picker";
            const days = [
                "10",
                "11",
                "12",
                "13",
                "14",
                "15",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23"
            ];
            return (
                <PreviewFrame accent={ACCENT_BLUE}>
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 12,
                            width: "100%"
                        }}
                    >
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                width: "100%"
                            }}
                        >
                            <span style={{ fontSize: 14, color: TEXT_MAIN, fontWeight: 600 }}>
                                December 2026
                            </span>
                            <div style={{ display: "flex", gap: 6 }}>
                                <ChevronIcon direction="left" />
                                <ChevronIcon direction="right" />
                            </div>
                        </div>
                        <div
                            style={{
                                display: "flex",
                                flexWrap: "wrap",
                                gap: 6,
                                width: "100%"
                            }}
                        >
                            {days.map((day, idx) => {
                                const isStart = idx === 3;
                                const isEnd = isRange && idx === 7;
                                const inBetween = isRange && idx > 3 && idx < 7;
                                return (
                                    <div
                                        key={day}
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            width: 34,
                                            height: 34,
                                            borderRadius: 9,
                                            backgroundColor:
                                                isStart || isEnd
                                                    ? ACCENT_BLUE
                                                    : inBetween
                                                      ? "rgba(116, 166, 248, 0.16)"
                                                      : SURFACE,
                                            color:
                                                isStart || isEnd
                                                    ? "#080808"
                                                    : inBetween
                                                      ? ACCENT_BLUE
                                                      : TEXT_MUTED,
                                            fontSize: 13,
                                            fontWeight: isStart || isEnd ? 700 : 500
                                        }}
                                    >
                                        {day}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </PreviewFrame>
            );
        }

        case "modal":
        case "drawer":
            return (
                <PreviewFrame accent={ACCENT_PINK}>
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "space-between",
                            width: "100%",
                            height: 185,
                            padding: 18,
                            borderRadius: 16,
                            backgroundColor: "#14141a",
                            border: `1px solid ${BORDER}`,
                            boxShadow: "0 18px 40px rgba(0,0,0,0.6)"
                        }}
                    >
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between"
                            }}
                        >
                            <span style={{ fontSize: 15, color: TEXT_MAIN, fontWeight: 700 }}>
                                {slug === "drawer" ? "Navigation Drawer" : "Confirm Action"}
                            </span>
                            <div
                                style={{
                                    display: "flex",
                                    width: 22,
                                    height: 22,
                                    borderRadius: 6,
                                    backgroundColor: SURFACE,
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontSize: 12,
                                    color: TEXT_MUTED
                                }}
                            >
                                ×
                            </div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                            <SkeletonLine
                                color={SURFACE_STRONG}
                                height={8}
                                width="90%"
                            />
                            <SkeletonLine
                                color={SURFACE}
                                height={8}
                                width="68%"
                            />
                        </div>
                        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                            <div
                                style={{
                                    display: "flex",
                                    padding: "7px 14px",
                                    borderRadius: 8,
                                    backgroundColor: SURFACE,
                                    color: TEXT_MUTED,
                                    fontSize: 12
                                }}
                            >
                                Cancel
                            </div>
                            <div
                                style={{
                                    display: "flex",
                                    padding: "7px 14px",
                                    borderRadius: 8,
                                    backgroundColor: ACCENT_BLUE,
                                    color: "#080808",
                                    fontSize: 12,
                                    fontWeight: 700
                                }}
                            >
                                Confirm
                            </div>
                        </div>
                    </div>
                </PreviewFrame>
            );

        case "popover":
        case "hover-card":
        case "tooltip":
            return (
                <PreviewFrame accent={ACCENT_BLUE}>
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            gap: 12,
                            width: "100%"
                        }}
                    >
                        <div
                            style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: 8,
                                width: slug === "tooltip" ? 200 : "100%",
                                padding: slug === "tooltip" ? "10px 14px" : 16,
                                borderRadius: 14,
                                backgroundColor: "#15151c",
                                border: `1px solid ${BORDER}`,
                                alignItems: slug === "tooltip" ? "center" : "flex-start"
                            }}
                        >
                            {slug === "tooltip" ? (
                                <span style={{ fontSize: 13, color: TEXT_MAIN, fontWeight: 500 }}>
                                    Copy to clipboard ⌘C
                                </span>
                            ) : (
                                <>
                                    <span
                                        style={{ fontSize: 14, color: TEXT_MAIN, fontWeight: 600 }}
                                    >
                                        Dreamy UI Preset
                                    </span>
                                    <SkeletonLine
                                        color={SURFACE_STRONG}
                                        height={8}
                                        width="88%"
                                    />
                                    <SkeletonLine
                                        color={SURFACE}
                                        height={8}
                                        width="62%"
                                    />
                                </>
                            )}
                        </div>
                        <div
                            style={{
                                display: "flex",
                                padding: "8px 16px",
                                borderRadius: 10,
                                backgroundColor: SURFACE,
                                border: `1px solid ${ACCENT_BLUE}66`,
                                color: ACCENT_BLUE,
                                fontSize: 13,
                                fontWeight: 600
                            }}
                        >
                            Trigger
                        </div>
                    </div>
                </PreviewFrame>
            );

        case "alert":
        case "toast":
            return (
                <PreviewFrame accent={ACCENT_GREEN}>
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 12,
                            width: "100%"
                        }}
                    >
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 12,
                                padding: "14px 16px",
                                borderRadius: 14,
                                backgroundColor: "rgba(74, 222, 128, 0.08)",
                                border: "1px solid rgba(74, 222, 128, 0.28)"
                            }}
                        >
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    width: 24,
                                    height: 24,
                                    borderRadius: 9999,
                                    backgroundColor: ACCENT_GREEN
                                }}
                            >
                                <CheckIcon size={13} />
                            </div>
                            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                                <span style={{ fontSize: 14, color: TEXT_MAIN, fontWeight: 600 }}>
                                    Changes saved
                                </span>
                                <span style={{ fontSize: 12, color: TEXT_MUTED }}>
                                    Theme tokens updated cleanly.
                                </span>
                            </div>
                        </div>
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 12,
                                padding: "12px 16px",
                                borderRadius: 14,
                                backgroundColor: "rgba(116, 166, 248, 0.08)",
                                border: "1px solid rgba(116, 166, 248, 0.25)"
                            }}
                        >
                            <div
                                style={{
                                    display: "flex",
                                    width: 10,
                                    height: 10,
                                    borderRadius: 9999,
                                    backgroundColor: ACCENT_BLUE
                                }}
                            />
                            <SkeletonLine
                                color={SURFACE_STRONG}
                                height={8}
                                width="70%"
                            />
                        </div>
                    </div>
                </PreviewFrame>
            );

        case "progress":
            return (
                <PreviewFrame accent={ACCENT_BLUE}>
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 14,
                            width: "100%"
                        }}
                    >
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                            <span style={{ fontSize: 14, color: TEXT_MAIN, fontWeight: 500 }}>
                                Building registry
                            </span>
                            <span style={{ fontSize: 14, color: ACCENT_BLUE, fontWeight: 700 }}>
                                78%
                            </span>
                        </div>
                        <div
                            style={{
                                display: "flex",
                                width: "100%",
                                height: 10,
                                borderRadius: 9999,
                                backgroundColor: SURFACE_STRONG,
                                overflow: "hidden"
                            }}
                        >
                            <div
                                style={{
                                    display: "flex",
                                    width: "78%",
                                    height: "100%",
                                    borderRadius: 9999,
                                    background: `linear-gradient(90deg, ${ACCENT_BLUE}, ${ACCENT_PINK})`
                                }}
                            />
                        </div>
                    </div>
                </PreviewFrame>
            );

        case "progress-circular":
        case "spinner":
            return (
                <PreviewFrame accent={ACCENT_BLUE}>
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            position: "relative"
                        }}
                    >
                        <svg
                            aria-hidden="true"
                            height="120"
                            viewBox="0 0 120 120"
                            width="120"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <circle
                                cx="60"
                                cy="60"
                                fill="none"
                                r="46"
                                stroke={SURFACE_STRONG}
                                strokeWidth="10"
                            />
                            <circle
                                cx="60"
                                cy="60"
                                fill="none"
                                r="46"
                                stroke={ACCENT_BLUE}
                                strokeDasharray="215 289"
                                strokeLinecap="round"
                                strokeWidth="10"
                                transform="rotate(-90 60 60)"
                            />
                        </svg>
                        {slug === "progress-circular" ? (
                            <span
                                style={{
                                    position: "absolute",
                                    fontSize: 22,
                                    color: TEXT_MAIN,
                                    fontWeight: 700
                                }}
                            >
                                75%
                            </span>
                        ) : null}
                    </div>
                </PreviewFrame>
            );

        case "skeleton":
            return (
                <PreviewFrame accent={ACCENT_BLUE}>
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 14,
                            width: "100%"
                        }}
                    >
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                            <div
                                style={{
                                    display: "flex",
                                    width: 44,
                                    height: 44,
                                    borderRadius: 9999,
                                    backgroundColor: "rgba(255,255,255,0.1)"
                                }}
                            />
                            <div
                                style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: 8,
                                    flex: 1
                                }}
                            >
                                <SkeletonLine
                                    color="rgba(255,255,255,0.12)"
                                    height={11}
                                    width="65%"
                                />
                                <SkeletonLine
                                    color="rgba(255,255,255,0.06)"
                                    height={9}
                                    width="42%"
                                />
                            </div>
                        </div>
                        <SkeletonLine
                            color="rgba(255,255,255,0.08)"
                            height={72}
                            width="100%"
                        />
                    </div>
                </PreviewFrame>
            );

        case "avatar":
            return (
                <PreviewFrame accent={ACCENT_PINK}>
                    <div style={{ display: "flex", alignItems: "center" }}>
                        {[
                            { initials: "DU", bg: "rgba(116, 166, 248, 0.22)", fg: ACCENT_BLUE },
                            { initials: "AK", bg: "rgba(253, 142, 188, 0.22)", fg: ACCENT_PINK },
                            { initials: "MS", bg: "rgba(251, 179, 106, 0.22)", fg: ACCENT_AMBER },
                            { initials: "+4", bg: "#17171d", fg: TEXT_MAIN }
                        ].map((av, idx) => (
                            <div
                                key={av.initials}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    width: 58,
                                    height: 58,
                                    borderRadius: 9999,
                                    backgroundColor: av.bg,
                                    border: "3px solid #0d0d11",
                                    marginLeft: idx === 0 ? 0 : -14,
                                    color: av.fg,
                                    fontSize: 16,
                                    fontWeight: 700
                                }}
                            >
                                {av.initials}
                            </div>
                        ))}
                    </div>
                </PreviewFrame>
            );

        case "badge":
            return (
                <PreviewFrame accent={ACCENT_PINK}>
                    <div
                        style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: 10,
                            justifyContent: "center"
                        }}
                    >
                        {[
                            { label: "Primary", bg: "rgba(116,166,248,0.16)", fg: ACCENT_BLUE },
                            { label: "Success", bg: "rgba(74,222,128,0.16)", fg: ACCENT_GREEN },
                            { label: "Warning", bg: "rgba(251,179,106,0.16)", fg: ACCENT_AMBER },
                            { label: "Pink", bg: "rgba(253,142,188,0.16)", fg: ACCENT_PINK }
                        ].map((b) => (
                            <div
                                key={b.label}
                                style={{
                                    display: "flex",
                                    padding: "8px 16px",
                                    borderRadius: 9999,
                                    backgroundColor: b.bg,
                                    color: b.fg,
                                    fontSize: 14,
                                    fontWeight: 600
                                }}
                            >
                                {b.label}
                            </div>
                        ))}
                    </div>
                </PreviewFrame>
            );

        case "stat":
            return (
                <PreviewFrame accent={ACCENT_GREEN}>
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 8,
                            width: "100%",
                            padding: 20,
                            borderRadius: 16,
                            backgroundColor: SURFACE,
                            border: `1px solid ${BORDER_SUBTLE}`
                        }}
                    >
                        <span style={{ fontSize: 13, color: TEXT_MUTED }}>Weekly Downloads</span>
                        <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
                            <span style={{ fontSize: 40, color: TEXT_MAIN, fontWeight: 700 }}>
                                48.2k
                            </span>
                            <div
                                style={{
                                    display: "flex",
                                    padding: "4px 8px",
                                    borderRadius: 9999,
                                    backgroundColor: "rgba(74, 222, 128, 0.14)",
                                    color: ACCENT_GREEN,
                                    fontSize: 12,
                                    fontWeight: 700
                                }}
                            >
                                +18.4%
                            </div>
                        </div>
                    </div>
                </PreviewFrame>
            );

        case "table":
            return (
                <PreviewFrame accent={ACCENT_BLUE}>
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            width: "100%",
                            borderRadius: 14,
                            border: `1px solid ${BORDER}`,
                            overflow: "hidden"
                        }}
                    >
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                padding: "10px 14px",
                                backgroundColor: SURFACE,
                                borderBottom: `1px solid ${BORDER_SUBTLE}`,
                                fontSize: 12,
                                color: TEXT_DIM,
                                fontWeight: 600
                            }}
                        >
                            <span>Component</span>
                            <span>Status</span>
                        </div>
                        {[
                            { name: "Button", status: "Ready", color: ACCENT_GREEN },
                            { name: "Select", status: "Ready", color: ACCENT_BLUE },
                            { name: "Stepper", status: "New", color: ACCENT_PINK }
                        ].map((row, i) => (
                            <div
                                key={row.name}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    padding: "10px 14px",
                                    borderBottom: i < 2 ? `1px solid ${BORDER_SUBTLE}` : "none",
                                    fontSize: 13,
                                    color: TEXT_MAIN
                                }}
                            >
                                <span>{row.name}</span>
                                <span style={{ color: row.color, fontSize: 12, fontWeight: 600 }}>
                                    {row.status}
                                </span>
                            </div>
                        ))}
                    </div>
                </PreviewFrame>
            );

        case "tabs":
            return (
                <PreviewFrame accent={ACCENT_BLUE}>
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 12,
                            width: "100%"
                        }}
                    >
                        <div
                            style={{
                                display: "flex",
                                gap: 4,
                                padding: 4,
                                borderRadius: 12,
                                backgroundColor: SURFACE,
                                border: `1px solid ${BORDER_SUBTLE}`
                            }}
                        >
                            {["Preview", "Tokens", "Code"].map((tab, idx) => (
                                <div
                                    key={tab}
                                    style={{
                                        display: "flex",
                                        flex: 1,
                                        justifyContent: "center",
                                        padding: "8px 10px",
                                        borderRadius: 9,
                                        backgroundColor:
                                            idx === 0 ? "rgba(116,166,248,0.16)" : "transparent",
                                        color: idx === 0 ? ACCENT_BLUE : TEXT_MUTED,
                                        fontSize: 13,
                                        fontWeight: idx === 0 ? 600 : 500
                                    }}
                                >
                                    {tab}
                                </div>
                            ))}
                        </div>
                        <div
                            style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: 10,
                                padding: 16,
                                borderRadius: 14,
                                backgroundColor: SURFACE,
                                border: `1px solid ${BORDER_SUBTLE}`
                            }}
                        >
                            <SkeletonLine
                                color={SURFACE_STRONG}
                                height={9}
                                width="78%"
                            />
                            <SkeletonLine
                                color={SURFACE}
                                height={9}
                                width="54%"
                            />
                        </div>
                    </div>
                </PreviewFrame>
            );

        case "accordion":
            return (
                <PreviewFrame accent={ACCENT_BLUE}>
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 10,
                            width: "100%"
                        }}
                    >
                        <div
                            style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: 8,
                                padding: 14,
                                borderRadius: 14,
                                backgroundColor: SURFACE,
                                border: "1px solid rgba(116, 166, 248, 0.3)"
                            }}
                        >
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between"
                                }}
                            >
                                <span style={{ fontSize: 14, color: TEXT_MAIN, fontWeight: 600 }}>
                                    Zero-runtime CSS
                                </span>
                                <ChevronIcon
                                    color={ACCENT_BLUE}
                                    direction="up"
                                />
                            </div>
                            <SkeletonLine
                                color={SURFACE_STRONG}
                                height={8}
                                width="86%"
                            />
                        </div>
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                padding: 14,
                                borderRadius: 14,
                                backgroundColor: SURFACE,
                                border: `1px solid ${BORDER_SUBTLE}`
                            }}
                        >
                            <span style={{ fontSize: 14, color: TEXT_MUTED, fontWeight: 500 }}>
                                Full token control
                            </span>
                            <ChevronIcon direction="down" />
                        </div>
                    </div>
                </PreviewFrame>
            );

        case "stepper":
            return (
                <PreviewFrame accent={ACCENT_BLUE}>
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            width: "100%"
                        }}
                    >
                        {[
                            { num: "1", state: "done" },
                            { num: "2", state: "active" },
                            { num: "3", state: "idle" }
                        ].map((step, idx) => (
                            <div
                                key={step.num}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    flex: idx < 2 ? 1 : 0
                                }}
                            >
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        width: 40,
                                        height: 40,
                                        borderRadius: 9999,
                                        backgroundColor:
                                            step.state === "done"
                                                ? ACCENT_BLUE
                                                : step.state === "active"
                                                  ? "rgba(116,166,248,0.16)"
                                                  : SURFACE,
                                        border:
                                            step.state === "active"
                                                ? `2px solid ${ACCENT_BLUE}`
                                                : step.state === "idle"
                                                  ? `1px solid ${BORDER}`
                                                  : "none",
                                        color:
                                            step.state === "done"
                                                ? "#080808"
                                                : step.state === "active"
                                                  ? ACCENT_BLUE
                                                  : TEXT_MUTED,
                                        fontSize: 15,
                                        fontWeight: 700
                                    }}
                                >
                                    {step.state === "done" ? <CheckIcon size={15} /> : step.num}
                                </div>
                                {idx < 2 ? (
                                    <div
                                        style={{
                                            display: "flex",
                                            flex: 1,
                                            height: 2,
                                            marginLeft: 8,
                                            marginRight: 8,
                                            backgroundColor:
                                                idx === 0 ? ACCENT_BLUE : SURFACE_STRONG
                                        }}
                                    />
                                ) : null}
                            </div>
                        ))}
                    </div>
                </PreviewFrame>
            );

        case "pagination":
            return (
                <PreviewFrame accent={ACCENT_BLUE}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        {["<", "1", "2", "3", ">"].map((item) => {
                            const active = item === "2";
                            return (
                                <div
                                    key={item}
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        width: 42,
                                        height: 42,
                                        borderRadius: 11,
                                        backgroundColor: active ? ACCENT_BLUE : SURFACE,
                                        border: active ? "none" : `1px solid ${BORDER_SUBTLE}`,
                                        color: active ? "#080808" : TEXT_MAIN,
                                        fontSize: 14,
                                        fontWeight: active ? 700 : 500
                                    }}
                                >
                                    {item}
                                </div>
                            );
                        })}
                    </div>
                </PreviewFrame>
            );

        case "kbd":
            return (
                <PreviewFrame accent={ACCENT_AMBER}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        {["⌘", "Shift", "P"].map((keyLabel) => (
                            <div
                                key={keyLabel}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    padding: "12px 18px",
                                    borderRadius: 12,
                                    backgroundColor: "#15151a",
                                    border: "1px solid rgba(255,255,255,0.16)",
                                    borderBottom: "3px solid rgba(255,255,255,0.22)",
                                    color: TEXT_MAIN,
                                    fontSize: 18,
                                    fontWeight: 700
                                }}
                            >
                                {keyLabel}
                            </div>
                        ))}
                    </div>
                </PreviewFrame>
            );

        case "snippet":
            return (
                <PreviewFrame accent={ACCENT_BLUE}>
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            width: "100%",
                            padding: "14px 16px",
                            borderRadius: 14,
                            backgroundColor: "#121217",
                            border: `1px solid ${BORDER}`
                        }}
                    >
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <span style={{ color: ACCENT_BLUE, fontSize: 14, fontWeight: 700 }}>
                                $
                            </span>
                            <span style={{ color: TEXT_MAIN, fontSize: 14, fontWeight: 500 }}>
                                bunx dreamy add
                            </span>
                        </div>
                        <div
                            style={{
                                display: "flex",
                                width: 28,
                                height: 28,
                                borderRadius: 7,
                                backgroundColor: SURFACE_STRONG,
                                alignItems: "center",
                                justifyContent: "center"
                            }}
                        >
                            <div
                                style={{
                                    display: "flex",
                                    width: 11,
                                    height: 11,
                                    borderRadius: 2,
                                    border: `1.5px solid ${TEXT_MUTED}`
                                }}
                            />
                        </div>
                    </div>
                </PreviewFrame>
            );

        case "theme":
            return (
                <PreviewFrame accent={ACCENT_PINK}>
                    <div style={{ display: "flex", gap: 12, width: "100%" }}>
                        <div
                            style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: 10,
                                flex: 1,
                                padding: 16,
                                borderRadius: 14,
                                backgroundColor: "#ffffff",
                                color: "#080808"
                            }}
                        >
                            <span style={{ fontSize: 13, fontWeight: 700 }}>Light</span>
                            <div
                                style={{
                                    display: "flex",
                                    width: "100%",
                                    height: 24,
                                    borderRadius: 7,
                                    backgroundColor: "#3B82F6"
                                }}
                            />
                        </div>
                        <div
                            style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: 10,
                                flex: 1,
                                padding: 16,
                                borderRadius: 14,
                                backgroundColor: "#080808",
                                border: `1px solid ${BORDER}`,
                                color: "#ffffff"
                            }}
                        >
                            <span style={{ fontSize: 13, fontWeight: 700 }}>Dark</span>
                            <div
                                style={{
                                    display: "flex",
                                    width: "100%",
                                    height: 24,
                                    borderRadius: 7,
                                    backgroundColor: ACCENT_BLUE
                                }}
                            />
                        </div>
                    </div>
                </PreviewFrame>
            );

        case "card":
            return (
                <PreviewFrame accent={ACCENT_BLUE}>
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "space-between",
                            width: "100%",
                            height: 196,
                            padding: 18,
                            borderRadius: 16,
                            backgroundColor: "#141419",
                            border: `1px solid ${BORDER}`
                        }}
                    >
                        <div
                            style={{
                                display: "flex",
                                width: "100%",
                                height: 64,
                                borderRadius: 10,
                                background:
                                    "linear-gradient(135deg, rgba(116,166,248,0.22), rgba(253,142,188,0.2))",
                                border: `1px solid ${BORDER_SUBTLE}`
                            }}
                        />
                        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                            <SkeletonLine
                                color={TEXT_MAIN}
                                height={10}
                                width="58%"
                            />
                            <SkeletonLine
                                color={SURFACE_STRONG}
                                height={8}
                                width="86%"
                            />
                        </div>
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center"
                            }}
                        >
                            <SkeletonLine
                                color={SURFACE}
                                height={8}
                                width="34%"
                            />
                            <div
                                style={{
                                    display: "flex",
                                    padding: "5px 12px",
                                    borderRadius: 7,
                                    backgroundColor: ACCENT_BLUE,
                                    color: "#080808",
                                    fontSize: 12,
                                    fontWeight: 700
                                }}
                            >
                                Open
                            </div>
                        </div>
                    </div>
                </PreviewFrame>
            );

        case "breadcrumb":
            return (
                <PreviewFrame accent={ACCENT_BLUE}>
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 10,
                            padding: "12px 18px",
                            borderRadius: 14,
                            backgroundColor: SURFACE,
                            border: `1px solid ${BORDER}`
                        }}
                    >
                        <span style={{ fontSize: 14, color: TEXT_MUTED }}>Docs</span>
                        <ChevronIcon
                            color={TEXT_DIM}
                            direction="right"
                            size={13}
                        />
                        <span style={{ fontSize: 14, color: TEXT_MUTED }}>UI</span>
                        <ChevronIcon
                            color={TEXT_DIM}
                            direction="right"
                            size={13}
                        />
                        <span style={{ fontSize: 14, color: ACCENT_BLUE, fontWeight: 600 }}>
                            Breadcrumb
                        </span>
                    </div>
                </PreviewFrame>
            );

        case "divider":
            return (
                <PreviewFrame accent={ACCENT_BLUE}>
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 18,
                            width: "100%"
                        }}
                    >
                        <SkeletonLine
                            color={SURFACE_STRONG}
                            height={10}
                            width="68%"
                        />
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                            <div
                                style={{
                                    display: "flex",
                                    flex: 1,
                                    height: 1,
                                    backgroundColor: BORDER
                                }}
                            />
                            <span style={{ fontSize: 12, color: TEXT_DIM, fontWeight: 600 }}>
                                OR
                            </span>
                            <div
                                style={{
                                    display: "flex",
                                    flex: 1,
                                    height: 1,
                                    backgroundColor: BORDER
                                }}
                            />
                        </div>
                        <SkeletonLine
                            color={SURFACE_STRONG}
                            height={10}
                            width="82%"
                        />
                    </div>
                </PreviewFrame>
            );

        case "list":
            return (
                <PreviewFrame accent={ACCENT_BLUE}>
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 12,
                            width: "100%"
                        }}
                    >
                        {[
                            { text: "Install @dreamy-ui/cli", color: ACCENT_BLUE },
                            { text: "Configure Panda preset", color: ACCENT_PINK },
                            { text: "Add owned components", color: ACCENT_GREEN }
                        ].map((row) => (
                            <div
                                key={row.text}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 12,
                                    padding: "11px 14px",
                                    borderRadius: 12,
                                    backgroundColor: SURFACE,
                                    border: `1px solid ${BORDER_SUBTLE}`
                                }}
                            >
                                <div
                                    style={{
                                        display: "flex",
                                        width: 8,
                                        height: 8,
                                        borderRadius: 9999,
                                        backgroundColor: row.color
                                    }}
                                />
                                <span style={{ fontSize: 14, color: TEXT_MAIN, fontWeight: 500 }}>
                                    {row.text}
                                </span>
                            </div>
                        ))}
                    </div>
                </PreviewFrame>
            );

        case "empty-state":
            return (
                <PreviewFrame accent={ACCENT_BLUE}>
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 10,
                            width: "100%",
                            height: 176,
                            borderRadius: 16,
                            border: `1px dashed ${BORDER}`,
                            backgroundColor: SURFACE
                        }}
                    >
                        <div
                            style={{
                                display: "flex",
                                width: 38,
                                height: 38,
                                borderRadius: 11,
                                backgroundColor: "rgba(116,166,248,0.14)",
                                alignItems: "center",
                                justifyContent: "center"
                            }}
                        >
                            <div
                                style={{
                                    display: "flex",
                                    width: 14,
                                    height: 14,
                                    borderRadius: 4,
                                    border: `2px solid ${ACCENT_BLUE}`
                                }}
                            />
                        </div>
                        <span style={{ fontSize: 14, color: TEXT_MAIN, fontWeight: 600 }}>
                            No results found
                        </span>
                        <span style={{ fontSize: 12, color: TEXT_DIM }}>
                            Try adjusting your filters
                        </span>
                    </div>
                </PreviewFrame>
            );

        case "image":
            return (
                <PreviewFrame accent={ACCENT_PINK}>
                    <div
                        style={{
                            display: "flex",
                            alignItems: "flex-end",
                            justifyContent: "center",
                            width: "100%",
                            height: 168,
                            borderRadius: 16,
                            background:
                                "linear-gradient(155deg, rgba(116,166,248,0.22), rgba(253,142,188,0.22) 60%, rgba(251,179,106,0.18))",
                            border: `1px solid ${BORDER}`,
                            overflow: "hidden"
                        }}
                    >
                        <svg
                            aria-hidden="true"
                            height="120"
                            viewBox="0 0 280 120"
                            width="280"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <circle
                                cx="220"
                                cy="32"
                                fill={ACCENT_AMBER}
                                opacity="0.85"
                                r="16"
                            />
                            <path
                                d="M0 120L85 48L145 92L205 58L280 120Z"
                                fill="rgba(255,255,255,0.16)"
                            />
                        </svg>
                    </div>
                </PreviewFrame>
            );

        case "transitions":
            return (
                <PreviewFrame accent={ACCENT_PINK}>
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 10
                        }}
                    >
                        {[0.25, 0.55, 1].map((op, i) => (
                            <div
                                key={op}
                                style={{
                                    display: "flex",
                                    width: 58,
                                    height: 76,
                                    borderRadius: 14,
                                    backgroundColor:
                                        i === 2
                                            ? "rgba(253,142,188,0.2)"
                                            : "rgba(116,166,248,0.12)",
                                    border: `1px solid ${i === 2 ? ACCENT_PINK : BORDER}`,
                                    opacity: op
                                }}
                            />
                        ))}
                    </div>
                </PreviewFrame>
            );

        case "grid":
        case "flex":
        case "stack":
        case "wrap":
        case "group":
        case "box":
            return (
                <PreviewFrame accent={ACCENT_BLUE}>
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 10,
                            width: "100%"
                        }}
                    >
                        <div style={{ display: "flex", gap: 10, width: "100%" }}>
                            <div
                                style={{
                                    display: "flex",
                                    flex: 1,
                                    height: 54,
                                    borderRadius: 12,
                                    backgroundColor: "rgba(116,166,248,0.14)",
                                    border: "1px solid rgba(116,166,248,0.32)"
                                }}
                            />
                            <div
                                style={{
                                    display: "flex",
                                    flex: 1,
                                    height: 54,
                                    borderRadius: 12,
                                    backgroundColor: SURFACE,
                                    border: `1px solid ${BORDER_SUBTLE}`
                                }}
                            />
                        </div>
                        <div style={{ display: "flex", gap: 10, width: "100%" }}>
                            <div
                                style={{
                                    display: "flex",
                                    flex: 2,
                                    height: 54,
                                    borderRadius: 12,
                                    backgroundColor: SURFACE,
                                    border: `1px solid ${BORDER_SUBTLE}`
                                }}
                            />
                            <div
                                style={{
                                    display: "flex",
                                    flex: 1,
                                    height: 54,
                                    borderRadius: 12,
                                    backgroundColor: "rgba(253,142,188,0.14)",
                                    border: "1px solid rgba(253,142,188,0.3)"
                                }}
                            />
                        </div>
                    </div>
                </PreviewFrame>
            );

        case "heading":
        case "text":
        case "span":
        case "link":
            return (
                <PreviewFrame accent={ACCENT_BLUE}>
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 12,
                            width: "100%"
                        }}
                    >
                        <span
                            style={{
                                fontSize: 34,
                                fontWeight: 700,
                                color: TEXT_MAIN,
                                letterSpacing: "-0.03em"
                            }}
                        >
                            Aa Bb Cc
                        </span>
                        <SkeletonLine
                            color={SURFACE_STRONG}
                            height={9}
                            width="90%"
                        />
                        <SkeletonLine
                            color={slug === "link" ? ACCENT_BLUE : SURFACE}
                            height={9}
                            width="58%"
                        />
                    </div>
                </PreviewFrame>
            );

        default:
            return (
                <PreviewFrame accent={ACCENT_BLUE}>
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 14,
                            width: "100%"
                        }}
                    >
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <div
                                style={{
                                    display: "flex",
                                    width: 34,
                                    height: 34,
                                    borderRadius: 10,
                                    background: `linear-gradient(135deg, ${ACCENT_BLUE}33, ${ACCENT_PINK}33)`,
                                    border: `1px solid ${BORDER}`
                                }}
                            />
                            <div
                                style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: 6,
                                    flex: 1
                                }}
                            >
                                <SkeletonLine
                                    color={TEXT_MAIN}
                                    height={9}
                                    width="62%"
                                />
                                <SkeletonLine
                                    color={SURFACE_STRONG}
                                    height={7}
                                    width="40%"
                                />
                            </div>
                        </div>
                        <div
                            style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: 8,
                                padding: 14,
                                borderRadius: 14,
                                backgroundColor: SURFACE,
                                border: `1px solid ${BORDER_SUBTLE}`
                            }}
                        >
                            <SkeletonLine
                                color={SURFACE_STRONG}
                                height={8}
                                width="88%"
                            />
                            <SkeletonLine
                                color={SURFACE}
                                height={8}
                                width="66%"
                            />
                        </div>
                    </div>
                </PreviewFrame>
            );
    }
}
