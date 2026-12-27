import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import * as Field from "../field";
import { render } from "../test/render";
import { Input, createInputController } from "./index";

describe("Input", () => {
    it("exposes a native textbox without a custom role", () => {
        render(<Input aria-label="Username" />);

        const input = screen.getByRole("textbox", { name: "Username" });

        expect(input.tagName).toBe("INPUT");
        expect(input).not.toHaveAttribute("role");
    });

    it("wires Field label, hint, error, and invalid state", async () => {
        render(
            <Field.Root invalid>
                <Field.Label>Email</Field.Label>
                <Input
                    autoComplete="email"
                    type="email"
                />
                <Field.Error>Enter a valid email.</Field.Error>
            </Field.Root>
        );

        const input = screen.getByRole("textbox", { name: "Email" });
        const label = screen.getByText("Email");

        await waitFor(() => {
            expect(label).toHaveAttribute("for", input.id);
        });
        expect(input).toHaveAttribute("type", "email");
        expect(input).toHaveAttribute("autocomplete", "email");
        expect(input).toHaveAttribute("aria-invalid", "true");
        expect(input.getAttribute("aria-describedby")).toBeTruthy();
    });

    it("links Field.Hint via aria-describedby when valid", () => {
        render(
            <Field.Root>
                <Field.Label>Email</Field.Label>
                <Input type="email" />
                <Field.Hint>We will never share it.</Field.Hint>
            </Field.Root>
        );

        const input = screen.getByRole("textbox", { name: "Email" });
        const hint = screen.getByText("We will never share it.");

        expect(input.getAttribute("aria-describedby")).toContain(hint.id);
    });

    it("calls onChange and onValueChange when typing", async () => {
        const user = userEvent.setup();
        const onChange = vi.fn();
        const onValueChange = vi.fn();

        render(
            <Input
                aria-label="Username"
                onChange={onChange}
                onValueChange={onValueChange}
            />
        );

        await user.type(screen.getByRole("textbox", { name: "Username" }), "ada");

        expect(onChange).toHaveBeenCalled();
        expect(onValueChange).toHaveBeenCalled();
        expect(onValueChange.mock.calls.at(-1)?.[0]).toBe("ada");
    });

    it("respects disabled and required from Field", () => {
        render(
            <Field.Root
                disabled
                required
            >
                <Field.Label>Username</Field.Label>
                <Input />
            </Field.Root>
        );

        const input = screen.getByRole("textbox", { name: "Username" });

        expect(input).toBeDisabled();
        expect(input).toBeRequired();
    });

    it("forwards remaining props to the input element", () => {
        render(
            <Input
                aria-label="Search"
                className="custom-input"
                data-testid="input"
                name="q"
                placeholder="Search…"
            />
        );

        const input = screen.getByTestId("input");

        expect(input).toHaveClass("custom-input");
        expect(input).toHaveAttribute("name", "q");
        expect(input).toHaveAttribute("placeholder", "Search…");
    });

    it("keeps Field.Label as the accessible name when a placeholder is present", () => {
        render(
            <Field.Root>
                <Field.Label>Email</Field.Label>
                <Input
                    placeholder="you@example.com"
                    type="email"
                />
            </Field.Root>
        );

        expect(screen.getByRole("textbox", { name: "Email" })).toBeInTheDocument();
        expect(screen.queryByRole("textbox", { name: "you@example.com" })).not.toBeInTheDocument();
    });

    it("supports decorative prefix/suffix icons and labeled interactive addons", () => {
        render(
            <Input.Group>
                <Input.Prefix>
                    <span
                        aria-hidden="true"
                        data-testid="prefix-icon"
                    >
                        $
                    </span>
                </Input.Prefix>
                <Input aria-label="Amount" />
                <Input.EndAddon>
                    <button
                        aria-label="Clear amount"
                        type="button"
                    >
                        Clear
                    </button>
                </Input.EndAddon>
            </Input.Group>
        );

        expect(screen.getByTestId("prefix-icon")).toHaveAttribute("aria-hidden", "true");
        expect(screen.getByRole("textbox", { name: "Amount" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Clear amount" })).toBeInTheDocument();
    });

    it("supports Input.Clear, click-to-focus on Input.Prefix, and data-filled on Input.Group", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <Input.Group data-testid="group">
                <Input.Prefix data-testid="prefix">https://</Input.Prefix>
                <Input
                    aria-label="Website"
                    defaultValue="example.com"
                    onValueChange={onValueChange}
                />
                <Input.Clear aria-label="Clear website">×</Input.Clear>
            </Input.Group>
        );

        const group = screen.getByTestId("group");
        const input = screen.getByRole("textbox", { name: "Website" });
        const clearBtn = await screen.findByRole("button", { name: "Clear website" });

        expect(group).toHaveAttribute("data-slot", "input-group");
        expect(group).toHaveAttribute("data-filled", "");

        await user.click(clearBtn);

        expect(input).toHaveValue("");
        expect(input).toHaveFocus();
        expect(onValueChange).toHaveBeenCalledWith(
            "",
            expect.objectContaining({ reason: "clear-press" })
        );
        expect(screen.queryByRole("button", { name: "Clear website" })).not.toBeInTheDocument();

        await user.click(screen.getByTestId("prefix"));
        expect(input).toHaveFocus();
    });

    it("renders Input.Prefix and Input.Suffix with group slot classes and focuses input on click", async () => {
        const user = userEvent.setup();

        render(
            <Input.Group data-testid="group">
                <Input.Prefix data-testid="prefix">https://</Input.Prefix>
                <Input
                    aria-label="Domain"
                    placeholder="example"
                />
                <Input.Suffix data-testid="suffix">.com</Input.Suffix>
            </Input.Group>
        );

        const group = screen.getByTestId("group");
        const prefix = screen.getByTestId("prefix");
        const suffix = screen.getByTestId("suffix");
        const input = screen.getByRole("textbox", { name: "Domain" });

        expect(group).toHaveAttribute("data-input-group", "");
        expect(group).toHaveClass("inputGroup__root");
        expect(prefix).toHaveAttribute("data-part", "prefix");
        expect(prefix).toHaveClass("inputGroup__prefix");
        expect(suffix).toHaveAttribute("data-part", "suffix");
        expect(suffix).toHaveClass("inputGroup__suffix");

        await user.click(prefix);
        expect(input).toHaveFocus();

        input.blur();
        expect(input).not.toHaveFocus();

        await user.click(suffix);
        expect(input).toHaveFocus();
    });

    it("supports createInputController() and details.cancel()", async () => {
        const user = userEvent.setup();
        const controller = createInputController();

        render(
            <Input
                aria-label="Code"
                controller={controller}
                onValueChange={(value, details) => {
                    if (!/^\d*$/.test(value)) {
                        details.cancel();
                    }
                }}
            />
        );

        const input = screen.getByRole("textbox", { name: "Code" });

        await user.type(input, "12a3");
        expect(input).toHaveValue("123");

        act(() => {
            controller.setValue("987");
        });
        expect(controller.getValue()).toBe("987");
        expect(input).toHaveValue("987");

        act(() => {
            controller.clear();
        });
        expect(input).toHaveValue("");
    });

    it("forwards render prop on Input and restores defaultValue on form reset", async () => {
        const { container } = render(
            <form>
                <Input
                    aria-label="Custom"
                    defaultValue="initial"
                    render={(props, state) => (
                        <input
                            {...props}
                            data-filled-state={String(state.filled)}
                            data-testid="rendered-input"
                        />
                    )}
                />
            </form>
        );

        const input = screen.getByTestId("rendered-input");
        const form = container.querySelector("form") as HTMLFormElement;
        expect(input).toHaveAttribute("data-filled-state", "true");

        const user = userEvent.setup();
        await user.clear(input);
        await user.type(input, "updated");
        expect(input).toHaveValue("updated");

        act(() => {
            form.reset();
        });
        await waitFor(() => {
            expect(input).toHaveValue("initial");
        });
    });

    it("propagates disabled, invalid, readOnly, and required from Input.Group", () => {
        render(
            <Input.Group
                disabled
                invalid
                readOnly
                required
            >
                <Input aria-label="Grouped field" />
            </Input.Group>
        );

        const input = screen.getByRole("textbox", { name: "Grouped field" });

        expect(input).toBeDisabled();
        expect(input).toHaveAttribute("aria-invalid", "true");
        expect(input).toHaveAttribute("readonly");
        expect(input).toBeRequired();
    });

    it("provides a default aria-label and icon on Input.Clear", async () => {
        render(
            <Input.Group>
                <Input
                    aria-label="Search"
                    defaultValue="hello"
                />
                <Input.Clear />
            </Input.Group>
        );

        const clearBtn = await screen.findByRole("button", { name: "Clear" });
        expect(clearBtn.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    });
});
