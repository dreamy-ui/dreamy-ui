import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CheckboxGroup } from "../checkbox";
import * as Field from "../field";
import { render } from "../test/render";
import * as CheckboxCard from "./index";

describe("CheckboxCard", () => {
    it("exposes a checkbox role as the only checkbox widget", () => {
        render(
            <CheckboxCard.Root aria-label="Pro plan">
                <CheckboxCard.Header>
                    <CheckboxCard.Title>Pro</CheckboxCard.Title>
                    <CheckboxCard.Checkbox />
                </CheckboxCard.Header>
                <CheckboxCard.Description>For teams</CheckboxCard.Description>
            </CheckboxCard.Root>
        );

        const controls = screen.getAllByRole("checkbox");

        expect(controls).toHaveLength(1);
        expect(controls[0]).toHaveAttribute("aria-checked", "false");
        expect(controls[0]).toHaveAttribute("data-slot", "root");
    });

    it("marks the visual checkbox control and icon as decorative", () => {
        render(
            <CheckboxCard.Root defaultChecked>
                <CheckboxCard.Header>
                    <CheckboxCard.Title>Pro</CheckboxCard.Title>
                    <CheckboxCard.Checkbox />
                </CheckboxCard.Header>
            </CheckboxCard.Root>
        );

        const control = document.querySelector('[data-part="control"]');
        const icon = document.querySelector('[data-part="icon"]');

        expect(control).toHaveAttribute("aria-hidden", "true");
        expect(icon).toHaveAttribute("aria-hidden", "true");
    });

    it("toggles with Space and root click", async () => {
        const user = userEvent.setup();
        const onCheckedChange = vi.fn();

        render(
            <CheckboxCard.Root
                data-testid="card"
                onCheckedChange={onCheckedChange}
            >
                <CheckboxCard.Header>
                    <CheckboxCard.Title>Pro</CheckboxCard.Title>
                    <CheckboxCard.Checkbox />
                </CheckboxCard.Header>
            </CheckboxCard.Root>
        );

        const control = screen.getByRole("checkbox");

        control.focus();
        await user.keyboard(" ");
        expect(control).toHaveAttribute("aria-checked", "true");
        expect(onCheckedChange).toHaveBeenCalledWith(true, expect.anything());

        await user.click(screen.getByTestId("card"));
        expect(control).toHaveAttribute("aria-checked", "false");
    });

    it("wires Field describedby and expects Field invalid on the control", () => {
        render(
            <Field.Root invalid>
                <Field.Label>Add-ons</Field.Label>
                <CheckboxCard.Root>
                    <CheckboxCard.Header>
                        <CheckboxCard.Title>Analytics</CheckboxCard.Title>
                        <CheckboxCard.Checkbox />
                    </CheckboxCard.Header>
                </CheckboxCard.Root>
                <Field.Error>Select at least one</Field.Error>
            </Field.Root>
        );

        const control = screen.getByRole("checkbox");

        expect(control.getAttribute("aria-describedby")).toBeTruthy();
        expect(control).toHaveAttribute("aria-invalid", "true");
    });

    it("does not toggle when disabled", async () => {
        const user = userEvent.setup();
        const onCheckedChange = vi.fn();

        render(
            <CheckboxCard.Root
                disabled
                onCheckedChange={onCheckedChange}
            >
                <CheckboxCard.Header>
                    <CheckboxCard.Title>Disabled</CheckboxCard.Title>
                    <CheckboxCard.Checkbox />
                </CheckboxCard.Header>
            </CheckboxCard.Root>
        );

        const control = screen.getByRole("checkbox");

        expect(control).toHaveAttribute("data-disabled", "");
        await user.click(control);
        expect(onCheckedChange).not.toHaveBeenCalled();
    });

    it("supports controlled checked state and CheckboxGroup", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        const { rerender } = render(
            <CheckboxCard.Root checked>
                <CheckboxCard.Header>
                    <CheckboxCard.Title>Controlled</CheckboxCard.Title>
                    <CheckboxCard.Checkbox />
                </CheckboxCard.Header>
            </CheckboxCard.Root>
        );

        expect(screen.getByRole("checkbox")).toHaveAttribute("aria-checked", "true");

        rerender(
            <CheckboxGroup
                defaultValue={["a"]}
                onValueChange={onValueChange}
            >
                <CheckboxCard.Root value="a">
                    <CheckboxCard.Header>
                        <CheckboxCard.Title>Option A</CheckboxCard.Title>
                        <CheckboxCard.Checkbox />
                    </CheckboxCard.Header>
                </CheckboxCard.Root>
                <CheckboxCard.Root value="b">
                    <CheckboxCard.Header>
                        <CheckboxCard.Title>Option B</CheckboxCard.Title>
                        <CheckboxCard.Checkbox />
                    </CheckboxCard.Header>
                </CheckboxCard.Root>
            </CheckboxGroup>
        );

        const boxes = screen.getAllByRole("checkbox");
        expect(boxes[0]).toHaveAttribute("aria-checked", "true");
        expect(boxes[1]).toHaveAttribute("aria-checked", "false");

        await user.click(boxes[1]);
        expect(onValueChange).toHaveBeenCalledWith(["a", "b"], expect.anything());
    });

    it("uses card content for the accessible name", () => {
        render(
            <CheckboxCard.Root>
                <CheckboxCard.Header>
                    <CheckboxCard.Title>Analytics</CheckboxCard.Title>
                    <CheckboxCard.Checkbox />
                </CheckboxCard.Header>
            </CheckboxCard.Root>
        );

        expect(screen.getByRole("checkbox", { name: /analytics/i })).toBeInTheDocument();
    });

    it("omits type=button on div root, preserves consumer aria-describedby, and handles icon={null}", () => {
        render(
            <CheckboxCard.Root
                aria-describedby="card-extra-desc"
                icon={null}
            >
                <CheckboxCard.Header>
                    <CheckboxCard.Title>Plain</CheckboxCard.Title>
                    <CheckboxCard.Checkbox />
                </CheckboxCard.Header>
            </CheckboxCard.Root>
        );

        const card = screen.getByRole("checkbox");
        expect(card).not.toHaveAttribute("type");
        expect(card.getAttribute("aria-describedby")).toContain("card-extra-desc");
    });

    it("supports indeterminate, readOnly, and controllers", async () => {
        const user = userEvent.setup();
        const cardCtrl = CheckboxCard.createCheckboxController();
        const groupCtrl = CheckboxCard.createCheckboxGroupController<string>();

        render(
            <>
                <CheckboxCard.Root
                    checked="indeterminate"
                    data-testid="indeterminate-card"
                >
                    <CheckboxCard.Header>
                        <CheckboxCard.Title>Mixed</CheckboxCard.Title>
                        <CheckboxCard.Checkbox />
                    </CheckboxCard.Header>
                </CheckboxCard.Root>
                <CheckboxCard.Root
                    controller={cardCtrl}
                    defaultChecked
                    readOnly
                >
                    <CheckboxCard.Header>
                        <CheckboxCard.Title>ReadOnly</CheckboxCard.Title>
                        <CheckboxCard.Checkbox />
                    </CheckboxCard.Header>
                </CheckboxCard.Root>
                <CheckboxGroup
                    aria-label="Cards"
                    controller={groupCtrl}
                    defaultValue={["one"]}
                >
                    <CheckboxCard.Root value="one">
                        <CheckboxCard.Header>
                            <CheckboxCard.Title>One</CheckboxCard.Title>
                            <CheckboxCard.Checkbox />
                        </CheckboxCard.Header>
                    </CheckboxCard.Root>
                    <CheckboxCard.Root value="two">
                        <CheckboxCard.Header>
                            <CheckboxCard.Title>Two</CheckboxCard.Title>
                            <CheckboxCard.Checkbox />
                        </CheckboxCard.Header>
                    </CheckboxCard.Root>
                </CheckboxGroup>
            </>
        );

        const indeterminateCard = screen.getByTestId("indeterminate-card");
        expect(indeterminateCard).toHaveAttribute("aria-checked", "mixed");
        expect(indeterminateCard).toHaveAttribute("data-indeterminate", "");

        const readOnlyCard = screen.getByRole("checkbox", { name: /readonly/i });
        expect(readOnlyCard).toHaveAttribute("data-readonly", "");
        await user.click(readOnlyCard);
        expect(readOnlyCard).toHaveAttribute("aria-checked", "true");

        act(() => {
            groupCtrl.setValue(["one", "two"]);
        });
        expect(groupCtrl.getValue()).toEqual(["one", "two"]);
        expect(screen.getByRole("checkbox", { name: /two/i })).toHaveAttribute(
            "aria-checked",
            "true"
        );
    });

    it("skips duplicate field id and required when inside Field.Root + CheckboxGroup", async () => {
        render(
            <form>
                <Field.Root id="addons-field">
                    <Field.Label>Add-ons</Field.Label>
                    <CheckboxGroup
                        name="addons"
                        required
                    >
                        <CheckboxCard.Root value="a">
                            <CheckboxCard.Header>
                                <CheckboxCard.Title>Card A</CheckboxCard.Title>
                                <CheckboxCard.Checkbox />
                            </CheckboxCard.Header>
                        </CheckboxCard.Root>
                        <CheckboxCard.Root value="b">
                            <CheckboxCard.Header>
                                <CheckboxCard.Title>Card B</CheckboxCard.Title>
                                <CheckboxCard.Checkbox />
                            </CheckboxCard.Header>
                        </CheckboxCard.Root>
                    </CheckboxGroup>
                </Field.Root>
            </form>
        );

        const cardA = screen.getByRole("checkbox", { name: /card a/i });
        const cardB = screen.getByRole("checkbox", { name: /card b/i });

        expect(cardA).not.toHaveAttribute("id", "addons-field");
        expect(cardB).not.toHaveAttribute("id", "addons-field");
        expect(cardA.id).not.toBe(cardB.id);
        expect(cardA).not.toHaveAttribute("aria-required", "true");
        await waitFor(() => {
            expect(cardB).not.toHaveAttribute("aria-required", "true");
        });
    });
});
