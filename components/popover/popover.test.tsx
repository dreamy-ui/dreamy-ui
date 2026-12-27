import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { render } from "../test/render";
import { mapUiSdkPositioning } from "./map-positioning";
import * as Popover from "./index";

describe("Popover", () => {
    it("opens from the trigger and exposes dialog semantics without aria-modal", async () => {
        const user = userEvent.setup();

        render(
            <Popover.Root>
                <Popover.Trigger>
                    <button type="button">Open popover</button>
                </Popover.Trigger>
                <Popover.Content>
                    <Popover.Header>Delete post</Popover.Header>
                    <Popover.Body>Are you sure?</Popover.Body>
                    <Popover.CloseButton />
                </Popover.Content>
            </Popover.Root>
        );

        const trigger = screen.getByRole("button", { name: "Open popover" });

        expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
        expect(trigger).toHaveAttribute("aria-expanded", "false");

        await user.click(trigger);

        const dialog = await screen.findByRole("dialog");

        expect(dialog).not.toHaveAttribute("aria-modal", "true");
        expect(dialog).toHaveAccessibleName("Delete post");
        expect(trigger).toHaveAttribute("aria-expanded", "true");

        const controls = trigger.getAttribute("aria-controls");
        expect(controls).toBeTruthy();
        expect(document.getElementById(controls!)).toBe(dialog);
    });

    it("closes on Escape and returns focus to the trigger", async () => {
        const user = userEvent.setup();
        const onOpenChange = vi.fn();

        render(
            <Popover.Root
                closeOnEscape
                onOpenChange={onOpenChange}
                restoreFocus
            >
                <Popover.Trigger>
                    <button type="button">Trigger</button>
                </Popover.Trigger>
                <Popover.Content>
                    <Popover.Header>Escapable</Popover.Header>
                    <Popover.Body>
                        <button type="button">Inside</button>
                    </Popover.Body>
                </Popover.Content>
            </Popover.Root>
        );

        const trigger = screen.getByRole("button", { name: "Trigger" });
        await user.click(trigger);

        const dialog = await screen.findByRole("dialog");
        dialog.focus();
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

    it("closes via named CloseButton", async () => {
        const user = userEvent.setup();

        render(
            <Popover.Root>
                <Popover.Trigger>
                    <button type="button">Open</button>
                </Popover.Trigger>
                <Popover.Content>
                    <Popover.CloseButton />
                    <Popover.Header>Closeable</Popover.Header>
                    <Popover.Body>Body</Popover.Body>
                </Popover.Content>
            </Popover.Root>
        );

        await user.click(screen.getByRole("button", { name: "Open" }));
        await screen.findByRole("dialog");

        await user.click(screen.getByRole("button", { name: "Close" }));

        await waitFor(() => {
            expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        });
    });

    it("supports controlled open and onOpenChange", async () => {
        const user = userEvent.setup();
        const onOpenChange = vi.fn();

        const { rerender } = render(
            <Popover.Root
                open={false}
                onOpenChange={onOpenChange}
            >
                <Popover.Trigger>
                    <button type="button">Controlled</button>
                </Popover.Trigger>
                <Popover.Content>
                    <Popover.Body>Content</Popover.Body>
                </Popover.Content>
            </Popover.Root>
        );

        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Controlled" }));
        expect(onOpenChange).toHaveBeenCalledWith(
            true,
            expect.objectContaining({ reason: "trigger-press" })
        );

        rerender(
            <Popover.Root
                open
                onOpenChange={onOpenChange}
            >
                <Popover.Trigger>
                    <button type="button">Controlled</button>
                </Popover.Trigger>
                <Popover.Content>
                    <Popover.Body>Content</Popover.Body>
                </Popover.Content>
            </Popover.Root>
        );

        expect(await screen.findByRole("dialog")).toBeInTheDocument();
    });

    it("renders an arrow with sizing and background variables when hasArrow is set", async () => {
        const user = userEvent.setup();

        render(
            <Popover.Root hasArrow>
                <Popover.Trigger>
                    <button type="button">Arrow trigger</button>
                </Popover.Trigger>
                <Popover.Content>
                    <Popover.Body>With arrow</Popover.Body>
                </Popover.Content>
            </Popover.Root>
        );

        await user.click(screen.getByRole("button", { name: "Arrow trigger" }));
        await screen.findByRole("dialog");

        const arrow = document.querySelector("[data-slot='popover-arrow']");

        expect(arrow).toBeTruthy();

        const arrowEl = arrow as HTMLElement;

        expect(arrowEl.style.getPropertyValue("--arrow-size")).toBe("12px");
        expect(arrowEl.style.getPropertyValue("--arrow-background")).toBe(
            "var(--colors-bg-panel)"
        );
        expect(arrowEl).toHaveAttribute("data-side");
        expect(arrowEl).toHaveAttribute("aria-hidden", "true");
    });

    it("supports custom arrowSize prop", async () => {
        const user = userEvent.setup();

        render(
            <Popover.Root
                arrowSize={16}
                hasArrow
            >
                <Popover.Trigger>
                    <button type="button">Custom arrow trigger</button>
                </Popover.Trigger>
                <Popover.Content>
                    <Popover.Body>With custom arrow</Popover.Body>
                </Popover.Content>
            </Popover.Root>
        );

        await user.click(screen.getByRole("button", { name: "Custom arrow trigger" }));
        await screen.findByRole("dialog");

        const arrow = document.querySelector("[data-slot='popover-arrow']") as HTMLElement;
        expect(arrow.style.getPropertyValue("--arrow-size")).toBe("16px");
    });

    it("respects placement and closeOnEscape props", async () => {
        const user = userEvent.setup();

        render(
            <Popover.Root
                closeOnEscape={false}
                positioning={{ placement: "bottom-start" }}
            >
                <Popover.Trigger>
                    <button type="button">Placed</button>
                </Popover.Trigger>
                <Popover.Content>
                    <Popover.Header>Placed popover</Popover.Header>
                    <Popover.Body>
                        <button type="button">Inside</button>
                    </Popover.Body>
                    <Popover.Footer>
                        <button type="button">Action</button>
                    </Popover.Footer>
                </Popover.Content>
            </Popover.Root>
        );

        await user.click(screen.getByRole("button", { name: "Placed" }));
        await screen.findByRole("dialog");
        await user.keyboard("{Escape}");

        expect(screen.getByRole("dialog")).toBeInTheDocument();
    });

    it("exports Title, Description, Close, Shortcut and supports plain text / multi-child Trigger", async () => {
        const user = userEvent.setup();

        render(
            <Popover.Root>
                <Popover.Trigger shortcut="mod+i">
                    Invite
                    <Popover.Shortcut />
                </Popover.Trigger>
                <Popover.Content>
                    <Popover.Title render={<h3 />}>Invite people</Popover.Title>
                    <Popover.Description>Send an invitation link.</Popover.Description>
                    <Popover.Close>Done</Popover.Close>
                </Popover.Content>
            </Popover.Root>
        );

        const trigger = screen.getByRole("button", { name: /Invite/ });
        expect(trigger).toHaveAttribute("aria-keyshortcuts");
        await user.click(trigger);

        const dialog = await screen.findByRole("dialog", { name: "Invite people" });
        expect(dialog).toBeInTheDocument();
        expect(screen.getByText("Send an invitation link.")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Done" }));
        await waitFor(() => {
            expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        });
    });

    it("supports createPopoverController with external triggers, typed payload, inline, sheet, and container", async () => {
        const user = userEvent.setup();
        type Member = { name: string; role: string };
        const controller = Popover.createPopoverController<Member>();

        function Fixture() {
            const [container, setContainer] = useState<HTMLDivElement | null>(null);

            return (
                <>
                    <div
                        data-testid="popover-container"
                        ref={setContainer}
                    />
                    <Popover.Trigger
                        controller={controller}
                        payload={{ name: "Ines", role: "Editor" }}
                    >
                        Edit Ines
                    </Popover.Trigger>
                    <Popover.Root
                        controller={controller}
                        presentation="sheet"
                    >
                        <Popover.Content<Member> container={container}>
                            {(state) => (
                                <>
                                    <Popover.Title>{state.payload?.name}</Popover.Title>
                                    <Popover.Description>{state.payload?.role}</Popover.Description>
                                    <Popover.Close>Close</Popover.Close>
                                </>
                            )}
                        </Popover.Content>
                    </Popover.Root>
                    <div data-testid="inline-frame">
                        <Popover.Root open>
                            <Popover.Content
                                data-testid="inline-popover"
                                inline
                            >
                                <Popover.Title>Inline popover</Popover.Title>
                            </Popover.Content>
                        </Popover.Root>
                    </div>
                </>
            );
        }

        render(<Fixture />);

        const inlinePopover = await screen.findByTestId("inline-popover");
        expect(screen.getByTestId("inline-frame")).toContainElement(inlinePopover);
        expect(inlinePopover).not.toHaveAttribute("popover");
        await user.click(screen.getByRole("button", { name: "Edit Ines" }));

        const sheet = await screen.findByRole("dialog", { name: "Ines" });
        expect(sheet).toHaveAttribute("data-presentation", "sheet");
        expect(screen.getByTestId("popover-container")).toContainElement(sheet);
        expect(screen.getByText("Editor")).toBeInTheDocument();

        await act(async () => {
            controller.close();
        });
        await waitFor(() => {
            expect(screen.queryByRole("dialog", { name: "Ines" })).not.toBeInTheDocument();
        });
    });

    it("focuses the form input via initialFocus even when CloseButton precedes it", async () => {
        const user = userEvent.setup();

        render(
            <Popover.Root>
                <Popover.Trigger>
                    <button type="button">Edit Profile</button>
                </Popover.Trigger>
                <Popover.Content initialFocus="#profile-name-input">
                    <Popover.CloseButton />
                    <Popover.Header>Edit profile</Popover.Header>
                    <Popover.Body>
                        <form>
                            <input
                                aria-label="Name"
                                defaultValue="Hollis Grant"
                                id="profile-name-input"
                            />
                        </form>
                    </Popover.Body>
                </Popover.Content>
            </Popover.Root>
        );

        await user.click(screen.getByRole("button", { name: "Edit Profile" }));

        const input = await screen.findByRole("textbox", { name: "Name" });
        await waitFor(() => {
            expect(input).toHaveFocus();
        });
    });

    it("resets scrollPaddingTop on sheet viewport and omits arrow in sheet presentation", async () => {
        const user = userEvent.setup();

        render(
            <Popover.Root
                hasArrow
                presentation="sheet"
            >
                <Popover.Trigger>
                    <button type="button">Open sheet</button>
                </Popover.Trigger>
                <Popover.Content data-testid="sheet-popover">
                    <Popover.Header>Sheet header</Popover.Header>
                    <Popover.Body>Sheet body</Popover.Body>
                </Popover.Content>
            </Popover.Root>
        );

        await user.click(screen.getByRole("button", { name: "Open sheet" }));

        const sheet = await screen.findByTestId("sheet-popover");
        const viewport = sheet.parentElement!;
        expect(viewport).toHaveAttribute("data-slot", "popover-viewport");
        expect(viewport.style.scrollPaddingTop).toBe("0px");
        expect(viewport.style.scrollBehavior).toBe("auto");
        expect(document.querySelector("[data-slot='popover-arrow']")).toBeNull();
    });

    it("maps arrow-aware default gutter in mapUiSdkPositioning without overriding explicit offsets", () => {
        expect(mapUiSdkPositioning({ placement: "top" })).toMatchObject({
            side: "top",
            align: "center",
            sideOffset: 8
        });
        expect(mapUiSdkPositioning({ placement: "top" }, 12)).toMatchObject({
            side: "top",
            align: "center",
            sideOffset: 12
        });
        expect(mapUiSdkPositioning({ placement: "top", gutter: 16 }, 12)).toMatchObject({
            side: "top",
            sideOffset: 16
        });
        expect(mapUiSdkPositioning({ placement: "top", offset: 20 }, 12)).toMatchObject({
            side: "top",
            sideOffset: 20
        });
    });

    it("forwards React 19 child ref in Popover.Anchor and merges rootProps.className", async () => {
        const user = userEvent.setup();
        let capturedNode: HTMLDivElement | null = null;

        render(
            <Popover.Root>
                <Popover.Anchor>
                    <div
                        data-testid="anchor-node"
                        ref={(el) => {
                            capturedNode = el;
                        }}
                    >
                        Anchor
                    </div>
                </Popover.Anchor>
                <Popover.Trigger>
                    <button type="button">Open anchored</button>
                </Popover.Trigger>
                <Popover.Content rootProps={{ className: "root-extra-class" }}>
                    <Popover.Body>Body</Popover.Body>
                </Popover.Content>
            </Popover.Root>
        );

        expect(capturedNode).toBe(screen.getByTestId("anchor-node"));

        await user.click(screen.getByRole("button", { name: "Open anchored" }));
        const dialog = await screen.findByRole("dialog");
        expect(dialog).toHaveClass("root-extra-class");
    });
});
