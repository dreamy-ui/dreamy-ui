/**
 * Returns a high-contrast foreground color (`#000000` or `#ffffff`) for the given CSS color.
 * Supports 3-digit hex, 6-digit hex, `rgb(...)`, and `hsl(...)`.
 */
export function getContrastColor(color: string): "#000000" | "#ffffff" {
    const [red, green, blue] = resolveColorScheme(color);

    return red * 0.299 + green * 0.587 + blue * 0.114 > 186 ? "#000000" : "#ffffff";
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
        const rgb = trimmed.slice(4).split(")")[0].split(",");
        const values = rgb.map((value) => Number.parseInt(value, 10));
        return [values[0] ?? 0, values[1] ?? 0, values[2] ?? 0];
    }

    if (trimmed.startsWith("hsl")) {
        const hsl = trimmed.slice(4).split(")")[0].split(",");
        const [h = 0, s = 0, l = 0] = hsl.map((value) => Number.parseInt(value, 10));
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
