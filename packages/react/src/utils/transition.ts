import type { Variants } from "./types";

export const TRANSITION_EASINGS = {
	ease: [0.25, 0.1, 0.25, 1],
	easeIn: [0.4, 0, 1, 1],
	easeOut: [0.5, 0, 0.2, 1],
	easeInOut: [0.4, 0, 0.2, 1]
} as const;

export const TRANSITION_DEFAULTS = {
	enter: {
		duration: 0.2,
		ease: TRANSITION_EASINGS.easeOut
	},
	exit: {
		duration: 0.1,
		ease: TRANSITION_EASINGS.easeIn
	}
} as const;

const SPRING_TRANSITION_KEYS = new Set([
	"type",
	"stiffness",
	"damping",
	"mass",
	"bounce",
	"velocity",
	"restSpeed",
	"restDelta",
	"visualDuration"
]);

const ZERO_TIME_KEYS = new Set([
	"duration",
	"delay",
	"delayChildren",
	"staggerChildren",
	"repeatDelay"
]);

const reducedMotionCache = new WeakMap<object, any>();

function isPlainObject(value: unknown): value is Record<string, any> {
	return value !== null && typeof value === "object" && !Array.isArray(value);
}

function reduceTransition(transition: Record<string, any>): Record<string, any> {
	const result: Record<string, any> = { duration: 0 };
	for (const key of Object.keys(transition)) {
		if (SPRING_TRANSITION_KEYS.has(key)) continue;
		const value = transition[key];
		if (ZERO_TIME_KEYS.has(key) && typeof value === "number") {
			result[key] = 0;
		} else if (isPlainObject(value)) {
			result[key] = reduceTransition(value);
		} else {
			result[key] = value;
		}
	}
	return result;
}

function reduceVariantTarget(target: unknown): unknown {
	if (!isPlainObject(target)) return target;

	const reduced: Record<string, any> = {};
	for (const key of Object.keys(target)) {
		if (key === "transition" && isPlainObject(target[key])) {
			reduced.transition = reduceTransition(target[key]);
		} else {
			reduced[key] = target[key];
		}
	}

	if (!("transition" in reduced)) {
		reduced.transition = { duration: 0 };
	}

	return reduced;
}

export function transformReducedMotion(variants: any, shouldReduceMotion: boolean) {
	if (!shouldReduceMotion || !isPlainObject(variants)) {
		return variants;
	}

	if (reducedMotionCache.has(variants)) {
		return reducedMotionCache.get(variants);
	}

	const result: Record<string, any> = {};
	for (const key of Object.keys(variants)) {
		const value = variants[key];
		if (typeof value === "function") {
			result[key] = (...args: any[]) => reduceVariantTarget(value(...args));
		} else if (isPlainObject(value)) {
			result[key] = reduceVariantTarget(value);
		} else {
			result[key] = value;
		}
	}

	reducedMotionCache.set(variants, result);
	return result as Variants;
}
