import Color from "colorjs.io";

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
 * Supports any valid CSS color recognized by `colorjs.io` (hex including 3/4/6/8-digit,
 * `rgb(...)`, `hsl(...)`, `oklch(...)`, named colors, etc.).
 */
export function getContrastColor(color: string): "#000000" | "#ffffff" {
    const [red, green, blue] = resolveColorScheme(color);

    return getContrastColorFromRgb(red, green, blue);
}

function resolveColorScheme(color: string): [number, number, number] {
    const trimmed = color.trim();
    if (!trimmed) {
        throw new Error(`Invalid color: ${color}.`);
    }

    try {
        const srgb = new Color(trimmed).to("srgb");
        return [
            Math.max(0, Math.min(255, Math.round((srgb.coords[0] ?? 0) * 255))),
            Math.max(0, Math.min(255, Math.round((srgb.coords[1] ?? 0) * 255))),
            Math.max(0, Math.min(255, Math.round((srgb.coords[2] ?? 0) * 255)))
        ];
    } catch {
        throw new Error(
            `Invalid color: ${color}. Make sure provided color is a valid CSS color value.`
        );
    }
}
