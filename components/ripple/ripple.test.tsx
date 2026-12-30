import {
    DreamyProvider,
    RIPPLE_HOLD_EASING,
    RIPPLE_HOLD_MAX_MS,
    RIPPLE_HOLD_MIN_MS,
    RIPPLE_INITIAL_OPACITY,
    RIPPLE_INITIAL_SCALE,
    RIPPLE_PEAK_OPACITY,
    RIPPLE_RELEASE_EASING,
    RIPPLE_TARGET_SCALE,
    getRippleHoldDuration,
    getRippleMetrics,
    getRippleReleaseTimings,
    parseTransformScale,
    useRipple
} from "@dreamy-ui/react";
import { act, fireEvent, render as rtlRender, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { domMax } from "motion/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render as renderReduced } from "../test/render";
import { Ripple } from "./index";

function MotionWrapper({ children }: { children: ReactNode }) {
    return (
        <DreamyProvider
            colorMode="light"
            motionFeatures={domMax}
            reduceMotion={false}
        >
            {children}
        </DreamyProvider>
    );
}

function render(ui: React.ReactElement) {
    return rtlRender(ui, { wrapper: MotionWrapper });
}

interface RecordedAnimation {
    element: Element;
    keyframes: Keyframe[];
    options: KeyframeAnimationOptions;
    animation: Animation;
    cancel: ReturnType<typeof vi.fn>;
    triggerFinish: () => void;
    listeners: Map<string, Set<() => void>>;
}

const recordedAnimations: RecordedAnimation[] = [];
const originalAnimate = Element.prototype.animate;
const originalGetComputedStyle = window.getComputedStyle;

function installAnimateMock() {
    Element.prototype.animate = function mockAnimate(
        keyframes: Keyframe[] | PropertyIndexedKeyframes | null,
        options?: number | KeyframeAnimationOptions
    ) {
        const listeners = new Map<string, Set<() => void>>();
        let playState: AnimationPlayState = "running";
        const cancel = vi.fn(() => {
            playState = "idle";
        });
        const anim = {
            get playState() {
                return playState;
            },
            currentTime: 0,
            playbackRate: 1,
            onfinish: null as ((this: Animation, ev: AnimationPlaybackEvent) => unknown) | null,
            oncancel: null as ((this: Animation, ev: AnimationPlaybackEvent) => unknown) | null,
            effect: {
                getComputedTiming: () => ({ progress: 0 })
            },
            cancel,
            finish: vi.fn(),
            pause: vi.fn(),
            play: vi.fn(),
            reverse: vi.fn(),
            commitStyles: vi.fn(),
            updatePlaybackRate: vi.fn(),
            addEventListener: vi.fn((type: string, cb: () => void) => {
                if (!listeners.has(type)) listeners.set(type, new Set());
                listeners.get(type)!.add(cb);
            }),
            removeEventListener: vi.fn((type: string, cb: () => void) => {
                listeners.get(type)?.delete(cb);
            }),
            dispatchEvent: vi.fn(() => false),
            finished: Promise.resolve({} as Animation)
        } as unknown as Animation;

        const normalizedOptions: KeyframeAnimationOptions =
            typeof options === "number" ? { duration: options } : options ?? {};

        recordedAnimations.push({
            element: this,
            keyframes: Array.isArray(keyframes) ? keyframes : [],
            options: normalizedOptions,
            animation: anim,
            cancel,
            listeners,
            triggerFinish: () => {
                playState = "finished";
                const cbs = listeners.get("finish");
                if (cbs) {
                    for (const cb of [...cbs]) {
                        cb();
                    }
                }
                if (typeof anim.onfinish === "function") {
                    anim.onfinish.call(anim, {} as AnimationPlaybackEvent);
                }
            }
        });

        return anim;
    };
}

function RippleHost(props: {
    width?: number;
    height?: number;
    onClickSpy?: () => void;
    onClearSpy?: (key: React.Key) => void;
}) {
    const { width = 120, height = 40, onClickSpy, onClearSpy } = props;
    const {
        ripples,
        onPointerDown,
        onPointerUp,
        onPointerCancel,
        onPointerLeave,
        onBlur,
        onClick,
        onClear,
        currentRipple,
        isDisabled
    } = useRipple();

    return (
        <button
            type="button"
            aria-label="Ripple host"
            disabled={isDisabled}
            onBlur={onBlur}
            onClick={(event) => {
                onClick(event);
                onClickSpy?.();
            }}
            onPointerCancel={onPointerCancel}
            onPointerDown={onPointerDown}
            onPointerLeave={onPointerLeave}
            onPointerUp={onPointerUp}
            style={{ position: "relative", width, height }}
        >
            Host
            <Ripple
                ripples={isDisabled ? [] : ripples}
                currentRipple={currentRipple}
                onClear={(key) => {
                    onClearSpy?.(key);
                    onClear(key);
                }}
            />
        </button>
    );
}

describe("Ripple", () => {
    beforeEach(() => {
        recordedAnimations.length = 0;
        installAnimateMock();
    });

    afterEach(() => {
        Element.prototype.animate = originalAnimate;
        window.getComputedStyle = originalGetComputedStyle;
        vi.useRealTimers();
    });

    it("marks ripple nodes as decorative and non-focusable", () => {
        const onClear = vi.fn();

        render(
            <div style={{ position: "relative" }}>
                <Ripple
                    ripples={[{ key: "ripple-1", x: 10, y: 10, size: 120 }]}
                    currentRipple={null}
                    onClear={onClear}
                />
            </div>
        );

        const ripple = document.querySelector('[data-part="ripple"]');

        expect(ripple).toBeTruthy();
        expect(ripple).toHaveAttribute("aria-hidden", "true");
        expect(ripple).toHaveAttribute("data-phase", "releasing");
        expect(ripple).not.toHaveAttribute("role");
        expect(ripple).not.toHaveAttribute("aria-label");
        expect(ripple).not.toHaveAttribute("aria-live");
        expect(ripple).not.toHaveAttribute("tabindex");
        expect(ripple).toHaveStyle({ pointerEvents: "none" });
    });

    it("keeps the host control keyboard operable without relying on ripple", async () => {
        const user = userEvent.setup();
        const onActivate = vi.fn();

        render(<RippleHost onClickSpy={onActivate} />);

        const button = screen.getByRole("button", { name: "Ripple host" });
        button.focus();
        await user.keyboard("{Enter}");

        expect(onActivate).toHaveBeenCalled();
        expect(button).toHaveAccessibleName("Ripple host");
    });

    it("does not steal accessible naming from the host", () => {
        render(<RippleHost />);

        expect(screen.getByRole("button", { name: "Ripple host" })).toBeInTheDocument();
        expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });

    it("renders no interactive ripple role when ripples are present", () => {
        const onClear = vi.fn();

        render(
            <Ripple
                ripples={[
                    { key: "a", x: 0, y: 0, size: 80 },
                    { key: "b", x: 5, y: 5, size: 120 }
                ]}
                currentRipple="b"
                onClear={onClear}
            />
        );

        const nodes = document.querySelectorAll('[data-part="ripple"]');
        expect(nodes).toHaveLength(2);
        expect(nodes[0]).toHaveAttribute("data-phase", "releasing");
        expect(nodes[1]).toHaveAttribute("data-phase", "holding");
        expect(screen.queryByRole("img")).not.toBeInTheDocument();
        expect(screen.queryByRole("presentation")).not.toBeInTheDocument();
    });

    it("starts a very slow, smooth hold animation on pointerdown and never clears while held", () => {
        const onClear = vi.fn();

        render(
            <Ripple
                ripples={[{ key: "ripple-held", x: 10, y: 10, size: 160 }]}
                currentRipple="ripple-held"
                onClear={onClear}
            />
        );

        expect(recordedAnimations).toHaveLength(2);
        const [scaleAnim, opacityAnim] = recordedAnimations;

        expect(scaleAnim.keyframes).toEqual([
            { transform: `scale(${RIPPLE_INITIAL_SCALE})` },
            { transform: `scale(${RIPPLE_TARGET_SCALE})` }
        ]);
        expect(scaleAnim.options.duration).toBe(getRippleHoldDuration(160));
        expect(scaleAnim.options.duration).toBeGreaterThanOrEqual(RIPPLE_HOLD_MIN_MS);
        expect(scaleAnim.options.duration).toBeLessThanOrEqual(RIPPLE_HOLD_MAX_MS);
        expect(scaleAnim.options.easing).toBe(RIPPLE_HOLD_EASING);
        expect(scaleAnim.options.fill).toBe("forwards");

        expect(opacityAnim.keyframes[0]).toMatchObject({ opacity: RIPPLE_INITIAL_OPACITY });
        expect(opacityAnim.keyframes[1]).toMatchObject({ opacity: RIPPLE_PEAK_OPACITY });
        expect(opacityAnim.keyframes.at(-1)?.opacity).toBeGreaterThan(0);

        act(() => {
            scaleAnim.triggerFinish();
            opacityAnim.triggerFinish();
        });
        expect(onClear).not.toHaveBeenCalled();
    });

    it("transitions seamlessly from exact live scale and opacity on release without jumping", () => {
        const onClear = vi.fn();
        const ripple = { key: "ripple-seam", x: 0, y: 0, size: 200 };

        const { rerender } = render(
            <Ripple
                ripples={[ripple]}
                currentRipple="ripple-seam"
                onClear={onClear}
            />
        );

        const [holdScale, holdOpacity] = recordedAnimations;
        const targetElement = holdScale.element;

        // Simulate browser reporting mid-flight compositor matrix & opacity.
        window.getComputedStyle = vi.fn((el: Element) => {
            const base = originalGetComputedStyle(el);
            if (el === targetElement) {
                return {
                    ...base,
                    transform: "matrix(0.42, 0, 0, 0.42, 0, 0)",
                    opacity: "0.22"
                } as CSSStyleDeclaration;
            }
            return base;
        });

        rerender(
            <Ripple
                ripples={[ripple]}
                currentRipple={null}
                onClear={onClear}
            />
        );

        expect(holdScale.cancel).toHaveBeenCalledTimes(1);
        expect(holdOpacity.cancel).toHaveBeenCalledTimes(1);

        expect(recordedAnimations).toHaveLength(4);
        const releaseScale = recordedAnimations[2];
        const releaseOpacity = recordedAnimations[3];

        // Must continue from the exact live scale (0.42) and opacity (0.22), never reset.
        expect(releaseScale.keyframes).toEqual([
            { transform: "scale(0.42)" },
            { transform: `scale(${RIPPLE_TARGET_SCALE})` }
        ]);
        expect(releaseScale.options.easing).toBe(RIPPLE_RELEASE_EASING);

        const expectedTimings = getRippleReleaseTimings(200, 0.42);
        expect(releaseScale.options.duration).toBe(expectedTimings.expandDuration);
        expect(releaseOpacity.options.duration).toBe(expectedTimings.fadeDuration);
        expect(releaseOpacity.keyframes[0]).toMatchObject({ opacity: 0.22 });
        expect(releaseOpacity.keyframes.at(-1)).toMatchObject({ opacity: 0 });

        // Fast completion clears only once the opacity fade finishes.
        expect(onClear).not.toHaveBeenCalled();
        act(() => {
            releaseScale.triggerFinish();
        });
        expect(onClear).not.toHaveBeenCalled();

        act(() => {
            releaseOpacity.triggerFinish();
        });
        expect(onClear).toHaveBeenCalledTimes(1);
        expect(onClear).toHaveBeenCalledWith("ripple-seam");
    });

    it("handles quick tap mounted already released with bloom, fast fill, fade, and cleanup", () => {
        const onClear = vi.fn();

        render(
            <Ripple
                ripples={[{ key: "ripple-tap", x: 0, y: 0, size: 140 }]}
                currentRipple={null}
                onClear={onClear}
            />
        );

        expect(recordedAnimations).toHaveLength(2);
        const [scaleAnim, opacityAnim] = recordedAnimations;

        expect(scaleAnim.keyframes).toEqual([
            { transform: `scale(${RIPPLE_INITIAL_SCALE})` },
            { transform: `scale(${RIPPLE_TARGET_SCALE})` }
        ]);
        expect(opacityAnim.keyframes[0]).toMatchObject({ opacity: RIPPLE_INITIAL_OPACITY });
        expect(opacityAnim.keyframes[1]).toMatchObject({ opacity: RIPPLE_PEAK_OPACITY });
        expect(opacityAnim.keyframes.at(-1)).toMatchObject({ opacity: 0 });

        act(() => {
            opacityAnim.triggerFinish();
        });
        expect(onClear).toHaveBeenCalledTimes(1);
        expect(onClear).toHaveBeenCalledWith("ripple-tap");
    });

    it("handles long hold already at full scale with immediate smooth fade", () => {
        const onClear = vi.fn();
        const ripple = { key: "ripple-long", x: 0, y: 0, size: 160 };

        const { rerender } = render(
            <Ripple
                ripples={[ripple]}
                currentRipple="ripple-long"
                onClear={onClear}
            />
        );

        const targetElement = recordedAnimations[0].element;
        window.getComputedStyle = vi.fn((el: Element) => {
            const base = originalGetComputedStyle(el);
            if (el === targetElement) {
                return {
                    ...base,
                    transform: "matrix(1, 0, 0, 1, 0, 0)",
                    opacity: "0.2"
                } as CSSStyleDeclaration;
            }
            return base;
        });

        rerender(
            <Ripple
                ripples={[ripple]}
                currentRipple={null}
                onClear={onClear}
            />
        );

        const releaseScale = recordedAnimations[2];
        const releaseOpacity = recordedAnimations[3];

        expect(releaseScale.keyframes[0]).toEqual({ transform: "scale(1)" });
        expect(releaseOpacity.options.duration).toBe(220);
        expect(releaseOpacity.keyframes[0]).toMatchObject({ opacity: 0.2 });
        expect(releaseOpacity.keyframes.at(-1)).toMatchObject({ opacity: 0 });
    });

    it("cancels active animations on unmount and never calls onClear afterwards", () => {
        const onClear = vi.fn();

        const { unmount } = render(
            <Ripple
                ripples={[{ key: "ripple-unmount", x: 0, y: 0, size: 120 }]}
                currentRipple={null}
                onClear={onClear}
            />
        );

        const [scaleAnim, opacityAnim] = recordedAnimations;
        unmount();

        expect(scaleAnim.cancel).toHaveBeenCalledTimes(1);
        expect(opacityAnim.cancel).toHaveBeenCalledTimes(1);

        act(() => {
            opacityAnim.triggerFinish();
        });
        expect(onClear).not.toHaveBeenCalled();
    });

    it("falls back to timer cleanup when element.animate is unavailable", () => {
        vi.useFakeTimers();
        const onClear = vi.fn();
        // @ts-expect-error simulating environment without WAAPI
        Element.prototype.animate = undefined;

        render(
            <Ripple
                ripples={[{ key: "ripple-fallback", x: 0, y: 0, size: 120 }]}
                currentRipple={null}
                onClear={onClear}
            />
        );

        expect(onClear).not.toHaveBeenCalled();
        const { fadeDuration } = getRippleReleaseTimings(120, RIPPLE_INITIAL_SCALE);

        act(() => {
            vi.advanceTimersByTime(fadeDuration);
        });
        expect(onClear).toHaveBeenCalledTimes(1);
        expect(onClear).toHaveBeenCalledWith("ripple-fallback");
    });

    it("ignores non-primary mouse buttons and clears any held ripple", () => {
        render(<RippleHost />);
        const button = screen.getByRole("button", { name: "Ripple host" });

        fireEvent.pointerDown(button, { button: 0, clientX: 20, clientY: 20 });
        expect(document.querySelectorAll('[data-part="ripple"]')).toHaveLength(1);
        expect(document.querySelector('[data-part="ripple"]')).toHaveAttribute(
            "data-phase",
            "holding"
        );

        fireEvent.pointerDown(button, { button: 2, clientX: 20, clientY: 20 });
        expect(document.querySelectorAll('[data-part="ripple"]')).toHaveLength(1);
        expect(document.querySelector('[data-part="ripple"]')).toHaveAttribute(
            "data-phase",
            "releasing"
        );
    });

    it("tracks pointerId for multi-touch so another pointer release does not end the active ripple", () => {
        render(<RippleHost />);
        const button = screen.getByRole("button", { name: "Ripple host" });

        const firePointer = (type: string, pointerId: number) => {
            const event = new MouseEvent(type, {
                bubbles: true,
                cancelable: true,
                button: 0,
                clientX: 20,
                clientY: 20
            });
            Object.defineProperty(event, "pointerId", { value: pointerId });
            button.dispatchEvent(event);
        };

        act(() => {
            firePointer("pointerdown", 1);
            firePointer("pointerdown", 2);
        });

        let nodes = document.querySelectorAll('[data-part="ripple"]');
        expect(nodes).toHaveLength(2);
        expect(nodes[0]).toHaveAttribute("data-phase", "releasing");
        expect(nodes[1]).toHaveAttribute("data-phase", "holding");

        // Pointer 1 lifting must NOT release pointer 2's active ripple.
        act(() => {
            firePointer("pointerup", 1);
        });
        nodes = document.querySelectorAll('[data-part="ripple"]');
        expect(nodes[1]).toHaveAttribute("data-phase", "holding");

        // Pointer 2 lifting DOES release pointer 2's active ripple.
        act(() => {
            firePointer("pointerup", 2);
        });
        nodes = document.querySelectorAll('[data-part="ripple"]');
        expect(nodes[1]).toHaveAttribute("data-phase", "releasing");
    });

    it("caps concurrent ripples on rapid repeated clicks", () => {
        render(<RippleHost />);
        const button = screen.getByRole("button", { name: "Ripple host" });

        for (let i = 0; i < 6; i += 1) {
            fireEvent.pointerDown(button, { button: 0, clientX: 10 + i * 5, clientY: 15 });
            fireEvent.pointerUp(button);
        }

        expect(document.querySelectorAll('[data-part="ripple"]')).toHaveLength(4);
    });

    it("computes exact farthest-corner diameter including off-center and scaled elements", () => {
        const mockButton = document.createElement("button");
        Object.defineProperty(mockButton, "clientWidth", { value: 200 });
        Object.defineProperty(mockButton, "clientHeight", { value: 40 });
        // Simulate a CSS scale(0.95) press transform.
        mockButton.getBoundingClientRect = () =>
            ({
                left: 10,
                top: 20,
                width: 190,
                height: 38,
                right: 200,
                bottom: 58,
                x: 10,
                y: 20,
                toJSON: () => ({})
            }) as DOMRect;

        // Click at left edge (x = 10 -> localX = 0, y = 20 -> localY = 0)
        const edgeMetrics = getRippleMetrics(mockButton, 10, 20, false);
        const cornerRadius = Math.hypot(200, 40) * 1.04;
        expect(edgeMetrics.size).toBe(Math.ceil(cornerRadius * 2));
        expect(edgeMetrics.x).toBeCloseTo(0 - edgeMetrics.size / 2);
        expect(edgeMetrics.y).toBeCloseTo(0 - edgeMetrics.size / 2);

        // Keyboard click centers on the element and needs only half-width distance.
        const kbMetrics = getRippleMetrics(mockButton, 0, 0, true);
        const centerRadius = Math.hypot(100, 20) * 1.04;
        expect(kbMetrics.size).toBe(Math.ceil(centerRadius * 2));
        expect(kbMetrics.x).toBeCloseTo(100 - kbMetrics.size / 2);
        expect(kbMetrics.y).toBeCloseTo(20 - kbMetrics.size / 2);
        expect(kbMetrics.size).toBeLessThan(edgeMetrics.size);
    });

    it("parses uniform scale from matrix, matrix3d, and scale transform strings", () => {
        expect(parseTransformScale("matrix(0.5, 0, 0, 0.5, 0, 0)")).toBeCloseTo(0.5);
        expect(parseTransformScale("matrix3d(0.75, 0, 0, 0, 0, 0.75, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1)")).toBeCloseTo(0.75);
        expect(parseTransformScale("scale(0.32)")).toBeCloseTo(0.32);
        expect(parseTransformScale("none")).toBeNull();
        expect(parseTransformScale("")).toBeNull();
    });

    it("suppresses ripples when DreamyProvider reduceMotion is true", () => {
        const onClear = vi.fn();

        renderReduced(
            <Ripple
                ripples={[{ key: "ripple-reduced", x: 0, y: 0, size: 120 }]}
                currentRipple="ripple-reduced"
                onClear={onClear}
            />
        );

        expect(document.querySelector('[data-part="ripple"]')).toBeNull();
        expect(recordedAnimations).toHaveLength(0);
    });

    it("suppresses ripples when OS prefers-reduced-motion matches", () => {
        const originalMatchMedia = window.matchMedia;
        window.matchMedia = vi.fn((query: string) => ({
            matches: query === "(prefers-reduced-motion: reduce)",
            media: query,
            onchange: null,
            addListener: vi.fn(),
            removeListener: vi.fn(),
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
            dispatchEvent: vi.fn(() => false)
        }));

        try {
            render(<RippleHost />);
            const button = screen.getByRole("button", { name: "Ripple host" });
            fireEvent.pointerDown(button, { button: 0, clientX: 20, clientY: 20 });

            expect(document.querySelector('[data-part="ripple"]')).toBeNull();
            expect(recordedAnimations).toHaveLength(0);
        } finally {
            window.matchMedia = originalMatchMedia;
        }
    });
});
