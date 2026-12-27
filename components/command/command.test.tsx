import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { render } from "../test/render";

vi.mock("styled-system/recipes", async (importOriginal) => {
    const actual = await importOriginal<typeof import("styled-system/recipes")>();
    const command = Object.assign(
        (props: Record<string, unknown> = {}) => ({
            root: `command__root command__variant--${String(props.variant ?? "inline")} command__size--${String(props.size ?? "md")}`,
            inputWrapper: "command__inputWrapper",
            inputIcon: "command__inputIcon",
            input: "command__input",
            list: "command__list",
            empty: "command__empty",
            status: "command__status",
            group: "command__group",
            groupLabel: "command__groupLabel",
            item: "command__item",
            itemIcon: "command__itemIcon",
            itemText: "command__itemText",
            shortcut: "command__shortcut",
            separator: "command__separator",
            footer: "command__footer",
            hint: "command__hint",
            dialogContent: "command__dialogContent",
            srOnly: "command__srOnly"
        }),
        {
            __recipe__: false,
            __name__: "command",
            splitVariantProps: (props: Record<string, unknown>) => {
                const { variant, size, ...rest } = props;
                return [{ variant, size }, rest];
            }
        }
    );

    return { ...actual, command };
});

import * as Command from "./index";

describe("Command", () => {
    it("renders combobox input, listbox, groups, items, shortcut Kbd, and default footer hints", () => {
        render(
            <Command.Root>
                <Command.Input placeholder="Type a command…" />
                <Command.Empty>No results found.</Command.Empty>
                <Command.List>
                    <Command.Group>
                        <Command.GroupHeading>Suggestions</Command.GroupHeading>
                        <Command.Item
                            shortcut="mod+p"
                            value="profile"
                        >
                            <Command.ItemText>Profile</Command.ItemText>
                            <Command.Shortcut />
                        </Command.Item>
                    </Command.Group>
                    <Command.Separator />
                    <Command.Group>
                        <Command.GroupLabel>Actions</Command.GroupLabel>
                        <Command.Item value="settings">Settings</Command.Item>
                    </Command.Group>
                </Command.List>
                <Command.Footer />
            </Command.Root>
        );

        const input = screen.getByRole("combobox", { name: "Search commands" });
        expect(input).toBeInTheDocument();
        expect(screen.getByRole("listbox")).toBeInTheDocument();
        expect(screen.getByRole("option", { name: /Profile/ })).toBeInTheDocument();
        expect(screen.getByRole("option", { name: "Settings" })).toBeInTheDocument();
        expect(screen.getByText("Suggestions")).toBeInTheDocument();
        expect(screen.getByText("Actions")).toBeInTheDocument();
        expect(screen.getByText("Navigate")).toBeInTheDocument();
        expect(screen.getByText("Select")).toBeInTheDocument();
        expect(screen.getByText("Clear")).toBeInTheDocument();

        const shortcut = document.querySelector("[data-slot='command-shortcut']");
        expect(shortcut).toHaveClass("kbd");
    });

    it("filters items, hides empty groups, and displays Empty state when nothing matches", async () => {
        const user = userEvent.setup();

        render(
            <Command.Root>
                <Command.Input placeholder="Search…" />
                <Command.Empty>No commands match.</Command.Empty>
                <Command.List>
                    <Command.Group>
                        <Command.GroupLabel>Navigation</Command.GroupLabel>
                        <Command.Item value="calendar">Calendar</Command.Item>
                        <Command.Item value="inbox">Inbox</Command.Item>
                    </Command.Group>
                    <Command.Group>
                        <Command.GroupLabel>Preferences</Command.GroupLabel>
                        <Command.Item value="billing">Billing</Command.Item>
                    </Command.Group>
                </Command.List>
            </Command.Root>
        );

        const input = screen.getByRole("combobox");
        await user.type(input, "bil");

        await waitFor(() => {
            expect(screen.getByRole("option", { name: "Billing" })).toBeVisible();
            expect(screen.queryByRole("option", { name: "Calendar" })).not.toBeInTheDocument();
        });

        await user.clear(input);
        await user.type(input, "zzzzzz");

        await waitFor(() => {
            expect(screen.getByText("No commands match.")).toBeInTheDocument();
        });
    });

    it("navigates with ArrowDown/ArrowUp, skips disabled items, and runs onAction on Enter", async () => {
        const user = userEvent.setup();
        const onAction = vi.fn();

        render(
            <Command.Root onAction={onAction}>
                <Command.Input placeholder="Search…" />
                <Command.List>
                    <Command.Item value="first">First</Command.Item>
                    <Command.Item
                        disabled
                        value="disabled-item"
                    >
                        Disabled
                    </Command.Item>
                    <Command.Item value="third">Third</Command.Item>
                </Command.List>
            </Command.Root>
        );

        const input = screen.getByRole("combobox");
        await user.click(input);

        const first = screen.getByRole("option", { name: "First" });
        const third = screen.getByRole("option", { name: "Third" });
        expect(first).toHaveAttribute("data-highlighted", "");

        await user.keyboard("{ArrowDown}");
        expect(third).toHaveAttribute("data-highlighted", "");

        await user.keyboard("{Enter}");
        expect(onAction).toHaveBeenCalledWith("third", expect.anything());

        await user.keyboard("{ArrowUp}");
        expect(first).toHaveAttribute("data-highlighted", "");
    });

    it("clears query on Escape", async () => {
        const user = userEvent.setup();

        render(
            <Command.Root>
                <Command.Input placeholder="Search…" />
                <Command.List>
                    <Command.Item value="alpha">Alpha</Command.Item>
                    <Command.Item value="beta">Beta</Command.Item>
                </Command.List>
            </Command.Root>
        );

        const input = screen.getByRole("combobox");
        await user.type(input, "bet");
        expect(input).toHaveValue("bet");

        await user.keyboard("{Escape}");
        expect(input).toHaveValue("");
    });

    it("shows loading indicator while status='loading'", () => {
        render(
            <Command.Root status="loading">
                <Command.Input placeholder="Search issues…" />
                <Command.Loading>Loading results…</Command.Loading>
                <Command.List>
                    <Command.Item value="issue-1">Fix redirect</Command.Item>
                </Command.List>
            </Command.Root>
        );

        expect(screen.getByText("Loading results…")).toBeInTheDocument();
        expect(screen.getByRole("listbox")).toHaveAttribute("aria-busy", "true");
    });

    it("opens Command.Dialog with plain variant, focuses input, and closes on selection or Escape", async () => {
        const user = userEvent.setup();
        const onAction = vi.fn();

        function Fixture() {
            const [open, setOpen] = useState(false);

            return (
                <>
                    <button
                        onClick={() => setOpen(true)}
                        type="button"
                    >
                        Open Palette
                    </button>
                    <Command.Dialog
                        onOpenChange={setOpen}
                        open={open}
                        title="Workspace commands"
                    >
                        <Command.Root
                            onAction={(value) => {
                                onAction(value);
                                setOpen(false);
                            }}
                        >
                            <Command.Input placeholder="Jump to…" />
                            <Command.Empty>No matches.</Command.Empty>
                            <Command.List>
                                <Command.Item value="dashboard">Dashboard</Command.Item>
                                <Command.Item value="projects">Projects</Command.Item>
                            </Command.List>
                            <Command.Footer />
                        </Command.Root>
                    </Command.Dialog>
                </>
            );
        }

        render(<Fixture />);

        await user.click(screen.getByRole("button", { name: "Open Palette" }));

        const dialog = await screen.findByRole("dialog", { name: "Workspace commands" });
        expect(dialog).toBeInTheDocument();

        const root = dialog.querySelector("[data-slot='command']");
        expect(root).toHaveClass("command__variant--plain");

        expect(screen.getByText("Close")).toBeInTheDocument();

        const input = screen.getByRole("combobox");
        await waitFor(() => {
            expect(input).toHaveFocus();
        });

        await user.keyboard("{Enter}");
        expect(onAction).toHaveBeenCalledWith("dashboard");
        await waitFor(() => {
            expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        });

        await user.click(screen.getByRole("button", { name: "Open Palette" }));
        await screen.findByRole("dialog");
        await user.keyboard("{Escape}");
        await waitFor(() => {
            expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        });
    });

    it("supports clicking an item and ignores clicks on disabled items", async () => {
        const user = userEvent.setup();
        const onAction = vi.fn();

        render(
            <Command.Root onAction={onAction}>
                <Command.Input placeholder="Search…" />
                <Command.List>
                    <Command.Item value="open-docs">Open docs</Command.Item>
                    <Command.Item
                        disabled
                        value="locked"
                    >
                        Locked action
                    </Command.Item>
                </Command.List>
            </Command.Root>
        );

        await user.click(screen.getByRole("option", { name: "Locked action" }));
        expect(onAction).not.toHaveBeenCalled();

        await user.click(screen.getByRole("option", { name: "Open docs" }));
        expect(onAction).toHaveBeenCalledWith("open-docs", expect.anything());
    });
});
