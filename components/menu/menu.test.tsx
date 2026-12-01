import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { render } from "../test/render";
import * as Menu from "./index";

describe("Menu", () => {
    it("exposes menu button and menu semantics per APG", async () => {
        const user = userEvent.setup();

        render(
            <Menu.Root>
                <Menu.Trigger>
                    <button type="button">Open menu</button>
                </Menu.Trigger>
                <Menu.Content>
                    <Menu.Item>Add new</Menu.Item>
                    <Menu.Item>Set alarm</Menu.Item>
                    <Menu.Item disabled>Disabled</Menu.Item>
                </Menu.Content>
            </Menu.Root>
        );

        const trigger = screen.getByRole("button", { name: "Open menu" });

        expect(trigger).toHaveAttribute("data-slot", "menu-trigger");
        expect(trigger).toHaveAttribute("aria-haspopup", "menu");
        expect(trigger).toHaveAttribute("aria-expanded", "false");

        await user.click(trigger);

        const menu = await screen.findByRole("menu");
        expect(menu).toHaveAttribute("data-slot", "menu-content");
        expect(trigger).toHaveAttribute("aria-expanded", "true");

        const controls = trigger.getAttribute("aria-controls");
        expect(controls).toBeTruthy();
        expect(document.getElementById(controls!)).toBe(menu);

        const items = within(menu).getAllByRole("menuitem");
        expect(items).toHaveLength(3);
        expect(items[2]).toHaveAttribute("aria-disabled", "true");
        expect(items[2]).toHaveAttribute("data-disabled", "");
    });

    it("navigates items with ArrowDown / ArrowUp and activates with Enter", async () => {
        const user = userEvent.setup();
        const onAdd = vi.fn();
        const onAlarm = vi.fn();
        const onAction = vi.fn();

        render(
            <Menu.Root onAction={onAction}>
                <Menu.Trigger>
                    <button type="button">Actions</button>
                </Menu.Trigger>
                <Menu.Content>
                    <Menu.Item
                        onSelect={onAdd}
                        value="add"
                    >
                        Add new
                    </Menu.Item>
                    <Menu.Item
                        onSelect={onAlarm}
                        value="alarm"
                    >
                        Set alarm
                    </Menu.Item>
                    <Menu.Item value="battery">Battery</Menu.Item>
                </Menu.Content>
            </Menu.Root>
        );

        const trigger = screen.getByRole("button", { name: "Actions" });
        trigger.focus();
        await user.keyboard("{ArrowDown}");

        await screen.findByRole("menu");
        const addItem = screen.getByRole("menuitem", { name: "Add new" });
        const alarmItem = screen.getByRole("menuitem", { name: "Set alarm" });

        await waitFor(() => {
            expect(addItem).toHaveFocus();
        });

        await user.keyboard("{ArrowDown}");
        await waitFor(() => {
            expect(alarmItem).toHaveFocus();
        });

        await user.keyboard("{ArrowUp}");
        await waitFor(() => {
            expect(addItem).toHaveFocus();
        });

        await user.keyboard("{Enter}");
        expect(onAdd).toHaveBeenCalled();
        expect(onAction).toHaveBeenCalledWith("add", expect.anything());
    });

    it("closes on Escape and returns focus to the trigger", async () => {
        const user = userEvent.setup();
        const onOpenChange = vi.fn();

        render(
            <Menu.Root onOpenChange={onOpenChange}>
                <Menu.Trigger>
                    <button type="button">Menu</button>
                </Menu.Trigger>
                <Menu.Content>
                    <Menu.Item>One</Menu.Item>
                    <Menu.Item>Two</Menu.Item>
                </Menu.Content>
            </Menu.Root>
        );

        const trigger = screen.getByRole("button", { name: "Menu" });
        await user.click(trigger);
        await screen.findByRole("menu");

        await user.keyboard("{Escape}");

        await waitFor(() => {
            expect(onOpenChange).toHaveBeenCalledWith(
                false,
                expect.objectContaining({ reason: "escape-key" })
            );
        });
        await waitFor(() => {
            expect(trigger).toHaveAttribute("aria-expanded", "false");
        });
        await waitFor(() => {
            expect(trigger).toHaveFocus();
        });
    });

    it("supports positioning and closes after item activation by default", async () => {
        const user = userEvent.setup();
        const onSelect = vi.fn();

        render(
            <Menu.Root positioning={{ placement: "bottom-start" }}>
                <Menu.Trigger>
                    <button type="button">Placed menu</button>
                </Menu.Trigger>
                <Menu.Content>
                    <Menu.Item onSelect={onSelect}>Choose me</Menu.Item>
                </Menu.Content>
            </Menu.Root>
        );

        const trigger = screen.getByRole("button", { name: "Placed menu" });
        await user.click(trigger);
        await screen.findByRole("menu");
        await user.click(screen.getByRole("menuitem", { name: "Choose me" }));

        expect(onSelect).toHaveBeenCalled();
        await waitFor(() => {
            expect(trigger).toHaveAttribute("aria-expanded", "false");
        });
    });

    it("opens nested submenu content with TriggerItem", async () => {
        const user = userEvent.setup();

        render(
            <Menu.Root>
                <Menu.Trigger>
                    <button type="button">Root menu</button>
                </Menu.Trigger>
                <Menu.Content>
                    <Menu.Item>Top</Menu.Item>
                    <Menu.TriggerItem label="More">
                        <Menu.Content>
                            <Menu.Item>Nested one</Menu.Item>
                            <Menu.Item>Nested two</Menu.Item>
                        </Menu.Content>
                    </Menu.TriggerItem>
                </Menu.Content>
            </Menu.Root>
        );

        await user.click(screen.getByRole("button", { name: "Root menu" }));
        await screen.findByRole("menu");

        const submenuTrigger = screen.getByRole("menuitem", { name: /More/ });
        await user.click(submenuTrigger);

        await waitFor(() => {
            expect(screen.getByRole("menuitem", { name: "Nested one" })).toBeInTheDocument();
        });
    });

    it("renders Dreamy-styled items when Menu.Root has items and an empty Menu.Content", async () => {
        const user = userEvent.setup();
        const onAction = vi.fn();
        const onCheckedChange = vi.fn();
        const onValueChange = vi.fn();

        const fileMenu: Menu.MenuData = [
            { value: "open", label: "Open...", shortcut: "mod+o" },
            { type: "separator" },
            { type: "checkbox", value: "toolbar", label: "Toolbar", defaultChecked: true },
            {
                type: "radio-group",
                name: "sort",
                label: "Sort by",
                defaultValue: "name",
                items: [
                    { value: "name", label: "Name" },
                    { value: "date", label: "Date modified" }
                ]
            },
            { type: "submenu", label: "Share", items: ["Copy link", "Email"] }
        ];

        render(
            <Menu.Root
                items={fileMenu}
                onAction={onAction}
                onCheckedChange={onCheckedChange}
                onValueChange={onValueChange}
            >
                <Menu.Trigger>File</Menu.Trigger>
                <Menu.Content />
            </Menu.Root>
        );

        await user.click(screen.getByRole("button", { name: "File" }));
        const menu = await screen.findByRole("menu");
        expect(menu).toHaveAttribute("data-slot", "menu-content");

        const openItem = screen.getByRole("menuitem", { name: /Open/ });
        expect(openItem).toHaveAttribute("data-slot", "menu-item");

        await user.click(screen.getByRole("menuitemcheckbox", { name: "Toolbar" }));
        expect(onCheckedChange).toHaveBeenCalledWith(
            false,
            expect.objectContaining({ value: "toolbar" })
        );

        await user.click(screen.getByRole("menuitemradio", { name: "Date modified" }));
        expect(onValueChange).toHaveBeenCalledWith(
            "date",
            expect.objectContaining({ group: "sort" })
        );

        await user.click(openItem);
        expect(onAction).toHaveBeenCalledWith("open", expect.anything());
    });

    it("supports Sub, SubTrigger, SubContent, Shortcut, ItemIcon, state-fn Item, and presentation='sheet'", async () => {
        const user = userEvent.setup();

        render(
            <Menu.Root presentation="sheet">
                <Menu.Trigger>Edit</Menu.Trigger>
                <Menu.Content data-testid="sheet-menu">
                    <Menu.Item value="undo">
                        {(state) => (state.highlighted ? "Undo*" : "Undo")}
                    </Menu.Item>
                    <Menu.Item value="copy">
                        <Menu.ItemIcon data-testid="copy-icon">C</Menu.ItemIcon>
                        Copy
                        <Menu.Shortcut>⌘C</Menu.Shortcut>
                    </Menu.Item>
                    <Menu.Sub>
                        <Menu.SubTrigger>Find</Menu.SubTrigger>
                        <Menu.SubContent>
                            <Menu.Item value="find-next">Find next</Menu.Item>
                        </Menu.SubContent>
                    </Menu.Sub>
                </Menu.Content>
            </Menu.Root>
        );

        await user.click(screen.getByRole("button", { name: "Edit" }));
        const content = await screen.findByTestId("sheet-menu");
        expect(content).toHaveAttribute("data-presentation", "sheet");
        expect(screen.getByTestId("copy-icon")).toHaveAttribute("data-slot", "menu-item-icon");

        await user.click(screen.getByRole("menuitem", { name: "Find" }));
        await waitFor(() => {
            expect(screen.getByRole("menuitem", { name: "Find next" })).toBeInTheDocument();
        });
    });

    it("supports createMenuController, external Trigger payload, container, and ContextTrigger", async () => {
        const user = userEvent.setup();
        type FileRow = { name: string };
        const controller = Menu.createMenuController<FileRow>();

        function Fixture() {
            const [container, setContainer] = useState<HTMLDivElement | null>(null);

            return (
                <>
                    <div
                        data-testid="menu-container"
                        ref={setContainer}
                    />
                    <Menu.Trigger
                        controller={controller}
                        payload={{ name: "Budget.xlsx" }}
                    >
                        Actions
                    </Menu.Trigger>
                    <Menu.Root controller={controller}>
                        <Menu.ContextTrigger data-testid="ctx-area">
                            Right click here
                        </Menu.ContextTrigger>
                        <Menu.Content<FileRow> container={container}>
                            {(state) => (
                                <>
                                    <Menu.Group>
                                        <Menu.GroupLabel>
                                            {state.payload?.name ?? "Context"}
                                        </Menu.GroupLabel>
                                        <Menu.Item value="rename">Rename</Menu.Item>
                                    </Menu.Group>
                                </>
                            )}
                        </Menu.Content>
                    </Menu.Root>
                </>
            );
        }

        render(<Fixture />);

        await user.click(screen.getByRole("button", { name: "Actions" }));
        const menu = await screen.findByRole("menu");
        expect(screen.getByTestId("menu-container")).toContainElement(menu);
        expect(screen.getByText("Budget.xlsx")).toBeInTheDocument();

        await act(async () => {
            controller.close();
        });
        await waitFor(() => {
            expect(screen.queryByRole("menu")).not.toBeInTheDocument();
        });

        fireEvent.contextMenu(screen.getByTestId("ctx-area"));
        expect(await screen.findByRole("menu")).toBeInTheDocument();
        expect(screen.getByText("Context")).toBeInTheDocument();
    });
});
