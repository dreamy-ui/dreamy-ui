"use client";

import { Box } from "@/ui";
import { useReducedMotion } from "@dreamy-ui/react";
import { useEffect, useRef, useState } from "react";

/**
 * Pixel Dreamscape backdrop.
 *
 * Renders an integer-snapped pixel-art dream sky behind the hero:
 * - A glowing pixel crescent moon (dark) or pastel dream orb (light) with subtle pixel halo.
 * - Three parallax depth layers of curated, multi-tone cumulus pixel clouds composited cleanly.
 * - Animated 4-point pixel stars, rising dream motes, and periodic pixel shooting stars.
 * - Pointer-reactive parallax and dissolving pixel stardust trail.
 *
 * Colors are resolved dynamically from Dreamy UI semantic tokens (bg, fg, primary, secondary, tertiary)
 * and adapt automatically to light/dark mode and runtime theme customization.
 */

const PX = 5;
const HERO_MASK = "radial-gradient(ellipse 100% 88% at 50% 0%, black 46%, transparent 100%)";

type Rgb = readonly [number, number, number];
type Tone = "fg" | "primary" | "secondary" | "tertiary";

interface Palette {
    isDark: boolean;
    bg: string;
    fg: string;
    primary: string;
    secondary: string;
    tertiary: string;
    bgRgb: Rgb;
    fgRgb: Rgb;
    primaryRgb: Rgb;
    secondaryRgb: Rgb;
}

interface CloudCell {
    dx: number;
    dy: number;
    /** 0 = rim highlight, 1 = cloud body, 2 = underside shadow */
    shade: 0 | 1 | 2;
}

interface Cloud {
    x: number;
    y: number;
    width: number;
    height: number;
    speed: number;
    layer: 0 | 1 | 2;
    cells: CloudCell[];
    sprite: HTMLCanvasElement;
}

interface Star {
    x: number;
    y: number;
    kind: "dot" | "cross" | "sparkle";
    tone: Tone;
    phase: number;
    speed: number;
}

interface DreamMote {
    x: number;
    y: number;
    vy: number;
    swayAmp: number;
    swayFreq: number;
    phase: number;
    tone: Tone;
    big: boolean;
}

interface ShootingStar {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    maxLife: number;
    length: number;
}

interface TrailSpark {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    maxLife: number;
    tone: Tone;
}

const CLOUD_TEMPLATES: readonly (readonly string[])[] = [
    // Classic medium cumulus
    [
        "........HHHH........",
        "......HHBBBBHH......",
        ".....HBBBBBBBBH.....",
        "..HHHBBBBBBBBBBHH...",
        ".HBBBBBBBBBBBBBBBH..",
        "HBBBBBBBBBBBBBBBBBH.",
        "HBBBBBBBBBBBBBBBBBS.",
        ".SSSSSSSSSSSSSSSSS.."
    ],
    // Wide rolling daydream cloud
    [
        "...........HHHHH............",
        ".........HHBBBBBH...........",
        "........HBBBBBBBBH..........",
        "....HHHHBBBBBBBBBBHHH.......",
        "...HBBBBBBBBBBBBBBBBBH......",
        ".HHBBBBBBBBBBBBBBBBBBBHH....",
        "HBBBBBBBBBBBBBBBBBBBBBBBH...",
        "HBBBBBBBBBBBBBBBBBBBBBBBBS..",
        ".HBBBBBBBBBBBBBBBBBBBBBBSS..",
        "..SSSSSSSSSSSSSSSSSSSSSS...."
    ],
    // Asymmetric tall peak cumulus
    [
        "......HHHHH.............",
        "....HHBBBBBH............",
        "...HBBBBBBBBH...........",
        "..HBBBBBBBBBBHHHH.......",
        ".HBBBBBBBBBBBBBBBH......",
        "HBBBBBBBBBBBBBBBBBH.....",
        "HBBBBBBBBBBBBBBBBBBHH...",
        "HBBBBBBBBBBBBBBBBBBBBH..",
        ".SSSSSSSSSSSSSSSSSSSSS.."
    ],
    // Compact soft puff
    [
        ".....HHHH......",
        "...HHBBBBHH....",
        "..HBBBBBBBBHH..",
        ".HBBBBBBBBBBBH.",
        "HBBBBBBBBBBBBBS",
        ".SSSSSSSSSSSSS."
    ],
    // Long layered sky wisp
    [
        "........HHHH..............",
        "......HHBBBBHHH...........",
        "....HHBBBBBBBBBHHH........",
        "..HHBBBBBBBBBBBBBBHHH.....",
        ".HBBBBBBBBBBBBBBBBBBBH....",
        "HBBBBBBBBBBBBBBBBBBBBBS...",
        ".SSSSSSSSSSSSSSSSSSSSS...."
    ],
    // Small drifting puff
    [
        "...HHHH....",
        "..HBBBBHH..",
        ".HBBBBBBBH.",
        "HBBBBBBBBBS",
        ".SSSSSSSSS."
    ]
];

let colorSampleCtx: CanvasRenderingContext2D | null = null;

function toRgb(cssColor: string, fallback: Rgb): Rgb {
    if (!colorSampleCtx && typeof document !== "undefined") {
        const sample = document.createElement("canvas");
        sample.width = 1;
        sample.height = 1;
        colorSampleCtx = sample.getContext("2d", { willReadFrequently: true });
    }
    if (!colorSampleCtx) return fallback;
    colorSampleCtx.clearRect(0, 0, 1, 1);
    colorSampleCtx.fillStyle = cssColor;
    colorSampleCtx.fillRect(0, 0, 1, 1);
    const data = colorSampleCtx.getImageData(0, 0, 1, 1).data;
    return [data[0], data[1], data[2]];
}

function mixRgb(a: Rgb, b: Rgb, t: number): string {
    const r = Math.round(a[0] + (b[0] - a[0]) * t);
    const g = Math.round(a[1] + (b[1] - a[1]) * t);
    const bl = Math.round(a[2] + (b[2] - a[2]) * t);
    return `rgb(${r}, ${g}, ${bl})`;
}

function readPalette(probe: HTMLElement): Palette {
    const read = (value: string, fallback: string) => {
        probe.style.color = value;
        const computed = getComputedStyle(probe).color;
        return computed || fallback;
    };

    const root = document.documentElement;
    const isDark =
        root.classList.contains("dark") ||
        root.dataset.theme === "dark" ||
        root.getAttribute("data-color-mode") === "dark";

    const bg = read("var(--colors-bg)", isDark ? "#080808" : "#ffffff");
    const fg = read("var(--colors-fg)", isDark ? "#ffffff" : "#111827");
    const primary = read("var(--colors-primary)", isDark ? "#74a6f8" : "#3b82f6");
    const secondary = read("var(--colors-secondary)", "#908efd");
    const tertiary = read("var(--colors-tertiary)", "#fbb36a");

    return {
        isDark,
        bg,
        fg,
        primary,
        secondary,
        tertiary,
        bgRgb: toRgb(bg, isDark ? [8, 8, 8] : [255, 255, 255]),
        fgRgb: toRgb(fg, isDark ? [255, 255, 255] : [17, 24, 39]),
        primaryRgb: toRgb(primary, isDark ? [116, 166, 248] : [59, 130, 246]),
        secondaryRgb: toRgb(secondary, [144, 142, 253])
    };
}

function createRng(seed: number) {
    let s = seed >>> 0;
    return () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
    };
}

function compileCloudTemplate(
    template: readonly string[],
    mirrorX: boolean
): { width: number; height: number; cells: CloudCell[] } {
    const height = template.length;
    const width = template[0].length;
    const cells: CloudCell[] = [];

    for (let y = 0; y < height; y++) {
        const row = template[y];
        for (let x = 0; x < width; x++) {
            const ch = row[mirrorX ? width - 1 - x : x];
            if (ch === ".") continue;
            const shade: CloudCell["shade"] = ch === "H" ? 0 : ch === "S" ? 2 : 1;
            cells.push({ dx: x, dy: y, shade });
        }
    }

    return { width, height, cells };
}

export default function HeroBackdrop() {
    const reduceMotion = useReducedMotion();
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const probeRef = useRef<HTMLSpanElement>(null);
    const [isCanvasReady, setIsCanvasReady] = useState(false);

    useEffect(() => {
        const canvas = canvasRef.current;
        const probe = probeRef.current;
        if (!canvas || !probe) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const mediaQuery =
            typeof window.matchMedia === "function"
                ? window.matchMedia("(prefers-reduced-motion: reduce)")
                : null;
        let prefersReduced = reduceMotion || (mediaQuery?.matches ?? false);
        let animate = !prefersReduced;

        let palette = readPalette(probe);
        let width = 0;
        let height = 0;
        let cols = 0;
        let rows = 0;

        let clouds: Cloud[] = [];
        let stars: Star[] = [];
        let motes: DreamMote[] = [];
        const shootingStars: ShootingStar[] = [];
        const trailSparks: TrailSpark[] = [];

        const pointer = {
            clientX: -9999,
            clientY: -9999,
            normX: 0,
            normY: 0,
            active: false,
            lastSpawnX: -9999,
            lastSpawnY: -9999
        };

        let rafId = 0;
        let running = false;
        let isVisible = true;
        let lastTime = 0;
        let elapsed = 0;
        let nextShootingStarAt = 2.2;

        const toneColor = (tone: Tone): string => {
            if (tone === "primary") return palette.primary;
            if (tone === "secondary") return palette.secondary;
            if (tone === "tertiary") return palette.tertiary;
            return palette.fg;
        };

        const getLayerCloudColors = (isDark: boolean): readonly (readonly [string, string, string])[] => {
            const { bgRgb, fgRgb, primaryRgb, secondaryRgb } = palette;

            return isDark
                ? [
                      [
                          mixRgb(bgRgb, primaryRgb, 0.2),
                          mixRgb(bgRgb, secondaryRgb, 0.11),
                          mixRgb(bgRgb, secondaryRgb, 0.07)
                      ],
                      [
                          mixRgb(bgRgb, primaryRgb, 0.28),
                          mixRgb(bgRgb, secondaryRgb, 0.16),
                          mixRgb(bgRgb, secondaryRgb, 0.09)
                      ],
                      [
                          mixRgb(bgRgb, fgRgb, 0.18),
                          mixRgb(bgRgb, primaryRgb, 0.13),
                          mixRgb(bgRgb, secondaryRgb, 0.09)
                      ]
                  ]
                : [
                      [
                          mixRgb(bgRgb, primaryRgb, 0.14),
                          mixRgb(bgRgb, secondaryRgb, 0.09),
                          mixRgb(bgRgb, secondaryRgb, 0.14)
                      ],
                      [
                          mixRgb(bgRgb, primaryRgb, 0.2),
                          mixRgb(bgRgb, primaryRgb, 0.12),
                          mixRgb(bgRgb, secondaryRgb, 0.16)
                      ],
                      [
                          mixRgb(bgRgb, secondaryRgb, 0.16),
                          mixRgb(bgRgb, primaryRgb, 0.1),
                          mixRgb(bgRgb, secondaryRgb, 0.14)
                      ]
                  ];
        };

        const paintCloudSprites = () => {
            const layerColors = getLayerCloudColors(palette.isDark);
            for (const cloud of clouds) {
                const spriteCtx = cloud.sprite.getContext("2d");
                if (!spriteCtx) continue;
                spriteCtx.clearRect(0, 0, cloud.width, cloud.height);
                const colors = layerColors[cloud.layer];
                for (let shade = 0 as 0 | 1 | 2; shade <= 2; shade = (shade + 1) as 0 | 1 | 2) {
                    spriteCtx.fillStyle = colors[shade];
                    for (const cell of cloud.cells) {
                        if (cell.shade === shade) {
                            spriteCtx.fillRect(cell.dx, cell.dy, 1, 1);
                        }
                    }
                }
            }
        };

        const buildScene = () => {
            const rand = createRng(213742);
            clouds = [];
            stars = [];
            motes = [];
            shootingStars.length = 0;

            const layerConfigs: {
                layer: 0 | 1 | 2;
                count: number;
                templateIndices: readonly number[];
                minY: number;
                maxY: number;
                minSpeed: number;
                maxSpeed: number;
            }[] = [
                {
                    layer: 0,
                    count: Math.max(4, Math.round(cols / 62)),
                    templateIndices: [3, 4, 5],
                    minY: 0.08,
                    maxY: 0.36,
                    minSpeed: 0.65,
                    maxSpeed: 1.05
                },
                {
                    layer: 1,
                    count: Math.max(5, Math.round(cols / 54)),
                    templateIndices: [0, 1, 2, 4],
                    minY: 0.16,
                    maxY: 0.56,
                    minSpeed: 1.25,
                    maxSpeed: 2.0
                },
                {
                    layer: 2,
                    count: Math.max(3, Math.round(cols / 74)),
                    templateIndices: [0, 3, 5],
                    minY: 0.36,
                    maxY: 0.72,
                    minSpeed: 2.2,
                    maxSpeed: 3.1
                }
            ];

            for (const cfg of layerConfigs) {
                for (let i = 0; i < cfg.count; i++) {
                    const tplIdx =
                        cfg.templateIndices[Math.floor(rand() * cfg.templateIndices.length)];
                    const compiled = compileCloudTemplate(
                        CLOUD_TEMPLATES[tplIdx],
                        rand() > 0.5
                    );
                    const span = cols + compiled.width + 16;
                    const x = -compiled.width - 6 + ((i + rand() * 0.55) / cfg.count) * span;
                    const y = Math.round(rows * (cfg.minY + rand() * (cfg.maxY - cfg.minY)));
                    const speed = cfg.minSpeed + rand() * (cfg.maxSpeed - cfg.minSpeed);
                    const sprite = document.createElement("canvas");
                    sprite.width = compiled.width;
                    sprite.height = compiled.height;
                    clouds.push({
                        x,
                        y,
                        width: compiled.width,
                        height: compiled.height,
                        speed,
                        layer: cfg.layer,
                        cells: compiled.cells,
                        sprite
                    });
                }
            }

            paintCloudSprites();

            const starCount = Math.max(24, Math.round((cols * rows) / 720));
            const tones: Tone[] = ["fg", "primary", "secondary", "tertiary"];
            for (let i = 0; i < starCount; i++) {
                const r = rand();
                const kind: Star["kind"] = r < 0.56 ? "dot" : r < 0.84 ? "cross" : "sparkle";
                const toneRoll = rand();
                const tone: Tone =
                    toneRoll < 0.34
                        ? "primary"
                        : toneRoll < 0.64
                          ? "secondary"
                          : toneRoll < 0.84
                            ? "fg"
                            : tones[3];
                stars.push({
                    x: Math.floor(rand() * cols),
                    y: Math.floor(rand() * Math.max(8, rows * 0.78)),
                    kind,
                    tone,
                    phase: rand() * Math.PI * 2,
                    speed: 1.1 + rand() * 1.8
                });
            }

            const moteCount = Math.max(14, Math.round(cols / 12));
            for (let i = 0; i < moteCount; i++) {
                const t = rand();
                motes.push({
                    x: rand() * cols,
                    y: rand() * rows * 0.9,
                    vy: 1.8 + rand() * 2.4,
                    swayAmp: 0.8 + rand() * 1.8,
                    swayFreq: 0.7 + rand() * 1.1,
                    phase: rand() * Math.PI * 2,
                    tone: t < 0.45 ? "primary" : t < 0.82 ? "secondary" : "tertiary",
                    big: rand() > 0.78
                });
            }
        };

        const resize = () => {
            const rect = canvas.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 2);

            width = rect.width;
            height = rect.height;
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.imageSmoothingEnabled = false;

            cols = Math.max(32, Math.ceil(width / PX));
            rows = Math.max(32, Math.ceil(height / PX));

            buildScene();
        };

        const putPx = (gx: number, gy: number) => {
            if (gx < -1 || gx > cols + 1 || gy < -1 || gy > rows + 1) return;
            ctx.fillRect(gx * PX, gy * PX, PX, PX);
        };

        const drawCelestial = (time: number, isDark: boolean) => {
            const cx = Math.round(cols * (cols < 130 ? 0.78 : 0.53));
            const cy = Math.round(rows * 0.16);
            const pulse = 0.5 + 0.5 * Math.sin(time * 1.1);

            // Soft circular pixel aura (no boxy dither edges)
            ctx.fillStyle = isDark ? palette.secondary : palette.primary;
            ctx.globalAlpha = (isDark ? 0.08 : 0.07) + pulse * 0.025;
            for (let dy = -8; dy <= 8; dy++) {
                for (let dx = -8; dx <= 8; dx++) {
                    const d = Math.hypot(dx, dy);
                    if (d > 8 || d < 5) continue;
                    if ((dx + dy) % 2 === 0 && d <= 7.2) {
                        putPx(cx + dx, cy + dy);
                    }
                }
            }

            if (isDark) {
                // Crisp pixel crescent moon
                const r = 5.4;
                const cutOffsetX = 2.4;
                const cutOffsetY = -1.2;
                const cutR = 4.8;

                ctx.fillStyle = palette.fg;
                ctx.globalAlpha = 0.52;
                for (let dy = -6; dy <= 6; dy++) {
                    for (let dx = -6; dx <= 6; dx++) {
                        const inOuter = dx * dx + dy * dy <= r * r;
                        const inCut =
                            (dx - cutOffsetX) * (dx - cutOffsetX) +
                                (dy - cutOffsetY) * (dy - cutOffsetY) <=
                            cutR * cutR;
                        if (inOuter && !inCut) {
                            putPx(cx + dx, cy + dy);
                        }
                    }
                }

                // Warm rim highlight on crescent edge
                ctx.fillStyle = palette.tertiary;
                ctx.globalAlpha = 0.4;
                putPx(cx - 4, cy - 3);
                putPx(cx - 5, cy - 1);
                putPx(cx - 5, cy);
                putPx(cx - 4, cy + 2);
                putPx(cx - 2, cy + 4);
            } else {
                // Soft pastel daydream orb in light mode
                const r = 4.6;
                ctx.fillStyle = palette.tertiary;
                ctx.globalAlpha = 0.24;
                for (let dy = -5; dy <= 5; dy++) {
                    for (let dx = -5; dx <= 5; dx++) {
                        if (dx * dx + dy * dy <= r * r) {
                            putPx(cx + dx, cy + dy);
                        }
                    }
                }
                ctx.fillStyle = palette.primary;
                ctx.globalAlpha = 0.16;
                for (let dy = -6; dy <= 6; dy++) {
                    for (let dx = -6; dx <= 6; dx++) {
                        const dist = Math.hypot(dx, dy);
                        if (dist > 4.6 && dist <= 6.0 && (dx + dy) % 2 === 0) {
                            putPx(cx + dx, cy + dy);
                        }
                    }
                }
            }
        };

        const drawStars = (time: number, isDark: boolean) => {
            for (const star of stars) {
                const wave = 0.5 + 0.5 * Math.sin(time * star.speed + star.phase);
                const alpha = (isDark ? 0.18 : 0.14) + wave * (isDark ? 0.46 : 0.34);
                ctx.fillStyle = toneColor(star.tone);
                ctx.globalAlpha = alpha;

                const sx = star.x;
                const sy = star.y;

                if (star.kind === "dot") {
                    putPx(sx, sy);
                } else if (star.kind === "cross") {
                    putPx(sx, sy);
                    if (wave > 0.42) {
                        ctx.globalAlpha = alpha * 0.72;
                        putPx(sx - 1, sy);
                        putPx(sx + 1, sy);
                        putPx(sx, sy - 1);
                        putPx(sx, sy + 1);
                    }
                } else {
                    // 4-point animated pixel sparkle
                    putPx(sx, sy);
                    if (wave > 0.28) {
                        ctx.globalAlpha = alpha * 0.85;
                        putPx(sx - 1, sy);
                        putPx(sx + 1, sy);
                        putPx(sx, sy - 1);
                        putPx(sx, sy + 1);
                    }
                    if (wave > 0.68) {
                        ctx.globalAlpha = alpha * 0.5;
                        putPx(sx - 2, sy);
                        putPx(sx + 2, sy);
                        putPx(sx, sy - 2);
                        putPx(sx, sy + 2);
                    }
                }
            }
        };

        const drawClouds = (isDark: boolean) => {
            const parallaxFactors = [0.6, 1.4, 2.4] as const;

            ctx.imageSmoothingEnabled = false;
            ctx.globalAlpha = isDark ? 0.92 : 0.85;

            for (let layer = 0 as 0 | 1 | 2; layer <= 2; layer = (layer + 1) as 0 | 1 | 2) {
                const pxShift = -pointer.normX * parallaxFactors[layer];
                const pyShift = -pointer.normY * (parallaxFactors[layer] * 0.6);

                for (const cloud of clouds) {
                    if (cloud.layer !== layer) continue;
                    const drawX = (cloud.x + pxShift) * PX;
                    const drawY = (cloud.y + pyShift) * PX;
                    const drawW = cloud.width * PX;
                    const drawH = cloud.height * PX;
                    if (drawX > width + PX * 2 || drawX + drawW < -PX * 2) continue;

                    ctx.drawImage(cloud.sprite, drawX, drawY, drawW, drawH);
                }
            }
        };

        const drawMotes = (time: number, isDark: boolean) => {
            for (const mote of motes) {
                const lifeWave = 0.5 + 0.5 * Math.sin(time * 1.4 + mote.phase);
                const sway = Math.sin(time * mote.swayFreq + mote.phase) * mote.swayAmp;
                const gx = Math.round(mote.x + sway);
                const gy = Math.round(mote.y);

                ctx.fillStyle = toneColor(mote.tone);
                ctx.globalAlpha = (isDark ? 0.16 : 0.14) + lifeWave * (isDark ? 0.36 : 0.28);

                putPx(gx, gy);
                if (mote.big && lifeWave > 0.5) {
                    ctx.globalAlpha *= 0.55;
                    putPx(gx + 1, gy);
                    putPx(gx, gy + 1);
                }
            }
        };

        const drawShootingStars = (isDark: boolean) => {
            for (const s of shootingStars) {
                const progress = s.life / s.maxLife;
                const envelope = Math.sin(Math.min(1, progress) * Math.PI);
                const hx = Math.round(s.x);
                const hy = Math.round(s.y);
                const dirX = s.vx >= 0 ? 1 : -1;
                const dirY = s.vy >= 0 ? 1 : -1;

                for (let k = 0; k < s.length; k++) {
                    const fade = (1 - k / s.length) ** 1.5;
                    ctx.globalAlpha = envelope * fade * (isDark ? 0.85 : 0.65);
                    if (k === 0) {
                        ctx.fillStyle = isDark ? palette.fg : palette.primary;
                    } else if (k < 3) {
                        ctx.fillStyle = palette.primary;
                    } else if (k < 6) {
                        ctx.fillStyle = palette.secondary;
                    } else {
                        ctx.fillStyle = palette.tertiary;
                    }
                    putPx(hx - k * dirX, hy - Math.round(k * 0.55) * dirY);
                }
            }
        };

        const drawTrailSparks = (isDark: boolean) => {
            for (const spark of trailSparks) {
                const alpha = (1 - spark.life / spark.maxLife) * (isDark ? 0.72 : 0.55);
                if (alpha <= 0.02) continue;
                ctx.fillStyle = toneColor(spark.tone);
                ctx.globalAlpha = alpha;
                putPx(Math.round(spark.x), Math.round(spark.y));
            }
        };

        const draw = (time: number) => {
            ctx.clearRect(0, 0, width, height);
            const isDark = palette.isDark;

            drawStars(time, isDark);
            drawCelestial(time, isDark);
            drawClouds(isDark);
            drawMotes(time, isDark);
            drawShootingStars(isDark);
            drawTrailSparks(isDark);

            ctx.globalAlpha = 1;
        };

        const spawnShootingStar = () => {
            const fromLeft = Math.random() < 0.65;
            const startX = fromLeft
                ? Math.random() * cols * 0.45
                : cols * 0.55 + Math.random() * cols * 0.35;
            const startY = 2 + Math.random() * (rows * 0.22);
            const speed = 42 + Math.random() * 24;
            shootingStars.push({
                x: startX,
                y: startY,
                vx: fromLeft ? speed : -speed,
                vy: speed * 0.55,
                life: 0,
                maxLife: 0.9 + Math.random() * 0.45,
                length: 7 + Math.floor(Math.random() * 4)
            });
        };

        const tick = (now: number) => {
            if (!running) return;

            const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 1 / 60;
            lastTime = now;
            elapsed += dt;

            // Drift clouds across the sky
            for (const cloud of clouds) {
                cloud.x += cloud.speed * dt;
                if (cloud.x > cols + 6) {
                    cloud.x = -cloud.width - 6;
                }
            }

            // Rise dream motes
            for (const mote of motes) {
                mote.y -= mote.vy * dt;
                if (mote.y < -2) {
                    mote.y = rows * 0.88 + Math.random() * 6;
                    mote.x = Math.random() * cols;
                }
            }

            // Periodic shooting stars
            if (elapsed >= nextShootingStarAt && shootingStars.length < 2) {
                spawnShootingStar();
                nextShootingStarAt = elapsed + 3.6 + Math.random() * 3.8;
            }
            for (let i = shootingStars.length - 1; i >= 0; i--) {
                const s = shootingStars[i];
                s.x += s.vx * dt;
                s.y += s.vy * dt;
                s.life += dt;
                if (s.life >= s.maxLife) {
                    shootingStars.splice(i, 1);
                }
            }

            // Pointer parallax & stardust trail
            const rect = canvas.getBoundingClientRect();
            const localX = pointer.clientX - rect.left;
            const localY = pointer.clientY - rect.top;
            const inside =
                pointer.active && localX >= 0 && localX <= width && localY >= 0 && localY <= height;

            const targetNormX = inside && width > 0 ? (localX / width - 0.5) * 2 : 0;
            const targetNormY = inside && height > 0 ? (localY / height - 0.5) * 2 : 0;
            pointer.normX += (targetNormX - pointer.normX) * 0.06;
            pointer.normY += (targetNormY - pointer.normY) * 0.06;

            if (inside) {
                const gx = localX / PX;
                const gy = localY / PX;
                const dist = Math.hypot(gx - pointer.lastSpawnX, gy - pointer.lastSpawnY);
                if (dist >= 2.2 && trailSparks.length < 36) {
                    pointer.lastSpawnX = gx;
                    pointer.lastSpawnY = gy;
                    const tones: Tone[] = ["primary", "secondary", "tertiary"];
                    trailSparks.push({
                        x: gx + (Math.random() - 0.5) * 2,
                        y: gy + (Math.random() - 0.5) * 2,
                        vx: (Math.random() - 0.5) * 2.2,
                        vy: -2.2 - Math.random() * 2.8,
                        life: 0,
                        maxLife: 0.65 + Math.random() * 0.45,
                        tone: tones[Math.floor(Math.random() * tones.length)]
                    });
                }
            }

            for (let i = trailSparks.length - 1; i >= 0; i--) {
                const spark = trailSparks[i];
                spark.x += spark.vx * dt;
                spark.y += spark.vy * dt;
                spark.life += dt;
                if (spark.life >= spark.maxLife) {
                    trailSparks.splice(i, 1);
                }
            }

            draw(elapsed);
            rafId = requestAnimationFrame(tick);
        };

        const start = () => {
            if (running || !animate) return;
            running = true;
            lastTime = 0;
            rafId = requestAnimationFrame(tick);
        };

        const stop = () => {
            running = false;
            cancelAnimationFrame(rafId);
        };

        const updateRunning = () => {
            if (isVisible && !document.hidden) start();
            else stop();
        };

        const drawStatic = () => {
            if (!running) draw(elapsed);
        };

        const onPointerMove = (event: PointerEvent) => {
            pointer.clientX = event.clientX;
            pointer.clientY = event.clientY;
            pointer.active = true;
        };

        const onPointerLeave = () => {
            pointer.active = false;
        };

        resize();
        drawStatic();
        const readyRafId = requestAnimationFrame(() => {
            setIsCanvasReady(true);
        });

        const resizeObserver = new ResizeObserver(() => {
            resize();
            drawStatic();
        });
        resizeObserver.observe(canvas);

        const intersectionObserver = new IntersectionObserver(([entry]) => {
            isVisible = entry?.isIntersecting ?? true;
            updateRunning();
        });
        intersectionObserver.observe(canvas);

        // Re-resolve token colors when the color mode or runtime theme changes.
        const themeObserver = new MutationObserver(() => {
            palette = readPalette(probe);
            paintCloudSprites();
            drawStatic();
        });
        themeObserver.observe(document.documentElement, { attributes: true });

        const onMotionPreferenceChange = (event: MediaQueryListEvent) => {
            prefersReduced = reduceMotion || event.matches;
            animate = !prefersReduced;
            updateRunning();
            drawStatic();
        };

        document.addEventListener("visibilitychange", updateRunning);
        mediaQuery?.addEventListener("change", onMotionPreferenceChange);
        window.addEventListener("pointermove", onPointerMove, { passive: true });
        document.documentElement.addEventListener("pointerleave", onPointerLeave);

        updateRunning();

        return () => {
            cancelAnimationFrame(readyRafId);
            stop();
            resizeObserver.disconnect();
            intersectionObserver.disconnect();
            themeObserver.disconnect();
            document.removeEventListener("visibilitychange", updateRunning);
            mediaQuery?.removeEventListener("change", onMotionPreferenceChange);
            window.removeEventListener("pointermove", onPointerMove);
            document.documentElement.removeEventListener("pointerleave", onPointerLeave);
        };
    }, [reduceMotion]);

    return (
        <Box
            aria-hidden="true"
            h={{ base: "680px", lg: "820px" }}
            left={0}
            overflow={"hidden"}
            pointerEvents={"none"}
            pos={"absolute"}
            right={0}
            top={0}
            w={"full"}
            zIndex={-1}
        >
            {/* Pixel dreamscape canvas */}
            <Box
                _motionReduce={{
                    opacity: 1,
                    transition: "none"
                }}
                data-hero-backdrop-layer=""
                inset={0}
                opacity={isCanvasReady ? 1 : 0}
                pos={"absolute"}
                transition={"opacity 320ms cubic-bezier(0.22, 1, 0.36, 1)"}
            >
                <canvas
                    ref={canvasRef}
                    style={{
                        position: "absolute",
                        inset: 0,
                        width: "100%",
                        height: "100%",
                        imageRendering: "pixelated",
                        maskImage: HERO_MASK,
                        WebkitMaskImage: HERO_MASK
                    }}
                />
            </Box>

            {/* Hidden probe used to resolve semantic token colors for the canvas */}
            <span
                ref={probeRef}
                style={{ position: "absolute", visibility: "hidden", pointerEvents: "none" }}
            />
        </Box>
    );
}

// ============================================================================
// Previous Signal Grid Dots Backdrop (commented out per request)
// ============================================================================
//
// /**
//  * Signal grid backdrop.
//  *
//  * A single canvas renders a dot matrix where the dots themselves carry the motion:
//  * - Data pulses travel along grid rows and columns, lighting dots with a fading tail.
//  * - A soft ripple wave periodically expands from the top center through the grid.
//  * - Dots near the pointer light up and grow, following the cursor with easing.
//  *
//  * Colors are resolved from semantic tokens (fg, primary, secondary) at runtime,
//  * so the grid follows the theme and color mode automatically.
//  */
//
// const SPACING = 26;
// const BASE_RADIUS = 1;
// const BASE_ALPHA = 0.16;
// const CURSOR_RADIUS = 170;
// const MAX_PULSES = 7;
// const PULSE_SPAWN_MS = 650;
// const RIPPLE_INTERVAL_MS = 6500;
// const RIPPLE_DURATION_MS = 3800;
// const RIPPLE_BAND = 70;
// const TAU = Math.PI * 2;
//
// const gridMask = "radial-gradient(ellipse 95% 78% at 50% 0%, black 30%, transparent 100%)";
//
// interface Pulse {
//     axis: "row" | "col";
//     line: number;
//     head: number;
//     dir: 1 | -1;
//     speed: number;
//     length: number;
//     tone: 0 | 1;
// }
//
// interface Palette {
//     fg: string;
//     primary: string;
//     secondary: string;
// }
//
// function readPalette(probe: HTMLElement): Palette {
//     const read = (value: string) => {
//         probe.style.color = value;
//         return getComputedStyle(probe).color;
//     };
//
//     return {
//         fg: read("var(--colors-fg)"),
//         primary: read("var(--colors-primary)"),
//         secondary: read("var(--colors-secondary)")
//     };
// }
//
// export default function HeroBackdrop() {
//     const reduceMotion = useReducedMotion();
//     const canvasRef = useRef<HTMLCanvasElement>(null);
//     const probeRef = useRef<HTMLSpanElement>(null);
//
//     useEffect(() => {
//         const canvas = canvasRef.current;
//         const probe = probeRef.current;
//         if (!canvas || !probe) return;
//         const ctx = canvas.getContext("2d");
//         if (!ctx) return;
//
//         const animate = !reduceMotion;
//
//         let palette = readPalette(probe);
//         let width = 0;
//         let height = 0;
//         let cols = 0;
//         let rows = 0;
//         let offsetX = 0;
//         let offsetY = 0;
//         let intensity = new Float32Array(0);
//         let tone = new Uint8Array(0);
//
//         const pulses: Pulse[] = [];
//         const pointer = {
//             clientX: -9999,
//             clientY: -9999,
//             x: -9999,
//             y: -9999,
//             strength: 0,
//             active: false
//         };
//
//         let rafId = 0;
//         let running = false;
//         let isVisible = true;
//         let lastTime = 0;
//         let lastSpawn = 0;
//         let rippleStart = Number.NEGATIVE_INFINITY;
//
//         const resize = () => {
//             const rect = canvas.getBoundingClientRect();
//             const dpr = Math.min(window.devicePixelRatio || 1, 2);
//
//             width = rect.width;
//             height = rect.height;
//             canvas.width = Math.round(width * dpr);
//             canvas.height = Math.round(height * dpr);
//             ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
//
//             cols = Math.ceil(width / SPACING) + 1;
//             rows = Math.ceil(height / SPACING) + 1;
//             offsetX = (width - (cols - 1) * SPACING) / 2;
//             offsetY = SPACING / 2;
//
//             intensity = new Float32Array(cols * rows);
//             tone = new Uint8Array(cols * rows);
//             pulses.length = 0;
//         };
//
//         const lineLengthOf = (pulse: Pulse) => (pulse.axis === "row" ? cols : rows);
//
//         const spawnPulse = () => {
//             const axis: Pulse["axis"] = Math.random() < 0.6 ? "row" : "col";
//             // Bias row pulses toward the top where the grid is most visible.
//             const line =
//                 axis === "row"
//                     ? Math.floor(Math.random() * Math.max(1, Math.ceil(rows * 0.6)))
//                     : Math.floor(Math.random() * cols);
//             const dir: Pulse["dir"] = Math.random() < 0.5 ? 1 : -1;
//             const pulse: Pulse = {
//                 axis,
//                 line,
//                 dir,
//                 head: 0,
//                 speed: 9 + Math.random() * 10,
//                 length: 6 + Math.floor(Math.random() * 8),
//                 tone: Math.random() < 0.7 ? 0 : 1
//             };
//             pulse.head = dir === 1 ? -1 : lineLengthOf(pulse);
//             pulses.push(pulse);
//         };
//
//         const draw = (now: number, withEffects: boolean) => {
//             intensity.fill(0);
//
//             if (withEffects) {
//                 for (const pulse of pulses) {
//                     const lineLength = lineLengthOf(pulse);
//                     const headIndex = Math.floor(pulse.head);
//
//                     for (let k = 0; k < pulse.length; k++) {
//                         const pos = headIndex - pulse.dir * k;
//                         if (pos < 0 || pos >= lineLength) continue;
//
//                         const idx =
//                             pulse.axis === "row" ? pulse.line * cols + pos : pos * cols + pulse.line;
//                         const value = (1 - k / pulse.length) ** 1.6;
//
//                         if (value > intensity[idx]) {
//                             intensity[idx] = value;
//                             tone[idx] = pulse.tone;
//                         }
//                     }
//                 }
//             }
//
//             const rippleProgress = (now - rippleStart) / RIPPLE_DURATION_MS;
//             const rippleActive = withEffects && rippleProgress >= 0 && rippleProgress <= 1;
//             const rippleRadius = rippleProgress * Math.hypot(width / 2, height);
//             const rippleStrength = (1 - rippleProgress) * 0.5;
//             const cursorActive = withEffects && pointer.strength > 0.01;
//
//             ctx.clearRect(0, 0, width, height);
//
//             // Base dot matrix in a single path.
//             ctx.globalAlpha = BASE_ALPHA;
//             ctx.fillStyle = palette.fg;
//             ctx.beginPath();
//             for (let j = 0; j < rows; j++) {
//                 const y = offsetY + j * SPACING;
//                 for (let i = 0; i < cols; i++) {
//                     const x = offsetX + i * SPACING;
//                     ctx.moveTo(x + BASE_RADIUS, y);
//                     ctx.arc(x, y, BASE_RADIUS, 0, TAU);
//                 }
//             }
//             ctx.fill();
//
//             if (!withEffects) {
//                 ctx.globalAlpha = 1;
//                 return;
//             }
//
//             // Lit dots: pulses, ripple, and pointer glow.
//             for (let j = 0; j < rows; j++) {
//                 const y = offsetY + j * SPACING;
//                 for (let i = 0; i < cols; i++) {
//                     const x = offsetX + i * SPACING;
//                     const idx = j * cols + i;
//                     let value = intensity[idx];
//                     let dotTone = tone[idx];
//
//                     if (rippleActive) {
//                         const distance = Math.hypot(x - width / 2, y);
//                         const ripple =
//                             Math.max(0, 1 - Math.abs(distance - rippleRadius) / RIPPLE_BAND) *
//                             rippleStrength;
//                         if (ripple > value) {
//                             value = ripple;
//                             dotTone = 0;
//                         }
//                     }
//
//                     if (cursorActive) {
//                         const distance = Math.hypot(x - pointer.x, y - pointer.y);
//                         if (distance < CURSOR_RADIUS) {
//                             const glow = (1 - distance / CURSOR_RADIUS) ** 2 * pointer.strength;
//                             if (glow > value) {
//                                 value = glow;
//                                 dotTone = 0;
//                             }
//                         }
//                     }
//
//                     if (value < 0.03) continue;
//
//                     ctx.globalAlpha = Math.min(1, value * 0.95);
//                     ctx.fillStyle = dotTone === 1 ? palette.secondary : palette.primary;
//                     ctx.beginPath();
//                     ctx.arc(x, y, BASE_RADIUS + value * 1.4, 0, TAU);
//                     ctx.fill();
//                 }
//             }
//
//             ctx.globalAlpha = 1;
//         };
//
//         const tick = (now: number) => {
//             if (!running) return;
//
//             const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 1 / 60;
//             lastTime = now;
//
//             if (now - lastSpawn > PULSE_SPAWN_MS && pulses.length < MAX_PULSES) {
//                 spawnPulse();
//                 lastSpawn = now;
//             }
//
//             for (let i = pulses.length - 1; i >= 0; i--) {
//                 const pulse = pulses[i];
//                 pulse.head += pulse.dir * pulse.speed * dt;
//                 const tail = pulse.head - pulse.dir * pulse.length;
//                 const lineLength = lineLengthOf(pulse);
//                 if ((pulse.dir === 1 && tail > lineLength) || (pulse.dir === -1 && tail < 0)) {
//                     pulses.splice(i, 1);
//                 }
//             }
//
//             if (now - rippleStart > RIPPLE_INTERVAL_MS) {
//                 rippleStart = now;
//             }
//
//             const rect = canvas.getBoundingClientRect();
//             const localX = pointer.clientX - rect.left;
//             const localY = pointer.clientY - rect.top;
//             const inside =
//                 pointer.active && localX >= 0 && localX <= width && localY >= 0 && localY <= height;
//
//             if (inside && pointer.strength < 0.01) {
//                 pointer.x = localX;
//                 pointer.y = localY;
//             }
//             pointer.x += (localX - pointer.x) * 0.18;
//             pointer.y += (localY - pointer.y) * 0.18;
//             pointer.strength += ((inside ? 1 : 0) - pointer.strength) * 0.08;
//
//             draw(now, true);
//             rafId = requestAnimationFrame(tick);
//         };
//
//         const start = () => {
//             if (running || !animate) return;
//             running = true;
//             lastTime = 0;
//             rafId = requestAnimationFrame(tick);
//         };
//
//         const stop = () => {
//             running = false;
//             cancelAnimationFrame(rafId);
//         };
//
//         const updateRunning = () => {
//             if (isVisible && !document.hidden) start();
//             else stop();
//         };
//
//         const drawStatic = () => {
//             if (!running) draw(performance.now(), false);
//         };
//
//         const onPointerMove = (event: PointerEvent) => {
//             pointer.clientX = event.clientX;
//             pointer.clientY = event.clientY;
//             pointer.active = true;
//         };
//
//         const onPointerLeave = () => {
//             pointer.active = false;
//         };
//
//         resize();
//         drawStatic();
//
//         const resizeObserver = new ResizeObserver(() => {
//             resize();
//             drawStatic();
//         });
//         resizeObserver.observe(canvas);
//
//         const intersectionObserver = new IntersectionObserver(([entry]) => {
//             isVisible = entry?.isIntersecting ?? true;
//             updateRunning();
//         });
//         intersectionObserver.observe(canvas);
//
//         // Re-resolve token colors when the color mode changes.
//         const themeObserver = new MutationObserver(() => {
//             palette = readPalette(probe);
//             drawStatic();
//         });
//         themeObserver.observe(document.documentElement, { attributes: true });
//
//         document.addEventListener("visibilitychange", updateRunning);
//         window.addEventListener("pointermove", onPointerMove, { passive: true });
//         document.documentElement.addEventListener("pointerleave", onPointerLeave);
//
//         updateRunning();
//
//         return () => {
//             stop();
//             resizeObserver.disconnect();
//             intersectionObserver.disconnect();
//             themeObserver.disconnect();
//             document.removeEventListener("visibilitychange", updateRunning);
//             window.removeEventListener("pointermove", onPointerMove);
//             document.documentElement.removeEventListener("pointerleave", onPointerLeave);
//         };
//     }, [reduceMotion]);
//
//     return (
//         <Box
//             aria-hidden="true"
//             h={{ base: "680px", lg: "820px" }}
//             left={0}
//             overflow={"hidden"}
//             pointerEvents={"none"}
//             pos={"absolute"}
//             right={0}
//             top={0}
//             w={"full"}
//             zIndex={-1}
//         >
//             {/* Signal grid canvas */}
//             <canvas
//                 ref={canvasRef}
//                 style={{
//                     position: "absolute",
//                     inset: 0,
//                     width: "100%",
//                     height: "100%",
//                     maskImage: gridMask,
//                     WebkitMaskImage: gridMask
//                 }}
//             />
//
//             {/* Hidden probe used to resolve semantic token colors for the canvas */}
//             <span
//                 ref={probeRef}
//                 style={{ position: "absolute", visibility: "hidden", pointerEvents: "none" }}
//             />
//         </Box>
//     );
// }
