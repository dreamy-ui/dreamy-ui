import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import * as Accordion from "../accordion";
import * as Drawer from "../drawer";
import * as Field from "../field";
import * as Modal from "../modal";
import * as Popover from "../popover";
import { render } from "../test/render";
import * as Select from "./index";
import { select as selectRecipe } from "./select";

const fruits = [
    { value: "strawberry", label: "Strawberry" },
    { value: "banana", label: "Banana" },
    { value: "orange", label: "Orange" }
];

describe("Select", () => {
    it("names the trigger from Field and reflects closed combobox state", () => {
        render(
            <Field.Root>
                <Field.Label>Fruit</Field.Label>
                <Select.Root items={fruits}>
                    <Select.Trigger placeholder="Select a fruit" />
                    <Select.Content />
                </Select.Root>
            </Field.Root>
        );

        const trigger = screen.getByRole("combobox", { name: /fruit|select a fruit/i });

        expect(trigger).toHaveAttribute("data-slot", "select-trigger");
        expect(trigger).toHaveAttribute("aria-haspopup", "listbox");
        expect(trigger).toHaveAttribute("aria-expanded", "false");
    });

    it("navigates options with the keyboard and returns focus to the trigger", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <Select.Root
                items={fruits}
                onValueChange={onValueChange}
                reduceMotion
            >
                <Select.Trigger
                    aria-label="Fruit"
                    placeholder="Select a fruit"
                />
                <Select.Content />
            </Select.Root>
        );

        const trigger = screen.getByRole("combobox", { name: "Fruit" });

        trigger.focus();
        await user.keyboard("{ArrowDown}");

        expect(trigger).toHaveAttribute("aria-expanded", "true");
        expect(await screen.findByRole("listbox")).toBeInTheDocument();

        await user.keyboard("{Enter}");

        await waitFor(function waitForSelection() {
            expect(onValueChange).toHaveBeenCalledWith("strawberry", expect.anything());
        });
        expect(trigger).toHaveAttribute("aria-expanded", "false");
        await waitFor(function waitForTriggerFocus() {
            expect(trigger).toHaveFocus();
        });
    });

    it("opens a listbox of options and selects by pointer", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <Select.Root
                items={fruits}
                onValueChange={onValueChange}
            >
                <Select.Trigger
                    aria-label="Fruit"
                    placeholder="Select a fruit"
                />
                <Select.Content />
            </Select.Root>
        );

        const trigger = screen.getByRole("combobox", { name: "Fruit" });

        await user.click(trigger);

        expect(trigger).toHaveAttribute("aria-expanded", "true");
        expect(await screen.findByRole("listbox")).toBeInTheDocument();
        expect(screen.getAllByRole("option")).toHaveLength(3);

        await user.click(screen.getByRole("option", { name: "Banana" }));

        await waitFor(function waitForSelection() {
            expect(onValueChange).toHaveBeenCalledWith("banana", expect.anything());
        });
        expect(trigger).toHaveAttribute("aria-expanded", "false");
        await waitFor(function waitForTriggerFocus() {
            expect(trigger).toHaveFocus();
        });
    });

    it("closes on Escape and returns focus to the trigger", async () => {
        const user = userEvent.setup();

        render(
            <Select.Root
                items={fruits}
                reduceMotion
            >
                <Select.Trigger
                    aria-label="Fruit"
                    placeholder="Select a fruit"
                />
                <Select.Content />
            </Select.Root>
        );

        const trigger = screen.getByRole("combobox", { name: "Fruit" });

        await user.click(trigger);
        expect(trigger).toHaveAttribute("aria-expanded", "true");

        await user.keyboard("{Escape}");

        await waitFor(function waitForClose() {
            expect(trigger).toHaveAttribute("aria-expanded", "false");
        });
        await waitFor(function waitForFocus() {
            expect(trigger).toHaveFocus();
        });
    });

    it("wires Field describedby and invalid onto the trigger", () => {
        render(
            <Field.Root invalid>
                <Field.Label>Country</Field.Label>
                <Select.Root items={fruits}>
                    <Select.Trigger placeholder="Select…" />
                    <Select.Content />
                </Select.Root>
                <Field.Error>Required</Field.Error>
            </Field.Root>
        );

        const trigger = screen.getByRole("combobox", { name: /country|select/i });

        expect(trigger.getAttribute("aria-describedby")).toBeTruthy();
        expect(trigger).toHaveAttribute("aria-invalid", "true");
    });

    it("marks chevron indicators as decorative", () => {
        render(
            <Select.Root items={fruits}>
                <Select.Trigger
                    aria-label="Fruit"
                    placeholder="Select a fruit"
                />
                <Select.Content />
            </Select.Root>
        );

        const svgs = screen.getByRole("combobox", { name: "Fruit" }).querySelectorAll("svg");

        for (const svg of svgs) {
            expect(svg).toHaveAttribute("aria-hidden", "true");
        }
    });

    it("supports controlled value and multiple mode", async () => {
        const { rerender } = render(
            <Select.Root
                items={fruits}
                value="banana"
            >
                <Select.Trigger
                    aria-label="Fruit"
                    placeholder="Select a fruit"
                />
                <Select.Content />
            </Select.Root>
        );

        expect(screen.getByRole("combobox", { name: "Fruit" })).toHaveTextContent("Banana");

        rerender(
            <Select.Root
                items={fruits}
                value="orange"
            >
                <Select.Trigger
                    aria-label="Fruit"
                    placeholder="Select a fruit"
                />
                <Select.Content />
            </Select.Root>
        );

        expect(screen.getByRole("combobox", { name: "Fruit" })).toHaveTextContent("Orange");
    });

    it("supports multiple selection mode", async () => {
        const user = userEvent.setup();
        const onMultipleChange = vi.fn();

        render(
            <Select.Root
                defaultValue={["strawberry"]}
                items={fruits}
                multiple
                onValueChange={onMultipleChange}
            >
                <Select.Trigger
                    aria-label="Fruits"
                    placeholder="Select fruits"
                />
                <Select.Content />
            </Select.Root>
        );

        await user.click(screen.getByRole("combobox", { name: "Fruits" }));
        await user.click(screen.getByRole("option", { name: "Banana" }));

        await waitFor(() => {
            expect(onMultipleChange).toHaveBeenCalledWith(
                ["strawberry", "banana"],
                expect.anything()
            );
        });
    });

    it("exposes a named clear button and submits form value under name", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <form>
                <Select.Root
                    clearable
                    defaultValue="banana"
                    items={fruits}
                    name="fruit"
                    onValueChange={onValueChange}
                >
                    <Select.Trigger
                        aria-label="Fruit"
                        placeholder="Select a fruit"
                    />
                    <Select.Content />
                </Select.Root>
            </form>
        );

        const clear = screen.getByRole("button", { name: "Clear selection" });
        const clearIcon = clear.querySelector("svg");
        expect(clearIcon).toHaveAttribute("aria-hidden", "true");

        const form = document.querySelector("form") as HTMLFormElement;
        expect(new FormData(form).get("fruit")).toBe("banana");

        await user.click(clear);

        await waitFor(() => {
            expect(onValueChange).toHaveBeenCalledWith(
                null,
                expect.objectContaining({ reason: "clear-press" })
            );
        });
        expect(screen.queryByRole("button", { name: "Clear selection" })).not.toBeInTheDocument();
    });

    it("supports declarative Group, Item, Label, and Separator without items prop", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <Select.Root
                onValueChange={onValueChange}
                placeholder="Select a font"
                reduceMotion
            >
                <Select.Label>Font</Select.Label>
                <Select.Trigger />
                <Select.Content>
                    <Select.Group>
                        <Select.GroupLabel>Sans serif</Select.GroupLabel>
                        <Select.Item value="inter">Inter</Select.Item>
                    </Select.Group>
                    <Select.Separator />
                    <Select.Group>
                        <Select.GroupLabel>Monospace</Select.GroupLabel>
                        <Select.Item value="geist-mono">Geist Mono</Select.Item>
                    </Select.Group>
                </Select.Content>
            </Select.Root>
        );

        const trigger = screen.getByRole("combobox", { name: "Font" });
        await user.click(trigger);

        expect(screen.getByText("Sans serif")).toBeInTheDocument();
        expect(screen.getByText("Monospace")).toBeInTheDocument();

        await user.click(screen.getByRole("option", { name: "Geist Mono" }));

        await waitFor(() => {
            expect(onValueChange).toHaveBeenCalledWith("geist-mono", expect.anything());
        });
        expect(trigger).toHaveTextContent("Geist Mono");
    });

    it("supports searchable Select.Content with Input, Empty, List, keywords, and emptyItems", async () => {
        const user = userEvent.setup();
        const plans = [
            { value: "free", label: "Free", keywords: ["hobby"] },
            { value: "pro", label: "Pro", keywords: ["team"] },
            { value: "enterprise", label: "Enterprise", keywords: ["custom"] }
        ];
        const recent = [{ value: "pro", label: "Pro" }];

        render(
            <Select.Root
                emptyItems={recent}
                items={plans}
                reduceMotion
            >
                <Select.Trigger
                    aria-label="Plan"
                    placeholder="Select a plan"
                />
                <Select.Content>
                    <Select.Input
                        aria-label="Search plans"
                        placeholder="Search..."
                    />
                    <Select.Empty>No plans found.</Select.Empty>
                    <Select.List />
                    <Select.Status>{(state) => `${state.count} shown`}</Select.Status>
                </Select.Content>
            </Select.Root>
        );

        await user.click(screen.getByRole("combobox", { name: "Plan" }));

        const search = await screen.findByLabelText("Search plans");
        expect(screen.getAllByRole("option")).toHaveLength(1);

        await user.type(search, "hobby");
        await waitFor(() => {
            expect(screen.getByRole("option", { name: "Free" })).toBeInTheDocument();
        });

        await user.clear(search);
        await user.type(search, "zzz");
        expect(await screen.findByText("No plans found.")).toBeInTheDocument();
    });

    it("supports SelectAll in multiple mode and ItemIcon with ValueIcon", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <Select.Root
                defaultValue={["start"]}
                multiple
                onValueChange={onValueChange}
                reduceMotion
            >
                <Select.Trigger aria-label="Align">
                    <Select.ValueIcon />
                    <Select.Value placeholder="Choose" />
                </Select.Trigger>
                <Select.Content>
                    <Select.SelectAll>
                        {(state) => (
                            <span>
                                {state.checked
                                    ? "All selected"
                                    : state.indeterminate
                                      ? "Some selected"
                                      : "Select all"}
                            </span>
                        )}
                    </Select.SelectAll>
                    <Select.Item
                        label="Start"
                        value="start"
                    >
                        <Select.ItemIcon>
                            <span data-testid="icon-start">S</span>
                        </Select.ItemIcon>
                        <Select.ItemText>Start</Select.ItemText>
                    </Select.Item>
                    <Select.Item
                        label="End"
                        value="end"
                    >
                        <Select.ItemIcon mirror>
                            <span data-testid="icon-end">E</span>
                        </Select.ItemIcon>
                        <Select.ItemText>End</Select.ItemText>
                    </Select.Item>
                </Select.Content>
            </Select.Root>
        );

        const trigger = screen.getByRole("combobox", { name: "Align" });
        expect(trigger).toHaveTextContent("S");
        expect(trigger).toHaveTextContent("Start");

        await user.click(trigger);
        const selectAll = screen.getByText("Some selected");
        await user.click(selectAll);

        await waitFor(() => {
            expect(onValueChange).toHaveBeenCalledWith(["start", "end"], expect.anything());
        });
    });

    it("supports createSelectController and virtualFocus", async () => {
        const user = userEvent.setup();
        const controller = Select.createSelectController<string>();
        const onValueChange = vi.fn();

        render(
            <Select.Root
                controller={controller}
                items={fruits}
                onValueChange={onValueChange}
                reduceMotion
                virtualFocus
            >
                <Select.Trigger
                    aria-label="Fruit"
                    placeholder="Select a fruit"
                />
                <Select.Content />
            </Select.Root>
        );

        act(() => {
            controller.setValue("orange");
        });
        expect(controller.getValue()).toBe("orange");
        expect(onValueChange).toHaveBeenCalledWith(
            "orange",
            expect.objectContaining({ reason: "imperative" })
        );

        const trigger = screen.getByRole("combobox", { name: "Fruit" });
        trigger.focus();
        await user.keyboard("{ArrowDown}");

        expect(trigger).toHaveAttribute("aria-expanded", "true");
        expect(trigger).toHaveFocus();
        expect(trigger.getAttribute("aria-activedescendant")).toBeTruthy();

        act(() => {
            controller.close();
        });
        await waitFor(() => {
            expect(controller.isOpen()).toBe(false);
        });
    });

    it("fires onHighlight with item index inside VirtualContent", async () => {
        const user = userEvent.setup();
        const onHighlight = vi.fn();
        const manyItems = Array.from({ length: 50 }, (_, index) => ({
            value: `item-${index}`,
            label: `Item ${index}`
        }));

        render(
            <Select.Root
                items={manyItems}
                onHighlight={onHighlight}
                reduceMotion
            >
                <Select.Trigger
                    aria-label="Many items"
                    placeholder="Select"
                />
                <Select.VirtualContent />
            </Select.Root>
        );

        await user.click(screen.getByRole("combobox", { name: "Many items" }));
        await screen.findByRole("listbox");
        await user.keyboard("{ArrowDown}");

        await waitFor(() => {
            expect(onHighlight).toHaveBeenCalled();
        });
    });

    it("defines selectedItemVariant solid/subtle and inherits selected item icon color", () => {
        expect(selectRecipe.defaultVariants).toMatchObject({
            selectedItemBackgroundScheme: "primary",
            selectedItemVariant: "solid"
        });

        expect(selectRecipe.variants?.selectedItemVariant).toEqual({
            solid: {
                content: {
                    "--selected-item-background": "var(--selected-item-scheme)",
                    "--selected-item-color": "var(--selected-item-scheme-fg)"
                }
            },
            subtle: {
                content: {
                    "--selected-item-background": "var(--selected-item-scheme-subtle)",
                    "--selected-item-color": "var(--selected-item-scheme-subtle-fg)"
                }
            }
        });

        const schemes = ["primary", "secondary", "success", "warning", "error", "info", "none"] as const;
        for (const scheme of schemes) {
            const contentVars = selectRecipe.variants?.selectedItemBackgroundScheme?.[scheme]?.content;
            expect(contentVars).toHaveProperty("--selected-item-scheme");
            expect(contentVars).toHaveProperty("--selected-item-scheme-fg");
            expect(contentVars).toHaveProperty("--selected-item-scheme-subtle");
            expect(contentVars).toHaveProperty("--selected-item-scheme-subtle-fg");
        }

        const itemStyles = selectRecipe.base?.item as Record<string, unknown>;
        expect(itemStyles["& [data-slot='select-item-icon']"]).toMatchObject({
            color: "fg.medium"
        });
        expect(
            itemStyles[
                "&:is([data-selected-strategy='both'][data-selected], [data-selected-strategy='background'][data-selected])"
            ]
        ).toMatchObject({
            bg: "var(--selected-item-background)",
            color: "var(--selected-item-color)",
            "& [data-slot='select-item-icon']": {
                color: "inherit"
            }
        });
    });

    it("supports selectedItemVariant across schemes and selectedStrategy without DOM prop leaks", async () => {
        const user = userEvent.setup();

        const { container } = render(
            <Select.Root
                defaultValue="banana"
                items={fruits}
                reduceMotion
                selectedItemBackgroundScheme="secondary"
                selectedItemVariant="subtle"
                selectedStrategy="both"
            >
                <Select.Trigger
                    aria-label="Fruit"
                    placeholder="Select a fruit"
                />
                <Select.Content />
            </Select.Root>
        );

        const root = container.querySelector("[data-slot='root']");
        expect(root).toHaveAttribute("data-selected-strategy", "both");
        expect(root).not.toHaveAttribute("selectedItemVariant");

        await user.click(screen.getByRole("combobox", { name: "Fruit" }));
        const selectedOption = await screen.findByRole("option", { name: "Banana" });
        expect(selectedOption).toHaveAttribute("data-selected");
        expect(selectedOption).toHaveAttribute("data-selected-strategy", "both");
    });

    it("scopes indicator rotation to the select trigger rather than any [data-open] ancestor", () => {
        const indicatorStyles = selectRecipe.base?.indicator as Record<string, unknown>;

        expect(indicatorStyles["[data-open] &"]).toBeUndefined();
        expect(indicatorStyles["[data-slot='select-trigger'][data-open] &"]).toEqual({
            transform: "rotate(180deg)"
        });
    });

    it("toggles trigger data-open cleanly when nested inside Drawer, Modal, Popover, and Accordion", async () => {
        const user = userEvent.setup();

        function renderSelect(label: string) {
            return (
                <Field.Root>
                    <Field.Label>{label}</Field.Label>
                    <Select.Root
                        items={fruits}
                        reduceMotion
                    >
                        <Select.Trigger placeholder={`Pick ${label}`} />
                        <Select.Content />
                    </Select.Root>
                </Field.Root>
            );
        }

        const containers = [
            {
                label: "Drawer Fruit",
                node: (
                    <Drawer.Root
                        open
                        reduceMotion
                    >
                        <Drawer.Content>
                            <Drawer.Header>Drawer</Drawer.Header>
                            <Drawer.Body>{renderSelect("Drawer Fruit")}</Drawer.Body>
                        </Drawer.Content>
                    </Drawer.Root>
                )
            },
            {
                label: "Modal Fruit",
                node: (
                    <Modal.Root
                        open
                        reduceMotion
                    >
                        <Modal.Content>
                            <Modal.Header>Modal</Modal.Header>
                            <Modal.Body>{renderSelect("Modal Fruit")}</Modal.Body>
                        </Modal.Content>
                    </Modal.Root>
                )
            },
            {
                label: "Popover Fruit",
                node: (
                    <Popover.Root
                        open
                        reduceMotion
                    >
                        <Popover.Trigger>
                            <button type="button">Popover trigger</button>
                        </Popover.Trigger>
                        <Popover.Content>
                            <Popover.Body>{renderSelect("Popover Fruit")}</Popover.Body>
                        </Popover.Content>
                    </Popover.Root>
                )
            },
            {
                label: "Accordion Fruit",
                node: (
                    <Accordion.Root defaultValue={["section"]}>
                        <Accordion.Item value="section">
                            <Accordion.Trigger>Accordion section</Accordion.Trigger>
                            <Accordion.Content>{renderSelect("Accordion Fruit")}</Accordion.Content>
                        </Accordion.Item>
                    </Accordion.Root>
                )
            }
        ];

        for (const { label, node } of containers) {
            const { unmount } = render(node);
            const trigger = await screen.findByRole("combobox", { name: label });
            const indicator = trigger.querySelector(".select__indicator") as SVGElement | null;

            expect(indicator).toBeTruthy();
            expect(trigger.closest("[data-open]")).not.toBeNull();
            expect(trigger).not.toHaveAttribute("data-open");
            expect(indicator?.closest("[data-slot='select-trigger'][data-open]")).toBeNull();

            await user.click(trigger);

            await waitFor(() => {
                expect(trigger).toHaveAttribute("data-open", "");
            });
            expect(indicator?.closest("[data-slot='select-trigger'][data-open]")).toBe(trigger);

            await user.click(screen.getByRole("option", { name: "Banana" }));

            await waitFor(() => {
                expect(trigger).not.toHaveAttribute("data-open");
            });
            expect(indicator?.closest("[data-slot='select-trigger'][data-open]")).toBeNull();
            unmount();
        }
    });

    it("scopes indicator disabled/invalid styles to parent trigger and uses insetInlineEnd on itemIndicator (FRM-33)", () => {
        const indicatorStyles = selectRecipe.base?.indicator as Record<string, unknown>;
        expect(indicatorStyles["[data-slot='select-trigger'][data-disabled] &"]).toEqual({
            color: "fg.disabled"
        });
        expect(indicatorStyles["[data-slot='select-trigger'][data-invalid] &"]).toEqual({
            color: "error"
        });
        const mdItemIndicator = selectRecipe.variants?.size?.md?.itemIndicator as Record<
            string,
            unknown
        >;
        expect(mdItemIndicator.insetInlineEnd).toBe("2");
        expect(mdItemIndicator.right).toBeUndefined();
    });

    it("prefers multipleSelectedText over renderItem when multiple values are selected and merges aria-describedby (FRM-48)", () => {
        render(
            <Field.Root id="fruit-field">
                <Field.Label>Fruits</Field.Label>
                <Select.Root
                    items={fruits}
                    multiple
                    renderItem={(item) => <span>Custom {item.label}</span>}
                    value={["apple", "banana"]}
                >
                    <Select.Trigger
                        aria-describedby="extra-help"
                        multipleSelectedText={(labels) => `${labels.length} selected`}
                    />
                    <Select.Content />
                </Select.Root>
                <Field.Hint>Pick at least two.</Field.Hint>
            </Field.Root>
        );

        const trigger = screen.getByRole("combobox");
        expect(trigger).toHaveTextContent("2 selected");
        expect(trigger.getAttribute("aria-describedby")).toContain("extra-help");
    });
});
