import { useSyncExternalStore } from "react";

const MOBILE_BREAKPOINT = 768;
const HEADER_HEIGHT = 64;
const HIDE_DELTA = 14;
const SHOW_DELTA = 8;

let isHidden = false;
let lastY = 0;
let anchorY = 0;
let direction: "up" | "down" | null = null;
let rafId: number | null = null;
let isListening = false;

const listeners = new Set<() => void>();

function notify() {
    for (const listener of listeners) {
        listener();
    }
}

function setHidden(next: boolean) {
    if (isHidden === next) return;
    isHidden = next;
    notify();
}

function resetTracking() {
    const y = typeof window === "undefined" ? 0 : Math.max(0, window.scrollY);
    lastY = y;
    anchorY = y;
    direction = null;
}

function update() {
    rafId = null;

    if (window.innerWidth >= MOBILE_BREAKPOINT) {
        resetTracking();
        setHidden(false);
        return;
    }

    const currentY = Math.max(0, window.scrollY);
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    // Always keep the header visible near the top of the page.
    if (currentY <= HEADER_HEIGHT) {
        lastY = currentY;
        anchorY = currentY;
        direction = null;
        setHidden(false);
        return;
    }

    // Ignore rubber-band overscroll bounce at the bottom on mobile browsers.
    if (currentY >= maxScroll - 2) {
        lastY = currentY;
        return;
    }

    const delta = currentY - lastY;
    lastY = currentY;

    if (delta === 0) return;

    const nextDirection = delta > 0 ? "down" : "up";
    if (nextDirection !== direction) {
        direction = nextDirection;
        anchorY = currentY - delta;
    }

    if (direction === "down" && currentY - anchorY >= HIDE_DELTA) {
        setHidden(true);
    } else if (direction === "up" && anchorY - currentY >= SHOW_DELTA) {
        setHidden(false);
    }
}

function handleScroll() {
    if (rafId !== null) return;
    rafId = window.requestAnimationFrame(update);
}

function handleResize() {
    if (window.innerWidth >= MOBILE_BREAKPOINT) {
        resetTracking();
        setHidden(false);
    }
}

function subscribe(listener: () => void) {
    listeners.add(listener);

    if (!isListening && typeof window !== "undefined") {
        isListening = true;
        resetTracking();
        window.addEventListener("scroll", handleScroll, { passive: true });
        window.addEventListener("resize", handleResize, { passive: true });
    }

    return () => {
        listeners.delete(listener);

        if (listeners.size === 0 && isListening && typeof window !== "undefined") {
            isListening = false;
            window.removeEventListener("scroll", handleScroll);
            window.removeEventListener("resize", handleResize);
            if (rafId !== null) {
                window.cancelAnimationFrame(rafId);
                rafId = null;
            }
        }
    };
}

function getSnapshot() {
    return isHidden;
}

function getServerSnapshot() {
    return false;
}

export function showMobileHeader() {
    resetTracking();
    setHidden(false);
}

export function useMobileHeaderHidden() {
    return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
