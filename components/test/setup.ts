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

Element.prototype.scrollIntoView = function scrollIntoView() {};

if (typeof Element.prototype.getAnimations !== "function") {
    Element.prototype.getAnimations = function getAnimations() {
        return [];
    };
}

if (typeof Element.prototype.animate !== "function") {
    Element.prototype.animate = function animate() {
        return {
            cancel: () => {},
            finish: () => {},
            pause: () => {},
            play: () => {},
            reverse: () => {},
            addEventListener: () => {},
            removeEventListener: () => {},
            finished: Promise.resolve()
        } as unknown as Animation;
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
