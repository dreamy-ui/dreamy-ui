import type { ReactNode } from "react";
import { C, PreviewSvg } from "./shared";

export const CORE_PREVIEWS: Record<string, () => ReactNode> = {
    // ── Layout ──────────────────────────────────────────────────────────────
    box: () => (
        <PreviewSvg>
            <rect
                x="56"
                y="26"
                width="128"
                height="80"
                rx="10"
                fill={C.surface}
                stroke={C.border}
                strokeWidth="1.5"
                strokeDasharray="4 4"
            />
            <rect
                x="76"
                y="42"
                width="88"
                height="48"
                rx="7"
                fill={C.primarySoft}
                stroke={C.primaryBorder}
                strokeWidth="1.5"
            />
            <rect x="92" y="59" width="56" height="6" rx="3" fill={C.primary} opacity="0.8" />
            <rect x="102" y="71" width="36" height="5" rx="2.5" fill={C.primary} opacity="0.4" />
        </PreviewSvg>
    ),
    flex: () => (
        <PreviewSvg>
            <rect
                x="38"
                y="34"
                width="164"
                height="64"
                rx="10"
                fill={C.surface}
                stroke={C.border}
                strokeWidth="1.5"
            />
            <rect x="50" y="46" width="34" height="40" rx="6" fill={C.primarySoft} stroke={C.primaryBorder} />
            <rect x="92" y="46" width="56" height="40" rx="6" fill={C.muted} stroke={C.border} />
            <rect x="156" y="46" width="34" height="40" rx="6" fill={C.muted} stroke={C.border} />
            <path d="M58 66H76M72 62L76 66L72 70" stroke={C.primary} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        </PreviewSvg>
    ),
    grid: () => (
        <PreviewSvg>
            <rect x="46" y="26" width="44" height="36" rx="7" fill={C.primarySoft} stroke={C.primaryBorder} strokeWidth="1.25" />
            <rect x="98" y="26" width="44" height="36" rx="7" fill={C.surface} stroke={C.border} strokeWidth="1.25" />
            <rect x="150" y="26" width="44" height="36" rx="7" fill={C.surface} stroke={C.border} strokeWidth="1.25" />
            <rect x="46" y="70" width="96" height="36" rx="7" fill={C.surface} stroke={C.border} strokeWidth="1.25" />
            <rect x="150" y="70" width="44" height="36" rx="7" fill={C.muted} stroke={C.border} strokeWidth="1.25" />
        </PreviewSvg>
    ),
    stack: () => (
        <PreviewSvg>
            <rect x="58" y="26" width="124" height="21" rx="6" fill={C.primarySoft} stroke={C.primaryBorder} strokeWidth="1.25" />
            <rect x="58" y="55" width="124" height="21" rx="6" fill={C.surface} stroke={C.border} strokeWidth="1.25" />
            <rect x="58" y="84" width="124" height="21" rx="6" fill={C.surface} stroke={C.border} strokeWidth="1.25" />
            <rect x="70" y="34" width="44" height="5" rx="2.5" fill={C.primary} opacity="0.8" />
            <rect x="70" y="63" width="60" height="5" rx="2.5" fill={C.line} />
            <rect x="70" y="92" width="38" height="5" rx="2.5" fill={C.lineSoft} />
        </PreviewSvg>
    ),
    wrap: () => (
        <PreviewSvg>
            <rect x="46" y="34" width="46" height="24" rx="12" fill={C.primarySoft} stroke={C.primaryBorder} />
            <rect x="100" y="34" width="60" height="24" rx="12" fill={C.surface} stroke={C.border} />
            <rect x="168" y="34" width="26" height="24" rx="12" fill={C.surface} stroke={C.border} />
            <rect x="46" y="68" width="66" height="24" rx="12" fill={C.surface} stroke={C.border} />
            <rect x="120" y="68" width="44" height="24" rx="12" fill={C.muted} stroke={C.border} />
            <rect x="59" y="44" width="20" height="4" rx="2" fill={C.primary} opacity="0.85" />
            <rect x="114" y="44" width="32" height="4" rx="2" fill={C.line} />
            <rect x="62" y="78" width="34" height="4" rx="2" fill={C.line} />
            <rect x="131" y="78" width="22" height="4" rx="2" fill={C.lineSoft} />
        </PreviewSvg>
    ),
    group: () => (
        <PreviewSvg>
            <rect x="46" y="48" width="148" height="36" rx="8" fill={C.surface} stroke={C.border} strokeWidth="1.5" />
            <path d="M95 48V84M145 48V84" stroke={C.border} strokeWidth="1.25" />
            <rect x="47" y="49" width="47" height="34" rx="7" fill={C.primarySoft} />
            <rect x="58" y="63" width="25" height="6" rx="3" fill={C.primary} />
            <rect x="108" y="63" width="24" height="6" rx="3" fill={C.line} />
            <rect x="158" y="63" width="24" height="6" rx="3" fill={C.lineSoft} />
        </PreviewSvg>
    ),
    divider: () => (
        <PreviewSvg>
            <rect x="46" y="34" width="84" height="7" rx="3.5" fill={C.lineStrong} />
            <rect x="46" y="47" width="132" height="5" rx="2.5" fill={C.lineSoft} />
            <line x1="46" y1="66" x2="194" y2="66" stroke={C.borderHover} strokeWidth="1.5" />
            <rect x="104" y="61" width="32" height="10" rx="5" fill={C.subtle} />
            <circle cx="120" cy="66" r="2.5" fill={C.primary} />
            <rect x="46" y="80" width="96" height="7" rx="3.5" fill={C.lineStrong} />
            <rect x="46" y="93" width="114" height="5" rx="2.5" fill={C.lineSoft} />
        </PreviewSvg>
    ),
    span: () => (
        <PreviewSvg>
            <rect x="38" y="46" width="46" height="9" rx="4.5" fill={C.line} />
            <rect x="90" y="41" width="58" height="19" rx="5" fill={C.primarySoft} stroke={C.primaryBorder} />
            <rect x="99" y="48" width="40" height="5" rx="2.5" fill={C.primary} />
            <rect x="154" y="46" width="48" height="9" rx="4.5" fill={C.line} />
            <rect x="38" y="70" width="128" height="7" rx="3.5" fill={C.lineSoft} />
            <rect x="172" y="70" width="30" height="7" rx="3.5" fill={C.lineSoft} />
        </PreviewSvg>
    ),

    // ── Typography ──────────────────────────────────────────────────────────
    heading: () => (
        <PreviewSvg>
            <text
                x="42"
                y="72"
                fill={C.fgMax}
                fontSize="44"
                fontWeight="700"
                fontFamily="system-ui, sans-serif"
                letterSpacing="-2"
            >
                Aa
            </text>
            <rect x="114" y="44" width="84" height="10" rx="4" fill={C.fgMax} opacity="0.82" />
            <rect x="114" y="62" width="66" height="7" rx="3.5" fill={C.line} />
            <rect x="114" y="76" width="76" height="7" rx="3.5" fill={C.lineSoft} />
            <rect x="42" y="92" width="156" height="2" rx="1" fill={C.primary} opacity="0.5" />
        </PreviewSvg>
    ),
    text: () => (
        <PreviewSvg>
            <rect x="42" y="34" width="136" height="7" rx="3.5" fill={C.lineStrong} />
            <rect x="42" y="50" width="156" height="6" rx="3" fill={C.line} />
            <rect x="42" y="63" width="144" height="6" rx="3" fill={C.line} />
            <rect x="42" y="76" width="150" height="6" rx="3" fill={C.lineSoft} />
            <rect x="42" y="89" width="94" height="6" rx="3" fill={C.lineSoft} />
        </PreviewSvg>
    ),
    kbd: () => (
        <PreviewSvg>
            <rect x="58" y="46" width="44" height="40" rx="9" fill={C.surface} stroke={C.borderHover} strokeWidth="1.5" />
            <rect x="58" y="46" width="44" height="36" rx="8" fill={C.surface} />
            <line x1="60" y1="81" x2="100" y2="81" stroke={C.border} strokeWidth="2" />
            <text x="80" y="70" textAnchor="middle" fill={C.fg} fontSize="18" fontWeight="600" fontFamily="ui-monospace, monospace">
                ⌘
            </text>
            <text x="116" y="70" textAnchor="middle" fill={C.fgDisabled} fontSize="14" fontWeight="600" fontFamily="system-ui, sans-serif">
                +
            </text>
            <rect x="130" y="46" width="44" height="40" rx="9" fill={C.surface} stroke={C.borderHover} strokeWidth="1.5" />
            <line x1="132" y1="81" x2="172" y2="81" stroke={C.border} strokeWidth="2" />
            <text x="152" y="70" textAnchor="middle" fill={C.primary} fontSize="16" fontWeight="700" fontFamily="ui-monospace, monospace">
                K
            </text>
        </PreviewSvg>
    ),

    // ── Actions ─────────────────────────────────────────────────────────────
    button: () => (
        <PreviewSvg>
            <rect x="46" y="48" width="76" height="36" rx="9" fill={C.primary} />
            <rect x="64" y="63" width="40" height="6" rx="3" fill={C.primaryFg} opacity="0.92" />
            <rect x="132" y="48" width="62" height="36" rx="9" fill={C.surface} stroke={C.borderHover} strokeWidth="1.5" />
            <rect x="148" y="63" width="30" height="6" rx="3" fill={C.lineStrong} />
        </PreviewSvg>
    ),
    "close-button": () => (
        <PreviewSvg>
            <circle cx="120" cy="66" r="24" fill={C.surface} stroke={C.border} strokeWidth="1.5" />
            <circle cx="120" cy="66" r="18" fill={C.muted} opacity="0.7" />
            <path d="M112 58L128 74M128 58L112 74" stroke={C.fg} strokeWidth="2.5" strokeLinecap="round" />
        </PreviewSvg>
    ),
    "action-bar": () => (
        <PreviewSvg>
            <rect x="34" y="48" width="172" height="38" rx="12" fill={C.panel} stroke={C.borderHover} strokeWidth="1.5" />
            <rect x="46" y="59" width="46" height="16" rx="8" fill={C.primarySoft} stroke={C.primaryBorder} />
            <rect x="54" y="65" width="30" height="4" rx="2" fill={C.primary} />
            <line x1="102" y1="58" x2="102" y2="76" stroke={C.border} strokeWidth="1.25" />
            <rect x="112" y="57" width="38" height="20" rx="6" fill={C.muted} />
            <rect x="120" y="65" width="22" height="4" rx="2" fill={C.lineStrong} />
            <rect x="156" y="57" width="38" height="20" rx="6" fill={C.errorSoft} />
            <rect x="164" y="65" width="22" height="4" rx="2" fill={C.error} opacity="0.85" />
        </PreviewSvg>
    ),
    command: () => (
        <PreviewSvg>
            <rect x="46" y="20" width="148" height="92" rx="11" fill={C.panel} stroke={C.border} strokeWidth="1.5" />
            <circle cx="63" cy="37" r="5" stroke={C.fgMedium} strokeWidth="1.5" />
            <path d="M67 41L70 44" stroke={C.fgMedium} strokeWidth="1.5" strokeLinecap="round" />
            <rect x="78" y="34" width="66" height="6" rx="3" fill={C.line} />
            <rect x="166" y="31" width="18" height="12" rx="3" fill={C.muted} stroke={C.border} />
            <line x1="46" y1="52" x2="194" y2="52" stroke={C.borderMuted} strokeWidth="1.25" />
            <rect x="54" y="59" width="132" height="19" rx="6" fill={C.primarySoft} />
            <rect x="64" y="66" width="56" height="5" rx="2.5" fill={C.primary} />
            <rect x="162" y="65" width="16" height="7" rx="2" fill={C.primaryBorder} />
            <rect x="64" y="88" width="68" height="5" rx="2.5" fill={C.line} />
            <rect x="64" y="100" width="50" height="5" rx="2.5" fill={C.lineSoft} />
        </PreviewSvg>
    ),

    // ── Forms & Inputs ──────────────────────────────────────────────────────
    field: () => (
        <PreviewSvg>
            <rect x="46" y="30" width="52" height="6" rx="3" fill={C.lineStrong} />
            <circle cx="104" cy="33" r="2.2" fill={C.error} />
            <rect x="46" y="44" width="148" height="32" rx="8" fill={C.surface} stroke={C.primaryBorder} strokeWidth="1.5" />
            <rect x="58" y="57" width="68" height="6" rx="3" fill={C.line} />
            <rect x="46" y="84" width="94" height="5" rx="2.5" fill={C.lineSoft} />
        </PreviewSvg>
    ),
    fieldset: () => (
        <PreviewSvg>
            <rect x="42" y="28" width="156" height="80" rx="10" fill={C.surface} stroke={C.border} strokeWidth="1.5" />
            <rect x="54" y="22" width="54" height="12" rx="4" fill={C.subtle} />
            <rect x="60" y="26" width="42" height="5" rx="2.5" fill={C.lineStrong} />
            <rect x="56" y="46" width="128" height="20" rx="6" fill={C.muted} stroke={C.border} />
            <rect x="56" y="74" width="128" height="20" rx="6" fill={C.muted} stroke={C.border} />
            <rect x="66" y="54" width="48" height="4" rx="2" fill={C.line} />
            <rect x="66" y="82" width="64" height="4" rx="2" fill={C.lineSoft} />
        </PreviewSvg>
    ),
    input: () => (
        <PreviewSvg>
            <rect x="42" y="46" width="156" height="40" rx="9" fill={C.surface} stroke={C.borderHover} strokeWidth="1.5" />
            <rect x="56" y="63" width="68" height="6" rx="3" fill={C.line} />
            <rect x="129" y="56" width="2" height="20" rx="1" fill={C.primary} />
        </PreviewSvg>
    ),
    textarea: () => (
        <PreviewSvg>
            <rect x="44" y="28" width="152" height="76" rx="10" fill={C.surface} stroke={C.borderHover} strokeWidth="1.5" />
            <rect x="58" y="42" width="106" height="5.5" rx="2.75" fill={C.line} />
            <rect x="58" y="56" width="122" height="5.5" rx="2.75" fill={C.lineSoft} />
            <rect x="58" y="70" width="84" height="5.5" rx="2.75" fill={C.lineSoft} />
            <path d="M180 94L188 86M185 95L189 91" stroke={C.fgDisabled} strokeWidth="1.5" strokeLinecap="round" />
        </PreviewSvg>
    ),
    "password-input": () => (
        <PreviewSvg>
            <rect x="40" y="46" width="160" height="40" rx="9" fill={C.surface} stroke={C.borderHover} strokeWidth="1.5" />
            {[58, 74, 90, 106, 122, 138].map((cx) => (
                <circle key={cx} cx={cx} cy="66" r="4" fill={C.fg} opacity="0.82" />
            ))}
            <path
                d="M164 66C167.5 61 171.5 59 177 59C182.5 59 186.5 61 190 66C186.5 71 182.5 73 177 73C171.5 73 167.5 71 164 66Z"
                stroke={C.fgMedium}
                strokeWidth="1.5"
            />
            <circle cx="177" cy="66" r="2.75" fill={C.primary} />
        </PreviewSvg>
    ),
    "number-input": () => (
        <PreviewSvg>
            <rect x="44" y="46" width="152" height="40" rx="9" fill={C.surface} stroke={C.borderHover} strokeWidth="1.5" />
            <rect x="52" y="54" width="24" height="24" rx="6" fill={C.muted} />
            <path d="M60 66H68" stroke={C.fg} strokeWidth="1.75" strokeLinecap="round" />
            <text x="120" y="72" textAnchor="middle" fill={C.fgMax} fontSize="18" fontWeight="600" fontFamily="ui-monospace, monospace">
                42
            </text>
            <rect x="164" y="54" width="24" height="24" rx="6" fill={C.primarySoft} />
            <path d="M172 66H180M176 62V70" stroke={C.primary} strokeWidth="1.75" strokeLinecap="round" />
        </PreviewSvg>
    ),
    "pin-input": () => (
        <PreviewSvg>
            {[
                { x: 46, digit: "4", active: false },
                { x: 84, digit: "8", active: false },
                { x: 122, digit: "2", active: true },
                { x: 160, digit: "", active: false }
            ].map((cell) => (
                <g key={cell.x}>
                    <rect
                        x={cell.x}
                        y="46"
                        width="32"
                        height="40"
                        rx="8"
                        fill={cell.active ? C.primarySoft : C.surface}
                        stroke={cell.active ? C.primary : C.borderHover}
                        strokeWidth="1.5"
                    />
                    {cell.digit ? (
                        <text
                            x={cell.x + 16}
                            y="72"
                            textAnchor="middle"
                            fill={cell.active ? C.primary : C.fgMax}
                            fontSize="17"
                            fontWeight="600"
                            fontFamily="ui-monospace, monospace"
                        >
                            {cell.digit}
                        </text>
                    ) : (
                        <circle cx={cell.x + 16} cy="66" r="3" fill={C.fgDisabled} opacity="0.5" />
                    )}
                </g>
            ))}
        </PreviewSvg>
    ),
    editable: () => (
        <PreviewSvg>
            <rect x="44" y="46" width="122" height="38" rx="8" fill={C.surface} stroke={C.primaryBorder} strokeWidth="1.5" strokeDasharray="4 3" />
            <rect x="58" y="62" width="70" height="6" rx="3" fill={C.fg} opacity="0.8" />
            <rect x="134" y="56" width="2" height="18" rx="1" fill={C.primary} />
            <rect x="174" y="52" width="24" height="26" rx="7" fill={C.primarySoft} stroke={C.primaryBorder} />
            <path d="M181 65L184.5 68.5L191 61.5" stroke={C.primary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </PreviewSvg>
    ),

    // ── Utilities ───────────────────────────────────────────────────────────
    icon: () => (
        <PreviewSvg>
            <circle cx="120" cy="66" r="30" fill={C.primarySoft} stroke={C.primaryBorder} strokeWidth="1.5" />
            <path
                d="M120 46L125.2 59.3L139.4 60.4L128.5 69.5L132 83.2L120 75.8L108 83.2L111.5 69.5L100.6 60.4L114.8 59.3L120 46Z"
                fill={C.primary}
                opacity="0.9"
            />
        </PreviewSvg>
    ),
    portal: () => (
        <PreviewSvg>
            <rect x="40" y="34" width="96" height="68" rx="9" fill={C.surface} stroke={C.border} strokeWidth="1.5" strokeDasharray="4 4" />
            <rect x="54" y="52" width="54" height="6" rx="3" fill={C.lineSoft} />
            <rect x="54" y="66" width="40" height="6" rx="3" fill={C.lineSoft} />
            <path d="M108 66H146" stroke={C.primary} strokeWidth="1.75" strokeDasharray="3 3" strokeLinecap="round" />
            <path d="M142 61L148 66L142 71" stroke={C.primary} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="138" y="24" width="66" height="44" rx="9" fill={C.panel} stroke={C.primaryBorder} strokeWidth="1.5" />
            <rect x="150" y="38" width="42" height="5" rx="2.5" fill={C.primary} />
            <rect x="150" y="50" width="28" height="4.5" rx="2.25" fill={C.line} />
        </PreviewSvg>
    ),
    theme: () => (
        <PreviewSvg>
            <rect x="46" y="28" width="74" height="76" rx="10" fill={C.surface} stroke={C.border} strokeWidth="1.5" />
            <circle cx="83" cy="54" r="10" fill={C.warning} opacity="0.9" />
            <rect x="62" y="76" width="42" height="6" rx="3" fill={C.lineStrong} />
            <rect x="68" y="88" width="30" height="4.5" rx="2.25" fill={C.lineSoft} />
            <rect x="120" y="28" width="74" height="76" rx="10" fill="#141418" stroke="rgba(255,255,255,0.16)" strokeWidth="1.5" />
            <path d="M161 45C154 46 149 52 150 59C151 65 156 70 163 69C158 68 155 63 155 57C155 52 157 47 161 45Z" fill={C.primary} />
            <rect x="136" y="76" width="42" height="6" rx="3" fill="rgba(255,255,255,0.75)" />
            <rect x="142" y="88" width="30" height="4.5" rx="2.25" fill="rgba(255,255,255,0.3)" />
        </PreviewSvg>
    ),
    transitions: () => (
        <PreviewSvg>
            <rect x="46" y="34" width="60" height="64" rx="10" fill={C.primary} opacity="0.14" stroke={C.primary} strokeOpacity="0.25" />
            <rect x="74" y="34" width="60" height="64" rx="10" fill={C.primary} opacity="0.3" stroke={C.primary} strokeOpacity="0.45" />
            <rect x="102" y="34" width="60" height="64" rx="10" fill={C.primary} opacity="0.55" stroke={C.primary} strokeOpacity="0.7" />
            <rect x="130" y="34" width="60" height="64" rx="10" fill={C.surface} stroke={C.primary} strokeWidth="1.75" />
            <path d="M148 66H172M166 60L172 66L166 72" stroke={C.primary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </PreviewSvg>
    ),
    "visually-hidden": () => (
        <PreviewSvg>
            <rect x="46" y="34" width="148" height="64" rx="12" fill={C.surface} stroke={C.border} strokeWidth="1.5" strokeDasharray="5 4" />
            <path
                d="M90 66C97 55 107 49 120 49C133 49 143 55 150 66C143 77 133 83 120 83C107 83 97 77 90 66Z"
                stroke={C.fgMedium}
                strokeWidth="2"
                strokeLinejoin="round"
            />
            <circle cx="120" cy="66" r="7" stroke={C.primary} strokeWidth="2" />
            <path d="M96 86L144 46" stroke={C.primary} strokeWidth="2.25" strokeLinecap="round" />
        </PreviewSvg>
    )
};
