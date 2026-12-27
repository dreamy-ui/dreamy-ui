import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("styled-system/recipes", async (importOriginal) => {
    const actual = await importOriginal<typeof import("styled-system/recipes")>();
    const passwordInput = Object.assign(
        (_props?: Record<string, unknown>) => ({
            root: "password-input__root",
            input: "password-input__input",
            toggle: "password-input__toggle"
        }),
        {
            __recipe__: false,
            __name__: "passwordInput",
            raw: (props?: Record<string, unknown>) => passwordInput(props),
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
        passwordInput
    };
});

import * as Field from "../field";
import { render } from "../test/render";
import * as PasswordInput from "./index";

describe("PasswordInput", () => {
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
            <PasswordInput.Root
                defaultValue="hunter22"
                name="password"
            />
        );

        const root = document.querySelector('[data-slot="password-input"]');
        const input = document.querySelector('[data-slot="password-input-control"]');
        const toggle = screen.getByRole("button", { name: "Show password" });

        expect(root).toHaveClass("password-input__root");
        expect(input).toHaveClass("password-input__input");
        expect(input).toHaveAttribute("type", "password");
        expect(input).toHaveValue("hunter22");
        expect(toggle).toHaveAttribute("data-slot", "password-input-toggle");
        expect(toggle).toHaveClass("password-input__toggle");
        expect(toggle).toHaveAttribute("aria-pressed", "false");
        expect(toggle).toHaveAttribute("aria-controls", input?.id);
    });

    it("toggles visibility on button click and keeps label constant", async () => {
        const user = userEvent.setup();
        const onVisibleChange = vi.fn();

        render(
            <PasswordInput.Root
                defaultValue="secret-value"
                onVisibleChange={onVisibleChange}
            />
        );

        const input = document.querySelector('[data-slot="password-input-control"]') as HTMLInputElement;
        const toggle = screen.getByRole("button", { name: "Show password" });

        await user.click(toggle);
        expect(input).toHaveAttribute("type", "text");
        expect(toggle).toHaveAttribute("aria-pressed", "true");
        expect(toggle).toHaveAttribute("data-visible");
        expect(onVisibleChange).toHaveBeenCalledWith(
            true,
            expect.objectContaining({ reason: "toggle-press" })
        );

        await user.click(toggle);
        expect(input).toHaveAttribute("type", "password");
        expect(toggle).toHaveAttribute("aria-pressed", "false");
        expect(onVisibleChange).toHaveBeenCalledWith(
            false,
            expect.objectContaining({ reason: "toggle-press" })
        );
    });

    it("supports keyboard activation with Space and Enter on the toggle", async () => {
        const user = userEvent.setup();

        render(<PasswordInput.Root defaultValue="keyboard-secret" />);

        const input = document.querySelector('[data-slot="password-input-control"]') as HTMLInputElement;
        const toggle = screen.getByRole("button", { name: "Show password" });

        toggle.focus();
        expect(toggle).toHaveFocus();

        await user.keyboard(" ");
        expect(input).toHaveAttribute("type", "text");
        expect(toggle).toHaveFocus();

        await user.keyboard("{Enter}");
        expect(input).toHaveAttribute("type", "password");
        expect(toggle).toHaveFocus();
    });

    it("supports defaultVisible and controlled value/visible modes", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();
        const onVisibleChange = vi.fn();

        const { unmount } = render(
            <PasswordInput.Root
                defaultValue="maple-orbit-42"
                defaultVisible
            />
        );

        expect(
            document.querySelector('[data-slot="password-input-control"]')
        ).toHaveAttribute("type", "text");
        unmount();

        render(
            <PasswordInput.Root
                onValueChange={onValueChange}
                onVisibleChange={onVisibleChange}
                value="abc"
                visible={false}
            />
        );

        const input = document.querySelector('[data-slot="password-input-control"]') as HTMLInputElement;
        expect(input).toHaveAttribute("type", "password");
        expect(input).toHaveValue("abc");

        await user.type(input, "d");
        expect(onValueChange).toHaveBeenCalledWith(
            "abcd",
            expect.objectContaining({ reason: "input-change" })
        );
        expect(input).toHaveValue("abc");

        await user.click(screen.getByRole("button", { name: "Show password" }));
        expect(onVisibleChange).toHaveBeenCalledWith(true, expect.anything());
        expect(input).toHaveAttribute("type", "password");
    });

    it("cancels visibility changes when details.cancel() is called", async () => {
        const user = userEvent.setup();

        render(
            <PasswordInput.Root
                defaultValue="locked"
                onVisibleChange={(_next, details) => details.cancel()}
            />
        );

        const input = document.querySelector('[data-slot="password-input-control"]') as HTMLInputElement;
        await user.click(screen.getByRole("button", { name: "Show password" }));
        expect(input).toHaveAttribute("type", "password");
    });

    it("participates in forms, hides password on submit, and resets to defaultValue", async () => {
        const user = userEvent.setup();
        let submittedPassword: FormDataEntryValue | null = null;

        render(
            <form
                data-testid="login-form"
                onSubmit={(event) => {
                    event.preventDefault();
                    submittedPassword = new FormData(event.currentTarget).get("password");
                }}
            >
                <PasswordInput.Root
                    defaultValue="initial"
                    name="password"
                />
                <button type="submit">Sign In</button>
            </form>
        );

        const form = screen.getByTestId("login-form") as HTMLFormElement;
        const input = document.querySelector('[data-slot="password-input-control"]') as HTMLInputElement;
        const toggle = screen.getByRole("button", { name: "Show password" });

        await user.click(toggle);
        expect(input).toHaveAttribute("type", "text");

        await user.click(screen.getByRole("button", { name: "Sign In" }));
        await waitFor(() => {
            expect(submittedPassword).toBe("initial");
            expect(input).toHaveAttribute("type", "password");
        });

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

    it("handles disabled, readOnly, and invalid states", async () => {
        const user = userEvent.setup();

        render(
            <>
                <PasswordInput.Root
                    defaultValue="secret"
                    disabled
                >
                    <PasswordInput.Input aria-label="Disabled password" />
                    <PasswordInput.Toggle aria-label="Toggle disabled" />
                </PasswordInput.Root>
                <PasswordInput.Root
                    defaultValue="readonly-key"
                    readOnly
                >
                    <PasswordInput.Input aria-label="Readonly password" />
                    <PasswordInput.Toggle aria-label="Toggle readonly" />
                </PasswordInput.Root>
                <PasswordInput.Root invalid>
                    <PasswordInput.Input aria-label="Invalid password" />
                    <PasswordInput.Toggle aria-label="Toggle invalid" />
                </PasswordInput.Root>
            </>
        );

        const disabledInput = screen.getByLabelText("Disabled password");
        const disabledToggle = screen.getByRole("button", { name: "Toggle disabled" });
        expect(disabledInput).toBeDisabled();
        expect(disabledToggle).toBeDisabled();

        const readonlyInput = screen.getByLabelText("Readonly password");
        const readonlyToggle = screen.getByRole("button", { name: "Toggle readonly" });
        expect(readonlyInput).toHaveAttribute("readonly");
        await user.click(readonlyToggle);
        expect(readonlyInput).toHaveAttribute("type", "text");

        const invalidInput = screen.getByLabelText("Invalid password");
        expect(invalidInput).toHaveAttribute("aria-invalid", "true");
        expect(invalidInput).toHaveAttribute("data-invalid");
    });

    it("integrates with Field labels, hints, required, and invalid states", () => {
        render(
            <Field.Root
                invalid
                required
            >
                <Field.Label>Password</Field.Label>
                <PasswordInput.Root name="password" />
                <Field.Error>Password is required</Field.Error>
            </Field.Root>
        );

        const input = screen.getByLabelText(/^Password/);
        expect(input).toHaveAttribute("aria-invalid", "true");
        expect(input).toHaveAttribute("data-invalid");
        expect(document.querySelector('[data-slot="password-input"]')).toHaveAttribute(
            "data-required"
        );
        expect(screen.getAllByText("Password is required").length).toBeGreaterThan(0);
    });

    it("supports createPasswordInputController actions", async () => {
        const controller = PasswordInput.createPasswordInputController();

        render(
            <PasswordInput.Root
                autoComplete="new-password"
                controller={controller}
            />
        );

        const input = document.querySelector('[data-slot="password-input-control"]') as HTMLInputElement;
        expect(input).toHaveAttribute("autocomplete", "new-password");

        act(() => {
            controller.setValue("plum-kettle-42");
            controller.setVisible(true);
        });
        await waitFor(() => {
            expect(controller.getValue()).toBe("plum-kettle-42");
            expect(controller.isVisible()).toBe(true);
            expect(input).toHaveValue("plum-kettle-42");
            expect(input).toHaveAttribute("type", "text");
        });

        act(() => {
            controller.toggleVisible();
        });
        await waitFor(() => {
            expect(controller.isVisible()).toBe(false);
            expect(input).toHaveAttribute("type", "password");
        });

        act(() => {
            controller.clear();
        });
        await waitFor(() => {
            expect(controller.getValue()).toBe("");
        });
    });

    it("supports custom compound render function children with state", async () => {
        const user = userEvent.setup();

        render(
            <PasswordInput.Root defaultValue="hello">
                <PasswordInput.Input placeholder="Enter secret" />
                <PasswordInput.Toggle aria-label="Reveal">
                    {(state) => (state.visible ? "Hide" : "Show")}
                </PasswordInput.Toggle>
            </PasswordInput.Root>
        );

        expect(screen.getByPlaceholderText("Enter secret")).toBeInTheDocument();
        const toggle = screen.getByRole("button", { name: "Reveal" });
        expect(toggle).toHaveTextContent("Show");

        await user.click(toggle);
        expect(toggle).toHaveTextContent("Hide");
    });

    it("keeps explicit id and toggle aria-controls in sync and forwards aria-invalid/aria-describedby to input", () => {
        render(
            <>
                <span id="pw-help">Use 12+ chars</span>
                <PasswordInput.Root
                    aria-describedby="pw-help"
                    aria-invalid="true"
                    id="pw"
                />
            </>
        );

        const root = document.querySelector('[data-slot="password-input"]');
        const input = document.querySelector('[data-slot="password-input-control"]');
        const toggle = screen.getByRole("button", { name: "Show password" });

        expect(input).toHaveAttribute("id", "pw");
        expect(toggle).toHaveAttribute("aria-controls", "pw");
        expect(input).toHaveAttribute("aria-describedby", "pw-help");
        expect(input).toHaveAttribute("aria-invalid", "true");
        expect(root).not.toHaveAttribute("aria-describedby");
        expect(root).not.toHaveAttribute("aria-invalid");
    });
});
