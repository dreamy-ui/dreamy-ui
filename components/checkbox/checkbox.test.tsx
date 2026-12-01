import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import * as Field from "../field";
import { render } from "../test/render";
import {
    Checkbox,
    CheckboxGroup,
    createCheckboxController,
    createCheckboxGroupController
} from "./index";

describe("Checkbox", () => {
    it("exposes a checkbox role and toggles with Space", async () => {
        const user = userEvent.setup();

        render(<Checkbox>Accept terms</Checkbox>);

        const control = screen.getByRole("checkbox", { name: "Accept terms" });

        expect(control).toHaveAttribute("aria-checked", "false");

        control.focus();
        await user.keyboard(" ");

        expect(control).toHaveAttribute("aria-checked", "true");
    });

    it("marks the icon as decorative", () => {
        render(<Checkbox defaultChecked>Accept terms</Checkbox>);

        const icon = document.querySelector('[data-part="icon"]');

        expect(icon).toHaveAttribute("aria-hidden", "true");
    });

    it("wires Field label and describedby, and expects Field invalid", async () => {
        render(
            <Field.Root
                invalid
                required
            >
                <Field.Label>Accept terms</Field.Label>
                <Checkbox />
                <Field.Error>Required</Field.Error>
            </Field.Root>
        );

        const control = screen.getByRole("checkbox");
        const label = screen.getByText("Accept terms");

        await waitFor(() => expect(label).toHaveAttribute("for", control.id));
        expect(control).toHaveAttribute("aria-required", "true");
        expect(control.getAttribute("aria-describedby")).toBeTruthy();
        expect(control).toHaveAttribute("data-invalid", "");
    });

    it("calls onCheckedChange when toggled", async () => {
        const user = userEvent.setup();
        const onCheckedChange = vi.fn();

        render(
            <Checkbox
                defaultChecked={false}
                onCheckedChange={onCheckedChange}
            >
                Notifications
            </Checkbox>
        );

        await user.click(screen.getByText("Notifications"));

        expect(onCheckedChange).toHaveBeenCalled();
        expect(onCheckedChange.mock.calls.at(-1)?.[0]).toBe(true);
    });

    it("supports controlled and indeterminate state", () => {
        const { container, rerender } = render(
            <Checkbox checked="indeterminate">Select all</Checkbox>
        );

        const control = screen.getByRole("checkbox");
        const input = container.querySelector(
            'input[type="checkbox"]'
        ) as HTMLInputElement;

        expect(control).toHaveAttribute("aria-checked", "mixed");
        expect(input.indeterminate).toBe(true);

        rerender(<Checkbox checked={false}>Select all</Checkbox>);

        expect(control).toHaveAttribute("aria-checked", "false");
        expect(input.indeterminate).toBe(false);
    });

    it("does not toggle when disabled", async () => {
        const user = userEvent.setup();
        const onCheckedChange = vi.fn();

        render(
            <Checkbox
                disabled
                onCheckedChange={onCheckedChange}
            >
                Disabled
            </Checkbox>
        );

        const control = screen.getByRole("checkbox");

        expect(control).toHaveAttribute("data-disabled", "");
        await user.click(control);
        expect(onCheckedChange).not.toHaveBeenCalled();
    });

    it("exposes an accessible group name for CheckboxGroup", () => {
        render(
            <Field.Root>
                <Field.Label>Features</Field.Label>
                <CheckboxGroup
                    aria-labelledby="features-label"
                    defaultValue={["a"]}
                    role="group"
                >
                    <span
                        hidden
                        id="features-label"
                    >
                        Features
                    </span>
                    <Checkbox value="a">Alpha</Checkbox>
                    <Checkbox value="b">Beta</Checkbox>
                </CheckboxGroup>
            </Field.Root>
        );

        expect(screen.getAllByRole("group", { name: "Features" }).length).toBeGreaterThan(0);
        expect(screen.getAllByRole("checkbox")).toHaveLength(2);
    });

    it("forwards CheckboxGroup recipe variants to each checkbox", () => {
        const { container } = render(
            <CheckboxGroup
                scheme="success"
                defaultValue={["a"]}
            >
                <Checkbox value="a">Alpha</Checkbox>
            </CheckboxGroup>
        );

        const label = container.querySelector("label");
        expect(label?.className).toContain("checkbox--scheme_success");
    });

    it("supports createCheckboxController(), createCheckboxGroupController(), and details.cancel()", async () => {
        const user = userEvent.setup();
        const checkboxCtrl = createCheckboxController();
        const groupCtrl = createCheckboxGroupController<string>();

        render(
            <>
                <Checkbox
                    controller={checkboxCtrl}
                    defaultChecked={false}
                >
                    Single
                </Checkbox>
                <Checkbox
                    defaultChecked={false}
                    onCheckedChange={(_next, details) => details.cancel()}
                >
                    Locked
                </Checkbox>
                <CheckboxGroup
                    aria-label="Choices"
                    controller={groupCtrl}
                    defaultValue={["a"]}
                >
                    <Checkbox value="a">A</Checkbox>
                    <Checkbox value="b">B</Checkbox>
                </CheckboxGroup>
            </>
        );

        const single = screen.getByRole("checkbox", { name: "Single" });
        const locked = screen.getByRole("checkbox", { name: "Locked" });

        act(() => {
            checkboxCtrl.toggle();
        });
        expect(checkboxCtrl.getChecked()).toBe(true);
        expect(single).toHaveAttribute("aria-checked", "true");

        await user.click(locked);
        expect(locked).toHaveAttribute("aria-checked", "false");

        act(() => {
            groupCtrl.setValue(["a", "b"]);
        });
        expect(groupCtrl.getValue()).toEqual(["a", "b"]);
        expect(screen.getByRole("checkbox", { name: "B" })).toHaveAttribute("aria-checked", "true");
    });

    it("supports parent checkbox with allValues and skips duplicate field ids/required in CheckboxGroup", async () => {
        const user = userEvent.setup();

        const { container } = render(
            <form>
                <Field.Root id="toppings-field">
                    <Field.Label>Toppings</Field.Label>
                    <CheckboxGroup
                        allValues={["cheese", "olives"]}
                        defaultValue={["cheese"]}
                        name="toppings"
                        required
                    >
                        <Checkbox parent>Select all</Checkbox>
                        <Checkbox value="cheese">Cheese</Checkbox>
                        <Checkbox value="olives">Olives</Checkbox>
                    </CheckboxGroup>
                </Field.Root>
            </form>
        );

        const parent = screen.getByRole("checkbox", { name: "Select all" });
        const cheese = screen.getByRole("checkbox", { name: "Cheese" });
        const olives = screen.getByRole("checkbox", { name: "Olives" });

        expect(parent).toHaveAttribute("aria-checked", "mixed");
        expect(cheese).not.toHaveAttribute("id", "toppings-field");
        expect(olives).not.toHaveAttribute("id", "toppings-field");
        expect(cheese.id).not.toBe(olives.id);

        const hiddenInputs = container.querySelectorAll('input[type="checkbox"]');
        // Individual checkboxes inside required CheckboxGroup should not all require being checked
        expect(cheese).not.toHaveAttribute("aria-required", "true");
        expect(olives).not.toHaveAttribute("aria-required", "true");
        expect(hiddenInputs.length).toBeGreaterThan(0);

        await user.click(parent);
        expect(parent).toHaveAttribute("aria-checked", "true");
        expect(olives).toHaveAttribute("aria-checked", "true");
    });

    it("supports render prop on Checkbox and CheckboxGroup and passes ARIA props to role=group", async () => {
        const user = userEvent.setup();

        render(
            <CheckboxGroup
                aria-label="Custom group"
                data-testid="group-el"
                defaultValue={["design"]}
                render={(props) => (
                    <section
                        {...props}
                        data-custom-group="true"
                    />
                )}
            >
                <Checkbox
                    render={(props, state) => (
                        <button
                            {...props}
                            data-custom-item={String(state.checked)}
                            type="button"
                        >
                            Design
                        </button>
                    )}
                    value="design"
                />
            </CheckboxGroup>
        );

        const group = screen.getByTestId("group-el");
        expect(group).toHaveAttribute("role", "group");
        expect(group).toHaveAttribute("aria-label", "Custom group");
        expect(group).toHaveAttribute("data-custom-group", "true");

        const btn = screen.getByRole("checkbox", { name: "Design" });
        expect(btn).toHaveAttribute("data-custom-item", "true");

        await user.click(btn);
        expect(btn).toHaveAttribute("data-custom-item", "false");
    });

    it("keeps readOnly checkbox unchangeable and restores defaultChecked on form reset", async () => {
        const user = userEvent.setup();

        const { container } = render(
            <form>
                <Checkbox
                    defaultChecked
                    name="locked"
                    readOnly
                >
                    Locked
                </Checkbox>
                <Checkbox
                    defaultChecked={false}
                    name="opt"
                >
                    Optional
                </Checkbox>
            </form>
        );

        const form = container.querySelector("form") as HTMLFormElement;
        const locked = screen.getByRole("checkbox", { name: "Locked" });
        const opt = screen.getByRole("checkbox", { name: "Optional" });

        await user.click(locked);
        expect(locked).toHaveAttribute("aria-checked", "true");

        await user.click(opt);
        expect(opt).toHaveAttribute("aria-checked", "true");

        act(() => {
            form.reset();
        });
        await waitFor(() => {
            expect(opt).toHaveAttribute("aria-checked", "false");
        });
    });
});
