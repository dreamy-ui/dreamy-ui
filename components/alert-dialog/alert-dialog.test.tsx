import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { render } from "../test/render";
import * as AlertDialog from "./index";

describe("AlertDialog", () => {
    it("exposes alertdialog role, aria-modal, UI SDK slot, name, and description", async () => {
        render(
            <AlertDialog.Root open>
                <AlertDialog.Overlay />
                <AlertDialog.Content>
                    <AlertDialog.Header>Delete project?</AlertDialog.Header>
                    <AlertDialog.Body>
                        This permanently deletes the project and all of its deployments.
                    </AlertDialog.Body>
                    <AlertDialog.Footer>
                        <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
                        <AlertDialog.Action>Delete</AlertDialog.Action>
                    </AlertDialog.Footer>
                </AlertDialog.Content>
            </AlertDialog.Root>
        );

        const dialog = await screen.findByRole("alertdialog");

        expect(dialog).toHaveAttribute("data-slot", "alert-dialog-content");
        expect(dialog).toHaveAttribute("aria-modal", "true");
        expect(dialog).toHaveAccessibleName("Delete project?");

        const describedBy = dialog.getAttribute("aria-describedby");
        expect(describedBy).toBeTruthy();
        expect(document.getElementById(describedBy!)).toHaveTextContent(
            "This permanently deletes the project and all of its deployments."
        );
    });

    it("opens via Trigger with focus on Cancel (the least destructive action)", async () => {
        const user = userEvent.setup();
        const proto = HTMLElement.prototype as HTMLElement & {
            checkVisibility?: (options?: unknown) => boolean;
        };
        const originalCheckVisibility = proto.checkVisibility;
        proto.checkVisibility = () => true;

        try {
            render(
                <AlertDialog.Root>
                    <AlertDialog.Trigger>Delete Project</AlertDialog.Trigger>
                    <AlertDialog.Overlay />
                    <AlertDialog.Content>
                        <AlertDialog.Header>Delete project?</AlertDialog.Header>
                        <AlertDialog.Body>This action cannot be undone.</AlertDialog.Body>
                        <AlertDialog.Footer>
                            <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
                            <AlertDialog.Action>Delete</AlertDialog.Action>
                        </AlertDialog.Footer>
                    </AlertDialog.Content>
                </AlertDialog.Root>
            );

            const trigger = screen.getByRole("button", { name: "Delete Project" });
            await user.click(trigger);

            const dialog = await screen.findByRole("alertdialog");
            expect(dialog).toBeInTheDocument();

            const cancelBtn = screen.getByRole("button", { name: "Cancel" });
            expect(cancelBtn).toHaveAttribute("data-slot", "alert-dialog-close");
            await waitFor(() => {
                expect(cancelBtn).toHaveFocus();
            });
        } finally {
            if (originalCheckVisibility) {
                proto.checkVisibility = originalCheckVisibility;
            } else {
                delete proto.checkVisibility;
            }
        }
    });

    it("stays open when clicking the overlay backdrop and reports onDismissAttempt", async () => {
        const user = userEvent.setup();
        const onOpenChange = vi.fn();
        const onDismissAttempt = vi.fn();

        render(
            <AlertDialog.Root
                defaultOpen
                onDismissAttempt={onDismissAttempt}
                onOpenChange={onOpenChange}
            >
                <AlertDialog.Overlay data-testid="alert-overlay" />
                <AlertDialog.Content>
                    <AlertDialog.Header>Revoke API key?</AlertDialog.Header>
                    <AlertDialog.Body>Clients using this key will stop working.</AlertDialog.Body>
                    <AlertDialog.Footer>
                        <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
                        <AlertDialog.Action>Revoke</AlertDialog.Action>
                    </AlertDialog.Footer>
                </AlertDialog.Content>
            </AlertDialog.Root>
        );

        const dialog = await screen.findByRole("alertdialog");
        const overlay = screen.getByTestId("alert-overlay");

        await user.click(overlay);

        expect(dialog).toBeInTheDocument();
        expect(onOpenChange).not.toHaveBeenCalledWith(false, expect.anything());
        expect(onDismissAttempt).toHaveBeenCalled();
    });

    it("closes on Escape and returns focus to the trigger", async () => {
        const user = userEvent.setup();
        const onOpenChange = vi.fn();

        render(
            <AlertDialog.Root onOpenChange={onOpenChange}>
                <AlertDialog.Trigger>Leave Workspace</AlertDialog.Trigger>
                <AlertDialog.Overlay />
                <AlertDialog.Content>
                    <AlertDialog.Header>Leave workspace?</AlertDialog.Header>
                    <AlertDialog.Body>You will need a new invite to rejoin.</AlertDialog.Body>
                    <AlertDialog.Footer>
                        <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
                        <AlertDialog.Action>Leave</AlertDialog.Action>
                    </AlertDialog.Footer>
                </AlertDialog.Content>
            </AlertDialog.Root>
        );

        const trigger = screen.getByRole("button", { name: "Leave Workspace" });
        await user.click(trigger);

        await screen.findByRole("alertdialog");
        await user.keyboard("{Escape}");

        await waitFor(() => {
            expect(onOpenChange).toHaveBeenCalledWith(
                false,
                expect.objectContaining({ reason: "escape-key" })
            );
        });
        await waitFor(() => {
            expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
        });
        await waitFor(() => {
            expect(trigger).toHaveFocus();
        });
    });

    it("reports returnValue 'confirm' on Action and closes cleanly on Cancel", async () => {
        const user = userEvent.setup();
        const onOpenChange = vi.fn();

        render(
            <AlertDialog.Root onOpenChange={onOpenChange}>
                <AlertDialog.Trigger>Archive Repo</AlertDialog.Trigger>
                <AlertDialog.Overlay />
                <AlertDialog.Content>
                    <AlertDialog.Header>Archive repository?</AlertDialog.Header>
                    <AlertDialog.Body>It will become read-only.</AlertDialog.Body>
                    <AlertDialog.Footer>
                        <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
                        <AlertDialog.Action>Archive</AlertDialog.Action>
                    </AlertDialog.Footer>
                </AlertDialog.Content>
            </AlertDialog.Root>
        );

        const trigger = screen.getByRole("button", { name: "Archive Repo" });
        await user.click(trigger);
        await user.click(await screen.findByRole("button", { name: "Cancel" }));

        await waitFor(() => {
            const closeCall = onOpenChange.mock.calls.find(([open]) => open === false);
            expect(closeCall).toBeDefined();
            expect(closeCall?.[1]?.reason).toBe("close-press");
            expect(closeCall?.[1]?.returnValue).toBeUndefined();
        });

        await user.click(trigger);
        await user.click(await screen.findByRole("button", { name: "Archive" }));

        await waitFor(() => {
            expect(onOpenChange).toHaveBeenCalledWith(
                false,
                expect.objectContaining({ reason: "close-press", returnValue: "confirm" })
            );
        });
    });

    it("supports controlled open/onOpenChange and dismissible={false}", async () => {
        const user = userEvent.setup();
        const onDismissAttempt = vi.fn();

        function Fixture() {
            const [open, setOpen] = useState(false);

            return (
                <>
                    <button
                        onClick={() => setOpen(true)}
                        type="button"
                    >
                        Open controlled
                    </button>
                    <AlertDialog.Root
                        dismissible={false}
                        onDismissAttempt={onDismissAttempt}
                        onOpenChange={setOpen}
                        open={open}
                    >
                        <AlertDialog.Overlay />
                        <AlertDialog.Content>
                            <AlertDialog.Title>Discard draft?</AlertDialog.Title>
                            <AlertDialog.Description>
                                Unsaved changes will be lost.
                            </AlertDialog.Description>
                            <AlertDialog.Footer>
                                <AlertDialog.Cancel>Keep editing</AlertDialog.Cancel>
                                <AlertDialog.Action>Discard</AlertDialog.Action>
                            </AlertDialog.Footer>
                        </AlertDialog.Content>
                    </AlertDialog.Root>
                </>
            );
        }

        render(<Fixture />);

        await user.click(screen.getByRole("button", { name: "Open controlled" }));
        const dialog = await screen.findByRole("alertdialog");
        expect(dialog).toHaveAccessibleName("Discard draft?");

        await user.keyboard("{Escape}");
        expect(onDismissAttempt).toHaveBeenCalled();
        expect(screen.getByRole("alertdialog")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Keep editing" }));
        await waitFor(() => {
            expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
        });
    });

    it("supports createAlertDialogController and createConfirm with typed payloads", async () => {
        const user = userEvent.setup();
        type ProjectPayload = { name: string };
        const controller = AlertDialog.createAlertDialogController<ProjectPayload, "confirm">();
        const confirmFn = AlertDialog.createConfirm<ProjectPayload>();

        render(
            <>
                <AlertDialog.Root controller={controller}>
                    <AlertDialog.Overlay />
                    <AlertDialog.Content<ProjectPayload>>
                        {(state) => (
                            <>
                                <AlertDialog.Header>Delete {state.payload?.name}?</AlertDialog.Header>
                                <AlertDialog.Body>This cannot be undone.</AlertDialog.Body>
                                <AlertDialog.Footer>
                                    <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
                                    <AlertDialog.Action>Confirm</AlertDialog.Action>
                                </AlertDialog.Footer>
                            </>
                        )}
                    </AlertDialog.Content>
                </AlertDialog.Root>

                <AlertDialog.Root controller={confirmFn.controller}>
                    <AlertDialog.Overlay />
                    <AlertDialog.Content<ProjectPayload>>
                        {(state) => (
                            <>
                                <AlertDialog.Header>
                                    Archive {state.payload?.name}?
                                </AlertDialog.Header>
                                <AlertDialog.Body>You can restore it later.</AlertDialog.Body>
                                <AlertDialog.Footer>
                                    <AlertDialog.Cancel>Keep</AlertDialog.Cancel>
                                    <AlertDialog.Action>Archive</AlertDialog.Action>
                                </AlertDialog.Footer>
                            </>
                        )}
                    </AlertDialog.Content>
                </AlertDialog.Root>
            </>
        );

        let openPromise!: Promise<{ reason: string; returnValue?: "confirm" }>;
        await act(async () => {
            openPromise = controller.open({ payload: { name: "Atlas" } });
        });

        expect(await screen.findByRole("alertdialog")).toHaveAccessibleName("Delete Atlas?");
        await user.click(screen.getByRole("button", { name: "Confirm" }));
        const result = await openPromise;
        expect(result.returnValue).toBe("confirm");

        let confirmPromise!: Promise<boolean>;
        await act(async () => {
            confirmPromise = confirmFn({ name: "Orbit" });
        });

        expect(await screen.findByRole("alertdialog")).toHaveAccessibleName("Archive Orbit?");
        await user.click(screen.getByRole("button", { name: "Keep" }));
        expect(await confirmPromise).toBe(false);
    });

    it("supports async Action and keeps dialog open until promise settles", async () => {
        const user = userEvent.setup();
        let resolveDelete!: () => void;
        const deletePromise = new Promise<void>((resolve) => {
            resolveDelete = resolve;
        });

        render(
            <AlertDialog.Root defaultOpen>
                <AlertDialog.Overlay />
                <AlertDialog.Content>
                    <AlertDialog.Header>Delete account?</AlertDialog.Header>
                    <AlertDialog.Body>All data will be removed.</AlertDialog.Body>
                    <AlertDialog.Footer>
                        <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
                        <AlertDialog.Action action={() => deletePromise}>
                            {(state) => (state.pending ? "Deleting…" : "Delete")}
                        </AlertDialog.Action>
                    </AlertDialog.Footer>
                </AlertDialog.Content>
            </AlertDialog.Root>
        );

        const actionBtn = await screen.findByRole("button", { name: "Delete" });
        await user.click(actionBtn);

        expect(actionBtn).toHaveTextContent("Deleting…");
        expect(actionBtn).toHaveAttribute("data-pending", "");
        expect(screen.getByRole("alertdialog")).toBeInTheDocument();

        await act(async () => {
            resolveDelete();
        });

        await waitFor(() => {
            expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
        });
    });

    it("keeps outside scrollBehavior non-dismissing on backdrop pointer click", async () => {
        const user = userEvent.setup();
        const onOpenChange = vi.fn();

        render(
            <AlertDialog.Root
                defaultOpen
                onOpenChange={onOpenChange}
                scrollBehavior="outside"
            >
                <AlertDialog.Overlay />
                <AlertDialog.Content data-testid="outside-alert">
                    <AlertDialog.Header>Long confirmation</AlertDialog.Header>
                    <AlertDialog.Body>Please review carefully.</AlertDialog.Body>
                    <AlertDialog.Footer>
                        <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
                        <AlertDialog.Action>Accept</AlertDialog.Action>
                    </AlertDialog.Footer>
                </AlertDialog.Content>
            </AlertDialog.Root>
        );

        const dialog = await screen.findByTestId("outside-alert");
        const viewport = dialog.parentElement!;
        expect(viewport).toHaveClass("modal__container");

        await user.click(viewport);
        expect(onOpenChange).not.toHaveBeenCalledWith(false, expect.anything());
        expect(dialog).toBeInTheDocument();
    });
});
