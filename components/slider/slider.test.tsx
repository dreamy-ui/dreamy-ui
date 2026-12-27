import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import * as Field from "../field";
import { render } from "../test/render";
import * as Slider from "./index";

describe("Slider", () => {
    it("exposes a named slider thumb with aria value attributes inside Field", () => {
        render(
            <Field.Root>
                <Field.Label>Volume</Field.Label>
                <Slider.Root
                    defaultValue={40}
                    max={100}
                    min={0}
                >
                    <Slider.Track>
                        <Slider.FilledTrack />
                        <Slider.Thumb />
                    </Slider.Track>
                </Slider.Root>
                <Field.Hint>0–100</Field.Hint>
            </Field.Root>
        );

        const thumb = screen.getByRole("slider", { name: "Volume" });

        expect(thumb).toHaveValue("40");
        expect(thumb).toHaveAttribute("min", "0");
        expect(thumb).toHaveAttribute("max", "100");
        expect(thumb).toHaveAttribute("aria-orientation", "horizontal");
    });

    it("supports vertical orientation", () => {
        render(
            <Slider.Root
                aria-label="Height"
                defaultValue={25}
                orientation="vertical"
            >
                <Slider.Track>
                    <Slider.FilledTrack />
                    <Slider.Thumb />
                </Slider.Track>
            </Slider.Root>
        );

        expect(screen.getByRole("slider", { name: "Height" })).toHaveAttribute(
            "aria-orientation",
            "vertical"
        );
    });

    it("adjusts value with arrow keys, Home, and End", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <Slider.Root
                aria-label="Volume"
                defaultValue={50}
                max={100}
                min={0}
                onValueChange={onValueChange}
                step={1}
            >
                <Slider.Track>
                    <Slider.FilledTrack />
                    <Slider.Thumb />
                </Slider.Track>
            </Slider.Root>
        );

        const thumb = screen.getByRole("slider", { name: "Volume" });
        thumb.focus();

        await user.keyboard("{ArrowRight}");
        expect(thumb).toHaveValue("51");
        expect(onValueChange.mock.calls.at(-1)?.[0]).toBe(51);

        await user.keyboard("{ArrowLeft}");
        expect(thumb).toHaveValue("50");

        await user.keyboard("{Home}");
        expect(thumb).toHaveValue("0");

        await user.keyboard("{End}");
        expect(thumb).toHaveValue("100");
    });

    it("does not change value when disabled", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <Slider.Root
                aria-label="Volume"
                defaultValue={30}
                disabled
                onValueChange={onValueChange}
            >
                <Slider.Track>
                    <Slider.FilledTrack />
                    <Slider.Thumb />
                </Slider.Track>
            </Slider.Root>
        );

        const thumb = screen.getByRole("slider", { name: "Volume" });

        expect(thumb).toBeDisabled();
        thumb.focus();
        await user.keyboard("{ArrowRight}");
        expect(onValueChange).not.toHaveBeenCalled();
        expect(thumb).toHaveValue("30");
    });

    it("reflects read-only and invalid states", () => {
        render(
            <Field.Root invalid>
                <Field.Label>Volume</Field.Label>
                <Slider.Root
                    defaultValue={10}
                    invalid
                    readOnly
                >
                    <Slider.Track>
                        <Slider.FilledTrack />
                        <Slider.Thumb />
                    </Slider.Track>
                </Slider.Root>
                <Field.Error>Pick a louder volume.</Field.Error>
            </Field.Root>
        );

        const thumb = screen.getByRole("slider", { name: "Volume" });

        expect(thumb).toHaveAttribute("aria-readonly", "true");
        expect(thumb.closest('[data-slot="slider-thumb"]')).toHaveAttribute("data-invalid");
        expect(screen.getByText("Pick a louder volume.")).toBeVisible();
    });

    it("renders formatted Slider.Value with format and locale", () => {
        render(
            <Slider.Root
                aria-label="Budget"
                defaultValue={40}
                format={{ style: "currency", currency: "EUR" }}
                locale="de-DE"
            >
                <Slider.Value />
                <Slider.Track>
                    <Slider.FilledTrack />
                    <Slider.Thumb />
                </Slider.Track>
            </Slider.Root>
        );

        const output = document.querySelector('[data-slot="slider-value"]');
        expect(output).not.toBeNull();
        expect(output?.textContent).toContain("40,00");
        expect(output?.textContent).toContain("€");
    });

    it("supports largeStep with PageUp and Shift+ArrowRight", async () => {
        const user = userEvent.setup();

        render(
            <Slider.Root
                aria-label="Zoom"
                defaultValue={100}
                largeStep={25}
                max={400}
                min={25}
                step={5}
            >
                <Slider.Track>
                    <Slider.FilledTrack />
                    <Slider.Thumb />
                </Slider.Track>
            </Slider.Root>
        );

        const thumb = screen.getByRole("slider", { name: "Zoom" });
        thumb.focus();

        await user.keyboard("{PageUp}");
        expect(thumb).toHaveValue("125");

        await user.keyboard("{Shift>}{ArrowRight}{/Shift}");
        expect(thumb).toHaveValue("150");
    });

    it("calls onValueCommit when keyboard interaction ends", async () => {
        const user = userEvent.setup();
        const onValueCommit = vi.fn();

        render(
            <Slider.Root
                aria-label="Brightness"
                defaultValue={50}
                onValueCommit={onValueCommit}
            >
                <Slider.Track>
                    <Slider.FilledTrack />
                    <Slider.Thumb />
                </Slider.Track>
            </Slider.Root>
        );

        const thumb = screen.getByRole("slider", { name: "Brightness" });
        thumb.focus();

        await user.keyboard("{ArrowRight}");
        expect(onValueCommit).toHaveBeenCalledTimes(1);
        expect(onValueCommit.mock.calls[0]?.[0]).toBe(51);
        expect(onValueCommit.mock.calls[0]?.[1]?.reason).toBe("step-key");
    });

    it("supports imperative control via createSliderController", () => {
        const controller = Slider.createSliderController<number>();

        render(
            <Slider.Root
                aria-label="Volume"
                controller={controller}
                defaultValue={40}
            >
                <Slider.Track>
                    <Slider.FilledTrack />
                    <Slider.Thumb />
                </Slider.Track>
            </Slider.Root>
        );

        expect(controller.getValue()).toBe(40);
        expect(controller.setValue(75)).toBe(true);
        expect(controller.getValue()).toBe(75);
        expect(screen.getByRole("slider", { name: "Volume" })).toHaveValue("75");

        controller.focus();
        expect(screen.getByRole("slider", { name: "Volume" })).toHaveFocus();
    });

    it("participates in form submission and reset", async () => {
        const { container } = render(
            <form data-testid="slider-form">
                <Slider.Root
                    aria-label="Rating"
                    defaultValue={3}
                    max={5}
                    min={1}
                    name="rating"
                >
                    <Slider.Track>
                        <Slider.FilledTrack />
                        <Slider.Thumb />
                    </Slider.Track>
                </Slider.Root>
            </form>
        );

        const form = screen.getByTestId("slider-form") as HTMLFormElement;
        const hiddenInput = container.querySelector('input[type="hidden"][name="rating"]') as HTMLInputElement;
        expect(hiddenInput.value).toBe("3");

        const thumb = screen.getByRole("slider", { name: "Rating" });
        fireEvent.keyDown(thumb, { key: "ArrowRight" });
        fireEvent.keyUp(thumb, { key: "ArrowRight" });
        expect(new FormData(form).get("rating")).toBe("4");

        act(() => {
            form.reset();
        });
        await waitFor(() => {
            expect(new FormData(form).get("rating")).toBe("3");
        });
    });

    it("supports state-aware children on Slider.Value and Slider.Thumb", () => {
        render(
            <Slider.Root
                aria-label="Brightness"
                defaultValue={60}
            >
                <Slider.Value>{(state) => `${state.text}%`}</Slider.Value>
                <Slider.Track>
                    <Slider.FilledTrack />
                    <Slider.Thumb render={<span />}>
                        {(state) => <span data-testid="thumb-badge">{state.thumbValue}</span>}
                    </Slider.Thumb>
                </Slider.Track>
            </Slider.Root>
        );

        expect(screen.getByText("60%")).toBeInTheDocument();
        expect(screen.getByTestId("thumb-badge")).toHaveTextContent("60");
    });

    it("does not synthesize a dangling aria-labelledby on standalone sliders", () => {
        render(
            <Slider.Root
                defaultValue={25}
                id="standalone-vol"
            >
                <Slider.Track>
                    <Slider.FilledTrack />
                    <Slider.Thumb />
                </Slider.Track>
            </Slider.Root>
        );

        const thumb = screen.getByRole("slider");
        expect(thumb).not.toHaveAttribute("aria-labelledby");
    });


    it("renders Thumb inside slider track so 0%-100% stays within track bounds", () => {
        const { container } = render(
            <Slider.Root
                aria-label="Volume"
                defaultValue={50}
            >
                <Slider.Track>
                    <Slider.FilledTrack />
                    <Slider.Thumb />
                </Slider.Track>
            </Slider.Root>
        );

        const track = container.querySelector('[data-slot="slider-track"]');
        const thumb = container.querySelector('[data-slot="slider-thumb"]');
        expect(track).toBeTruthy();
        expect(thumb).toBeTruthy();
        expect(track?.contains(thumb)).toBe(true);
    });

    it("reaches 100% and 0% when grabbing either side of the thumb off-center", async () => {
        const originalSetPointerCapture = Element.prototype.setPointerCapture;
        const originalReleasePointerCapture = Element.prototype.releasePointerCapture;
        const originalHasPointerCapture = Element.prototype.hasPointerCapture;
        Element.prototype.setPointerCapture = () => {};
        Element.prototype.releasePointerCapture = () => {};
        Element.prototype.hasPointerCapture = () => false;

        try {
            const onValueChange = vi.fn();
            const { container } = render(
                <Slider.Root
                    aria-label="Volume"
                    defaultValue={50}
                    onValueChange={onValueChange}
                >
                    <Slider.Track>
                        <Slider.FilledTrack />
                        <Slider.Thumb />
                    </Slider.Track>
                </Slider.Root>
            );

            const control = container.querySelector('[data-slot="slider-control"]') as HTMLElement;
            const track = container.querySelector('[data-slot="slider-track"]') as HTMLElement;
            const thumb = container.querySelector('[data-slot="slider-thumb"]') as HTMLElement;
            const input = screen.getByRole("slider", { name: "Volume" }) as HTMLInputElement;

            control.getBoundingClientRect = () =>
                ({ left: 0, right: 320, width: 320, top: 0, bottom: 16, height: 16, x: 0, y: 0, toJSON: () => ({}) }) as DOMRect;
            track.getBoundingClientRect = () =>
                ({ left: 11, right: 309, width: 298, top: 0, bottom: 16, height: 16, x: 11, y: 0, toJSON: () => ({}) }) as DOMRect;
            thumb.getBoundingClientRect = () =>
                ({ left: 149, right: 171, width: 22, top: -3, bottom: 19, height: 22, x: 149, y: -3, toJSON: () => ({}) }) as DOMRect;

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

            // Grab right side of thumb (+9px from center 160) -> must not jump on pointerdown
            dispatchPointer(thumb, "pointerdown", 169, 1);
            expect(input).toHaveValue("50");
            expect(onValueChange).not.toHaveBeenCalled();

            // Drag to right edge of control (318) -> must reach 100
            dispatchPointer(control, "pointermove", 318, 1);
            await waitFor(() => {
                expect(input).toHaveValue("100");
            });
            dispatchPointer(window, "pointerup", 318, 1);

            // Reset to 50 by pressing center of track (160)
            dispatchPointer(control, "pointerdown", 160, 2);
            dispatchPointer(window, "pointerup", 160, 2);
            expect(input).toHaveValue("50");
            onValueChange.mockClear();

            // Grab left side of thumb (-9px from center 160) -> must not jump on pointerdown
            dispatchPointer(thumb, "pointerdown", 151, 3);
            expect(input).toHaveValue("50");
            expect(onValueChange).not.toHaveBeenCalled();

            // Drag to left edge of control (2) -> must reach 0
            dispatchPointer(control, "pointermove", 2, 3);
            await waitFor(() => {
                expect(input).toHaveValue("0");
            });
            dispatchPointer(window, "pointerup", 2, 3);
        } finally {
            Element.prototype.setPointerCapture = originalSetPointerCapture;
            Element.prototype.releasePointerCapture = originalReleasePointerCapture;
            Element.prototype.hasPointerCapture = originalHasPointerCapture;
        }
    });

    it("reaches 100% and 0% on vertical slider when grabbing either edge of the thumb", async () => {
        const originalSetPointerCapture = Element.prototype.setPointerCapture;
        const originalReleasePointerCapture = Element.prototype.releasePointerCapture;
        const originalHasPointerCapture = Element.prototype.hasPointerCapture;
        Element.prototype.setPointerCapture = () => {};
        Element.prototype.releasePointerCapture = () => {};
        Element.prototype.hasPointerCapture = () => false;

        try {
            const onValueChange = vi.fn();
            const { container } = render(
                <Slider.Root
                    aria-label="Height"
                    defaultValue={50}
                    onValueChange={onValueChange}
                    orientation="vertical"
                >
                    <Slider.Track>
                        <Slider.FilledTrack />
                        <Slider.Thumb />
                    </Slider.Track>
                </Slider.Root>
            );

            const control = container.querySelector('[data-slot="slider-control"]') as HTMLElement;
            const track = container.querySelector('[data-slot="slider-track"]') as HTMLElement;
            const thumb = container.querySelector('[data-slot="slider-thumb"]') as HTMLElement;
            const input = screen.getByRole("slider", { name: "Height" }) as HTMLInputElement;

            control.getBoundingClientRect = () =>
                ({ left: 0, right: 16, width: 16, top: 0, bottom: 200, height: 200, x: 0, y: 0, toJSON: () => ({}) }) as DOMRect;
            track.getBoundingClientRect = () =>
                ({ left: 0, right: 16, width: 16, top: 11, bottom: 189, height: 178, x: 0, y: 11, toJSON: () => ({}) }) as DOMRect;
            thumb.getBoundingClientRect = () =>
                ({ left: -3, right: 19, width: 22, top: 89, bottom: 111, height: 22, x: -3, y: 89, toJSON: () => ({}) }) as DOMRect;

            const dispatchPointer = (
                target: EventTarget,
                type: string,
                clientY: number,
                pointerId: number
            ) => {
                const ev = new MouseEvent(type, {
                    bubbles: true,
                    cancelable: true,
                    clientX: 8,
                    clientY,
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

            // Grab top edge of thumb (-9px from center 100) and drag to top edge of control (2) -> 100
            dispatchPointer(thumb, "pointerdown", 91, 1);
            expect(input).toHaveValue("50");
            expect(onValueChange).not.toHaveBeenCalled();

            dispatchPointer(control, "pointermove", 2, 1);
            await waitFor(() => {
                expect(input).toHaveValue("100");
            });
            dispatchPointer(window, "pointerup", 2, 1);

            // Reset to 50 via track press
            dispatchPointer(control, "pointerdown", 100, 2);
            dispatchPointer(window, "pointerup", 100, 2);
            expect(input).toHaveValue("50");
            onValueChange.mockClear();

            // Grab bottom edge of thumb (+9px from center 100) and drag to bottom edge of control (198) -> 0
            dispatchPointer(thumb, "pointerdown", 109, 3);
            expect(input).toHaveValue("50");
            expect(onValueChange).not.toHaveBeenCalled();

            dispatchPointer(control, "pointermove", 198, 3);
            await waitFor(() => {
                expect(input).toHaveValue("0");
            });
            dispatchPointer(window, "pointerup", 198, 3);
        } finally {
            Element.prototype.setPointerCapture = originalSetPointerCapture;
            Element.prototype.releasePointerCapture = originalReleasePointerCapture;
            Element.prototype.hasPointerCapture = originalHasPointerCapture;
        }
    });
});
