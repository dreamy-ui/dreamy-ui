import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { render } from "../test/render";
import * as ContextMenu from "./index";

describe("ContextMenu", () => {
    it("opens on right-click and triggers onAction", async () => {
        const user = userEvent.setup();
        const onAction = vi.fn();

        render(
            <ContextMenu.Root onAction={onAction}>
                <ContextMenu.Trigger
                    data-testid="ctx-area"
                    tabIndex={0}
                >
                    Right-click here
                </ContextMenu.Trigger>
                <ContextMenu.Content>
                    <ContextMenu.Item value="rename">Rename</ContextMenu.Item>
                    <ContextMenu.Item value="duplicate">Duplicate</ContextMenu.Item>
                    <ContextMenu.Separator />
                    <ContextMenu.Item
                        destructive
                        value="delete"
                    >
                        Delete
                    </ContextMenu.Item>
                </ContextMenu.Content>
            </ContextMenu.Root>
        );

        const trigger = screen.getByTestId("ctx-area");
        expect(trigger).toHaveAttribute("data-slot", "menu-context-trigger");
        expect(trigger).toHaveAttribute("data-closed");
        expect(screen.queryByRole("menu")).not.toBeInTheDocument();

        fireEvent.contextMenu(trigger, { clientX: 120, clientY: 80 });

        const menu = await screen.findByRole("menu");
        expect(menu).toBeInTheDocument();
        expect(trigger).toHaveAttribute("data-open");

        await user.click(screen.getByRole("menuitem", { name: "Rename" }));
        expect(onAction).toHaveBeenCalledWith("rename", expect.any(Object));

        await waitFor(() => {
            expect(screen.queryByRole("menu")).not.toBeInTheDocument();
        });
    });

    it("opens via keyboard Shift+F10 when focused and closes on Escape", async () => {
        const user = userEvent.setup();

        render(
            <ContextMenu.Root>
                <ContextMenu.Trigger
                    data-testid="ctx-area"
                    tabIndex={0}
                >
                    Focus me
                </ContextMenu.Trigger>
                <ContextMenu.Content>
                    <ContextMenu.Item value="copy">Copy</ContextMenu.Item>
                    <ContextMenu.Item value="paste">Paste</ContextMenu.Item>
                </ContextMenu.Content>
            </ContextMenu.Root>
        );

        const trigger = screen.getByTestId("ctx-area");
        trigger.focus();
        fireEvent.keyDown(trigger, { key: "F10", shiftKey: true });

        expect(await screen.findByRole("menu")).toBeInTheDocument();

        await user.keyboard("{Escape}");
        await waitFor(() => {
            expect(screen.queryByRole("menu")).not.toBeInTheDocument();
        });
        expect(trigger).toHaveFocus();
    });

    it("leaves native context menu enabled when Trigger is disabled", () => {
        render(
            <ContextMenu.Root>
                <ContextMenu.Trigger
                    data-testid="ctx-disabled"
                    disabled
                    tabIndex={0}
                >
                    Disabled area
                </ContextMenu.Trigger>
                <ContextMenu.Content>
                    <ContextMenu.Item value="copy">Copy</ContextMenu.Item>
                </ContextMenu.Content>
            </ContextMenu.Root>
        );

        const trigger = screen.getByTestId("ctx-disabled");
        expect(trigger).toHaveAttribute("data-disabled");

        const prevented = !fireEvent.contextMenu(trigger);
        expect(prevented).toBe(false);
        expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    });

    it("supports checkbox items, radio groups, and submenus reused from Menu", async () => {
        const user = userEvent.setup();
        const onCheckedChange = vi.fn();
        const onValueChange = vi.fn();

        render(
            <ContextMenu.Root>
                <ContextMenu.Trigger
                    data-testid="ctx-rich"
                    tabIndex={0}
                >
                    Rich area
                </ContextMenu.Trigger>
                <ContextMenu.Content>
                    <ContextMenu.CheckboxItem
                        defaultChecked
                        onCheckedChange={onCheckedChange}
                        value="grid"
                    >
                        <ContextMenu.ItemIndicator keepMounted />
                        Show grid
                    </ContextMenu.CheckboxItem>
                    <ContextMenu.Separator />
                    <ContextMenu.RadioGroup
                        defaultValue="name"
                        onValueChange={onValueChange}
                    >
                        <ContextMenu.GroupLabel>Sort by</ContextMenu.GroupLabel>
                        <ContextMenu.RadioItem value="name">
                            <ContextMenu.ItemIndicator />
                            Name
                        </ContextMenu.RadioItem>
                        <ContextMenu.RadioItem value="date">
                            <ContextMenu.ItemIndicator />
                            Date
                        </ContextMenu.RadioItem>
                    </ContextMenu.RadioGroup>
                    <ContextMenu.Separator />
                    <ContextMenu.Sub>
                        <ContextMenu.SubTrigger>Export</ContextMenu.SubTrigger>
                        <ContextMenu.SubContent>
                            <ContextMenu.Item value="pdf">PDF</ContextMenu.Item>
                        </ContextMenu.SubContent>
                    </ContextMenu.Sub>
                </ContextMenu.Content>
            </ContextMenu.Root>
        );

        fireEvent.contextMenu(screen.getByTestId("ctx-rich"));
        expect(await screen.findByRole("menu")).toBeInTheDocument();

        await user.click(screen.getByRole("menuitemcheckbox", { name: "Show grid" }));
        expect(onCheckedChange).toHaveBeenCalledWith(false, expect.any(Object));

        await user.click(screen.getByRole("menuitemradio", { name: "Date" }));
        expect(onValueChange).toHaveBeenCalledWith("date", expect.any(Object));

        await user.click(screen.getByRole("menuitem", { name: "Export" }));
        await waitFor(() => {
            expect(screen.getByRole("menuitem", { name: "PDF" })).toBeInTheDocument();
        });
    });

    it("supports shared controller and payload across multiple triggers", async () => {
        type Row = { id: string; name: string };
        const controller = ContextMenu.createContextMenuController<Row>();
        const onAction = vi.fn();

        function Fixture() {
            const [selected] = useState<Row[]>([
                { id: "1", name: "Roadmap.pdf" },
                { id: "2", name: "Budget.xlsx" }
            ]);

            return (
                <>
                    {selected.map((row) => (
                        <ContextMenu.Trigger
                            controller={controller}
                            data-testid={`row-${row.id}`}
                            key={row.id}
                            payload={row}
                            tabIndex={0}
                        >
                            {row.name}
                        </ContextMenu.Trigger>
                    ))}
                    <ContextMenu.Root
                        controller={controller}
                        onAction={(value) => onAction(value, controller.getPayload()?.name)}
                    >
                        <ContextMenu.Content<Row>>
                            {(state) => (
                                <ContextMenu.Group>
                                    <ContextMenu.GroupLabel>
                                        {state.payload?.name}
                                    </ContextMenu.GroupLabel>
                                    <ContextMenu.Item value="open">Open</ContextMenu.Item>
                                    <ContextMenu.Item
                                        destructive
                                        value="delete"
                                    >
                                        Delete
                                    </ContextMenu.Item>
                                </ContextMenu.Group>
                            )}
                        </ContextMenu.Content>
                    </ContextMenu.Root>
                </>
            );
        }

        render(<Fixture />);

        fireEvent.contextMenu(screen.getByTestId("row-1"));
        expect(await screen.findByText("Roadmap.pdf", { selector: "[data-slot='menu-group-label']" })).toBeInTheDocument();

        fireEvent.contextMenu(screen.getByTestId("row-2"));
        expect(await screen.findByText("Budget.xlsx", { selector: "[data-slot='menu-group-label']" })).toBeInTheDocument();

        await act(async () => {
            controller.close();
        });
        await waitFor(() => {
            expect(screen.queryByRole("menu")).not.toBeInTheDocument();
        });
    });

    it("supports data-driven items array", async () => {
        const user = userEvent.setup();
        const onAction = vi.fn();
        const items: ContextMenu.ContextMenuData = [
            { value: "back", label: "Back" },
            { type: "separator" },
            { value: "reload", label: "Reload", shortcut: "mod+r" }
        ];

        render(
            <ContextMenu.Root
                items={items}
                onAction={onAction}
            >
                <ContextMenu.Trigger
                    data-testid="ctx-data"
                    tabIndex={0}
                >
                    Data area
                </ContextMenu.Trigger>
                <ContextMenu.Content />
            </ContextMenu.Root>
        );

        fireEvent.contextMenu(screen.getByTestId("ctx-data"));
        await user.click(await screen.findByRole("menuitem", { name: "Back" }));
        expect(onAction).toHaveBeenCalledWith("back", expect.any(Object));
    });
});
