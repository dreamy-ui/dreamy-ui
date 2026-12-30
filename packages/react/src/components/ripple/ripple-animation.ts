import { clampValue } from "@/utils";

/** Starting scale on pointerdown so tactile feedback is visible immediately. */
export const RIPPLE_INITIAL_SCALE = 0.05;
/** Target scale matching the exact corner-distance diameter computed by `useRipple`. */
export const RIPPLE_TARGET_SCALE = 1;
/** Soft initial opacity to avoid a harsh flash on pointerdown. */
export const RIPPLE_INITIAL_OPACITY = 0.06;
/** Peak opacity reached shortly after pointerdown or during a quick tap bloom. */
export const RIPPLE_PEAK_OPACITY = 0.24;
/** Steady ambient opacity maintained while the pointer remains held down. */
export const RIPPLE_HOLD_OPACITY = 0.2;

/** Minimum slow hold duration (ms). */
export const RIPPLE_HOLD_MIN_MS = 3200;
/** Maximum slow hold duration (ms). */
export const RIPPLE_HOLD_MAX_MS = 4600;
/** Silky, slow expansion curve used while the pointer is held down. */
export const RIPPLE_HOLD_EASING = "cubic-bezier(0.25, 0.46, 0.45, 0.94)";
/** Smooth, swift acceleration-deceleration curve used on release. */
export const RIPPLE_RELEASE_EASING = "cubic-bezier(0.22, 0.61, 0.36, 1)";
/** Mild fade-in duration (ms) for opacity during the hold phase. */
const RIPPLE_BLOOM_MS = 120;
/** Safety margin so the circle slightly clears rounded corners against subpixel clipping. */
const RIPPLE_CORNER_BUFFER = 1.04;

export interface RippleMetrics {
    x: number;
    y: number;
    size: number;
}

export interface RippleLiveState {
    scale: number;
    opacity: number;
}

export interface RippleReleaseTimings {
    expandDuration: number;
    fadeDuration: number;
}

export interface StartRippleReleaseOptions {
    element: HTMLElement;
    size: number;
    wasHolding: boolean;
    previousAnimations: Animation[];
    onComplete: () => void;
}

/**
 * Returns true when the user's OS/browser prefers reduced motion.
 */
export function prefersReducedMotion(): boolean {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
        return false;
    }
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Computes ripple position and exact diameter needed to reach the farthest
 * corner of `trigger` from the interaction point, compensating for any active
 * CSS transform scale on `trigger`.
 */
export function getRippleMetrics(
    trigger: HTMLElement,
    clientX: number,
    clientY: number,
    isKeyboardClick: boolean
): RippleMetrics {
    const rect = trigger.getBoundingClientRect();
    const width = trigger.clientWidth || rect.width;
    const height = trigger.clientHeight || rect.height;

    const localX =
        rect.width > 0 && trigger.clientWidth > 0
            ? (clientX - rect.left) * (trigger.clientWidth / rect.width)
            : clientX - rect.left;
    const localY =
        rect.height > 0 && trigger.clientHeight > 0
            ? (clientY - rect.top) * (trigger.clientHeight / rect.height)
            : clientY - rect.top;

    const originX = isKeyboardClick ? width / 2 : localX;
    const originY = isKeyboardClick ? height / 2 : localY;

    const maxX = Math.max(Math.abs(originX), Math.abs(width - originX));
    const maxY = Math.max(Math.abs(originY), Math.abs(height - originY));
    const radius = Math.hypot(maxX, maxY) * RIPPLE_CORNER_BUFFER;
    const size = Math.ceil(radius * 2);

    return {
        x: originX - size / 2,
        y: originY - size / 2,
        size
    };
}

/**
 * Returns the slow hold-phase duration in milliseconds scaled by ripple size.
 */
export function getRippleHoldDuration(size: number): number {
    return Math.round(clampValue(size * 18, RIPPLE_HOLD_MIN_MS, RIPPLE_HOLD_MAX_MS));
}

/**
 * Returns fast release-phase expansion and fade durations proportional to
 * how much distance remains to fill the element.
 */
export function getRippleReleaseTimings(
    size: number,
    currentScale: number
): RippleReleaseTimings {
    const remaining = clampValue(RIPPLE_TARGET_SCALE - currentScale, 0, 1);
    const expandBase = clampValue(size * 0.9, 170, 260);
    const expandDuration = Math.round(160 + remaining * expandBase);
    const fadeTail = remaining > 0.1 ? 90 : 60;
    const fadeDuration = Math.round(expandDuration + fadeTail);

    return { expandDuration, fadeDuration };
}

/**
 * Parses a uniform scale factor from a computed CSS `transform` string.
 */
export function parseTransformScale(transform: string): number | null {
    if (!transform || transform === "none") return null;

    const matrixMatch = transform.match(/^matrix(3d)?\(([^)]+)\)$/);
    if (matrixMatch) {
        const is3d = Boolean(matrixMatch[1]);
        const values = matrixMatch[2].split(",").map((part) => Number.parseFloat(part.trim()));
        if (is3d && values.length >= 6) {
            const sx = values[0];
            const sy = values[1];
            const sz = values[2];
            if (Number.isFinite(sx) && Number.isFinite(sy) && Number.isFinite(sz)) {
                return Math.hypot(sx, sy, sz);
            }
        }
        if (!is3d && values.length >= 2 && Number.isFinite(values[0]) && Number.isFinite(values[1])) {
            return Math.hypot(values[0], values[1]);
        }
    }

    const scaleMatch = transform.match(/^scale\(([^)]+)\)$/);
    if (scaleMatch) {
        const value = Number.parseFloat(scaleMatch[1]);
        if (Number.isFinite(value)) return value;
    }

    return null;
}

function getAnimationProgress(animation?: Animation): number | null {
    const rawProgress = animation?.effect?.getComputedTiming?.().progress;
    if (typeof rawProgress === "number" && Number.isFinite(rawProgress)) {
        return clampValue(rawProgress, 0, 1);
    }
    return null;
}

/**
 * Samples the exact current visual scale and opacity of a ripple element so
 * phase 2 seamlessly continues from the live compositor state without jumping.
 */
export function readLiveRippleState(
    element: HTMLElement,
    wasHolding: boolean,
    previousAnimations: Animation[]
): RippleLiveState {
    if (!wasHolding) {
        return {
            scale: RIPPLE_INITIAL_SCALE,
            opacity: RIPPLE_INITIAL_OPACITY
        };
    }

    const computed =
        typeof window !== "undefined" && typeof window.getComputedStyle === "function"
            ? window.getComputedStyle(element)
            : null;

    const computedScale = computed ? parseTransformScale(computed.transform) : null;
    const scaleProgress = getAnimationProgress(previousAnimations[0]);
    const fallbackScale =
        scaleProgress !== null
            ? RIPPLE_INITIAL_SCALE + (RIPPLE_TARGET_SCALE - RIPPLE_INITIAL_SCALE) * scaleProgress
            : RIPPLE_INITIAL_SCALE;
    const scale = clampValue(computedScale ?? fallbackScale, RIPPLE_INITIAL_SCALE, RIPPLE_TARGET_SCALE);

    const parsedOpacity = computed ? Number.parseFloat(computed.opacity) : Number.NaN;
    const opacityProgress = getAnimationProgress(previousAnimations[1]);
    const hasValidOpacity =
        Number.isFinite(parsedOpacity) &&
        parsedOpacity >= 0 &&
        parsedOpacity <= 1 &&
        !(parsedOpacity === 0 && (opacityProgress === null || opacityProgress === 0));
    const opacity = hasValidOpacity
        ? Math.max(parsedOpacity, RIPPLE_INITIAL_OPACITY)
        : RIPPLE_HOLD_OPACITY;

    return { scale, opacity };
}

/**
 * Cancels a list of WAAPI animations safely.
 */
export function cancelRippleAnimations(animations: Animation[]): void {
    for (const animation of animations) {
        try {
            animation.cancel();
        } catch {
            // Ignore cancel errors from already-detached animations.
        }
    }
}

/**
 * Starts phase 1 (pointerdown/held): immediate soft ink bloom followed by a
 * very slow, smooth expansion toward the farthest corner.
 */
export function startRippleHoldAnimation(element: HTMLElement, size: number): Animation[] {
    if (typeof element.animate !== "function") {
        element.style.transform = `scale(${RIPPLE_INITIAL_SCALE})`;
        element.style.opacity = String(RIPPLE_HOLD_OPACITY);
        return [];
    }

    const holdDuration = getRippleHoldDuration(size);
    const bloomOffset = clampValue(RIPPLE_BLOOM_MS / holdDuration, 0.02, 0.12);

    const scaleAnimation = element.animate(
        [
            { transform: `scale(${RIPPLE_INITIAL_SCALE})` },
            { transform: `scale(${RIPPLE_TARGET_SCALE})` }
        ],
        {
            duration: holdDuration,
            easing: RIPPLE_HOLD_EASING,
            fill: "forwards"
        }
    );

    const opacityAnimation = element.animate(
        [
            { opacity: RIPPLE_INITIAL_OPACITY, offset: 0, easing: "ease-out" },
            { opacity: RIPPLE_PEAK_OPACITY, offset: bloomOffset, easing: "ease-out" },
            { opacity: RIPPLE_HOLD_OPACITY, offset: 1 }
        ],
        {
            duration: holdDuration,
            fill: "forwards"
        }
    );

    return [scaleAnimation, opacityAnimation];
}

/**
 * Starts phase 2 (pointerup/cancel/leave/blur): reads live state from phase 1,
 * smoothly accelerates to fill the entire element, then melts opacity to 0
 * and invokes `onComplete`.
 *
 * Returns a cleanup callback that cancels animations or fallback timers.
 */
export function startRippleReleaseAnimation(
    options: StartRippleReleaseOptions
): { animations: Animation[]; cancel: () => void } {
    const { element, size, wasHolding, previousAnimations, onComplete } = options;
    const { scale: startScale, opacity: startOpacity } = readLiveRippleState(
        element,
        wasHolding,
        previousAnimations
    );

    cancelRippleAnimations(previousAnimations);

    const { expandDuration, fadeDuration } = getRippleReleaseTimings(size, startScale);
    const remaining = clampValue(RIPPLE_TARGET_SCALE - startScale, 0, 1);

    let finished = false;
    const finishOnce = () => {
        if (finished) return;
        finished = true;
        onComplete();
    };

    if (typeof element.animate !== "function") {
        const timer = setTimeout(finishOnce, fadeDuration);
        return {
            animations: [],
            cancel: () => {
                finished = true;
                clearTimeout(timer);
            }
        };
    }

    const scaleAnimation = element.animate(
        [
            { transform: `scale(${startScale})` },
            { transform: `scale(${RIPPLE_TARGET_SCALE})` }
        ],
        {
            duration: expandDuration,
            easing: RIPPLE_RELEASE_EASING,
            fill: "forwards"
        }
    );

    const peakOpacity = Math.max(startOpacity, RIPPLE_PEAK_OPACITY);
    const shouldBloom = startOpacity < RIPPLE_PEAK_OPACITY - 0.02 && remaining > 0.25;
    const opacityKeyframes: Keyframe[] = shouldBloom
        ? [
              { opacity: startOpacity, offset: 0, easing: "ease-out" },
              { opacity: peakOpacity, offset: 0.16, easing: "ease-out" },
              { opacity: peakOpacity * 0.85, offset: 0.44, easing: "ease-in-out" },
              { opacity: 0, offset: 1 }
          ]
        : [
              { opacity: startOpacity, offset: 0 },
              {
                  opacity: startOpacity * (remaining > 0.12 ? 0.9 : 0.72),
                  offset: remaining > 0.12 ? 0.32 : 0.25,
                  easing: "ease-in-out"
              },
              { opacity: 0, offset: 1 }
          ];

    const opacityAnimation = element.animate(opacityKeyframes, {
        duration: fadeDuration,
        fill: "forwards"
    });

    const onFinish = () => finishOnce();
    if (typeof opacityAnimation.addEventListener === "function") {
        opacityAnimation.addEventListener("finish", onFinish, { once: true });
    } else {
        opacityAnimation.onfinish = onFinish;
    }

    const animations = [scaleAnimation, opacityAnimation];
    return {
        animations,
        cancel: () => {
            finished = true;
            if (typeof opacityAnimation.removeEventListener === "function") {
                opacityAnimation.removeEventListener("finish", onFinish);
            }
            if (opacityAnimation.onfinish === onFinish) {
                opacityAnimation.onfinish = null;
            }
            cancelRippleAnimations(animations);
        }
    };
}
