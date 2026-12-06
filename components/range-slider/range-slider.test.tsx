import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import * as Field from "../field";
import { render } from "../test/render";
import * as RangeSlider from "./index";

describe("RangeSlider", () => {
    it("exposes two distinctly named slider thumbs with aria value attributes", () => {
        render(
            <RangeSlider.Root
                aria-label={["Minimum price", "Maximum price"]}
                defaultValue={[20, 80]}
                max={100}
                min={0}
            >
                <RangeSlider.Track>
                    <RangeSlider.FilledTrack />
                </RangeSlider.Track>
                <RangeSlider.Thumb index={0} />
                <RangeSlider.Thumb index={1} />
            </RangeSlider.Root>
        );

        const minThumb = screen.getByRole("slider", { name: "Minimum price" });
        const maxThumb = screen.getByRole("slider", { name: "Maximum price" });

        expect(minThumb).toHaveValue("20");
        expect(minThumb).toHaveAttribute("min", "0");
        expect(minThumb).toHaveAttribute("max", "80");
        expect(minThumb).toHaveAttribute("aria-orientation", "horizontal");

        expect(maxThumb).toHaveValue("80");
        expect(maxThumb).toHaveAttribute("min", "20");
        expect(maxThumb).toHaveAttribute("max", "100");
    });

    it("keeps distinct thumb names when composed inside Field", () => {
        render(
            <Field.Root>
                <Field.Label>Price range</Field.Label>
                <RangeSlider.Root
                    aria-label={["Minimum price", "Maximum price"]}
                    defaultValue={[20, 80]}
                >
                    <RangeSlider.Track>
                        <RangeSlider.FilledTrack />
                    </RangeSlider.Track>
                    <RangeSlider.Thumb index={0} />
                    <RangeSlider.Thumb index={1} />
                </RangeSlider.Root>
            </Field.Root>
        );

        // Group label from Field must not erase per-thumb names (APG multi-thumb)
        expect(screen.getByRole("slider", { name: "Minimum price" })).toBeInTheDocument();
        expect(screen.getByRole("slider", { name: "Maximum price" })).toBeInTheDocument();
    });

    it("supports vertical orientation on both thumbs", () => {
        render(
            <RangeSlider.Root
                aria-label={["Min", "Max"]}
                defaultValue={[10, 90]}
                orientation="vertical"
            >
                <RangeSlider.Track>
                    <RangeSlider.FilledTrack />
                </RangeSlider.Track>
                <RangeSlider.Thumb index={0} />
                <RangeSlider.Thumb index={1} />
            </RangeSlider.Root>
        );

        for (const thumb of screen.getAllByRole("slider")) {
            expect(thumb).toHaveAttribute("aria-orientation", "vertical");
        }
    });

    it("tabs between thumbs and adjusts the focused thumb with arrows", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <RangeSlider.Root
                aria-label={["Minimum", "Maximum"]}
                defaultValue={[30, 70]}
                max={100}
                min={0}
                onValueChange={onValueChange}
                step={1}
            >
                <RangeSlider.Track>
                    <RangeSlider.FilledTrack />
                </RangeSlider.Track>
                <RangeSlider.Thumb index={0} />
                <RangeSlider.Thumb index={1} />
            </RangeSlider.Root>
        );

        const minThumb = screen.getByRole("slider", { name: "Minimum" });
        const maxThumb = screen.getByRole("slider", { name: "Maximum" });

        minThumb.focus();
        await user.keyboard("{ArrowRight}");
        expect(minThumb).toHaveValue("31");
        expect(onValueChange.mock.calls.at(-1)?.[0]).toEqual([31, 70]);

        await user.tab();
        expect(maxThumb).toHaveFocus();

        await user.keyboard("{ArrowLeft}");
        expect(maxThumb).toHaveValue("69");
    });

    it("does not change values when disabled", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <RangeSlider.Root
                aria-label={["Minimum", "Maximum"]}
                defaultValue={[25, 75]}
                disabled
                onValueChange={onValueChange}
            >
                <RangeSlider.Track>
                    <RangeSlider.FilledTrack />
                </RangeSlider.Track>
                <RangeSlider.Thumb index={0} />
                <RangeSlider.Thumb index={1} />
            </RangeSlider.Root>
        );

        const minThumb = screen.getByRole("slider", { name: "Minimum" });

        expect(minThumb).toBeDisabled();
        minThumb.focus();
        await user.keyboard("{ArrowRight}");
        expect(onValueChange).not.toHaveBeenCalled();
        expect(minThumb).toHaveValue("25");
    });

    it("reflects read-only and invalid state on thumbs", () => {
        render(
            <RangeSlider.Root
                aria-label={["Minimum price", "Maximum price"]}
                defaultValue={[20, 80]}
                isInvalid
                readOnly
            >
                <RangeSlider.Track>
                    <RangeSlider.FilledTrack />
                </RangeSlider.Track>
                <RangeSlider.Thumb index={0} />
                <RangeSlider.Thumb index={1} />
            </RangeSlider.Root>
        );

        for (const thumb of screen.getAllByRole("slider")) {
            expect(thumb).toHaveAttribute("aria-readonly", "true");
            expect(thumb.closest('[data-slot="slider-thumb"]')).toHaveAttribute("data-invalid");
        }
    });

    it("supports three or more thumbs with distinct names and values", async () => {
        const user = userEvent.setup();

        render(
            <RangeSlider.Root
                aria-label={["Low", "Medium", "High"]}
                defaultValue={[10, 20, 70]}
                step={10}
            >
                <RangeSlider.Value />
                <RangeSlider.Track>
                    <RangeSlider.FilledTrack />
                    <RangeSlider.Thumb index={0} />
                    <RangeSlider.Thumb index={1} />
                    <RangeSlider.Thumb index={2} />
                </RangeSlider.Track>
            </RangeSlider.Root>
        );

        const low = screen.getByRole("slider", { name: "Low" });
        const medium = screen.getByRole("slider", { name: "Medium" });
        const high = screen.getByRole("slider", { name: "High" });

        expect(low).toHaveValue("10");
        expect(medium).toHaveValue("20");
        expect(high).toHaveValue("70");

        medium.focus();
        await user.keyboard("{ArrowRight}");
        expect(medium).toHaveValue("30");
    });

    it("enforces minStepsBetweenThumbs", async () => {
        const user = userEvent.setup();

        render(
            <RangeSlider.Root
                aria-label={["Start", "End"]}
                defaultValue={[20, 40]}
                minStepsBetweenThumbs={2}
                step={10}
            >
                <RangeSlider.Track>
                    <RangeSlider.FilledTrack />
                    <RangeSlider.Thumb index={0} />
                    <RangeSlider.Thumb index={1} />
                </RangeSlider.Track>
            </RangeSlider.Root>
        );

        const start = screen.getByRole("slider", { name: "Start" });
        start.focus();
        await user.keyboard("{ArrowRight}");
        expect(start).toHaveValue("20");
    });

    it("renders RangeSlider.Value with format and locale", () => {
        render(
            <RangeSlider.Root
                aria-label={["Min price", "Max price"]}
                defaultValue={[25, 50]}
                format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
                locale="en-US"
            >
                <RangeSlider.Value />
                <RangeSlider.Track>
                    <RangeSlider.FilledTrack />
                    <RangeSlider.Thumb index={0} />
                    <RangeSlider.Thumb index={1} />
                </RangeSlider.Track>
            </RangeSlider.Root>
        );

        const output = document.querySelector('[data-slot="slider-value"]');
        expect(output?.textContent).toContain("$25");
        expect(output?.textContent).toContain("$50");
    });

    it("calls onValueCommit and supports createSliderController", async () => {
        const user = userEvent.setup();
        const onValueCommit = vi.fn();
        const controller = RangeSlider.createSliderController<[number, number]>();

        render(
            <RangeSlider.Root
                aria-label={["Min", "Max"]}
                controller={controller}
                defaultValue={[20, 80]}
                onValueCommit={onValueCommit}
            >
                <RangeSlider.Track>
                    <RangeSlider.FilledTrack />
                    <RangeSlider.Thumb index={0} />
                    <RangeSlider.Thumb index={1} />
                </RangeSlider.Track>
            </RangeSlider.Root>
        );

        expect(controller.getValue()).toEqual([20, 80]);
        expect(controller.setValue([30, 70])).toBe(true);
        expect(controller.getValue()).toEqual([30, 70]);

        const minThumb = screen.getByRole("slider", { name: "Min" });
        minThumb.focus();
        await user.keyboard("{ArrowRight}");
        expect(onValueCommit).toHaveBeenCalledTimes(1);
        expect(onValueCommit.mock.calls[0]?.[0]).toEqual([31, 70]);
    });

    it("submits range value as start/end in a form", async () => {
        render(
            <form data-testid="range-form">
                <RangeSlider.Root
                    aria-label={["Min price", "Max price"]}
                    defaultValue={[200, 800]}
                    max={1000}
                    name="price"
                    step={10}
                >
                    <RangeSlider.Track>
                        <RangeSlider.FilledTrack />
                        <RangeSlider.Thumb index={0} />
                        <RangeSlider.Thumb index={1} />
                    </RangeSlider.Track>
                </RangeSlider.Root>
            </form>
        );

        const form = screen.getByTestId("range-form") as HTMLFormElement;
        expect(new FormData(form).get("price")).toBe("200/800");

        const minThumb = screen.getByRole("slider", { name: "Min price" });
        fireEvent.keyDown(minThumb, { key: "ArrowRight" });
        fireEvent.keyUp(minThumb, { key: "ArrowRight" });
        expect(new FormData(form).get("price")).toBe("210/800");

        act(() => {
            form.reset();
        });
        await waitFor(() => {
            expect(new FormData(form).get("price")).toBe("200/800");
        });
    });

    it("renders thumbs inside slider track so 0%-100% stays within track bounds", () => {
        const { container } = render(
            <RangeSlider.Root
                aria-label={["Minimum", "Maximum"]}
                defaultValue={[20, 80]}
            >
                <RangeSlider.Track>
                    <RangeSlider.FilledTrack />
                    <RangeSlider.Thumb index={0} />
                    <RangeSlider.Thumb index={1} />
                </RangeSlider.Track>
            </RangeSlider.Root>
        );

        const track = container.querySelector('[data-slot="slider-track"]');
        const thumbs = container.querySelectorAll('[data-slot="slider-thumb"]');
        expect(track).toBeTruthy();
        expect(thumbs).toHaveLength(2);
        expect(track?.contains(thumbs[0])).toBe(true);
        expect(track?.contains(thumbs[1])).toBe(true);
    });

    it("reaches 0% and 100% when grabbing either thumb off-center", async () => {
        const originalSetPointerCapture = Element.prototype.setPointerCapture;
        const originalReleasePointerCapture = Element.prototype.releasePointerCapture;
        const originalHasPointerCapture = Element.prototype.hasPointerCapture;
        Element.prototype.setPointerCapture = () => {};
        Element.prototype.releasePointerCapture = () => {};
        Element.prototype.hasPointerCapture = () => false;

        try {
            const onValueChange = vi.fn();
            const { container } = render(
                <RangeSlider.Root
                    aria-label={["Minimum", "Maximum"]}
                    defaultValue={[20, 80]}
                    onValueChange={onValueChange}
                >
                    <RangeSlider.Track>
                        <RangeSlider.FilledTrack />
                        <RangeSlider.Thumb index={0} />
                        <RangeSlider.Thumb index={1} />
                    </RangeSlider.Track>
                </RangeSlider.Root>
            );

            const control = container.querySelector('[data-slot="slider-control"]') as HTMLElement;
            const track = container.querySelector('[data-slot="slider-track"]') as HTMLElement;
            const thumbs = container.querySelectorAll('[data-slot="slider-thumb"]');
            const minThumbEl = thumbs[0] as HTMLElement;
            const maxThumbEl = thumbs[1] as HTMLElement;
            const minInput = screen.getByRole("slider", { name: "Minimum" }) as HTMLInputElement;
            const maxInput = screen.getByRole("slider", { name: "Maximum" }) as HTMLInputElement;

            // track 11..309 (width 298); 20% -> center 70.6; 80% -> center 249.4
            control.getBoundingClientRect = () =>
                ({ left: 0, right: 320, width: 320, top: 0, bottom: 16, height: 16, x: 0, y: 0, toJSON: () => ({}) }) as DOMRect;
            track.getBoundingClientRect = () =>
                ({ left: 11, right: 309, width: 298, top: 0, bottom: 16, height: 16, x: 11, y: 0, toJSON: () => ({}) }) as DOMRect;
            minThumbEl.getBoundingClientRect = () =>
                ({ left: 59.6, right: 81.6, width: 22, top: -3, bottom: 19, height: 22, x: 59.6, y: -3, toJSON: () => ({}) }) as DOMRect;
            maxThumbEl.getBoundingClientRect = () =>
                ({ left: 238.4, right: 260.4, width: 22, top: -3, bottom: 19, height: 22, x: 238.4, y: -3, toJSON: () => ({}) }) as DOMRect;

            const dispatchPointer = (
                target: EventTarget,
                type: string,
                clientX: number,
                pointerId: number
            ) => {
                const ev = new MouseEvent(type, {
                    bubbles: true,
                    cancelable: true,
                    clientX,
                    clientY: 8,
                    button: 0,
                    buttons: type === "pointerup" ? 0 : 1
                });
                Object.defineProperty(ev, "pointerId", { value: pointerId });
                Object.defineProperty(ev, "isPrimary", { value: true });
                Object.defineProperty(ev, "pointerType", { value: "mouse" });
                act(() => {
                    target.dispatchEvent(ev);
                });
            };

            // Grab left edge of min thumb (-9px from 70.6 = 61.6) and drag to left edge (2) -> 0
            dispatchPointer(minThumbEl, "pointerdown", 61.6, 1);
            expect(minInput).toHaveValue("20");
            expect(onValueChange).not.toHaveBeenCalled();

            dispatchPointer(control, "pointermove", 2, 1);
            await waitFor(() => {
                expect(minInput).toHaveValue("0");
            });
            dispatchPointer(window, "pointerup", 2, 1);

            onValueChange.mockClear();

            // Grab right edge of max thumb (+9px from 249.4 = 258.4) and drag to right edge (318) -> 100
            dispatchPointer(maxThumbEl, "pointerdown", 258.4, 2);
            expect(maxInput).toHaveValue("80");
            expect(onValueChange).not.toHaveBeenCalled();

            dispatchPointer(control, "pointermove", 318, 2);
            await waitFor(() => {
                expect(maxInput).toHaveValue("100");
            });
            dispatchPointer(window, "pointerup", 318, 2);
        } finally {
            Element.prototype.setPointerCapture = originalSetPointerCapture;
            Element.prototype.releasePointerCapture = originalReleasePointerCapture;
            Element.prototype.hasPointerCapture = originalHasPointerCapture;
        }
    });
});
