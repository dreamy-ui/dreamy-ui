import * as matchers from "@testing-library/jest-dom/matchers";
import { cleanup } from "@testing-library/react";
import { afterEach, expect } from "vitest";

expect.extend(matchers);

afterEach(() => {
    cleanup();
});

Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: (query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false
    })
});

if (typeof Element.prototype.scrollIntoView !== "function") {
    Element.prototype.scrollIntoView = function scrollIntoView() {};
}

if (typeof Element.prototype.getAnimations !== "function") {
    Element.prototype.getAnimations = function getAnimations() {
        return [];
    };
}

if (typeof globalThis.KeyframeEffect === "undefined") {
    class KeyframeEffectMock {
        target: Element | null;
        keyframes: Keyframe[] | PropertyIndexedKeyframes | null;
        options?: number | KeyframeEffectOptions;

        constructor(
            target: Element | null,
            keyframes: Keyframe[] | PropertyIndexedKeyframes | null,
            options?: number | KeyframeEffectOptions
        ) {
            this.target = target;
            this.keyframes = keyframes;
            this.options = options;
        }

        getKeyframes(): ComputedKeyframe[] {
            return [];
        }

        setKeyframes(keyframes: Keyframe[] | PropertyIndexedKeyframes | null) {
            this.keyframes = keyframes;
        }

        getTiming(): EffectTiming {
            return typeof this.options === "number" ? { duration: this.options } : this.options ?? {};
        }

        getComputedTiming(): ComputedEffectTiming {
            return this.getTiming();
        }
    }

    globalThis.KeyframeEffect = KeyframeEffectMock as unknown as typeof KeyframeEffect;
}

class AnimationMock {
    effect: AnimationEffect | null;
    timeline: AnimationTimeline | null;
    startTime: CSSNumberish | null = null;
    currentTime: CSSNumberish | null = 0;
    playbackRate = 1;
    playState: AnimationPlayState = "idle";
    oncancel: ((this: Animation, ev: AnimationPlaybackEvent) => unknown) | null = null;
    onfinish: ((this: Animation, ev: AnimationPlaybackEvent) => unknown) | null = null;
    finished: Promise<Animation>;

    constructor(effect: AnimationEffect | null = null, timeline: AnimationTimeline | null = null) {
        this.effect = effect;
        this.timeline = timeline;
        this.finished = Promise.resolve(this as unknown as Animation);
    }

    cancel() {
        this.playState = "idle";
    }
    finish() {
        this.playState = "finished";
    }
    pause() {
        this.playState = "paused";
    }
    play() {
        this.playState = "running";
    }
    reverse() {}
    commitStyles() {}
    updatePlaybackRate(rate: number) {
        this.playbackRate = rate;
    }
    addEventListener() {}
    removeEventListener() {}
    dispatchEvent() {
        return false;
    }
}

if (typeof globalThis.Animation === "undefined") {
    globalThis.Animation = AnimationMock as unknown as typeof Animation;
}

if (typeof Element.prototype.animate !== "function") {
    Element.prototype.animate = function animate(
        keyframes: Keyframe[] | PropertyIndexedKeyframes | null,
        options?: number | KeyframeAnimationOptions
    ) {
        const effect = new globalThis.KeyframeEffect(this, keyframes, options);
        return new AnimationMock(effect) as unknown as Animation;
    };
}

if (typeof globalThis.PointerEvent === "undefined") {
    globalThis.PointerEvent = MouseEvent as typeof PointerEvent;
}

if (typeof globalThis.CSS === "undefined" || typeof globalThis.CSS.supports !== "function") {
    Object.defineProperty(globalThis, "CSS", {
        writable: true,
        value: {
            ...(typeof globalThis.CSS === "object" ? globalThis.CSS : {}),
            supports: () => false
        }
    });
}

class ResizeObserverMock {
    private callback: ResizeObserverCallback;

    private disconnected = false;

    constructor(callback: ResizeObserverCallback) {
        this.callback = callback;
    }

    observe(target: Element) {
        queueMicrotask(() => {
            if (this.disconnected) return;
            const orientation = target.getAttribute("data-orientation");
            const width = target.clientWidth || (orientation === "vertical" ? 16 : 320);
            const height = target.clientHeight || (orientation === "vertical" ? 200 : 16);

            this.callback(
                [
                    {
                        target,
                        contentRect: {
                            x: 0,
                            y: 0,
                            width,
                            height,
                            top: 0,
                            left: 0,
                            bottom: height,
                            right: width,
                            toJSON: () => ({})
                        } as DOMRectReadOnly,
                        borderBoxSize: [],
                        contentBoxSize: [],
                        devicePixelContentBoxSize: []
                    } as ResizeObserverEntry
                ],
                this as ResizeObserver
            );
        });
    }

    unobserve() {}
    disconnect() {
        this.disconnected = true;
    }
}

globalThis.ResizeObserver = ResizeObserverMock as typeof ResizeObserver;

const originalGetBoundingClientRect = Element.prototype.getBoundingClientRect;

Element.prototype.getBoundingClientRect = function getBoundingClientRect() {
    const rect = originalGetBoundingClientRect.call(this);
    const part = this.getAttribute("data-part");
    const scope = this.getAttribute("data-scope");

    if (
        scope === "slider" &&
        (part === "control" || part === "track") &&
        rect.width === 0 &&
        rect.height === 0
    ) {
        const orientation = this.getAttribute("data-orientation");
        const width = orientation === "vertical" ? 16 : 320;
        const height = orientation === "vertical" ? 200 : 16;

        return {
            x: 0,
            y: 0,
            width,
            height,
            top: 0,
            left: 0,
            right: width,
            bottom: height,
            toJSON: () => ({})
        } as DOMRect;
    }

    return rect;
};
