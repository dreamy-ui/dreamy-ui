import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";
import * as Field from "../field";
import { render } from "../test/render";
import { Textarea, TextareaNoAutoSize, createInputController } from "./index";

beforeAll(() => {
    const css = globalThis.CSS as { supports?: unknown } | undefined;
    if (css && typeof css.supports !== "function") {
        css.supports = () => true;
    }
});

describe("Textarea", () => {
    it("exposes a native multiline textbox", () => {
        render(<Textarea aria-label="Bio" />);

        const textarea = screen.getByRole("textbox", { name: "Bio" });

        expect(textarea.tagName).toBe("TEXTAREA");
        expect(textarea).not.toHaveAttribute("role");
    });

    it("wires Field label, hint/error, and invalid state", async () => {
        render(
            <Field.Root invalid>
                <Field.Label>Bio</Field.Label>
                <Textarea />
                <Field.Error>Bio is required.</Field.Error>
            </Field.Root>
        );

        const textarea = screen.getByRole("textbox", { name: "Bio" });
        const label = screen.getByText("Bio");

        await waitFor(() => {
            expect(label).toHaveAttribute("for", textarea.id);
        });
        expect(textarea).toHaveAttribute("aria-invalid", "true");
        expect(textarea.getAttribute("aria-describedby")).toBeTruthy();
    });

    it("inserts newlines on Enter and calls value callbacks", async () => {
        const user = userEvent.setup();
        const onChange = vi.fn();
        const onValueChange = vi.fn();

        render(
            <Textarea
                aria-label="Bio"
                onChange={onChange}
                onValueChange={onValueChange}
            />
        );

        const textarea = screen.getByRole("textbox", { name: "Bio" });

        await user.type(textarea, "line1{Enter}line2");

        expect(textarea).toHaveValue("line1\nline2");
        expect(onChange).toHaveBeenCalled();
        expect(onValueChange).toHaveBeenCalled();
        expect(onValueChange.mock.calls.at(-1)?.[0]).toBe("line1\nline2");
    });

    it("respects disabled and required from Field", () => {
        render(
            <Field.Root
                disabled
                required
            >
                <Field.Label>Notes</Field.Label>
                <Textarea />
            </Field.Root>
        );

        const textarea = screen.getByRole("textbox", { name: "Notes" });

        expect(textarea).toBeDisabled();
        expect(textarea).toBeRequired();
    });

    it("supports TextareaNoAutoSize with the same Field wiring", () => {
        render(
            <Field.Root>
                <Field.Label>Comments</Field.Label>
                <TextareaNoAutoSize />
                <Field.Hint>Optional</Field.Hint>
            </Field.Root>
        );

        const textarea = screen.getByRole("textbox", { name: "Comments" });
        const hint = screen.getByText("Optional");

        expect(textarea.tagName).toBe("TEXTAREA");
        expect(textarea.getAttribute("aria-describedby")).toContain(hint.id);
    });

    it("keeps Field.Label as the accessible name when a placeholder is present", () => {
        render(
            <Field.Root>
                <Field.Label>Bio</Field.Label>
                <Textarea placeholder="Tell us about yourself" />
            </Field.Root>
        );

        expect(screen.getByRole("textbox", { name: "Bio" })).toBeInTheDocument();
        expect(
            screen.queryByRole("textbox", { name: "Tell us about yourself" })
        ).not.toBeInTheDocument();
    });

    it("supports createInputController(), details.cancel(), and form reset", async () => {
        const user = userEvent.setup();
        const controller = createInputController();

        const { container } = render(
            <form>
                <Textarea
                    aria-label="Message"
                    controller={controller}
                    defaultValue="Hello"
                    onValueChange={(value, details) => {
                        if (value.includes("!")) {
                            details.cancel();
                        }
                    }}
                />
            </form>
        );

        const textarea = screen.getByRole("textbox", { name: "Message" });
        const form = container.querySelector("form") as HTMLFormElement;

        await user.type(textarea, "!");
        expect(textarea).toHaveValue("Hello");

        act(() => {
            controller.setValue("Updated message");
        });
        expect(controller.getValue()).toBe("Updated message");
        expect(textarea).toHaveValue("Updated message");

        act(() => {
            form.reset();
        });
        await waitFor(() => {
            expect(textarea).toHaveValue("Hello");
        });

        act(() => {
            controller.clear();
        });
        expect(textarea).toHaveValue("");
    });

    it("supports submitShortcut and onSubmit callback, plus render prop", async () => {
        const user = userEvent.setup();
        const onSubmit = vi.fn();

        render(
            <>
                <Textarea
                    aria-label="Shortcut"
                    defaultValue="Ready"
                    onSubmit={onSubmit}
                    render={(props, state) => (
                        <textarea
                            {...props}
                            data-filled-state={String(state.filled)}
                        />
                    )}
                    submitShortcut="enter"
                />
                <TextareaNoAutoSize
                    aria-label="Plain"
                    render={(props) => (
                        <textarea
                            {...props}
                            data-testid="no-autosize-render"
                        />
                    )}
                />
            </>
        );

        const textarea = screen.getByRole("textbox", { name: "Shortcut" });
        expect(textarea).toHaveAttribute("data-filled-state", "true");
        expect(screen.getByTestId("no-autosize-render")).toBeInTheDocument();

        textarea.focus();
        await user.keyboard("{Enter}");
        expect(onSubmit).toHaveBeenCalledWith("Ready", expect.anything());
    });

    it("inherits disabled, invalid, readOnly, and required from Input.Group", async () => {
        const { Input } = await import("../input");

        render(
            <Input.Group
                disabled
                invalid
                readOnly
                required
            >
                <Textarea aria-label="Grouped notes" />
            </Input.Group>
        );

        const textarea = screen.getByRole("textbox", { name: "Grouped notes" });
        expect(textarea).toBeDisabled();
        expect(textarea).toHaveAttribute("aria-invalid", "true");
        expect(textarea).toHaveAttribute("readonly");
        expect(textarea).toBeRequired();
    });
});
