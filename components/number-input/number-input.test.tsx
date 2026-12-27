import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("styled-system/recipes", async (importOriginal) => {
    const actual = await importOriginal<typeof import("styled-system/recipes")>();
    const numberInput = Object.assign(
        (_props?: Record<string, unknown>) => ({
            root: "number-input__root",
            group: "number-input__group",
            input: "number-input__input",
            decrement: "number-input__decrement",
            increment: "number-input__increment",
            scrubArea: "number-input__scrubArea",
            scrubAreaCursor: "number-input__scrubAreaCursor"
        }),
        {
            __recipe__: false,
            __name__: "numberInput",
            raw: (props?: Record<string, unknown>) => numberInput(props),
            variantKeys: ["size", "variant"],
            variantMap: {
                size: ["sm", "md", "lg", "xl", "2xl"],
                variant: ["outline", "filled", "flushed", "filledOutline"]
            },
            splitVariantProps: <T extends Record<string, unknown>>(props: T) => {
                const { size, variant, ...rest } = props;
                return [{ size, variant }, rest];
            }
        }
    );

    return {
        ...actual,
        numberInput
    };
});

import * as Field from "../field";
import { render } from "../test/render";
import * as NumberInput from "./index";

describe("NumberInput", () => {
    let warnSpy: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
        warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    });

    afterEach(() => {
        try {
            const uiSdkWarnings = warnSpy.mock.calls.filter((call: unknown[]) =>
                call.some(
                    (arg: unknown) =>
                        String(arg).includes("@ui-sdk") || String(arg).includes("ui-sdk")
                )
            );
            expect(uiSdkWarnings).toEqual([]);
        } finally {
            warnSpy.mockRestore();
        }
    });

    it("renders default compound structure with UI SDK slots and recipe classes", () => {
        render(
            <NumberInput.Root
                defaultValue={3}
                min={0}
            />
        );

        const root = document.querySelector('[data-slot="number-input"]');
        const group = document.querySelector('[data-slot="number-input-group"]');
        const input = screen.getByRole("textbox");
        const decrement = screen.getByRole("button", { name: "Decrease" });
        const increment = screen.getByRole("button", { name: "Increase" });

        expect(root).toHaveClass("number-input__root");
        expect(group).toHaveClass("number-input__group");
        expect(input).toHaveAttribute("data-slot", "number-input-control");
        expect(input).toHaveClass("number-input__input");
        expect(input).toHaveValue("3");
        expect(decrement).toHaveAttribute("data-slot", "number-input-decrement");
        expect(decrement).toHaveClass("number-input__decrement");
        expect(increment).toHaveAttribute("data-slot", "number-input-increment");
        expect(increment).toHaveClass("number-input__increment");
    });

    it("increments and decrements with step buttons and disables at bounds", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();
        const onValueCommit = vi.fn();

        render(
            <NumberInput.Root
                defaultValue={2}
                max={3}
                min={1}
                onValueChange={onValueChange}
                onValueCommit={onValueCommit}
            />
        );

        const input = screen.getByRole("textbox");
        const decrement = screen.getByRole("button", { name: "Decrease" });
        const increment = screen.getByRole("button", { name: "Increase" });

        await user.click(increment);
        await waitFor(() => {
            expect(input).toHaveValue("3");
            expect(onValueChange).toHaveBeenCalledWith(
                3,
                expect.objectContaining({ reason: "increment-press" })
            );
            expect(increment).toBeDisabled();
            expect(increment).toHaveAttribute("data-at-bound");
        });

        await waitFor(() => {
            expect(onValueCommit).toHaveBeenCalledWith(3, expect.anything());
        });

        await user.click(decrement);
        await user.click(decrement);
        await waitFor(() => {
            expect(input).toHaveValue("1");
            expect(decrement).toBeDisabled();
            expect(decrement).toHaveAttribute("data-at-bound");
        });
    });

    it("supports keyboard stepping with ArrowUp, ArrowDown, Shift, Home, and End", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <NumberInput.Root
                defaultValue={10}
                largeStep={6}
                max={50}
                min={0}
                onValueChange={onValueChange}
                step={2}
            />
        );

        const input = screen.getByRole("textbox");
        await user.click(input);

        await user.keyboard("{ArrowUp}");
        expect(input).toHaveValue("12");

        await user.keyboard("{ArrowDown}");
        expect(input).toHaveValue("10");

        await user.keyboard("{Shift>}{ArrowUp}{/Shift}");
        expect(input).toHaveValue("16");

        await user.keyboard("{End}");
        expect(input).toHaveValue("50");

        await user.keyboard("{Home}");
        expect(input).toHaveValue("0");
    });

    it("clamps typed out-of-range values on commit (Enter / blur)", async () => {
        const user = userEvent.setup();
        const onValueCommit = vi.fn();

        render(
            <NumberInput.Root
                defaultValue={5}
                max={10}
                min={1}
                onValueCommit={onValueCommit}
            />
        );

        const input = screen.getByRole("textbox");
        await user.click(input);
        await user.clear(input);
        await user.type(input, "99{Enter}");

        await waitFor(() => {
            expect(input).toHaveValue("10");
            expect(onValueCommit).toHaveBeenCalledWith(10, expect.anything());
        });

        await user.clear(input);
        await user.type(input, "0");
        fireEvent.blur(input);

        await waitFor(() => {
            expect(input).toHaveValue("1");
        });
    });

    it("formats currency and locale values while submitting plain numbers in forms", async () => {
        const user = userEvent.setup();

        render(
            <form data-testid="price-form">
                <NumberInput.Root
                    defaultValue={19.5}
                    format={{ style: "currency", currency: "USD" }}
                    locale="en-US"
                    min={0}
                    name="price"
                    step={0.5}
                />
            </form>
        );

        const form = screen.getByTestId("price-form") as HTMLFormElement;
        const input = screen.getByRole("textbox");
        const hidden = document.querySelector('input[type="hidden"][name="price"]');

        expect(input).toHaveValue("$19.50");
        expect(hidden).toHaveValue("19.5");
        expect(new FormData(form).get("price")).toBe("19.5");

        await user.click(screen.getByRole("button", { name: "Increase" }));
        await waitFor(() => {
            expect(input).toHaveValue("$20.00");
            expect(new FormData(form).get("price")).toBe("20");
        });

        act(() => {
            form.reset();
        });

        await waitFor(() => {
            expect(input).toHaveValue("$19.50");
            expect(new FormData(form).get("price")).toBe("19.5");
        });
    });

    it("supports controlled mode and value change cancellation", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        const { rerender } = render(
            <NumberInput.Root
                min={0}
                onValueChange={onValueChange}
                value={4}
            />
        );

        const input = screen.getByRole("textbox");
        expect(input).toHaveValue("4");

        await user.click(screen.getByRole("button", { name: "Increase" }));
        expect(onValueChange).toHaveBeenCalledWith(5, expect.anything());
        expect(input).toHaveValue("4");

        rerender(
            <NumberInput.Root
                min={0}
                onValueChange={(_next, details) => details.cancel()}
                value={7}
            />
        );

        expect(input).toHaveValue("7");
        await user.click(screen.getByRole("button", { name: "Decrease" }));
        expect(input).toHaveValue("7");
    });

    it("handles disabled, readOnly, and invalid states", async () => {
        const user = userEvent.setup();
        const onDisabledChange = vi.fn();
        const onReadOnlyChange = vi.fn();

        render(
            <>
                <NumberInput.Root
                    defaultValue={2}
                    disabled
                    onValueChange={onDisabledChange}
                >
                    <NumberInput.Group>
                        <NumberInput.Decrement aria-label="Dec disabled" />
                        <NumberInput.Input aria-label="Disabled qty" />
                        <NumberInput.Increment aria-label="Inc disabled" />
                    </NumberInput.Group>
                </NumberInput.Root>
                <NumberInput.Root
                    defaultValue={5}
                    onValueChange={onReadOnlyChange}
                    readOnly
                >
                    <NumberInput.Group>
                        <NumberInput.Decrement aria-label="Dec readonly" />
                        <NumberInput.Input aria-label="Readonly qty" />
                        <NumberInput.Increment aria-label="Inc readonly" />
                    </NumberInput.Group>
                </NumberInput.Root>
                <NumberInput.Root
                    defaultValue={0}
                    invalid
                >
                    <NumberInput.Group>
                        <NumberInput.Input aria-label="Invalid qty" />
                    </NumberInput.Group>
                </NumberInput.Root>
            </>
        );

        const disabledInput = screen.getByRole("textbox", { name: "Disabled qty" });
        expect(disabledInput).toBeDisabled();
        expect(screen.getByRole("button", { name: "Inc disabled" })).toBeDisabled();
        await user.click(disabledInput);
        expect(onDisabledChange).not.toHaveBeenCalled();

        const readonlyInput = screen.getByRole("textbox", { name: "Readonly qty" });
        expect(readonlyInput).toHaveAttribute("readonly");
        await user.click(readonlyInput);
        await user.keyboard("{ArrowUp}");
        expect(readonlyInput).toHaveValue("5");
        expect(onReadOnlyChange).not.toHaveBeenCalled();

        const invalidInput = screen.getByRole("textbox", { name: "Invalid qty" });
        expect(invalidInput).toHaveAttribute("aria-invalid", "true");
        expect(invalidInput).toHaveAttribute("data-invalid");
    });

    it("integrates with Field labels, hints, required, and invalid states", () => {
        render(
            <Field.Root
                invalid
                required
            >
                <Field.Label>Quantity</Field.Label>
                <NumberInput.Root
                    defaultValue={0}
                    name="qty"
                />
                <Field.Error>Enter a valid quantity</Field.Error>
            </Field.Root>
        );

        const input = screen.getByRole("textbox", { name: /Quantity/i });
        expect(input).toHaveAttribute("aria-invalid", "true");
        expect(input).toHaveAttribute("data-invalid");
        expect(document.querySelector('[data-slot="number-input"]')).toHaveAttribute(
            "data-required"
        );
        expect(screen.getAllByText("Enter a valid quantity").length).toBeGreaterThan(0);
    });

    it("supports createNumberInputController and ScrubArea compound composition", async () => {
        const controller = NumberInput.createNumberInputController();

        render(
            <NumberInput.Root
                controller={controller}
                defaultValue={10}
                max={20}
                min={0}
                step={2}
            >
                <NumberInput.ScrubArea pixelsPerStep={4}>
                    <span>Drag</span>
                    <NumberInput.ScrubAreaCursor />
                </NumberInput.ScrubArea>
                <NumberInput.Group>
                    <NumberInput.Decrement />
                    <NumberInput.Input aria-label="Scrubbable value" />
                    <NumberInput.Increment />
                </NumberInput.Group>
            </NumberInput.Root>
        );

        const scrubArea = document.querySelector('[data-slot="number-input-scrub-area"]');
        expect(scrubArea).toHaveClass("number-input__scrubArea");
        expect(controller.getValue()).toBe(10);

        act(() => {
            controller.increment();
        });
        await waitFor(() => {
            expect(controller.getValue()).toBe(12);
            expect(screen.getByRole("textbox", { name: "Scrubbable value" })).toHaveValue("12");
        });

        act(() => {
            controller.decrement({ large: true });
        });
        await waitFor(() => {
            expect(controller.getValue()).toBe(0);
        });

        act(() => {
            controller.setValue(18);
        });
        await waitFor(() => {
            expect(controller.getValue()).toBe(18);
        });
    });

    it("wires aria-controls on step buttons and keeps them out of tab order", () => {
        render(<NumberInput.Root defaultValue={5} />);

        const input = screen.getByRole("textbox");
        const decrement = screen.getByRole("button", { name: "Decrease" });
        const increment = screen.getByRole("button", { name: "Increase" });

        expect(input.id).toBeTruthy();
        expect(decrement).toHaveAttribute("aria-controls", input.id);
        expect(increment).toHaveAttribute("aria-controls", input.id);
        expect(decrement).toHaveAttribute("tabindex", "-1");
        expect(increment).toHaveAttribute("tabindex", "-1");
    });

    it("reverts non-numeric typed text back to the previous value on blur", async () => {
        const user = userEvent.setup();

        render(<NumberInput.Root defaultValue={42} />);

        const input = screen.getByRole("textbox");
        await user.click(input);
        fireEvent.change(input, { target: { value: "abc" } });
        fireEvent.blur(input);

        await waitFor(() => {
            expect(input).toHaveValue("42");
        });
    });

    it("keeps explicit id and aria-controls in sync and forwards aria-invalid/aria-describedby to input", () => {
        render(
            <>
                <span id="qty-help">Enter quantity</span>
                <NumberInput.Root
                    aria-describedby="qty-help"
                    aria-invalid="true"
                    defaultValue={2}
                    id="qty"
                />
            </>
        );

        const root = document.querySelector('[data-slot="number-input"]');
        const input = screen.getByRole("textbox");
        const decrement = screen.getByRole("button", { name: "Decrease" });
        const increment = screen.getByRole("button", { name: "Increase" });

        expect(input).toHaveAttribute("id", "qty");
        expect(decrement).toHaveAttribute("aria-controls", "qty");
        expect(increment).toHaveAttribute("aria-controls", "qty");
        expect(input).toHaveAttribute("aria-describedby", "qty-help");
        expect(input).toHaveAttribute("aria-invalid", "true");
        expect(root).not.toHaveAttribute("aria-describedby");
        expect(root).not.toHaveAttribute("aria-invalid");
    });

    it("wires Field.Root explicit id to NumberInput input, step buttons, and Field.Label", async () => {
        render(
            <Field.Root id="field-qty">
                <Field.Label>Quantity</Field.Label>
                <NumberInput.Root defaultValue={1} />
            </Field.Root>
        );

        const label = screen.getByText("Quantity");
        const input = screen.getByRole("textbox");
        const decrement = screen.getByRole("button", { name: "Decrease" });
        const increment = screen.getByRole("button", { name: "Increase" });

        expect(input).toHaveAttribute("id", "field-qty");
        expect(decrement).toHaveAttribute("aria-controls", "field-qty");
        expect(increment).toHaveAttribute("aria-controls", "field-qty");
        await waitFor(() => {
            expect(label).toHaveAttribute("for", "field-qty");
        });
    });
});
