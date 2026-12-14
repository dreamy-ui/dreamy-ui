// Threshold at relative luminance 0.42 sits between medium saturated primaries
// (#06b6d4 L=0.382, #74a6f8 L=0.378) and bright/pastel fills (#38bdf8 L=0.440, #eab308 L=0.498)
// so standard brand primaries get white text while bright fills switch to black text.
const RELATIVE_LUMINANCE_THRESHOLD = 0.42;

function srgbChannelToLinear(channel255: number): number {
    const c = Math.max(0, Math.min(255, channel255)) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/**
 * Computes WCAG 2.1 relative luminance (`0`–`1`) from 8-bit sRGB channels.
 */
export function getRelativeLuminanceFromRgb(red: number, green: number, blue: number): number {
    const r = srgbChannelToLinear(red);
    const g = srgbChannelToLinear(green);
    const b = srgbChannelToLinear(blue);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Returns `#000000` or `#ffffff` for the given RGB color using the relative luminance threshold (`0.42`).
 */
export function getContrastColorFromRgb(
    red: number,
    green: number,
    blue: number
): "#000000" | "#ffffff" {
    return getRelativeLuminanceFromRgb(red, green, blue) > RELATIVE_LUMINANCE_THRESHOLD
        ? "#000000"
        : "#ffffff";
}

/**
 * Returns a high-contrast foreground color (`#000000` or `#ffffff`) for the given CSS color
 * using WCAG 2.1 relative luminance (`L > 0.42` → `#000000`, `L <= 0.42` → `#ffffff`).
 * Supports 3-digit hex, 6-digit hex, `rgb(...)`, and `hsl(...)`.
 */
export function getContrastColor(color: string): "#000000" | "#ffffff" {
    const [red, green, blue] = resolveColorScheme(color);

    return getContrastColorFromRgb(red, green, blue);
}

function resolveColorScheme(color: string): [number, number, number] {
    const trimmed = color.trim();

    if (trimmed.startsWith("#")) {
        const rawHex = trimmed.slice(1);
        const expandedHex =
            rawHex.length === 3
                ? rawHex
                      .split("")
                      .map((ch) => ch + ch)
                      .join("")
                : rawHex;
        return hexToRgb(expandedHex);
    }

    if (trimmed.startsWith("rgb")) {
        const inner = trimmed.replace(/^rgba?\(/i, "").split(")")[0];
        const parts = inner.split(/[,\s/]+/).filter(Boolean);
        const values = parts.slice(0, 3).map((value) => Number.parseFloat(value));
        return [values[0] ?? 0, values[1] ?? 0, values[2] ?? 0];
    }

    if (trimmed.startsWith("hsl")) {
        const inner = trimmed.replace(/^hsla?\(/i, "").split(")")[0];
        const parts = inner.split(/[,\s/]+/).filter(Boolean);
        const rawH = Number.parseFloat(parts[0] ?? "0");
        const rawS = Number.parseFloat(parts[1] ?? "0");
        const rawL = Number.parseFloat(parts[2] ?? "0");
        const h = (((rawH % 360) + 360) % 360) / 360;
        const s = parts[1]?.includes("%") || rawS > 1 ? rawS / 100 : rawS;
        const l = parts[2]?.includes("%") || rawL > 1 ? rawL / 100 : rawL;
        return hslToRgb(h, s, l);
    }

    throw new Error(
        `Invalid color: ${color}. Make sure provided color is a valid hex value, rgb value, or hsl value.`
    );
}

function hexToRgb(hex: string): [number, number, number] {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);

    if (!result) throw new Error(`Invalid hex color: ${hex}`);

    return [
        Number.parseInt(result[1], 16),
        Number.parseInt(result[2], 16),
        Number.parseInt(result[3], 16)
    ];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
    let r: number;
    let g: number;
    let b: number;

    if (s === 0) {
        r = g = b = l;
    } else {
        const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
        const p = 2 * l - q;
        r = hueToRgb(p, q, h + 1 / 3);
        g = hueToRgb(p, q, h);
        b = hueToRgb(p, q, h - 1 / 3);
    }

    return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}

function hueToRgb(p: number, q: number, t: number): number {
    let normalized = t;
    if (normalized < 0) normalized += 1;
    if (normalized > 1) normalized -= 1;
    if (normalized < 1 / 6) return p + (q - p) * 6 * normalized;
    if (normalized < 1 / 2) return q;
    if (normalized < 2 / 3) return p + (q - p) * (2 / 3 - normalized) * 6;
    return p;
}
