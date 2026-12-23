import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import * as Accordion from "../accordion";
import * as Drawer from "../drawer";
import * as Field from "../field";
import * as Modal from "../modal";
import * as Popover from "../popover";
import { render } from "../test/render";
import { autocomplete } from "./autocomplete";
import * as Autocomplete from "./index";

const cities = [
    { value: "nyc", label: "New York" },
    { value: "ldn", label: "London" },
    { value: "tyo", label: "Tokyo" }
];

describe("Autocomplete", () => {
    it("exposes a combobox input with listbox popup state", async () => {
        const user = userEvent.setup();

        render(
            <Field.Root>
                <Field.Label>City</Field.Label>
                <Autocomplete.Root items={cities}>
                    <Autocomplete.Input placeholder="Search…" />
                    <Autocomplete.Content />
                </Autocomplete.Root>
            </Field.Root>
        );

        const input = screen.getByRole("combobox", { name: "City" });

        expect(input).toHaveAttribute("data-slot", "combobox-input");
        expect(input).toHaveAttribute("aria-expanded", "false");
        expect(input).toHaveAttribute("autocomplete", "off");

        await user.click(input);

        expect(input).toHaveAttribute("aria-expanded", "true");
        expect(await screen.findByRole("listbox")).toBeInTheDocument();
        expect(screen.getAllByRole("option")).toHaveLength(3);
    });

    it("renders suggestion items when open", async () => {
        const user = userEvent.setup();

        render(
            <Autocomplete.Root items={cities}>
                <Autocomplete.Input
                    aria-label="City"
                    placeholder="Search…"
                />
                <Autocomplete.Content />
            </Autocomplete.Root>
        );

        await user.click(screen.getByRole("combobox", { name: "City" }));

        expect(await screen.findByText("New York")).toBeInTheDocument();
        expect(screen.getByText("London")).toBeInTheDocument();
        expect(screen.getByText("Tokyo")).toBeInTheDocument();
    });

    it("filters options and selects by pointer or Enter", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <Autocomplete.Root
                items={cities}
                onValueChange={onValueChange}
            >
                <Autocomplete.Input
                    aria-label="City"
                    placeholder="Search…"
                />
                <Autocomplete.Content />
            </Autocomplete.Root>
        );

        const input = screen.getByRole("combobox", { name: "City" });

        await user.click(input);
        await user.type(input, "Lon");

        expect(await screen.findByRole("option", { name: "London" })).toBeInTheDocument();

        await user.click(screen.getByRole("option", { name: "London" }));

        await waitFor(function waitForSelect() {
            expect(onValueChange).toHaveBeenCalledWith("ldn", expect.anything());
        });
    });

    it("closes the listbox on Escape while keeping focus on the input", async () => {
        const user = userEvent.setup();

        render(
            <Autocomplete.Root items={cities}>
                <Autocomplete.Input
                    aria-label="City"
                    placeholder="Search…"
                />
                <Autocomplete.Content />
            </Autocomplete.Root>
        );

        const input = screen.getByRole("combobox", { name: "City" });

        await user.click(input);
        expect(input).toHaveAttribute("aria-expanded", "true");

        await user.keyboard("{Escape}");

        await waitFor(function waitForClose() {
            expect(input).toHaveAttribute("aria-expanded", "false");
        });
        expect(input).toHaveFocus();
    });

    it("shows empty results text when nothing matches", async () => {
        const user = userEvent.setup();

        render(
            <Autocomplete.Root items={cities}>
                <Autocomplete.Input
                    aria-label="City"
                    placeholder="Search…"
                />
                <Autocomplete.Content noResultsText="No cities found" />
            </Autocomplete.Root>
        );

        await user.type(screen.getByRole("combobox", { name: "City" }), "zzz");

        expect(await screen.findByText("No cities found")).toBeInTheDocument();
    });

    it("wires Field invalid onto the combobox input", () => {
        render(
            <Field.Root invalid>
                <Field.Label>City</Field.Label>
                <Autocomplete.Root items={cities}>
                    <Autocomplete.Input placeholder="Search…" />
                    <Autocomplete.Content />
                </Autocomplete.Root>
                <Field.Error>Select a city.</Field.Error>
            </Field.Root>
        );

        const input = screen.getByRole("combobox", { name: "City" });

        expect(input).toHaveAttribute("aria-invalid", "true");
        expect(input.getAttribute("aria-describedby")).toBeTruthy();
    });

    it("exposes a named clear button when clearable and selected", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <Autocomplete.Root
                clearable
                defaultValue="nyc"
                items={cities}
                onValueChange={onValueChange}
            >
                <Autocomplete.Input
                    aria-label="City"
                    placeholder="Search…"
                />
                <Autocomplete.Content />
            </Autocomplete.Root>
        );

        const clear = screen.getByRole("button", { name: /clear/i });

        await user.click(clear);

        await waitFor(() => {
            expect(onValueChange).toHaveBeenCalledWith(
                null,
                expect.objectContaining({ reason: "clear-press" })
            );
        });
    });

    it("marks decorative indicators as aria-hidden", () => {
        render(
            <Autocomplete.Root items={cities}>
                <Autocomplete.Input
                    aria-label="City"
                    placeholder="Search…"
                />
                <Autocomplete.Content />
            </Autocomplete.Root>
        );

        const svgs = document.querySelectorAll("svg[aria-hidden='true']");
        expect(svgs.length).toBeGreaterThan(0);
    });

    it("highlights matched text with ItemText and supports keywords + emptyItems", async () => {
        const user = userEvent.setup();
        const countries = [
            { value: "de", label: "Germany", keywords: ["deutschland"] },
            { value: "jp", label: "Japan", keywords: ["nippon"] }
        ];
        const recent = [{ type: "group" as const, label: "Recent", items: [countries[1]] }];

        render(
            <Autocomplete.Root
                emptyItems={recent}
                items={countries}
                reduceMotion
            >
                <Autocomplete.Input
                    aria-label="Country"
                    placeholder="Search..."
                />
                <Autocomplete.Content />
            </Autocomplete.Root>
        );

        const input = screen.getByRole("combobox", { name: "Country" });
        await user.click(input);

        expect(await screen.findByText("Recent")).toBeInTheDocument();
        expect(screen.getByRole("option", { name: "Japan" })).toBeInTheDocument();

        await user.type(input, "Ger");
        const mark = document.querySelector("[data-slot='combobox-item-text'] mark");
        expect(mark).toHaveTextContent("Ger");

        await user.clear(input);
        await user.type(input, "nippon");
        expect(await screen.findByRole("option", { name: "Japan" })).toBeInTheDocument();
    });

    it("supports multiple selection with Chips, Chip, ChipRemove, maxSelected, and SelectAll", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <Autocomplete.Root
                defaultValue={["nyc"]}
                items={cities}
                keepQuery
                maxSelected={2}
                multiple
                onValueChange={onValueChange}
                reduceMotion
            >
                <Autocomplete.Label>Cities</Autocomplete.Label>
                <Autocomplete.Chips>
                    <Autocomplete.Value>
                        {(state) =>
                            (state.value as string[]).map((value, index) => (
                                <Autocomplete.Chip
                                    key={value}
                                    value={value}
                                >
                                    {state.labels[index]}
                                    <Autocomplete.ChipRemove
                                        aria-label={`Remove ${state.labels[index]}`}
                                    />
                                </Autocomplete.Chip>
                            ))
                        }
                    </Autocomplete.Value>
                    <Autocomplete.Input placeholder="Add city..." />
                </Autocomplete.Chips>
                <Autocomplete.Content>
                    <Autocomplete.Empty>No cities</Autocomplete.Empty>
                    <Autocomplete.List>
                        <Autocomplete.SelectAll>Select all</Autocomplete.SelectAll>
                        {cities.map((city) => (
                            <Autocomplete.Item
                                key={city.value}
                                label={city.label}
                                value={city.value}
                            />
                        ))}
                    </Autocomplete.List>
                </Autocomplete.Content>
            </Autocomplete.Root>
        );

        const input = screen.getByRole("combobox", { name: "Cities" });
        await user.click(input);

        await user.click(await screen.findByRole("option", { name: "London" }));
        await waitFor(() => {
            expect(onValueChange).toHaveBeenCalledWith(["nyc", "ldn"], expect.anything());
        });

        // Third option is disabled due to maxSelected=2
        expect(screen.getByRole("option", { name: "Tokyo" })).toHaveAttribute(
            "aria-disabled",
            "true"
        );

        await user.click(screen.getByRole("button", { name: "Remove New York" }));
        await waitFor(() => {
            expect(onValueChange).toHaveBeenCalledWith(["ldn"], expect.anything());
        });
    });

    it("supports Create option, Status, Group, and user itemToLabel fallback", async () => {
        const user = userEvent.setup();
        const onCreate = vi.fn();

        render(
            <Autocomplete.Root
                defaultValue="custom-id"
                itemToLabel={(val) => (val === "custom-id" ? "Custom Label" : val)}
                reduceMotion
            >
                <Autocomplete.Input
                    aria-label="Tags"
                    placeholder="Add tag..."
                />
                <Autocomplete.Content>
                    <Autocomplete.Status>Ready</Autocomplete.Status>
                    <Autocomplete.Empty>Nothing</Autocomplete.Empty>
                    <Autocomplete.List>
                        <Autocomplete.Group>
                            <Autocomplete.GroupLabel>Built-in</Autocomplete.GroupLabel>
                            <Autocomplete.Item
                                label="Bug"
                                value="bug"
                            >
                                <Autocomplete.ItemIcon>
                                    <span>B</span>
                                </Autocomplete.ItemIcon>
                                <Autocomplete.ItemText />
                            </Autocomplete.Item>
                        </Autocomplete.Group>
                        <Autocomplete.Create onCreate={onCreate} />
                    </Autocomplete.List>
                </Autocomplete.Content>
            </Autocomplete.Root>
        );

        const input = screen.getByRole("combobox", { name: "Tags" }) as HTMLInputElement;
        expect(input.value).toBe("Custom Label");

        await user.clear(input);
        await user.type(input, "Feature");

        const createOption = await screen.findByText(/Create “Feature”/);
        await user.click(createOption);
        expect(onCreate).toHaveBeenCalledWith("Feature");
    });

    it("supports createComboboxController and VirtualContent onHighlight", async () => {
        const user = userEvent.setup();
        const controller = Autocomplete.createComboboxController<string>();
        const onHighlight = vi.fn();
        const manyItems = Array.from({ length: 40 }, (_, index) => ({
            value: `item-${index}`,
            label: `Item ${index}`
        }));

        render(
            <Autocomplete.Root
                controller={controller}
                items={manyItems}
                onHighlight={onHighlight}
                reduceMotion
            >
                <Autocomplete.Input
                    aria-label="Items"
                    placeholder="Search..."
                />
                <Autocomplete.VirtualContent />
            </Autocomplete.Root>
        );

        act(() => {
            controller.setValue("item-2");
        });
        expect(controller.getValue()).toBe("item-2");

        act(() => {
            controller.clear();
        });
        const input = screen.getByRole("combobox", { name: "Items" });
        await user.click(input);
        await waitFor(() => {
            expect(controller.isOpen()).toBe(true);
        });

        await user.keyboard("{ArrowDown}");
        await waitFor(() => {
            expect(onHighlight).toHaveBeenCalled();
        });
    });

    it("does not mark Empty/noResults with data-empty when options are present", async () => {
        const user = userEvent.setup();

        render(
            <Autocomplete.Root items={cities}>
                <Autocomplete.Input
                    aria-label="City"
                    placeholder="Search..."
                />
                <Autocomplete.Content noResultsText="Nothing" />
            </Autocomplete.Root>
        );

        await user.click(screen.getByRole("combobox", { name: "City" }));
        await screen.findByRole("listbox");

        const emptyEl = document.querySelector("[data-slot='noResults']");
        expect(emptyEl).toBeTruthy();
        expect(emptyEl).not.toHaveAttribute("data-empty");
    });

    it("renders chips inside the field wrapper with triggerVariant/invalid and polished default Create", async () => {
        const user = userEvent.setup();

        render(
            <Autocomplete.Root
                defaultValue={["nyc"]}
                invalid
                items={cities}
                multiple
                reduceMotion
                triggerVariant="filledOutline"
            >
                <Autocomplete.Label>Cities</Autocomplete.Label>
                <Autocomplete.Chips data-testid="chips">
                    <Autocomplete.Value>
                        {(state) =>
                            (state.value as string[]).map((value, index) => (
                                <Autocomplete.Chip
                                    key={value}
                                    value={value}
                                >
                                    {state.labels[index]}
                                    <Autocomplete.ChipRemove
                                        aria-label={`Remove ${state.labels[index]}`}
                                    />
                                </Autocomplete.Chip>
                            ))
                        }
                    </Autocomplete.Value>
                    <Autocomplete.Input placeholder="Add city..." />
                </Autocomplete.Chips>
                <Autocomplete.Content>
                    <Autocomplete.List>
                        {cities.map((city) => (
                            <Autocomplete.Item
                                key={city.value}
                                label={city.label}
                                value={city.value}
                            />
                        ))}
                        <Autocomplete.Create onCreate={vi.fn()} />
                    </Autocomplete.List>
                </Autocomplete.Content>
            </Autocomplete.Root>
        );

        const chipsContainer = screen.getByTestId("chips");
        expect(chipsContainer).toHaveAttribute("data-variant", "filledOutline");
        expect(chipsContainer).toHaveAttribute("data-invalid", "");

        const input = screen.getByRole("combobox", { name: "Cities" });
        const control = input.closest("[data-in-chips]");
        expect(control).toHaveAttribute("data-in-chips", "");
        expect(input.className.split(/\s+/)).not.toContain("input");

        await user.click(input);
        await user.type(input, "Berlin");

        const createOption = await screen.findByRole("option", { name: /Create “Berlin”/ });
        expect(createOption.querySelector("[data-part='create-icon']")).toBeTruthy();
        expect(createOption.querySelector("[data-part='create-hint']")).toHaveTextContent("Add");
    });

    it("opens sheet on focus, preserves main control mirror display, and focuses sheet header input", async () => {
        const user = userEvent.setup();
        const controller = Autocomplete.createComboboxController<string>();

        render(
            <Autocomplete.Root
                controller={controller}
                defaultValue="ldn"
                items={cities}
                presentation="sheet"
                reduceMotion
            >
                <Autocomplete.Label>City</Autocomplete.Label>
                <Autocomplete.Input placeholder="Search cities..." />
                <Autocomplete.Content data-testid="sheet-content" />
            </Autocomplete.Root>
        );

        const input = screen.getByRole("combobox", { name: "City" });
        expect(input.closest("[data-slot='combobox-header']")).toBeNull();

        // Focusing via Tab opens the sheet
        await user.tab();

        await waitFor(() => {
            expect(controller.isOpen()).toBe(true);
        });

        const content = await screen.findByTestId("sheet-content");
        expect(content).toHaveAttribute("data-presentation", "sheet");

        // Input moved into sheet header and received focus
        await waitFor(() => {
            const header = document.querySelector("[data-slot='combobox-header']");
            const sheetInput = screen.getByRole("combobox", { name: "City" });
            expect(header).toBeTruthy();
            expect(header).toContainElement(sheetInput);
            expect(sheetInput).toHaveFocus();
        });

        // Main field mirror preserves the selected label so no stray chevron remains
        const mirror = document.querySelector("[data-part='sheet-display']");
        expect(mirror).toBeTruthy();
        expect(mirror).toHaveTextContent("London");

        // Pressing Escape closes the sheet without immediately reopening on focus restore
        await user.keyboard("{Escape}");
        await waitFor(() => {
            expect(controller.isOpen()).toBe(false);
        });
        expect(controller.isOpen()).toBe(false);
    });

    it("supports openOnFocus={false} opt-out and does not open sheet when Clear is clicked", async () => {
        const user = userEvent.setup();
        const controller = Autocomplete.createComboboxController<string>();

        render(
            <Autocomplete.Root
                clearable
                controller={controller}
                defaultValue="nyc"
                items={cities}
                openOnFocus={false}
                presentation="sheet"
                reduceMotion
            >
                <Autocomplete.Label>City</Autocomplete.Label>
                <Autocomplete.Input placeholder="Search cities..." />
                <Autocomplete.Content />
            </Autocomplete.Root>
        );

        await user.tab();
        expect(controller.isOpen()).toBe(false);

        const clear = screen.getByRole("button", { name: /clear/i });
        await user.click(clear);
        expect(controller.isOpen()).toBe(false);
        expect(controller.getValue()).toBeNull();
    });

    it("resets viewport scrollPaddingTop in sheet presentation and keeps sheet width bounded without flex-stretching items", async () => {
        const user = userEvent.setup();

        render(
            <Autocomplete.Root
                items={cities}
                presentation="sheet"
                reduceMotion
            >
                <Autocomplete.Label>City</Autocomplete.Label>
                <Autocomplete.Input placeholder="Search cities..." />
                <Autocomplete.Content data-testid="sheet-bounded" />
            </Autocomplete.Root>
        );

        await user.tab();

        const content = await screen.findByTestId("sheet-bounded");
        const viewport = content.parentElement!;
        expect(viewport).toHaveAttribute("data-slot", "combobox-viewport");
        expect(viewport.style.scrollPaddingTop).toBe("0px");
        expect(viewport.style.scrollBehavior).toBe("auto");

        const headerInput = content.querySelector(
            "[data-slot='combobox-header'] [data-slot='combobox-input']"
        );
        expect(headerInput).toBeTruthy();

        const contentStyles = autocomplete.base?.content as Record<string, unknown> | undefined;
        const sheetStyles = contentStyles?.["&[data-presentation='sheet']"] as Record<
            string,
            unknown
        >;
        expect(sheetStyles.width).toBe("100% !important");
        expect(sheetStyles.maxW).toBe("100% !important");
        expect(sheetStyles.minW).toBe("0 !important");
        expect(sheetStyles.boxSizing).toBe("border-box");

        const itemStyles = autocomplete.base?.item as Record<string, unknown>;
        expect(itemStyles.flex).toBeUndefined();
        expect(itemStyles.flexShrink).toBe(0);
    });

    it("scopes indicator rotation to combobox-trigger rather than any [data-open] ancestor", () => {
        const indicatorStyles = autocomplete.base?.indicator as Record<string, unknown>;

        expect(indicatorStyles["[data-open] &"]).toBeUndefined();
        expect(indicatorStyles["[data-slot='combobox-trigger'][data-open] &"]).toEqual({
            transform: "rotate(180deg)"
        });
    });

    it("toggles combobox-trigger data-open cleanly inside Drawer, Modal, Popover, and Accordion", async () => {
        const user = userEvent.setup();

        function renderAutocomplete(label: string) {
            return (
                <Field.Root>
                    <Field.Label>{label}</Field.Label>
                    <Autocomplete.Root
                        items={cities}
                        reduceMotion
                    >
                        <Autocomplete.Input placeholder={`Search ${label}`} />
                        <Autocomplete.Content />
                    </Autocomplete.Root>
                </Field.Root>
            );
        }

        const containers = [
            {
                label: "Drawer City",
                node: (
                    <Drawer.Root
                        open
                        reduceMotion
                    >
                        <Drawer.Content>
                            <Drawer.Header>Drawer</Drawer.Header>
                            <Drawer.Body>{renderAutocomplete("Drawer City")}</Drawer.Body>
                        </Drawer.Content>
                    </Drawer.Root>
                )
            },
            {
                label: "Modal City",
                node: (
                    <Modal.Root
                        open
                        reduceMotion
                    >
                        <Modal.Content>
                            <Modal.Header>Modal</Modal.Header>
                            <Modal.Body>{renderAutocomplete("Modal City")}</Modal.Body>
                        </Modal.Content>
                    </Modal.Root>
                )
            },
            {
                label: "Popover City",
                node: (
                    <Popover.Root
                        open
                        reduceMotion
                    >
                        <Popover.Trigger>
                            <button type="button">Popover trigger</button>
                        </Popover.Trigger>
                        <Popover.Content>
                            <Popover.Body>{renderAutocomplete("Popover City")}</Popover.Body>
                        </Popover.Content>
                    </Popover.Root>
                )
            },
            {
                label: "Accordion City",
                node: (
                    <Accordion.Root defaultValue={["section"]}>
                        <Accordion.Item value="section">
                            <Accordion.Trigger>Accordion section</Accordion.Trigger>
                            <Accordion.Content>
                                {renderAutocomplete("Accordion City")}
                            </Accordion.Content>
                        </Accordion.Item>
                    </Accordion.Root>
                )
            }
        ];

        for (const { label, node } of containers) {
            const { unmount } = render(node);
            const input = await screen.findByRole("combobox", { name: label });
            const control = input.closest("[data-slot='control']") ?? input.parentElement!;
            const trigger = control.querySelector(
                "[data-slot='combobox-trigger']"
            ) as HTMLElement | null;
            const indicator = trigger?.querySelector(".autocomplete__indicator") as SVGElement | null;

            expect(trigger).toBeTruthy();
            expect(indicator).toBeTruthy();
            expect(input.closest("[data-open]")).not.toBeNull();
            expect(trigger).not.toHaveAttribute("data-open");
            expect(indicator?.closest("[data-slot='combobox-trigger'][data-open]")).toBeNull();

            await user.click(input);

            await waitFor(() => {
                expect(trigger).toHaveAttribute("data-open", "");
            });
            expect(indicator?.closest("[data-slot='combobox-trigger'][data-open]")).toBe(trigger);

            await user.click(screen.getByRole("option", { name: "London" }));

            await waitFor(() => {
                expect(trigger).not.toHaveAttribute("data-open");
            });
            expect(indicator?.closest("[data-slot='combobox-trigger'][data-open]")).toBeNull();
            unmount();
        }
    });
});
