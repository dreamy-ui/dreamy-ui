#!/usr/bin/env bun
/**
 * Export Dreamy UI design tokens from `@dreamy-ui/panda-preset` into:
 *   1. `figma/tokens/dreamy-ui.tokens.json`                (Dreamy UI website brand theme — universal DTCG w/ hex & px)
 *   2. `figma/tokens/dreamy-ui.preset-default.tokens.json` (Default neutral preset — universal DTCG w/ hex & px)
 *   3. `figma/tokens/native/*.tokens.json`                 (Figma native Variables Import — DTCG 2025.10, one file per collection/mode)
 *   4. `figma/tokens/native/manifest.json`                 (Collection, mode, scope & alias metadata for MCP / automation)
 *
 * Usage:
 *   bun scripts/export-figma-tokens.mjs
 *
 * Requires `packages/panda-preset/dist/index.mjs` (run `bun run build:panda-preset` first if missing).
 */

import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createDreamyPresets } from "../packages/panda-preset/dist/index.mjs";
import Color from "../packages/panda-preset/node_modules/colorjs.io/dist/color.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(ROOT, "figma", "tokens");
const NATIVE_DIR = path.join(OUT_DIR, "native");

const REM_TO_PX = 16;

// Brand configuration mirroring `website/panda.config.ts`
const WEBSITE_THEME_OPTIONS = {
	backgrounds: {
		light: "#FFFFFF",
		dark: "#080808"
	},
	fonts: {
		body: "Geist",
		heading: "Manrope",
		mono: "monospace"
	},
	primaryColor: {
		light: "#3B82F6",
		dark: "#74a6f8"
	},
	secondaryColor: "#908efd",
	rounded: "lg"
};

// Extra semantic token defined in `website/panda.config.ts`
const WEBSITE_EXTRA_SEMANTIC_COLORS = {
	tertiary: { value: "#fbb36a" }
};

// Default neutral `@dreamy-ui/panda-preset` configuration
const DEFAULT_PRESET_OPTIONS = {
	backgrounds: {
		light: "#FFFFFF",
		dark: "#0D0D0E"
	},
	fonts: {
		body: "sans-serif",
		heading: "sans-serif",
		mono: "monospace"
	},
	primaryColor: {
		light: "#000000",
		dark: "#ffffff"
	},
	secondaryColor: {
		light: "#000000",
		dark: "#ffffff"
	},
	rounded: "md"
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function round(n, decimals = 4) {
	const factor = 10 ** decimals;
	const v = Math.round(n * factor) / factor;
	return Object.is(v, -0) ? 0 : v;
}

function clamp01(n) {
	return Math.max(0, Math.min(1, Number.isNaN(n) ? 0 : n));
}

function toHexByte(v) {
	return Math.round(clamp01(v) * 255)
		.toString(16)
		.padStart(2, "0");
}

function rgbAlphaToHex(r, g, b, a = 1) {
	const hex6 = `#${toHexByte(r)}${toHexByte(g)}${toHexByte(b)}`;
	if (a >= 0.9999) return hex6;
	return `${hex6}${toHexByte(a)}`;
}

function colorToParsed(color) {
	const srgb = color.to("srgb").toGamut({ space: "srgb" });
	const [r, g, b] = srgb.coords.map((c) => clamp01(c));
	const a = clamp01(srgb.alpha ?? 1);
	const hex6 = rgbAlphaToHex(r, g, b, 1);
	const hex = rgbAlphaToHex(r, g, b, a);
	const rgbaStr =
		a >= 0.9999
			? hex6
			: `rgba(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}, ${round(a, 3)})`;

	return {
		r: round(r, 4),
		g: round(g, 4),
		b: round(b, 4),
		a: round(a, 4),
		hex6,
		hex,
		css: rgbaStr,
		dtcg2025: {
			colorSpace: "srgb",
			components: [round(r, 4), round(g, 4), round(b, 4)],
			alpha: round(a, 4),
			hex: hex6
		}
	};
}

/**
 * Flatten Panda token tree into a dot-keyed map of `{ value }`.
 * When `keepDefaultKey` is true, `DEFAULT` becomes `.default` so group tokens
 * (e.g. `primary.default`, `bg.default`) never collide with child keys (`primary.fg`).
 */
function flattenPandaTokens(obj, prefix = "", out = {}, keepDefaultKey = false) {
	for (const [key, val] of Object.entries(obj ?? {})) {
		if (!val || typeof val !== "object") continue;
		const mappedKey = key === "DEFAULT" ? (keepDefaultKey ? "default" : null) : key;
		const fullKey = mappedKey ? (prefix ? `${prefix}.${mappedKey}` : mappedKey) : prefix;
		if ("value" in val) {
			out[fullKey] = val.value;
		} else {
			flattenPandaTokens(val, fullKey, out, keepDefaultKey);
		}
	}
	return out;
}

/**
 * Split top-level comma-separated arguments respecting parentheses.
 */
function splitArgs(input) {
	const parts = [];
	let depth = 0;
	let current = "";
	for (const ch of input) {
		if (ch === "(") depth++;
		else if (ch === ")") depth--;
		if (ch === "," && depth === 0) {
			parts.push(current.trim());
			current = "";
		} else {
			current += ch;
		}
	}
	if (current.trim()) parts.push(current.trim());
	return parts;
}

/**
 * Parse a color-mix argument like `#3B82F6 12%` or `black 45%` or `transparent`.
 */
function parseMixStop(stop) {
	const trimmed = stop.trim();
	const match = trimmed.match(/^(.*?)\s+([0-9.]+)%$/);
	if (match) {
		return { colorStr: match[1].trim(), pct: Number.parseFloat(match[2]) / 100 };
	}
	return { colorStr: trimmed, pct: null };
}

/**
 * Resolve a CSS color string (supporting hex, rgb/rgba, oklch, transparent,
 * `{colors.*}` refs, and `color-mix(in srgb, ...)`) to a `colorjs.io` Color.
 */
function resolveColor(rawValue, mode, lookupMap, currentColorFallback, depth = 0) {
	if (depth > 12) {
		throw new Error(`Circular color reference while resolving: ${rawValue}`);
	}

	let expr = rawValue;
	if (typeof expr === "object" && expr !== null) {
		expr =
			mode === "dark"
				? (expr._dark ?? expr.base ?? expr._light)
				: (expr._light ?? expr.base ?? expr._dark);
	}
	if (typeof expr !== "string") {
		throw new Error(`Unsupported color value: ${JSON.stringify(rawValue)}`);
	}

	const trimmed = expr.trim();

	if (trimmed === "currentColor") {
		return currentColorFallback
			? resolveColor(currentColorFallback, mode, lookupMap, null, depth + 1)
			: new Color(mode === "dark" ? "#ffffff" : "#000000");
	}

	if (trimmed === "transparent") {
		const c = new Color("srgb", [0, 0, 0]);
		c.alpha = 0;
		return c;
	}

	// Handle direct `{colors.foo.bar}` reference
	const exactRef = trimmed.match(/^\{colors\.([^}]+)\}$/);
	if (exactRef) {
		const refKey = exactRef[1];
		const target = lookupMap[refKey];
		if (!target) {
			throw new Error(`Unresolved color token reference: ${trimmed}`);
		}
		return resolveColor(target, mode, lookupMap, currentColorFallback, depth + 1);
	}

	// Replace inline `{colors.*}` inside `color-mix(...)`
	const expanded = trimmed.replace(/\{colors\.([^}]+)\}/g, (_, refKey) => {
		const target = lookupMap[refKey];
		if (!target) {
			throw new Error(`Unresolved inline color reference: {colors.${refKey}}`);
		}
		const resolved = resolveColor(target, mode, lookupMap, currentColorFallback, depth + 1);
		const srgb = resolved.to("srgb").toGamut({ space: "srgb" });
		const [r, g, b] = srgb.coords.map((c) => Math.round(clamp01(c) * 255));
		const a = clamp01(srgb.alpha ?? 1);
		return a >= 0.9999 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${round(a, 4)})`;
	});

	// Handle `color-mix(in srgb, stopA, stopB)` with premultiplied alpha interpolation
	const mixMatch = expanded.match(/^color-mix\(\s*in\s+([a-z0-9-]+)\s*,\s*(.*)\)$/i);
	if (mixMatch) {
		const parts = splitArgs(mixMatch[2]);
		if (parts.length !== 2) {
			throw new Error(`Unsupported color-mix expression: ${expanded}`);
		}
		const stopA = parseMixStop(parts[0]);
		const stopB = parseMixStop(parts[1]);

		let pA = stopA.pct;
		let pB = stopB.pct;
		if (pA === null && pB === null) {
			pA = 0.5;
			pB = 0.5;
		} else if (pA === null) {
			pA = 1 - pB;
		} else if (pB === null) {
			pB = 1 - pA;
		}
		const sum = pA + pB || 1;
		const wA = pA / sum;
		const wB = pB / sum;

		const cA = resolveColor(stopA.colorStr, mode, lookupMap, currentColorFallback, depth + 1)
			.to("srgb")
			.toGamut({ space: "srgb" });
		const cB = resolveColor(stopB.colorStr, mode, lookupMap, currentColorFallback, depth + 1)
			.to("srgb")
			.toGamut({ space: "srgb" });

		const aA = clamp01(cA.alpha ?? 1);
		const aB = clamp01(cB.alpha ?? 1);
		const outA = aA * wA + aB * wB;

		if (outA <= 0) {
			const zero = new Color("srgb", [0, 0, 0]);
			zero.alpha = 0;
			return zero;
		}

		// CSS Color 4 premultiplied sRGB interpolation
		const outCoords = [0, 1, 2].map((i) => {
			const vA = clamp01(cA.coords[i]);
			const vB = clamp01(cB.coords[i]);
			return clamp01((vA * aA * wA + vB * aB * wB) / outA);
		});

		const mixed = new Color("srgb", outCoords);
		mixed.alpha = outA;
		return mixed;
	}

	return new Color(expanded);
}

/**
 * Convert CSS dimension string (`rem`, `px`) to numeric pixels, or null if non-length.
 */
function cssToPx(val) {
	if (typeof val === "number") return val;
	if (typeof val !== "string") return null;
	const trimmed = val.trim();
	const remMatch = trimmed.match(/^(-?[0-9.]+)rem$/);
	if (remMatch) return round(Number.parseFloat(remMatch[1]) * REM_TO_PX, 2);
	const pxMatch = trimmed.match(/^(-?[0-9.]+)px$/);
	if (pxMatch) return round(Number.parseFloat(pxMatch[1]), 2);
	if (trimmed === "0") return 0;
	return null;
}

/**
 * Parse Panda shadow string into an array of DTCG shadow layer objects.
 */
function parseShadowLayers(shadowStr, mode, lookupMap) {
	const expanded = shadowStr.replace(/\{colors\.([^}]+)\}/g, (_, refKey) => {
		const c = resolveColor(`{colors.${refKey}}`, mode, lookupMap, null);
		return colorToParsed(c).css;
	});

	const parts = splitArgs(expanded);
	return parts.map((part) => {
		let inset = false;
		let work = part.trim();
		if (/\binset\b/.test(work)) {
			inset = true;
			work = work.replace(/\binset\b/g, "").trim();
		}

		const colorMatch = work.match(/(rgba?\([^)]*\)|#[0-9a-fA-F]{3,8})/);
		const colorRaw = colorMatch ? colorMatch[1] : "rgba(0, 0, 0, 0.1)";
		const lengthsRaw = work.replace(colorRaw, "").trim().split(/\s+/).filter(Boolean);

		const offsetX = cssToPx(lengthsRaw[0] ?? "0px") ?? 0;
		const offsetY = cssToPx(lengthsRaw[1] ?? "0px") ?? 0;
		const blur = cssToPx(lengthsRaw[2] ?? "0px") ?? 0;
		const spread = cssToPx(lengthsRaw[3] ?? "0px") ?? 0;

		return {
			color: colorToParsed(resolveColor(colorRaw, mode, lookupMap, null)),
			offsetX,
			offsetY,
			blur,
			spread,
			inset
		};
	});
}

function setNested(root, dotPath, value) {
	const parts = dotPath.split(".");
	let cursor = root;
	for (let i = 0; i < parts.length - 1; i++) {
		const key = parts[i];
		if (!(key in cursor) || typeof cursor[key] !== "object" || "$value" in cursor[key]) {
			cursor[key] = {};
		}
		cursor = cursor[key];
	}
	cursor[parts[parts.length - 1]] = value;
}

function pickModeValue(raw, mode) {
	if (typeof raw === "object" && raw !== null) {
		return mode === "dark" ? (raw._dark ?? raw.base ?? raw._light) : (raw._light ?? raw.base ?? raw._dark);
	}
	return raw;
}

function extractSimpleRef(raw, mode) {
	const v = pickModeValue(raw, mode);
	if (typeof v !== "string") return null;
	const match = v.trim().match(/^\{colors\.([^}]+)\}$/);
	return match ? match[1] : null;
}

function getSemanticColorScopes(tokenKey) {
	if (tokenKey.startsWith("bg")) return ["FRAME_FILL", "SHAPE_FILL"];
	if (tokenKey.startsWith("fg") || tokenKey.endsWith(".fg") || tokenKey.endsWith(".subtleFg")) {
		return ["TEXT_FILL", "SHAPE_FILL"];
	}
	if (tokenKey.startsWith("border")) return ["STROKE_COLOR"];
	return ["ALL_SCOPES"];
}

function getSemanticColorDescription(key) {
	const descriptions = {
		"bg.default": "Default page/canvas background surface.",
		"bg.surface": "Cards and elevated inline containers (never use bg.panel here).",
		"bg.subtle": "Subtle inset wells and secondary containers.",
		"bg.muted": "Recessed tracks, folder tabs, and card hover fills.",
		"bg.panel": "Floating overlay surfaces ONLY (Modal, Drawer, Popover, Select, Menu, HoverCard, ActionBar, Toast).",
		"bg.light": "Static light background color.",
		"bg.dark": "Static dark background color.",
		"fg.default": "Default body text color.",
		"fg.max": "Highest-contrast text (headings, primary labels).",
		"fg.medium": "Secondary / muted descriptive text.",
		"fg.disabled": "Disabled text and icon color.",
		"border.default": "Default border / divider color.",
		"border.muted": "Subtle hairline border color.",
		"border.hover": "Hovered / emphasized border color.",
		"primary.default": "Primary brand accent color.",
		"secondary.default": "Secondary brand accent color.",
		"primary.hover": "Computed with currentColor = primary.fg (matches Button primary hover).",
		"primary.active": "Computed with currentColor = primary.fg (matches Button primary active).",
		"secondary.hover": "Computed with currentColor = secondary.fg (matches Button secondary hover).",
		"secondary.active": "Computed with currentColor = secondary.fg (matches Button secondary active).",
		"inverted": "High-contrast inverted surface (bg.dark in light mode, bg.light in dark mode)."
	};
	return descriptions[key];
}

// ── Core Export Builder ───────────────────────────────────────────────────────

function buildPresetData(presetOptions, extraSemanticColors = {}) {
	const presets = createDreamyPresets(structuredClone(presetOptions));
	const dreamyPreset = presets[2];
	const { tokens, semanticTokens, textStyles, breakpoints, containerSizes } = dreamyPreset.theme.extend;

	const primitiveColorsFlat = flattenPandaTokens(tokens.colors);
	const semanticColorsFlat = {
		...flattenPandaTokens(semanticTokens.colors, "", {}, true),
		...flattenPandaTokens(extraSemanticColors, "", {}, true)
	};
	// Lookup map also aliases `foo` -> `foo.default` so `{colors.primary}` resolves cleanly
	const semanticColorsLookup = {
		...flattenPandaTokens(semanticTokens.colors, "", {}, false),
		...flattenPandaTokens(extraSemanticColors, "", {}, false),
		...semanticColorsFlat
	};

	const combinedColorLookup = {
		...primitiveColorsFlat,
		...semanticColorsLookup
	};

	const radiiFlat = flattenPandaTokens(tokens.radii);
	const semanticRadiiFlat = flattenPandaTokens(semanticTokens.radii);
	const spacingFlat = flattenPandaTokens(tokens.spacing);
	const sizesFlat = flattenPandaTokens(tokens.sizes);
	const fontSizesFlat = flattenPandaTokens(tokens.fontSizes);
	const fontWeightsFlat = flattenPandaTokens(tokens.fontWeights);
	const lineHeightsFlat = flattenPandaTokens(tokens.lineHeights);
	const letterSpacingsFlat = flattenPandaTokens(tokens.letterSpacings);
	const blursFlat = flattenPandaTokens(tokens.blurs);
	const durationsFlat = flattenPandaTokens(tokens.durations);
	const easingsFlat = flattenPandaTokens(tokens.easings);
	const zIndexFlat = flattenPandaTokens(tokens.zIndex);
	const aspectRatiosFlat = flattenPandaTokens(tokens.aspectRatios);
	const shadowsFlat = flattenPandaTokens(semanticTokens.shadows);

	// 1. Resolve Primitive Colors (skip `current` since it's CSS-runtime only)
	const resolvedPrimitives = {};
	for (const [key, raw] of Object.entries(primitiveColorsFlat)) {
		if (key === "current") continue;
		const c = resolveColor(raw, "light", combinedColorLookup, null);
		resolvedPrimitives[key] = colorToParsed(c);
	}

	// 2. Resolve Semantic Colors for Light & Dark
	const resolvedSemantic = { light: {}, dark: {} };
	for (const mode of ["light", "dark"]) {
		// Pre-resolve primary.fg / secondary.fg so `.hover`/`.active` use button foreground as `currentColor`
		const fgFallbackForKey = (k) => {
			if (k === "primary.hover" || k === "primary.active") return semanticColorsFlat["primary.fg"];
			if (k === "secondary.hover" || k === "secondary.active") return semanticColorsFlat["secondary.fg"];
			return semanticColorsFlat["fg.default"];
		};

		for (const [key, raw] of Object.entries(semanticColorsFlat)) {
			const c = resolveColor(raw, mode, combinedColorLookup, fgFallbackForKey(key));
			const parsed = colorToParsed(c);
			const aliasTarget = extractSimpleRef(raw, mode);
			const rawExpr = pickModeValue(raw, mode);
			resolvedSemantic[mode][key] = {
				parsed,
				alias: aliasTarget,
				raw: rawExpr,
				scopes: getSemanticColorScopes(key),
				description: getSemanticColorDescription(key)
			};
		}
	}

	// 3. Resolve Semantic Radii (l05..l3, p-2..p-6) to px
	const resolveRadiusRef = (raw) => {
		const m = String(raw).match(/^\{radii\.([^}]+)\}$/);
		const target = m ? radiiFlat[m[1]] : raw;
		const px = cssToPx(target);
		return { px: px ?? 0, alias: m ? m[1] : null, raw: target };
	};

	const resolvedSemanticRadii = {};
	for (const [key, raw] of Object.entries(semanticRadiiFlat)) {
		resolvedSemanticRadii[key] = resolveRadiusRef(raw);
	}

	return {
		presetOptions,
		tokens: {
			colors: resolvedPrimitives,
			radii: radiiFlat,
			spacing: spacingFlat,
			sizes: sizesFlat,
			fonts: flattenPandaTokens(tokens.fonts),
			fontSizes: fontSizesFlat,
			fontWeights: fontWeightsFlat,
			lineHeights: lineHeightsFlat,
			letterSpacings: letterSpacingsFlat,
			blurs: blursFlat,
			durations: durationsFlat,
			easings: easingsFlat,
			zIndex: zIndexFlat,
			aspectRatios: aspectRatiosFlat
		},
		semantic: {
			colors: resolvedSemantic,
			radii: resolvedSemanticRadii,
			shadows: shadowsFlat
		},
		textStyles,
		breakpoints,
		containerSizes,
		colorLookup: combinedColorLookup
	};
}

function buildUniversalDtcg(data, metaLabel) {
	const root = {
		$description: `Dreamy UI design tokens (${metaLabel}). Generated from @dreamy-ui/panda-preset by scripts/export-figma-tokens.mjs.`,
		$extensions: {
			"com.dreamy-ui": {
				source: "@dreamy-ui/panda-preset",
				preset: metaLabel,
				rounded: data.presetOptions.rounded,
				fonts: data.presetOptions.fonts
			}
		},
		primitives: {
			color: { $type: "color" },
			radius: { $type: "dimension" },
			spacing: { $type: "dimension" },
			size: { $type: "dimension" },
			fontSize: { $type: "dimension" },
			fontWeight: { $type: "fontWeight" },
			lineHeight: { $type: "number" },
			letterSpacing: { $type: "dimension" },
			blur: { $type: "dimension" },
			duration: { $type: "duration" },
			zIndex: { $type: "number" },
			breakpoint: { $type: "dimension" },
			containerSize: { $type: "dimension" },
			aspectRatio: { $type: "string" }
		},
		semantic: {
			color: {
				light: { $type: "color" },
				dark: { $type: "color" }
			},
			radius: { $type: "dimension" },
			shadow: {
				light: { $type: "shadow" },
				dark: { $type: "shadow" }
			},
			border: { $type: "string" }
		},
		typography: {
			fontFamily: { $type: "fontFamily" },
			textStyle: { $type: "typography" }
		},
		motion: {
			easing: { $type: "cubicBezier" }
		}
	};

	// Primitive colors
	for (const [key, parsed] of Object.entries(data.tokens.colors)) {
		setNested(root.primitives.color, key, {
			$value: parsed.hex
		});
	}

	// Semantic colors (light & dark) — use alias where direct primitive ref exists
	for (const mode of ["light", "dark"]) {
		for (const [key, entry] of Object.entries(data.semantic.colors[mode])) {
			const tokenObj = {
				$value: entry.parsed.hex,
				$extensions: {
					"com.figma": { scopes: entry.scopes },
					...(entry.alias ? { "com.dreamy-ui": { alias: `primitives.color.${entry.alias}`, raw: entry.raw } } : {})
				}
			};
			if (entry.description) tokenObj.$description = entry.description;
			setNested(root.semantic.color[mode], key, tokenObj);
		}
	}

	// Primitive radii
	for (const [key, raw] of Object.entries(data.tokens.radii)) {
		const px = cssToPx(raw);
		root.primitives.radius[key] = { $value: px !== null ? `${px}px` : raw };
	}

	// Semantic radii
	for (const [key, info] of Object.entries(data.semantic.radii)) {
		root.semantic.radius[key] = {
			$value: info.alias ? `{primitives.radius.${info.alias}}` : `${info.px}px`,
			$extensions: { "com.dreamy-ui": { px: info.px } }
		};
	}

	// Spacing & sizes (keep px for Figma compatibility)
	for (const [key, raw] of Object.entries(data.tokens.spacing)) {
		const px = cssToPx(raw);
		root.primitives.spacing[key] = { $value: px !== null ? `${px}px` : raw };
	}
	for (const [key, raw] of Object.entries(data.tokens.sizes)) {
		const px = cssToPx(raw);
		root.primitives.size[key] = { $value: px !== null ? `${px}px` : raw };
	}

	// Fonts
	for (const [key, stack] of Object.entries(data.tokens.fonts)) {
		root.typography.fontFamily[key] = {
			$value: Array.isArray(stack) ? stack.map((s) => s.replace(/^"|"$/g, "")) : [stack]
		};
	}

	// Font sizes, weights, line heights, letter spacings
	for (const [key, raw] of Object.entries(data.tokens.fontSizes)) {
		const px = cssToPx(raw);
		root.primitives.fontSize[key] = { $value: px !== null ? `${px}px` : raw };
	}
	for (const [key, raw] of Object.entries(data.tokens.fontWeights)) {
		root.primitives.fontWeight[key] = { $value: Number.parseInt(raw, 10) };
	}
	for (const [key, raw] of Object.entries(data.tokens.lineHeights)) {
		root.primitives.lineHeight[key] = { $value: Number.parseFloat(raw) };
	}
	for (const [key, raw] of Object.entries(data.tokens.letterSpacings)) {
		root.primitives.letterSpacing[key] = { $value: raw };
	}

	// Text styles (resolved to desktop `md` size when responsive)
	for (const [key, def] of Object.entries(data.textStyles)) {
		const val = def.value ?? def;
		const fsKey = typeof val.fontSize === "object" ? val.fontSize.md : val.fontSize;
		const fsRaw = data.tokens.fontSizes[fsKey] ?? fsKey;
		const fsPx = cssToPx(fsRaw);
		const lhPx = cssToPx(val.lineHeight);
		const entry = {
			$value: {
				fontFamily: data.presetOptions.fonts.heading,
				fontSize: fsPx !== null ? `${fsPx}px` : fsRaw,
				fontWeight: 400,
				letterSpacing: val.letterSpacing ?? "0em",
				lineHeight: lhPx !== null ? `${lhPx}px` : val.lineHeight
			}
		};
		if (typeof val.fontSize === "object") {
			entry.$description = `Responsive: base=${val.fontSize.base}, md+=${val.fontSize.md}.`;
		}
		root.typography.textStyle[key] = entry;
	}

	// Blurs, durations, easings, zIndex
	for (const [key, raw] of Object.entries(data.tokens.blurs)) {
		root.primitives.blur[key] = { $value: raw };
	}
	for (const [key, raw] of Object.entries(data.tokens.durations)) {
		root.primitives.duration[key] = { $value: raw };
	}
	for (const [key, raw] of Object.entries(data.tokens.easings)) {
		const m = String(raw).match(/cubic-bezier\(([^)]+)\)/);
		if (m) {
			root.motion.easing[key] = { $value: m[1].split(",").map((n) => Number.parseFloat(n.trim())) };
		}
	}
	for (const [key, raw] of Object.entries(data.tokens.zIndex)) {
		root.primitives.zIndex[key] = { $value: Number(raw) };
	}
	for (const [key, raw] of Object.entries(data.breakpoints)) {
		root.primitives.breakpoint[key] = { $value: raw };
	}
	for (const [key, raw] of Object.entries(data.containerSizes)) {
		root.primitives.containerSize[key] = { $value: raw };
	}
	for (const [key, raw] of Object.entries(data.tokens.aspectRatios)) {
		root.primitives.aspectRatio[key] = { $value: raw };
	}

	// Shadows (Light & Dark)
	for (const mode of ["light", "dark"]) {
		for (const [key, raw] of Object.entries(data.semantic.shadows)) {
			const expr = pickModeValue(raw, mode);
			const layers = parseShadowLayers(expr, mode, data.colorLookup);
			root.semantic.shadow[mode][key] = {
				$value: layers.map((l) => ({
					color: l.color.hex,
					offsetX: `${l.offsetX}px`,
					offsetY: `${l.offsetY}px`,
					blur: `${l.blur}px`,
					spread: `${l.spread}px`,
					...(l.inset ? { inset: true } : {})
				}))
			};
		}
	}

	// Composite border presets
	root.semantic.border = {
		$type: "string",
		none: { $value: "none" },
		default: { $value: "1px solid {semantic.color.light.border.default}" },
		muted: { $value: "1px solid {semantic.color.light.border.muted}" },
		hover: { $value: "1px solid {semantic.color.light.border.hover}" }
	};

	return root;
}

function buildNativeFigmaFiles(websiteData, defaultData) {
	const files = {};

	// 1. Primitives.tokens.json (DTCG 2025.10 — native Figma color/dimension/number/string)
	const primitives = {
		color: { $type: "color" },
		radius: { $type: "dimension" },
		spacing: { $type: "dimension" },
		size: { $type: "dimension" },
		fontSize: { $type: "dimension" },
		fontWeight: { $type: "number" },
		lineHeight: { $type: "number" },
		blur: { $type: "dimension" },
		duration: { $type: "number" },
		zIndex: { $type: "number" }
	};
	for (const [key, parsed] of Object.entries(websiteData.tokens.colors)) {
		setNested(primitives.color, key, { $value: parsed.dtcg2025 });
	}
	for (const [key, raw] of Object.entries(websiteData.tokens.radii)) {
		const px = cssToPx(raw);
		if (px !== null) {
			primitives.radius[key] = {
				$value: { value: px, unit: "px" },
				$extensions: { "com.figma": { scopes: ["CORNER_RADIUS"] } }
			};
		}
	}
	for (const [key, raw] of Object.entries(websiteData.tokens.spacing)) {
		const px = cssToPx(raw);
		if (px !== null) {
			primitives.spacing[key] = {
				$value: { value: px, unit: "px" },
				$extensions: { "com.figma": { scopes: ["GAP", "WIDTH_HEIGHT"] } }
			};
		}
	}
	for (const [key, raw] of Object.entries(websiteData.tokens.sizes)) {
		const px = cssToPx(raw);
		if (px !== null) {
			primitives.size[key] = {
				$value: { value: px, unit: "px" },
				$extensions: { "com.figma": { scopes: ["WIDTH_HEIGHT"] } }
			};
		}
	}
	for (const [key, raw] of Object.entries(websiteData.tokens.fontSizes)) {
		const px = cssToPx(raw);
		if (px !== null) {
			primitives.fontSize[key] = {
				$value: { value: px, unit: "px" },
				$extensions: { "com.figma": { scopes: ["FONT_SIZE"] } }
			};
		}
	}
	for (const [key, raw] of Object.entries(websiteData.tokens.fontWeights)) {
		primitives.fontWeight[key] = {
			$value: Number.parseInt(raw, 10),
			$extensions: { "com.figma": { scopes: ["FONT_WEIGHT"] } }
		};
	}
	for (const [key, raw] of Object.entries(websiteData.tokens.lineHeights)) {
		primitives.lineHeight[key] = {
			$value: Number.parseFloat(raw)
		};
	}
	for (const [key, raw] of Object.entries(websiteData.tokens.blurs)) {
		const px = cssToPx(raw);
		if (px !== null) {
			primitives.blur[key] = {
				$value: { value: px, unit: "px" },
				$extensions: { "com.figma": { scopes: ["EFFECT_FLOAT"] } }
			};
		}
	}
	for (const [key, raw] of Object.entries(websiteData.tokens.durations)) {
		primitives.duration[key] = {
			$value: Number.parseFloat(raw),
			$description: "Duration in milliseconds."
		};
	}
	for (const [key, raw] of Object.entries(websiteData.tokens.zIndex)) {
		primitives.zIndex[key] = { $value: Number(raw) };
	}
	files["Primitives.tokens.json"] = primitives;

	// 2. Semantic-Colors.{Light,Dark}.tokens.json (concrete sRGB for zero-error native import;
	//    alias targets stored in $extensions["com.dreamy-ui"].alias for MCP variable linking)
	for (const mode of ["light", "dark"]) {
		const modeLabel = mode === "light" ? "Light" : "Dark";
		const out = { $type: "color" };
		for (const [key, entry] of Object.entries(websiteData.semantic.colors[mode])) {
			const node = {
				$value: entry.parsed.dtcg2025,
				$extensions: {
					"com.figma": { scopes: entry.scopes },
					...(entry.alias
						? { "com.dreamy-ui": { alias: `color.${entry.alias}`, collection: "Primitives" } }
						: {})
				}
			};
			if (entry.description) node.$description = entry.description;
			setNested(out, key, node);
		}
		files[`Semantic-Colors.${modeLabel}.tokens.json`] = out;
	}

	// 3. Radius.{md,lg}.tokens.json (2 modes matching preset default `md` and website `lg`)
	for (const [modeName, sourceData] of [
		["md", defaultData],
		["lg", websiteData]
	]) {
		const out = { radius: { $type: "dimension" } };
		for (const [key, info] of Object.entries(sourceData.semantic.radii)) {
			out.radius[key] = {
				$value: { value: info.px, unit: "px" },
				$extensions: {
					"com.figma": { scopes: ["CORNER_RADIUS"] },
					...(info.alias
						? { "com.dreamy-ui": { alias: `radius.${info.alias}`, collection: "Primitives" } }
						: {})
				}
			};
		}
		files[`Radius.${modeName}.tokens.json`] = out;
	}

	// 4. Typography.tokens.json
	const typography = {
		fontFamily: { $type: "string" }
	};
	for (const key of ["body", "heading", "mono"]) {
		const val = websiteData.presetOptions.fonts[key];
		typography.fontFamily[key] = {
			$value: val,
			$extensions: { "com.figma": { scopes: ["FONT_FAMILY"] } }
		};
	}
	files["Typography.tokens.json"] = typography;

	// 5. Layout.tokens.json
	const layout = {
		breakpoint: { $type: "dimension" },
		container: { $type: "dimension" }
	};
	for (const [key, raw] of Object.entries(websiteData.breakpoints)) {
		const px = cssToPx(raw);
		if (px !== null) layout.breakpoint[key] = { $value: { value: px, unit: "px" } };
	}
	for (const [key, raw] of Object.entries(websiteData.containerSizes)) {
		const px = cssToPx(raw);
		if (px !== null) layout.container[key] = { $value: { value: px, unit: "px" } };
	}
	files["Layout.tokens.json"] = layout;

	// 6. manifest.json describing how to import into Figma collections & modes
	files["manifest.json"] = {
		name: "Dreamy UI Design Tokens",
		format: "W3C DTCG 2025.10 (Figma native Variables import compatible)",
		source: "@dreamy-ui/panda-preset",
		generatedAt: new Date().toISOString(),
		collections: [
			{
				name: "Primitives",
				modes: [{ name: "Default", file: "Primitives.tokens.json" }]
			},
			{
				name: "Semantic Colors",
				modes: [
					{ name: "Light", file: "Semantic-Colors.Light.tokens.json" },
					{ name: "Dark", file: "Semantic-Colors.Dark.tokens.json" }
				]
			},
			{
				name: "Radius",
				modes: [
					{ name: "md (Preset Default)", file: "Radius.md.tokens.json" },
					{ name: "lg (Website Theme)", file: "Radius.lg.tokens.json" }
				]
			},
			{
				name: "Typography",
				modes: [{ name: "Default", file: "Typography.tokens.json" }]
			},
			{
				name: "Layout",
				modes: [{ name: "Default", file: "Layout.tokens.json" }]
			}
		],
		notes: [
			"All oklch() and color-mix() values are pre-resolved to sRGB (colorSpace, components, alpha, hex) for zero-error Figma import.",
			"Direct primitive references (e.g. success -> green.600, alpha.200 -> blackAlpha.200) are preserved in $extensions['com.dreamy-ui'].alias so Figma MCP or scripts can link true VARIABLE_ALIAS bindings.",
			"primary.hover/active and secondary.hover/active resolve currentColor to primary.fg / secondary.fg to match the computed Button hover/active state.",
			"CSS-only `current` (`currentColor`) token is intentionally omitted."
		]
	};

	return files;
}

// ── Run ───────────────────────────────────────────────────────────────────────

function countTokens(obj) {
	let count = 0;
	for (const [k, v] of Object.entries(obj)) {
		if (k.startsWith("$")) continue;
		if (v && typeof v === "object") {
			if ("$value" in v) count++;
			else count += countTokens(v);
		}
	}
	return count;
}

mkdirSync(NATIVE_DIR, { recursive: true });

const websiteData = buildPresetData(WEBSITE_THEME_OPTIONS, WEBSITE_EXTRA_SEMANTIC_COLORS);
const defaultData = buildPresetData(DEFAULT_PRESET_OPTIONS);

const websiteDtcg = buildUniversalDtcg(websiteData, "Dreamy UI Website Theme");
const defaultDtcg = buildUniversalDtcg(defaultData, "Dreamy UI Default Neutral Preset");
const nativeFiles = buildNativeFigmaFiles(websiteData, defaultData);

writeFileSync(path.join(OUT_DIR, "dreamy-ui.tokens.json"), `${JSON.stringify(websiteDtcg, null, 2)}\n`);
writeFileSync(
	path.join(OUT_DIR, "dreamy-ui.preset-default.tokens.json"),
	`${JSON.stringify(defaultDtcg, null, 2)}\n`
);

for (const [filename, content] of Object.entries(nativeFiles)) {
	writeFileSync(path.join(NATIVE_DIR, filename), `${JSON.stringify(content, null, 2)}\n`);
}

console.log("✅ Exported Dreamy UI Figma tokens:");
console.log(`   - figma/tokens/dreamy-ui.tokens.json (${countTokens(websiteDtcg)} tokens)`);
console.log(`   - figma/tokens/dreamy-ui.preset-default.tokens.json (${countTokens(defaultDtcg)} tokens)`);
console.log("   - figma/tokens/native/:");
for (const [filename, content] of Object.entries(nativeFiles)) {
	if (filename === "manifest.json") continue;
	console.log(`       • ${filename} (${countTokens(content)} variables)`);
}
