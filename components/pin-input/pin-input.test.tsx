import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import * as Field from "../field";
import { render } from "../test/render";
import * as PinInput from "./index";

describe("PinInput", () => {
    it("renders a single real input with auto-indexed UI SDK slots", () => {
        render(
            <PinInput.Root aria-label="Verification code">
                <PinInput.Field />
                <PinInput.Field />
                <PinInput.Field />
                <PinInput.Field />
            </PinInput.Root>
        );

        const root = document.querySelector('[data-slot="otp-input"]');
        const slots = document.querySelectorAll('[data-slot="otp-input-slot"]');
        const input = screen.getByRole("textbox", { name: "Verification code" });

        expect(root).toBeInTheDocument();
        expect(slots).toHaveLength(4);
        expect(input).toHaveAttribute("maxlength", "4");
        expect(input).toHaveAttribute("autocomplete", "one-time-code");
    });

    it("connects to Field.Label and Field.Root invalid state", () => {
        render(
            <Field.Root
                id="otp-code"
                invalid
            >
                <Field.Label>Verification code</Field.Label>
                <PinInput.Root>
                    <PinInput.Field />
                    <PinInput.Field />
                    <PinInput.Field />
                    <PinInput.Field />
                </PinInput.Root>
                <Field.Error>Invalid code</Field.Error>
            </Field.Root>
        );

        const input = screen.getByLabelText("Verification code");
        expect(input).toHaveAttribute("aria-invalid", "true");
        expect(document.querySelector('[data-slot="otp-input"]')).toHaveAttribute("data-invalid");
    });

    it("masks characters visually when mask is enabled", () => {
        render(
            <PinInput.Root
                aria-label="Security PIN"
                defaultValue="1234"
                mask
            >
                <PinInput.Field />
                <PinInput.Field />
                <PinInput.Field />
                <PinInput.Field />
            </PinInput.Root>
        );

        const slots = document.querySelectorAll('[data-slot="otp-input-slot"]');
        expect(slots).toHaveLength(4);
        for (const slot of slots) {
            expect(slot).toHaveTextContent("•");
        }
    });

    it("renders circle placeholders in empty unfocused slots and hides the active focused slot placeholder", async () => {
        const user = userEvent.setup();

        render(
            <PinInput.Root aria-label="Placeholder PIN">
                <PinInput.Field />
                <PinInput.Field />
                <PinInput.Field />
            </PinInput.Root>
        );

        const slots = document.querySelectorAll('[data-slot="otp-input-slot"]');
        for (const slot of slots) {
            expect(slot).toHaveTextContent("○");
        }

        const input = screen.getByRole("textbox", { name: "Placeholder PIN" });
        await user.click(input);

        await waitFor(() => {
            expect(slots[0]).toHaveAttribute("data-fake-caret");
            expect(slots[0]).not.toHaveTextContent("○");
            expect(slots[1]).toHaveTextContent("○");
            expect(slots[2]).toHaveTextContent("○");
        });
    });

    it("supports custom placeholder or disabling placeholder with empty string", () => {
        const { rerender } = render(
            <PinInput.Root
                aria-label="Custom placeholder PIN"
                placeholder="-"
            >
                <PinInput.Field />
                <PinInput.Field />
            </PinInput.Root>
        );

        let slots = document.querySelectorAll('[data-slot="otp-input-slot"]');
        expect(slots[0]).toHaveTextContent("-");
        expect(slots[1]).toHaveTextContent("-");

        rerender(
            <PinInput.Root
                aria-label="Custom placeholder PIN"
                placeholder=""
            >
                <PinInput.Field />
                <PinInput.Field />
            </PinInput.Root>
        );

        slots = document.querySelectorAll('[data-slot="otp-input-slot"]');
        expect(slots[0]).toBeEmptyDOMElement();
        expect(slots[1]).toBeEmptyDOMElement();
    });

    it("filters characters by pattern and calls onValueChange and onValueCommit", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();
        const onValueCommit = vi.fn();

        render(
            <PinInput.Root
                aria-label="Digits code"
                onValueChange={onValueChange}
                onValueCommit={onValueCommit}
                pattern="digits"
            >
                <PinInput.Field />
                <PinInput.Field />
                <PinInput.Field />
                <PinInput.Field />
            </PinInput.Root>
        );

        const input = screen.getByRole("textbox", { name: "Digits code" });
        await user.type(input, "1a2b34");

        await waitFor(() => {
            expect(onValueCommit).toHaveBeenCalledWith("1234", expect.anything());
        });
        expect(onValueChange).toHaveBeenCalled();

        const slots = document.querySelectorAll('[data-slot="otp-input-slot"]');
        expect(slots[0]).toHaveTextContent("1");
        expect(slots[1]).toHaveTextContent("2");
        expect(slots[2]).toHaveTextContent("3");
        expect(slots[3]).toHaveTextContent("4");
    });

    it("handles Backspace editing and controlled values", async () => {
        const user = userEvent.setup();

        render(
            <PinInput.Root
                aria-label="Editable code"
                defaultValue="123"
            >
                <PinInput.Field />
                <PinInput.Field />
                <PinInput.Field />
            </PinInput.Root>
        );

        const input = screen.getByRole("textbox", { name: "Editable code" });
        await user.click(input);
        await user.keyboard("{Backspace}");

        expect(input).toHaveValue("12");
    });

    it("supports controlled value updates", () => {
        const { rerender } = render(
            <PinInput.Root
                aria-label="Controlled code"
                value="12"
            >
                <PinInput.Field />
                <PinInput.Field />
                <PinInput.Field />
                <PinInput.Field />
            </PinInput.Root>
        );

        let slots = document.querySelectorAll('[data-slot="otp-input-slot"]');
        expect(slots[0]).toHaveTextContent("1");
        expect(slots[1]).toHaveTextContent("2");

        rerender(
            <PinInput.Root
                aria-label="Controlled code"
                value="98"
            >
                <PinInput.Field />
                <PinInput.Field />
                <PinInput.Field />
                <PinInput.Field />
            </PinInput.Root>
        );

        slots = document.querySelectorAll('[data-slot="otp-input-slot"]');
        expect(slots[0]).toHaveTextContent("9");
        expect(slots[1]).toHaveTextContent("8");
    });

    it("supports disabled state and grouped separators", () => {
        render(
            <PinInput.Root
                aria-label="Grouped code"
                disabled
            >
                <PinInput.Group>
                    <PinInput.Field />
                    <PinInput.Field />
                </PinInput.Group>
                <PinInput.Separator />
                <PinInput.Group>
                    <PinInput.Field />
                    <PinInput.Field />
                </PinInput.Group>
            </PinInput.Root>
        );

        expect(screen.getByRole("textbox", { name: "Grouped code" })).toBeDisabled();
        expect(document.querySelectorAll('[data-slot="otp-input-slot"]')).toHaveLength(4);
        expect(document.querySelector('[data-slot="otp-input-separator"]')).toBeInTheDocument();
    });

    it("supports custom children state function and render prop on PinInput.Field", () => {
        render(
            <PinInput.Root
                aria-label="Custom slots"
                defaultValue="42"
            >
                <PinInput.Field>{(state) => <span>{state.char ?? "_"}</span>}</PinInput.Field>
                <PinInput.Field>{(state) => <span>{state.char ?? "_"}</span>}</PinInput.Field>
                <PinInput.Field
                    render={(props, state) => (
                        <div
                            {...props}
                            data-testid="custom-slot"
                        >
                            {state.char ?? "X"}
                        </div>
                    )}
                />
            </PinInput.Root>
        );

        const slots = document.querySelectorAll('[data-slot="otp-input-slot"]');
        expect(slots[0]).toHaveTextContent("4");
        expect(slots[1]).toHaveTextContent("2");
        expect(screen.getByTestId("custom-slot")).toHaveTextContent("X");
    });

    it("supports createOTPInputController(), details.cancel(), and form reset", async () => {
        const user = userEvent.setup();
        const controller = PinInput.createOTPInputController();

        const { container } = render(
            <form>
                <PinInput.Root
                    aria-label="Controller code"
                    controller={controller}
                    defaultValue="00"
                    name="code"
                    onValueChange={(value, details) => {
                        if (value.includes("9")) {
                            details.cancel();
                        }
                    }}
                >
                    <PinInput.Field />
                    <PinInput.Field />
                    <PinInput.Field />
                    <PinInput.Field />
                </PinInput.Root>
            </form>
        );

        const input = screen.getByRole("textbox", { name: "Controller code" });
        const form = container.querySelector("form") as HTMLFormElement;

        act(() => {
            controller.setValue("1234");
        });
        expect(controller.getValue()).toBe("1234");
        expect(input).toHaveValue("1234");

        await user.clear(input);
        await user.type(input, "59");
        expect(input).toHaveValue("5");

        act(() => {
            form.reset();
        });
        await waitFor(() => {
            expect(input).toHaveValue("00");
        });

        act(() => {
            controller.clear();
        });
        expect(input).toHaveValue("");
    });

    it("preserves render-prop children inside PinInput.Group and treats aria-invalid as invalid", () => {
        render(
            <PinInput.Root
                aria-invalid="true"
                aria-label="Render prop PIN"
                defaultValue="1"
                maxLength={2}
            >
                <PinInput.Group>
                    {() => <span data-testid="group-render-prop">custom-group</span>}
                </PinInput.Group>
            </PinInput.Root>
        );

        expect(screen.getByTestId("group-render-prop")).toHaveTextContent("custom-group");
        expect(document.querySelector('[data-slot="otp-input"]')).toHaveAttribute("data-invalid");
        expect(screen.getByRole("textbox", { name: "Render prop PIN" })).toHaveAttribute(
            "aria-invalid",
            "true"
        );
    });
});
