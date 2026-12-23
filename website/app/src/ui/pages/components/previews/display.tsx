import type { ReactNode } from "react";
import { C, PreviewSvg } from "./shared";

export const DISPLAY_PREVIEWS: Record<string, () => ReactNode> = {
    // ── Data Display ────────────────────────────────────────────────────────
    accordion: () => (
        <PreviewSvg>
            <rect x="44" y="20" width="152" height="50" rx="9" fill={C.surface} stroke={C.border} strokeWidth="1.5" />
            <rect x="56" y="33" width="68" height="5.5" rx="2.75" fill={C.lineStrong} />
            <path d="M178 38L182 34L186 38" stroke={C.primary} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="56" y="48" width="112" height="4.5" rx="2.25" fill={C.lineSoft} />
            <rect x="56" y="57" width="84" height="4.5" rx="2.25" fill={C.lineSoft} />

            <rect x="44" y="78" width="152" height="32" rx="9" fill={C.surface} stroke={C.border} strokeWidth="1.5" />
            <rect x="56" y="91.5" width="78" height="5.5" rx="2.75" fill={C.line} />
            <path d="M178 92.5L182 96.5L186 92.5" stroke={C.fgMedium} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        </PreviewSvg>
    ),
    avatar: () => (
        <PreviewSvg>
            <circle cx="88" cy="66" r="22" fill={C.primarySoft} stroke={C.surface} strokeWidth="3" />
            <circle cx="88" cy="60" r="6.5" fill={C.primary} opacity="0.85" />
            <path d="M76 78C78.5 72 82.5 69.5 88 69.5C93.5 69.5 97.5 72 100 78" fill={C.primary} opacity="0.85" />

            <circle cx="122" cy="66" r="22" fill={C.infoSoft} stroke={C.surface} strokeWidth="3" />
            <text x="122" y="71" textAnchor="middle" fill={C.info} fontSize="13" fontWeight="700" fontFamily="system-ui, sans-serif">
                DU
            </text>

            <circle cx="156" cy="66" r="22" fill={C.muted} stroke={C.surface} strokeWidth="3" />
            <text x="156" y="71" textAnchor="middle" fill={C.fgMedium} fontSize="12" fontWeight="600" fontFamily="system-ui, sans-serif">
                +4
            </text>
            <circle cx="103" cy="81" r="5" fill={C.success} stroke={C.surface} strokeWidth="2" />
        </PreviewSvg>
    ),
    badge: () => (
        <PreviewSvg>
            <rect x="46" y="53" width="52" height="26" rx="13" fill={C.primarySoft} stroke={C.primaryBorder} />
            <circle cx="59" cy="66" r="3" fill={C.primary} />
            <rect x="66" y="63.5" width="22" height="5" rx="2.5" fill={C.primary} />

            <rect x="106" y="53" width="44" height="26" rx="13" fill={C.successSoft} />
            <rect x="116" y="63.5" width="24" height="5" rx="2.5" fill={C.success} />

            <rect x="158" y="53" width="38" height="26" rx="13" fill={C.muted} stroke={C.border} />
            <rect x="167" y="63.5" width="20" height="5" rx="2.5" fill={C.lineStrong} />
        </PreviewSvg>
    ),
    card: () => (
        <PreviewSvg>
            <rect x="48" y="20" width="144" height="92" rx="12" fill={C.surface} stroke={C.border} strokeWidth="1.5" />
            <rect x="62" y="34" width="66" height="7" rx="3.5" fill={C.lineStrong} />
            <rect x="62" y="49" width="114" height="5" rx="2.5" fill={C.lineSoft} />
            <rect x="62" y="60" width="90" height="5" rx="2.5" fill={C.lineSoft} />
            <line x1="48" y1="78" x2="192" y2="78" stroke={C.borderMuted} strokeWidth="1.25" />
            <rect x="132" y="86" width="48" height="17" rx="5.5" fill={C.primary} />
            <rect x="142" y="92.5" width="28" height="4" rx="2" fill={C.primaryFg} opacity="0.9" />
        </PreviewSvg>
    ),
    "empty-state": () => (
        <PreviewSvg>
            <rect x="48" y="20" width="144" height="92" rx="12" fill={C.surface} stroke={C.border} strokeWidth="1.5" strokeDasharray="4 4" />
            <circle cx="120" cy="48" r="14" fill={C.muted} />
            <rect x="112" y="43" width="16" height="10" rx="2" stroke={C.fgMedium} strokeWidth="1.5" />
            <path d="M112 46L120 50L128 46" stroke={C.fgMedium} strokeWidth="1.4" />
            <rect x="86" y="70" width="68" height="6" rx="3" fill={C.lineStrong} />
            <rect x="74" y="82" width="92" height="4.5" rx="2.25" fill={C.lineSoft} />
            <rect x="98" y="93" width="44" height="11" rx="5.5" fill={C.primarySoft} stroke={C.primaryBorder} />
        </PreviewSvg>
    ),
    image: () => (
        <PreviewSvg>
            <rect x="48" y="24" width="144" height="84" rx="12" fill={C.muted} stroke={C.border} strokeWidth="1.5" />
            <circle cx="84" cy="50" r="9" fill={C.primary} opacity="0.7" />
            <path
                d="M52 104L92 64L118 88L142 66L188 104V100C188 104.4 184.4 108 180 108H60C55.6 108 52 104.4 52 100V104Z"
                fill={C.primarySoft}
                stroke={C.primaryBorder}
                strokeWidth="1.25"
                strokeLinejoin="round"
            />
        </PreviewSvg>
    ),
    "image-cropper": () => (
        <PreviewSvg>
            <rect x="52" y="24" width="136" height="84" rx="9" fill={C.muted} opacity="0.55" />
            <rect x="78" y="36" width="84" height="60" fill={C.surface} stroke={C.primary} strokeWidth="1.5" />
            <path d="M106 36V96M134 36V96M78 56H162M78 76H162" stroke={C.primaryBorder} strokeWidth="1" strokeDasharray="2 2" />
            <path d="M76 46V34H88M152 34H164V46M76 86V98H88M152 98H164V86" stroke={C.primary} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </PreviewSvg>
    ),
    "json-tree-view": () => (
        <PreviewSvg>
            <rect x="44" y="20" width="152" height="92" rx="10" fill={C.surface} stroke={C.border} strokeWidth="1.5" />
            <text x="58" y="42" fill={C.fgDisabled} fontSize="11" fontFamily="ui-monospace, monospace">{"{"}</text>
            <rect x="68" y="49" width="32" height="5" rx="2.5" fill={C.primary} />
            <rect x="106" y="49" width="44" height="5" rx="2.5" fill={C.success} opacity="0.85" />
            <rect x="68" y="63" width="42" height="5" rx="2.5" fill={C.primary} />
            <rect x="116" y="63" width="24" height="5" rx="2.5" fill={C.warning} opacity="0.9" />
            <rect x="68" y="77" width="30" height="5" rx="2.5" fill={C.primary} />
            <rect x="104" y="77" width="56" height="5" rx="2.5" fill={C.info} opacity="0.85" />
            <text x="58" y="99" fill={C.fgDisabled} fontSize="11" fontFamily="ui-monospace, monospace">{"}"}</text>
        </PreviewSvg>
    ),
    list: () => (
        <PreviewSvg>
            {[40, 66, 92].map((y, idx) => (
                <g key={y}>
                    <circle cx="58" cy={y} r="4.5" fill={idx === 0 ? C.primary : C.primarySoft} stroke={C.primaryBorder} />
                    <rect x="74" y={y - 3} width={idx === 1 ? 108 : 88} height="6" rx="3" fill={idx === 0 ? C.lineStrong : C.line} />
                </g>
            ))}
        </PreviewSvg>
    ),
    snippet: () => (
        <PreviewSvg>
            <rect x="38" y="42" width="164" height="48" rx="10" fill={C.surface} stroke={C.border} strokeWidth="1.5" />
            <text x="54" y="70" fill={C.primary} fontSize="12" fontWeight="700" fontFamily="ui-monospace, monospace">
                $
            </text>
            <rect x="68" y="63" width="84" height="6" rx="3" fill={C.lineStrong} />
            <rect x="168" y="54" width="24" height="24" rx="6" fill={C.muted} stroke={C.border} />
            <rect x="175" y="61" width="9" height="10" rx="2" stroke={C.fgMedium} strokeWidth="1.35" />
            <path d="M179 59H186V68" stroke={C.fgMedium} strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
        </PreviewSvg>
    ),
    stat: () => (
        <PreviewSvg>
            <rect x="46" y="26" width="148" height="80" rx="12" fill={C.surface} stroke={C.border} strokeWidth="1.5" />
            <rect x="62" y="40" width="52" height="5" rx="2.5" fill={C.lineSoft} />
            <text x="62" y="75" fill={C.fgMax} fontSize="28" fontWeight="700" fontFamily="system-ui, sans-serif" letterSpacing="-1">
                2,840
            </text>
            <rect x="62" y="85" width="46" height="13" rx="6.5" fill={C.successSoft} />
            <path d="M70 93L74 89L78 93" stroke={C.success} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="83" y="89.5" width="18" height="4" rx="2" fill={C.success} />
        </PreviewSvg>
    ),
    table: () => (
        <PreviewSvg>
            <rect x="38" y="24" width="164" height="84" rx="10" fill={C.surface} stroke={C.border} strokeWidth="1.5" />
            <rect x="39" y="25" width="162" height="24" rx="9" fill={C.muted} />
            <rect x="50" y="34" width="32" height="5" rx="2.5" fill={C.lineStrong} />
            <rect x="104" y="34" width="36" height="5" rx="2.5" fill={C.lineStrong} />
            <rect x="160" y="34" width="28" height="5" rx="2.5" fill={C.lineStrong} />
            <line x1="38" y1="69" x2="202" y2="69" stroke={C.borderMuted} strokeWidth="1.25" />
            <line x1="38" y1="88" x2="202" y2="88" stroke={C.borderMuted} strokeWidth="1.25" />
            <rect x="50" y="56.5" width="38" height="5" rx="2.5" fill={C.line} />
            <rect x="104" y="56.5" width="42" height="5" rx="2.5" fill={C.lineSoft} />
            <rect x="160" y="55" width="24" height="8" rx="4" fill={C.primarySoft} />
            <rect x="50" y="76" width="30" height="5" rx="2.5" fill={C.line} />
            <rect x="104" y="76" width="38" height="5" rx="2.5" fill={C.lineSoft} />
            <rect x="160" y="74.5" width="24" height="8" rx="4" fill={C.successSoft} />
            <rect x="50" y="95" width="42" height="5" rx="2.5" fill={C.lineSoft} />
            <rect x="104" y="95" width="28" height="5" rx="2.5" fill={C.lineSoft} />
        </PreviewSvg>
    ),
    timeline: () => (
        <PreviewSvg>
            <line x1="68" y1="36" x2="68" y2="96" stroke={C.border} strokeWidth="2" />
            <circle cx="68" cy="36" r="7" fill={C.primary} />
            <circle cx="68" cy="66" r="7" fill={C.surface} stroke={C.primary} strokeWidth="2" />
            <circle cx="68" cy="96" r="6" fill={C.muted} stroke={C.borderHover} strokeWidth="1.5" />
            <rect x="86" y="30" width="84" height="6" rx="3" fill={C.lineStrong} />
            <rect x="86" y="40" width="58" height="4.5" rx="2.25" fill={C.lineSoft} />
            <rect x="86" y="60" width="72" height="6" rx="3" fill={C.line} />
            <rect x="86" y="70" width="94" height="4.5" rx="2.25" fill={C.lineSoft} />
            <rect x="86" y="93" width="62" height="5.5" rx="2.75" fill={C.lineSoft} />
        </PreviewSvg>
    ),
    tree: () => (
        <PreviewSvg>
            <path d="M62 40V92M62 60H78M62 84H78M86 68V84" stroke={C.borderHover} strokeWidth="1.5" strokeLinecap="round" />
            <rect x="54" y="28" width="14" height="11" rx="2.5" fill={C.primarySoft} stroke={C.primaryBorder} />
            <rect x="74" y="31" width="58" height="5.5" rx="2.75" fill={C.lineStrong} />
            <rect x="78" y="54.5" width="14" height="11" rx="2.5" fill={C.muted} stroke={C.border} />
            <rect x="98" y="57.5" width="52" height="5" rx="2.5" fill={C.line} />
            <rect x="82" y="78" width="12" height="12" rx="3" fill={C.primary} opacity="0.2" />
            <rect x="100" y="81.5" width="68" height="5" rx="2.5" fill={C.primary} opacity="0.8" />
            <rect x="78" y="98" width="44" height="5" rx="2.5" fill={C.lineSoft} />
        </PreviewSvg>
    ),

    // ── Navigation ──────────────────────────────────────────────────────────
    breadcrumb: () => (
        <PreviewSvg>
            <rect x="38" y="62.5" width="38" height="7" rx="3.5" fill={C.line} />
            <path d="M88 61L93 66L88 71" stroke={C.fgDisabled} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="105" y="62.5" width="44" height="7" rx="3.5" fill={C.line} />
            <path d="M161 61L166 66L161 71" stroke={C.fgDisabled} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="178" y="62.5" width="28" height="7" rx="3.5" fill={C.primary} />
        </PreviewSvg>
    ),
    link: () => (
        <PreviewSvg>
            <rect x="58" y="58" width="102" height="9" rx="4.5" fill={C.primary} opacity="0.9" />
            <line x1="58" y1="74" x2="160" y2="74" stroke={C.primary} strokeWidth="2" strokeLinecap="round" opacity="0.55" />
            <path d="M168 68L180 56M172 56H180V64" stroke={C.primary} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </PreviewSvg>
    ),
    pagination: () => (
        <PreviewSvg>
            <rect x="44" y="51" width="26" height="30" rx="7" fill={C.surface} stroke={C.border} strokeWidth="1.25" />
            <path d="M59 62L55 66L59 70" stroke={C.fgMedium} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />

            <rect x="76" y="51" width="26" height="30" rx="7" fill={C.surface} stroke={C.border} strokeWidth="1.25" />
            <text x="89" y="70" textAnchor="middle" fill={C.fgMedium} fontSize="12" fontWeight="600" fontFamily="system-ui, sans-serif">1</text>

            <rect x="108" y="51" width="26" height="30" rx="7" fill={C.primary} />
            <text x="121" y="70" textAnchor="middle" fill={C.primaryFg} fontSize="12" fontWeight="700" fontFamily="system-ui, sans-serif">2</text>

            <rect x="140" y="51" width="26" height="30" rx="7" fill={C.surface} stroke={C.border} strokeWidth="1.25" />
            <text x="153" y="70" textAnchor="middle" fill={C.fgMedium} fontSize="12" fontWeight="600" fontFamily="system-ui, sans-serif">3</text>

            <rect x="172" y="51" width="26" height="30" rx="7" fill={C.surface} stroke={C.border} strokeWidth="1.25" />
            <path d="M183 62L187 66L183 70" stroke={C.fgMedium} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </PreviewSvg>
    ),
    stepper: () => (
        <PreviewSvg>
            <line x1="76" y1="60" x2="108" y2="60" stroke={C.primary} strokeWidth="2.5" strokeLinecap="round" />
            <line x1="132" y1="60" x2="164" y2="60" stroke={C.border} strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="64" cy="60" r="13" fill={C.primary} />
            <path d="M58.5 60.5L62.2 64.2L69.5 56" stroke={C.primaryFg} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="120" cy="60" r="13" fill={C.primarySoft} stroke={C.primary} strokeWidth="2" />
            <text x="120" y="64" textAnchor="middle" fill={C.primary} fontSize="11" fontWeight="700" fontFamily="system-ui, sans-serif">2</text>
            <circle cx="176" cy="60" r="13" fill={C.surface} stroke={C.borderHover} strokeWidth="1.5" />
            <text x="176" y="64" textAnchor="middle" fill={C.fgMedium} fontSize="11" fontWeight="600" fontFamily="system-ui, sans-serif">3</text>
            <rect x="50" y="82" width="28" height="4.5" rx="2.25" fill={C.lineStrong} />
            <rect x="106" y="82" width="28" height="4.5" rx="2.25" fill={C.primary} />
            <rect x="162" y="82" width="28" height="4.5" rx="2.25" fill={C.lineSoft} />
        </PreviewSvg>
    ),
    tabs: () => (
        <PreviewSvg>
            <rect x="44" y="34" width="152" height="64" rx="10" fill={C.surface} stroke={C.border} strokeWidth="1.5" />
            <line x1="44" y1="60" x2="196" y2="60" stroke={C.borderMuted} strokeWidth="1.25" />
            <rect x="58" y="45" width="32" height="5" rx="2.5" fill={C.primary} />
            <rect x="56" y="58" width="36" height="2.5" rx="1.25" fill={C.primary} />
            <rect x="106" y="45" width="28" height="5" rx="2.5" fill={C.line} />
            <rect x="150" y="45" width="28" height="5" rx="2.5" fill={C.lineSoft} />
            <rect x="58" y="72" width="96" height="5" rx="2.5" fill={C.lineSoft} />
            <rect x="58" y="83" width="68" height="5" rx="2.5" fill={C.lineSoft} />
        </PreviewSvg>
    ),

    // ── Feedback ────────────────────────────────────────────────────────────
    alert: () => (
        <PreviewSvg>
            <rect x="38" y="44" width="164" height="44" rx="10" fill={C.infoSoft} stroke={C.info} strokeOpacity="0.4" strokeWidth="1.5" />
            <circle cx="58" cy="66" r="8.5" fill={C.info} opacity="0.9" />
            <path d="M58 65V70M58 61.5V62" stroke={C.primaryFg} strokeWidth="2" strokeLinecap="round" />
            <rect x="76" y="57" width="68" height="5.5" rx="2.75" fill={C.lineStrong} />
            <rect x="76" y="68" width="108" height="4.5" rx="2.25" fill={C.line} />
        </PreviewSvg>
    ),
    progress: () => (
        <PreviewSvg>
            <rect x="42" y="52" width="52" height="5" rx="2.5" fill={C.lineStrong} />
            <rect x="172" y="52" width="26" height="5" rx="2.5" fill={C.primary} opacity="0.85" />
            <rect x="42" y="66" width="156" height="12" rx="6" fill={C.muted} stroke={C.border} />
            <rect x="42" y="66" width="104" height="12" rx="6" fill={C.primary} />
        </PreviewSvg>
    ),
    "progress-circular": () => (
        <PreviewSvg>
            <circle cx="120" cy="66" r="30" stroke={C.muted} strokeWidth="7" />
            <circle
                cx="120"
                cy="66"
                r="30"
                stroke={C.primary}
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray="138 190"
                transform="rotate(-90 120 66)"
            />
            <text x="120" y="71" textAnchor="middle" fill={C.fgMax} fontSize="13" fontWeight="700" fontFamily="ui-monospace, monospace">
                72%
            </text>
        </PreviewSvg>
    ),
    skeleton: () => (
        <PreviewSvg>
            <circle cx="66" cy="54" r="16" fill={C.muted} />
            <rect x="92" y="42" width="96" height="8" rx="4" fill={C.muted} />
            <rect x="92" y="56" width="64" height="7" rx="3.5" fill={C.muted} opacity="0.7" />
            <rect x="50" y="80" width="138" height="8" rx="4" fill={C.muted} opacity="0.75" />
            <rect x="50" y="95" width="102" height="8" rx="4" fill={C.muted} opacity="0.5" />
        </PreviewSvg>
    ),
    spinner: () => (
        <PreviewSvg>
            <circle cx="120" cy="66" r="22" stroke={C.muted} strokeWidth="5" />
            <path d="M120 44A22 22 0 0 1 142 66" stroke={C.primary} strokeWidth="5" strokeLinecap="round" />
        </PreviewSvg>
    ),
    toast: () => (
        <PreviewSvg>
            <rect x="44" y="42" width="152" height="48" rx="11" fill={C.panel} stroke={C.borderHover} strokeWidth="1.5" />
            <circle cx="64" cy="66" r="9" fill={C.successSoft} />
            <path d="M59.8 66.2L62.6 69L68.2 63" stroke={C.success} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="82" y="57" width="70" height="5.5" rx="2.75" fill={C.lineStrong} />
            <rect x="82" y="68" width="92" height="4.5" rx="2.25" fill={C.lineSoft} />
        </PreviewSvg>
    ),

    // ── Overlays ────────────────────────────────────────────────────────────
    "alert-dialog": () => (
        <PreviewSvg>
            <rect x="30" y="18" width="180" height="96" rx="12" fill={C.alpha100} />
            <rect x="52" y="28" width="136" height="76" rx="11" fill={C.panel} stroke={C.borderHover} strokeWidth="1.5" />
            <circle cx="72" cy="48" r="8" fill={C.errorSoft} />
            <path d="M72 44.5V48.5M72 51.5V52" stroke={C.error} strokeWidth="1.8" strokeLinecap="round" />
            <rect x="86" y="45" width="74" height="6" rx="3" fill={C.lineStrong} />
            <rect x="64" y="62" width="108" height="4.5" rx="2.25" fill={C.lineSoft} />
            <rect x="98" y="77" width="38" height="17" rx="5.5" fill={C.muted} />
            <rect x="141" y="77" width="38" height="17" rx="5.5" fill={C.error} />
        </PreviewSvg>
    ),
    drawer: () => (
        <PreviewSvg>
            <rect x="34" y="20" width="172" height="92" rx="10" fill={C.alpha100} stroke={C.border} />
            <rect x="128" y="20" width="78" height="92" rx="10" fill={C.panel} stroke={C.borderHover} strokeWidth="1.5" />
            <rect x="140" y="34" width="38" height="5.5" rx="2.75" fill={C.lineStrong} />
            <path d="M188 33L194 39M194 33L188 39" stroke={C.fgMedium} strokeWidth="1.6" strokeLinecap="round" />
            <rect x="140" y="50" width="54" height="4.5" rx="2.25" fill={C.lineSoft} />
            <rect x="140" y="61" width="44" height="4.5" rx="2.25" fill={C.lineSoft} />
            <rect x="140" y="84" width="54" height="16" rx="5" fill={C.primary} />
        </PreviewSvg>
    ),
    "hover-card": () => (
        <PreviewSvg>
            <rect x="64" y="18" width="112" height="66" rx="10" fill={C.panel} stroke={C.borderHover} strokeWidth="1.5" />
            <circle cx="84" cy="40" r="10" fill={C.primarySoft} stroke={C.primaryBorder} />
            <rect x="100" y="34" width="52" height="5.5" rx="2.75" fill={C.lineStrong} />
            <rect x="100" y="44" width="38" height="4" rx="2" fill={C.lineSoft} />
            <rect x="76" y="60" width="84" height="4.5" rx="2.25" fill={C.lineSoft} />
            <rect x="76" y="70" width="60" height="4.5" rx="2.25" fill={C.lineSoft} />
            <rect x="92" y="94" width="56" height="18" rx="9" fill={C.muted} stroke={C.border} />
            <rect x="103" y="101" width="34" height="4" rx="2" fill={C.primary} />
        </PreviewSvg>
    ),
    menu: () => (
        <PreviewSvg>
            <rect x="64" y="20" width="112" height="92" rx="10" fill={C.panel} stroke={C.border} strokeWidth="1.5" />
            <rect x="71" y="28" width="98" height="20" rx="6" fill={C.primarySoft} />
            <rect x="81" y="35.5" width="46" height="5" rx="2.5" fill={C.primary} />
            <rect x="81" y="57.5" width="58" height="5" rx="2.5" fill={C.line} />
            <line x1="72" y1="74" x2="168" y2="74" stroke={C.borderMuted} strokeWidth="1.25" />
            <rect x="81" y="84" width="40" height="5" rx="2.5" fill={C.error} opacity="0.82" />
            <rect x="81" y="97" width="52" height="4.5" rx="2.25" fill={C.lineSoft} />
        </PreviewSvg>
    ),
    modal: () => (
        <PreviewSvg>
            <rect x="30" y="18" width="180" height="96" rx="12" fill={C.alpha100} />
            <rect x="52" y="28" width="136" height="76" rx="11" fill={C.panel} stroke={C.borderHover} strokeWidth="1.5" />
            <rect x="66" y="40" width="60" height="6" rx="3" fill={C.lineStrong} />
            <path d="M168 40L174 46M174 40L168 46" stroke={C.fgMedium} strokeWidth="1.6" strokeLinecap="round" />
            <rect x="66" y="56" width="108" height="4.5" rx="2.25" fill={C.lineSoft} />
            <rect x="66" y="65" width="82" height="4.5" rx="2.25" fill={C.lineSoft} />
            <rect x="132" y="79" width="44" height="15" rx="5" fill={C.primary} />
        </PreviewSvg>
    ),
    popover: () => (
        <PreviewSvg>
            <rect x="58" y="20" width="124" height="58" rx="10" fill={C.panel} stroke={C.borderHover} strokeWidth="1.5" />
            <path d="M113 78L120 86L127 78" fill={C.panel} stroke={C.borderHover} strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M114 77.5H126" stroke={C.panel} strokeWidth="2.5" />
            <rect x="72" y="36" width="62" height="5.5" rx="2.75" fill={C.lineStrong} />
            <rect x="72" y="49" width="96" height="4.5" rx="2.25" fill={C.lineSoft} />
            <rect x="72" y="60" width="70" height="4.5" rx="2.25" fill={C.lineSoft} />
            <rect x="92" y="92" width="56" height="22" rx="7" fill={C.primarySoft} stroke={C.primaryBorder} />
            <rect x="106" y="100.5" width="28" height="5" rx="2.5" fill={C.primary} />
        </PreviewSvg>
    ),
    tooltip: () => (
        <PreviewSvg>
            <rect x="70" y="34" width="100" height="32" rx="8" fill={C.fgMax} />
            <path d="M114 66L120 73L126 66Z" fill={C.fgMax} />
            <rect x="86" y="47.5" width="68" height="5" rx="2.5" fill={C.surface} opacity="0.92" />
            <rect x="92" y="84" width="56" height="22" rx="7" fill={C.surface} stroke={C.border} strokeWidth="1.5" />
            <rect x="106" y="92.5" width="28" height="5" rx="2.5" fill={C.line} />
        </PreviewSvg>
    )
};
