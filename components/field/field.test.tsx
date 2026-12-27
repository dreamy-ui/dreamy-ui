import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps } from "react";
import { describe, expect, it, vi } from "vitest";
import { Input } from "../input";
import { render } from "../test/render";
import * as Field from "./index";

describe("Field", () => {
    it("associates the label with the control via htmlFor, id, and UI SDK slots", async () => {
        render(
            <Field.Root id="username">
                <Field.Label>Username</Field.Label>
                <Input />
            </Field.Root>
        );

        expect(document.querySelector('[data-slot="field"]')).toBeInTheDocument();

        const input = screen.getByRole("textbox");
        const label = screen.getByText("Username");

        expect(input).toHaveAttribute("id", "username");
        await waitFor(() => expect(label).toHaveAttribute("for", "username"));
        expect(label.tagName).toBe("LABEL");
        expect(label).toHaveAttribute("data-slot", "field-label");
    });

    it("wires hint into aria-describedby", async () => {
        render(
            <Field.Root id="email">
                <Field.Label>Email</Field.Label>
                <Input />
                <Field.Hint>Use your work email.</Field.Hint>
            </Field.Root>
        );

        const input = screen.getByRole("textbox");
        const hint = screen.getByText("Use your work email.");

        expect(hint).toHaveAttribute("id", "email-hint");
        expect(hint).toHaveAttribute("data-slot", "field-description");
        await waitFor(() => {
            expect(input.getAttribute("aria-describedby") ?? "").toContain("email-hint");
        });
    });

    it("shows error text when invalid and wires it into aria-describedby", async () => {
        render(
            <Field.Root
                id="email"
                invalid
            >
                <Field.Label>Email</Field.Label>
                <Input />
                <Field.Error>Enter a valid email.</Field.Error>
            </Field.Root>
        );

        const input = screen.getByRole("textbox");
        const error = screen.getByText("Enter a valid email.");

        expect(error).toBeVisible();
        expect(error).toHaveAttribute("id", "email-feedback");
        expect(error).toHaveAttribute("data-slot", "field-error");
        expect(input).toHaveAttribute("aria-invalid", "true");
        await waitFor(() => {
            expect(input.getAttribute("aria-describedby") ?? "").toContain("email-feedback");
        });
    });

    it("hides hint when invalid so describedby points at the error", async () => {
        render(
            <Field.Root
                id="email"
                invalid
            >
                <Field.Label>Email</Field.Label>
                <Input />
                <Field.Hint>Use your work email.</Field.Hint>
                <Field.Error>Enter a valid email.</Field.Error>
            </Field.Root>
        );

        expect(screen.queryByText("Use your work email.")).not.toBeInTheDocument();
        expect(screen.getByText("Enter a valid email.")).toBeVisible();
        await waitFor(() => {
            expect(screen.getByRole("textbox").getAttribute("aria-describedby") ?? "").toContain(
                "email-feedback"
            );
        });
    });

    it("shows a required indicator and marks the control as required", () => {
        render(
            <Field.Root
                id="email"
                required
            >
                <Field.Label>Email</Field.Label>
                <Input />
            </Field.Root>
        );

        const indicator = screen.getByText("*");
        const input = screen.getByRole("textbox");

        expect(indicator).toHaveAttribute("aria-hidden", "true");
        expect(indicator).toHaveAttribute("role", "presentation");
        expect(input).toBeRequired();
        expect(input).toHaveAttribute("aria-required", "true");
    });

    it("marks ErrorIcon as decorative relative to error text", () => {
        render(
            <Field.Root invalid>
                <Field.Label>Email</Field.Label>
                <Input />
                <Field.Error>
                    <Field.ErrorIcon />
                    Enter a valid email.
                </Field.Error>
            </Field.Root>
        );

        const errorIcon = document.querySelector('[data-part="errorIcon"]');
        expect(errorIcon).toHaveAttribute("aria-hidden", "true");
        expect(screen.getByText("Enter a valid email.")).toBeVisible();
    });

    it("supports label/hint/error shortcut props with invalid", () => {
        render(
            <Field.Root
                error="Too short"
                hint="At least 3 characters"
                id="username"
                invalid
                label="Username"
            >
                <Input />
            </Field.Root>
        );

        expect(screen.getByText("Username")).toBeInTheDocument();
        expect(screen.queryByText("At least 3 characters")).not.toBeInTheDocument();
        expect(screen.getByText("Too short")).toBeVisible();
    });

    it("connects Field.Label to Field.Control without explicit Field.Root id", async () => {
        render(
            <Field.Root name="department">
                <Field.Label>Department</Field.Label>
                <Field.Control render={<select />}>
                    <option value="design">Design</option>
                    <option value="engineering">Engineering</option>
                </Field.Control>
            </Field.Root>
        );

        const label = screen.getByText("Department");
        const select = screen.getByRole("combobox", { name: "Department" });

        expect(select).toHaveAttribute("data-part", "control");
        expect(select).toHaveAttribute("name", "department");
        await waitFor(() => {
            expect(label).toHaveAttribute("for", select.id);
        });
    });

    it("connects Field.Label to a custom control via useFieldControl() without explicit id", async () => {
        function CustomPhoneInput(props: ComponentProps<"input">) {
            const field = Field.useFieldControl();
            const inputProps = {
                type: "tel",
                name: field?.name,
                ...props,
                "data-slot": "phone-input"
            };
            return <input {...(field ? field.props(inputProps) : inputProps)} />;
        }

        render(
            <Field.Root name="phone">
                <Field.Label>Phone</Field.Label>
                <CustomPhoneInput />
            </Field.Root>
        );

        const label = screen.getByText("Phone");
        const input = screen.getByRole("textbox", { name: "Phone" });

        expect(input).toHaveAttribute("name", "phone");
        await waitFor(() => {
            expect(label).toHaveAttribute("for", input.id);
        });
    });

    it("supports render and state-function children on Label, Hint, and Error", async () => {
        render(
            <Field.Root
                invalid
                required
            >
                <Field.Label
                    render={(props) => (
                        <label
                            {...props}
                            data-testid="custom-label"
                        />
                    )}
                >
                    {(state) => (state.required ? "Required Email" : "Email")}
                </Field.Label>
                <Input />
                <Field.Error
                    match
                    render={(props, state) => (
                        <div
                            {...props}
                            data-testid="custom-error"
                        >
                            {state.invalid ? "Invalid field" : "Ok"}
                        </div>
                    )}
                />
            </Field.Root>
        );

        await waitFor(() => {
            expect(screen.getByTestId("custom-label")).toHaveTextContent("Required Email*");
        });
        expect(screen.getByTestId("custom-error")).toHaveTextContent("Invalid field");
    });

    it("supports Field.Hint state-function children when valid", () => {
        render(
            <Field.Root>
                <Field.Label>Handle</Field.Label>
                <Input />
                <Field.Hint>{(state) => (state.invalid ? "Bad" : "Looks good")}</Field.Hint>
            </Field.Root>
        );

        expect(screen.getByText("Looks good")).toBeInTheDocument();
    });

    it("supports Field.Set, Field.Legend, and Field.Group with disabled propagation", () => {
        render(
            <Field.Set disabled>
                <Field.Legend>Billing</Field.Legend>
                <Field.Group>
                    <Field.Root name="street">
                        <Field.Label>Street</Field.Label>
                        <Input />
                    </Field.Root>
                </Field.Group>
            </Field.Set>
        );

        const fieldset = document.querySelector('[data-part="set"]');
        const legend = document.querySelector('[data-part="legend"]');
        const group = document.querySelector('[data-part="group"]');
        const input = screen.getByRole("textbox", { name: "Street" });

        expect(fieldset).toHaveAttribute("data-slot", "field-set");
        expect(legend).toHaveAttribute("data-slot", "field-legend");
        expect(group).toHaveAttribute("data-slot", "field-group");
        expect(input).toBeDisabled();
    });

    it("validates on submit and hides native errors on form reset", async () => {
        const user = userEvent.setup();
        const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());

        const { container } = render(
            <form
                noValidate
                onSubmit={(e) => {
                    if (!e.currentTarget.checkValidity()) {
                        e.preventDefault();
                        return;
                    }
                    onSubmit(e);
                }}
            >
                <Field.Root name="email">
                    <Field.Label>Email</Field.Label>
                    <Input
                        required
                        type="email"
                    />
                    <Field.Error match="valueMissing">Enter your email.</Field.Error>
                </Field.Root>
                <button type="submit">Submit</button>
            </form>
        );

        const form = container.querySelector("form") as HTMLFormElement;
        const input = screen.getByRole("textbox", { name: "Email" });

        fireEvent.invalid(input);
        await waitFor(() => {
            expect(screen.getByText("Enter your email.")).toBeVisible();
        });

        await user.type(input, "a@b.com");
        await waitFor(() => {
            expect(screen.queryByText("Enter your email.")).not.toBeInTheDocument();
        });

        act(() => {
            form.reset();
        });
        await waitFor(() => {
            expect(input).toHaveValue("");
        });
    });

    it("aligns Field.Label htmlFor with Field.Control id even when Field.Root has an explicit id", async () => {
        render(
            <Field.Root
                id="dept-field"
                name="department"
                readOnly
                required
            >
                <Field.Label>Department</Field.Label>
                <Field.Control />
            </Field.Root>
        );

        const label = screen.getByText("Department");
        const input = screen.getByRole("textbox");

        expect(input).toBeRequired();
        expect(input).toHaveAttribute("readonly");
        expect(input).toHaveAttribute("aria-required", "true");
        expect(input).toHaveAttribute("aria-readonly", "true");
        await waitFor(() => {
            expect(label).toHaveAttribute("for", input.id);
        });
    });

    it("merges Field.Label render element handlers instead of overwriting them", async () => {
        const user = userEvent.setup();
        const onClick = vi.fn();

        render(
            <Field.Root>
                <Field.Label
                    render={
                        <label
                            data-testid="merged-label"
                            onClick={onClick}
                        />
                    }
                >
                    Merged
                </Field.Label>
                <Input />
            </Field.Root>
        );

        const label = screen.getByTestId("merged-label");
        await user.click(label);
        expect(onClick).toHaveBeenCalledTimes(1);
    });
});
