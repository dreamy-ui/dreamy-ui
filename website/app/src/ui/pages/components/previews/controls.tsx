import type { ReactNode } from "react";
import { C, PreviewSvg } from "./shared";

export const CONTROL_PREVIEWS: Record<string, () => ReactNode> = {
    // ── Selection & Controls ────────────────────────────────────────────────
    checkbox: () => (
        <PreviewSvg>
            <g transform="translate(56, 30)">
                <rect width="20" height="20" rx="5" fill={C.primary} />
                <path d="M5.5 10.5L8.6 13.6L14.5 7" stroke={C.primaryFg} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                <rect x="30" y="7" width="84" height="6" rx="3" fill={C.lineStrong} />
            </g>
            <g transform="translate(56, 58)">
                <rect width="20" height="20" rx="5" fill={C.surface} stroke={C.borderHover} strokeWidth="1.5" />
                <rect x="30" y="7" width="66" height="6" rx="3" fill={C.line} />
            </g>
            <g transform="translate(56, 86)">
                <rect width="20" height="20" rx="5" fill={C.primarySoft} stroke={C.primaryBorder} strokeWidth="1.5" />
                <path d="M6 10H14" stroke={C.primary} strokeWidth="2.2" strokeLinecap="round" />
                <rect x="30" y="7" width="76" height="6" rx="3" fill={C.lineSoft} />
            </g>
        </PreviewSvg>
    ),
    "checkbox-card": () => (
        <PreviewSvg>
            <rect x="34" y="34" width="82" height="64" rx="10" fill={C.primarySoft} stroke={C.primary} strokeWidth="1.5" />
            <rect x="94" y="44" width="13" height="13" rx="3.5" fill={C.primary} />
            <path d="M97.2 50.6L99.5 52.9L103.8 48.2" stroke={C.primaryFg} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="46" y="68" width="44" height="5.5" rx="2.75" fill={C.primary} />
            <rect x="46" y="80" width="56" height="4.5" rx="2.25" fill={C.primary} opacity="0.45" />

            <rect x="124" y="34" width="82" height="64" rx="10" fill={C.surface} stroke={C.border} strokeWidth="1.5" />
            <rect x="184" y="44" width="13" height="13" rx="3.5" fill={C.surface} stroke={C.borderHover} strokeWidth="1.25" />
            <rect x="136" y="68" width="44" height="5.5" rx="2.75" fill={C.line} />
            <rect x="136" y="80" width="54" height="4.5" rx="2.25" fill={C.lineSoft} />
        </PreviewSvg>
    ),
    radio: () => (
        <PreviewSvg>
            <g transform="translate(56, 30)">
                <circle cx="10" cy="10" r="9.5" fill={C.surface} stroke={C.primary} strokeWidth="1.75" />
                <circle cx="10" cy="10" r="4.5" fill={C.primary} />
                <rect x="30" y="7" width="84" height="6" rx="3" fill={C.lineStrong} />
            </g>
            <g transform="translate(56, 58)">
                <circle cx="10" cy="10" r="9.5" fill={C.surface} stroke={C.borderHover} strokeWidth="1.5" />
                <rect x="30" y="7" width="66" height="6" rx="3" fill={C.line} />
            </g>
            <g transform="translate(56, 86)">
                <circle cx="10" cy="10" r="9.5" fill={C.surface} stroke={C.borderHover} strokeWidth="1.5" />
                <rect x="30" y="7" width="76" height="6" rx="3" fill={C.lineSoft} />
            </g>
        </PreviewSvg>
    ),
    "radio-card": () => (
        <PreviewSvg>
            <rect x="34" y="34" width="82" height="64" rx="10" fill={C.primarySoft} stroke={C.primary} strokeWidth="1.5" />
            <circle cx="100.5" cy="50.5" r="6.5" fill={C.surface} stroke={C.primary} strokeWidth="1.5" />
            <circle cx="100.5" cy="50.5" r="3" fill={C.primary} />
            <rect x="46" y="68" width="44" height="5.5" rx="2.75" fill={C.primary} />
            <rect x="46" y="80" width="56" height="4.5" rx="2.25" fill={C.primary} opacity="0.45" />

            <rect x="124" y="34" width="82" height="64" rx="10" fill={C.surface} stroke={C.border} strokeWidth="1.5" />
            <circle cx="190.5" cy="50.5" r="6.5" fill={C.surface} stroke={C.borderHover} strokeWidth="1.25" />
            <rect x="136" y="68" width="44" height="5.5" rx="2.75" fill={C.line} />
            <rect x="136" y="80" width="54" height="4.5" rx="2.25" fill={C.lineSoft} />
        </PreviewSvg>
    ),
    switch: () => (
        <PreviewSvg>
            <rect x="74" y="42" width="46" height="24" rx="12" fill={C.primary} />
            <circle cx="108" cy="54" r="9" fill={C.primaryFg} />
            <rect x="128" y="42" width="46" height="24" rx="12" fill={C.muted} stroke={C.borderHover} strokeWidth="1.5" />
            <circle cx="140" cy="54" r="8.5" fill={C.surface} stroke={C.border} />
            <rect x="82" y="79" width="30" height="5" rx="2.5" fill={C.primary} opacity="0.7" />
            <rect x="136" y="79" width="30" height="5" rx="2.5" fill={C.lineSoft} />
        </PreviewSvg>
    ),
    "segmented-control": () => (
        <PreviewSvg>
            <rect x="34" y="46" width="172" height="40" rx="11" fill={C.muted} stroke={C.border} strokeWidth="1.25" />
            <rect x="39" y="51" width="54" height="30" rx="8" fill={C.surface} stroke={C.border} strokeWidth="1" />
            <rect x="52" y="63.5" width="28" height="5" rx="2.5" fill={C.primary} />
            <rect x="106" y="63.5" width="28" height="5" rx="2.5" fill={C.line} />
            <rect x="160" y="63.5" width="28" height="5" rx="2.5" fill={C.lineSoft} />
        </PreviewSvg>
    ),
    select: () => (
        <PreviewSvg>
            <rect x="48" y="22" width="144" height="30" rx="8" fill={C.surface} stroke={C.primaryBorder} strokeWidth="1.5" />
            <rect x="60" y="34.5" width="60" height="5" rx="2.5" fill={C.lineStrong} />
            <path d="M172 35L176 39L180 35" stroke={C.fgMedium} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />

            <rect x="48" y="58" width="144" height="54" rx="9" fill={C.panel} stroke={C.border} strokeWidth="1.5" />
            <rect x="55" y="64" width="130" height="19" rx="5.5" fill={C.primarySoft} />
            <rect x="64" y="71" width="54" height="5" rx="2.5" fill={C.primary} />
            <path d="M172 73.5L175 76.5L180 70.5" stroke={C.primary} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="64" y="92" width="68" height="5" rx="2.5" fill={C.line} />
        </PreviewSvg>
    ),
    autocomplete: () => (
        <PreviewSvg>
            <rect x="48" y="22" width="144" height="30" rx="8" fill={C.surface} stroke={C.primaryBorder} strokeWidth="1.5" />
            <circle cx="62" cy="36" r="4.5" stroke={C.fgMedium} strokeWidth="1.5" />
            <path d="M65.5 39.5L68.5 42.5" stroke={C.fgMedium} strokeWidth="1.5" strokeLinecap="round" />
            <rect x="76" y="34.5" width="38" height="5" rx="2.5" fill={C.fg} opacity="0.85" />
            <rect x="118" y="29" width="1.75" height="16" rx="0.8" fill={C.primary} />

            <rect x="48" y="58" width="144" height="54" rx="9" fill={C.panel} stroke={C.border} strokeWidth="1.5" />
            <rect x="60" y="71" width="30" height="5" rx="2.5" fill={C.primary} />
            <rect x="93" y="71" width="44" height="5" rx="2.5" fill={C.line} />
            <rect x="60" y="85" width="30" height="5" rx="2.5" fill={C.primary} />
            <rect x="93" y="85" width="32" height="5" rx="2.5" fill={C.lineSoft} />
            <rect x="60" y="99" width="30" height="5" rx="2.5" fill={C.primary} />
            <rect x="93" y="99" width="52" height="5" rx="2.5" fill={C.lineSoft} />
        </PreviewSvg>
    ),
    slider: () => (
        <PreviewSvg>
            <rect x="40" y="62" width="160" height="8" rx="4" fill={C.muted} stroke={C.border} />
            <rect x="40" y="62" width="96" height="8" rx="4" fill={C.primary} />
            <circle cx="136" cy="66" r="12" fill={C.surface} stroke={C.primary} strokeWidth="2.5" />
            <circle cx="136" cy="66" r="4" fill={C.primary} />
            <rect x="116" y="32" width="40" height="18" rx="6" fill={C.panel} stroke={C.border} />
            <rect x="125" y="39" width="22" height="4" rx="2" fill={C.fg} opacity="0.8" />
        </PreviewSvg>
    ),
    "range-slider": () => (
        <PreviewSvg>
            <rect x="40" y="62" width="160" height="8" rx="4" fill={C.muted} stroke={C.border} />
            <rect x="78" y="62" width="82" height="8" rx="4" fill={C.primary} />
            <circle cx="78" cy="66" r="11" fill={C.surface} stroke={C.primary} strokeWidth="2.5" />
            <circle cx="160" cy="66" r="11" fill={C.surface} stroke={C.primary} strokeWidth="2.5" />
            <rect x="64" y="36" width="28" height="15" rx="5" fill={C.muted} />
            <rect x="146" y="36" width="28" height="15" rx="5" fill={C.muted} />
            <rect x="71" y="42" width="14" height="3" rx="1.5" fill={C.lineStrong} />
            <rect x="153" y="42" width="14" height="3" rx="1.5" fill={C.lineStrong} />
        </PreviewSvg>
    ),

    // ── Pickers & Uploads ───────────────────────────────────────────────────
    rating: () => (
        <PreviewSvg>
            {[0, 1, 2, 3, 4].map((idx) => {
                const cx = 60 + idx * 30;
                const filled = idx < 3;
                const half = idx === 3;
                return (
                    <g key={idx} transform={`translate(${cx - 11}, 55)`}>
                        <path
                            d="M11 1.5L13.9 7.4L20.4 8.3L15.7 12.9L16.8 19.4L11 16.3L5.2 19.4L6.3 12.9L1.6 8.3L8.1 7.4L11 1.5Z"
                            fill={filled ? C.warning : half ? C.warningSoft : C.muted}
                            stroke={filled || half ? C.warning : C.borderHover}
                            strokeWidth="1.25"
                            strokeLinejoin="round"
                        />
                        {half && (
                            <path
                                d="M11 1.5V16.3L5.2 19.4L6.3 12.9L1.6 8.3L8.1 7.4L11 1.5Z"
                                fill={C.warning}
                            />
                        )}
                    </g>
                );
            })}
        </PreviewSvg>
    ),
    calendar: () => (
        <PreviewSvg>
            <rect x="52" y="18" width="136" height="96" rx="10" fill={C.surface} stroke={C.border} strokeWidth="1.5" />
            <rect x="92" y="29" width="56" height="6" rx="3" fill={C.lineStrong} />
            <path d="M68 29L65 32L68 35M172 29L175 32L172 35" stroke={C.fgMedium} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="52" y1="45" x2="188" y2="45" stroke={C.borderMuted} strokeWidth="1.25" />
            {[0, 1, 2].map((row) =>
                [0, 1, 2, 3, 4, 5].map((col) => {
                    const selected = row === 1 && col === 3;
                    return (
                        <rect
                            key={`${row}-${col}`}
                            x={64 + col * 19}
                            y={54 + row * 17}
                            width="13"
                            height="12"
                            rx="6"
                            fill={selected ? C.primary : C.muted}
                            opacity={selected ? 1 : 0.75}
                        />
                    );
                })
            )}
        </PreviewSvg>
    ),
    "date-picker": () => (
        <PreviewSvg>
            <rect x="52" y="18" width="136" height="96" rx="10" fill={C.panel} stroke={C.border} strokeWidth="1.5" />
            <rect x="64" y="29" width="44" height="6" rx="3" fill={C.lineStrong} />
            <path d="M162 29L159 32L162 35M172 29L175 32L172 35" stroke={C.fgMedium} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="52" y1="45" x2="188" y2="45" stroke={C.borderMuted} strokeWidth="1.25" />
            {[0, 1, 2].map((row) =>
                [0, 1, 2, 3, 4, 5].map((col) => {
                    const selected = row === 1 && col === 3;
                    return (
                        <rect
                            key={`${row}-${col}`}
                            x={64 + col * 19}
                            y={54 + row * 17}
                            width="13"
                            height="12"
                            rx="3.5"
                            fill={selected ? C.primary : C.muted}
                            opacity={selected ? 1 : 0.75}
                        />
                    );
                })
            )}
        </PreviewSvg>
    ),
    "date-range-picker": () => (
        <PreviewSvg>
            <rect x="44" y="20" width="152" height="92" rx="10" fill={C.panel} stroke={C.border} strokeWidth="1.5" />
            <rect x="56" y="31" width="52" height="6" rx="3" fill={C.lineStrong} />
            <rect x="134" y="31" width="50" height="6" rx="3" fill={C.line} />
            <line x1="44" y1="46" x2="196" y2="46" stroke={C.borderMuted} strokeWidth="1.25" />
            <rect x="78" y="69" width="76" height="16" rx="4" fill={C.primarySoft} />
            {[0, 1, 2].map((row) =>
                [0, 1, 2, 3, 4, 5, 6].map((col) => {
                    const isEnd = row === 1 && (col === 1 || col === 5);
                    return (
                        <rect
                            key={`${row}-${col}`}
                            x={57 + col * 19}
                            y={54 + row * 17}
                            width="13"
                            height="12"
                            rx="3.5"
                            fill={isEnd ? C.primary : C.muted}
                            opacity={isEnd ? 1 : row === 1 && col > 1 && col < 5 ? 0 : 0.75}
                        />
                    );
                })
            )}
        </PreviewSvg>
    ),
    "time-input": () => (
        <PreviewSvg>
            <rect x="42" y="44" width="156" height="44" rx="10" fill={C.surface} stroke={C.borderHover} strokeWidth="1.5" />
            <rect x="54" y="53" width="32" height="26" rx="6" fill={C.primarySoft} stroke={C.primaryBorder} />
            <text x="70" y="71" textAnchor="middle" fill={C.primary} fontSize="14" fontWeight="700" fontFamily="ui-monospace, monospace">
                09
            </text>
            <text x="93" y="70" textAnchor="middle" fill={C.fgDisabled} fontSize="14" fontWeight="700">
                :
            </text>
            <text x="115" y="71" textAnchor="middle" fill={C.fgMax} fontSize="14" fontWeight="600" fontFamily="ui-monospace, monospace">
                42
            </text>
            <rect x="138" y="55" width="30" height="22" rx="6" fill={C.muted} />
            <text x="153" y="70" textAnchor="middle" fill={C.fgMedium} fontSize="10" fontWeight="700" fontFamily="ui-monospace, monospace">
                AM
            </text>
            <circle cx="182" cy="66" r="7" stroke={C.fgMedium} strokeWidth="1.4" />
            <path d="M182 62.5V66L184.5 67.5" stroke={C.fgMedium} strokeWidth="1.4" strokeLinecap="round" />
        </PreviewSvg>
    ),
    "color-picker": () => (
        <PreviewSvg>
            <defs>
                <linearGradient id="cp-area" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="100%" stopColor={C.primary} />
                </linearGradient>
                <linearGradient id="cp-dark" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#000000" stopOpacity="0" />
                    <stop offset="100%" stopColor="#000000" stopOpacity="0.85" />
                </linearGradient>
                <linearGradient id="cp-hue" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#ef4444" />
                    <stop offset="25%" stopColor="#eab308" />
                    <stop offset="50%" stopColor="#22c55e" />
                    <stop offset="75%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#a855f7" />
                </linearGradient>
            </defs>
            <rect x="46" y="20" width="148" height="68" rx="9" fill="url(#cp-area)" />
            <rect x="46" y="20" width="148" height="68" rx="9" fill="url(#cp-dark)" stroke={C.border} />
            <circle cx="144" cy="44" r="7" fill="none" stroke="#fff" strokeWidth="2.25" />
            <rect x="46" y="96" width="114" height="12" rx="6" fill="url(#cp-hue)" />
            <circle cx="116" cy="102" r="7.5" fill="#fff" stroke={C.borderHover} strokeWidth="1.5" />
            <rect x="168" y="93" width="26" height="18" rx="5" fill={C.primary} stroke={C.border} />
        </PreviewSvg>
    ),
    "file-upload": () => (
        <PreviewSvg>
            <rect
                x="44"
                y="24"
                width="152"
                height="84"
                rx="12"
                fill={C.surface}
                stroke={C.primaryBorder}
                strokeWidth="1.5"
                strokeDasharray="5 4"
            />
            <circle cx="120" cy="54" r="14" fill={C.primarySoft} />
            <path d="M120 60V48M114.5 53.5L120 48L125.5 53.5" stroke={C.primary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="82" y="77" width="76" height="5.5" rx="2.75" fill={C.lineStrong} />
            <rect x="96" y="88" width="48" height="4.5" rx="2.25" fill={C.lineSoft} />
        </PreviewSvg>
    )
};
