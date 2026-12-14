import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useRef, useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { render } from "../test/render";
import * as Modal from "./index";

describe("Modal", () => {
    it("exposes dialog role, aria-modal, UI SDK slot, and accessible name from Header", async () => {
        render(
            <Modal.Root open>
                <Modal.Overlay />
                <Modal.Content>
                    <Modal.Header>Confirm delete</Modal.Header>
                    <Modal.CloseButton />
                    <Modal.Body>This action cannot be undone.</Modal.Body>
                </Modal.Content>
            </Modal.Root>
        );

        const dialog = await screen.findByRole("dialog");

        expect(dialog).toHaveAttribute("data-slot", "dialog-content");
        expect(dialog).toHaveAttribute("aria-modal", "true");
        expect(dialog).toHaveAccessibleName("Confirm delete");

        const labelledBy = dialog.getAttribute("aria-labelledby");
        expect(labelledBy).toBeTruthy();
        expect(document.getElementById(labelledBy!)).toHaveTextContent("Confirm delete");
    });

    it("associates Body via aria-describedby when present", async () => {
        render(
            <Modal.Root open>
                <Modal.Content>
                    <Modal.Header>Title</Modal.Header>
                    <Modal.Body>Primary message for assistive tech</Modal.Body>
                </Modal.Content>
            </Modal.Root>
        );

        const dialog = await screen.findByRole("dialog");
        const describedBy = dialog.getAttribute("aria-describedby");

        expect(describedBy).toBeTruthy();
        expect(document.getElementById(describedBy!)).toHaveTextContent(
            "Primary message for assistive tech"
        );
    });

    it("focuses the element pointed to by initialFocus when open", async () => {
        function Fixture() {
            const inputRef = useRef<HTMLInputElement>(null);

            return (
                <Modal.Root open>
                    <Modal.Content initialFocus={() => inputRef.current}>
                        <Modal.Header>Edit profile</Modal.Header>
                        <Modal.CloseButton />
                        <Modal.Body>
                            <button type="button">Other control</button>
                            <input
                                aria-label="Display name"
                                ref={inputRef}
                            />
                        </Modal.Body>
                    </Modal.Content>
                </Modal.Root>
            );
        }

        render(<Fixture />);

        const input = await screen.findByRole("textbox", { name: "Display name" });
        await waitFor(() => {
            expect(input).toHaveFocus();
        });
    });

    it("opens via Trigger, closes on Escape, and returns focus to the trigger", async () => {
        const user = userEvent.setup();
        const onOpenChange = vi.fn();

        render(
            <Modal.Root onOpenChange={onOpenChange}>
                <Modal.Trigger>Open modal</Modal.Trigger>
                <Modal.Overlay />
                <Modal.Content>
                    <Modal.Header>Keyboard dismiss</Modal.Header>
                    <Modal.CloseButton />
                    <Modal.Body>Press Escape</Modal.Body>
                </Modal.Content>
            </Modal.Root>
        );

        const trigger = screen.getByRole("button", { name: "Open modal" });
        await user.click(trigger);

        expect(await screen.findByRole("dialog")).toBeInTheDocument();
        await user.keyboard("{Escape}");

        await waitFor(() => {
            expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything());
        });
        await waitFor(() => {
            expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        });
        await waitFor(() => {
            expect(trigger).toHaveFocus();
        });
    });

    it("closes via CloseButton which has an accessible name", async () => {
        const user = userEvent.setup();
        const onOpenChange = vi.fn();

        render(
            <Modal.Root
                onOpenChange={onOpenChange}
                open
            >
                <Modal.Content>
                    <Modal.Header>Closeable</Modal.Header>
                    <Modal.CloseButton />
                    <Modal.Body>Body</Modal.Body>
                </Modal.Content>
            </Modal.Root>
        );

        const close = await screen.findByRole("button", { name: "Close" });
        await user.click(close);

        expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything());
    });

    it("does not close on Escape when dismissible is false and calls onDismissAttempt", async () => {
        const user = userEvent.setup();
        const onOpenChange = vi.fn();
        const onDismissAttempt = vi.fn();

        render(
            <Modal.Root
                dismissible={false}
                onDismissAttempt={onDismissAttempt}
                onOpenChange={onOpenChange}
                open
            >
                <Modal.Content>
                    <Modal.Header>Stay open</Modal.Header>
                    <Modal.Body>
                        <button type="button">Focusable</button>
                    </Modal.Body>
                </Modal.Content>
            </Modal.Root>
        );

        await screen.findByRole("dialog");
        await user.click(screen.getByRole("button", { name: "Focusable" }));
        await user.keyboard("{Escape}");

        expect(onDismissAttempt).toHaveBeenCalled();
        expect(onOpenChange).not.toHaveBeenCalledWith(false, expect.anything());
        expect(screen.getByRole("dialog")).toBeInTheDocument();
    });

    it("returns focus to finalFocus target when provided", async () => {
        const user = userEvent.setup();

        function Fixture() {
            const [open, setOpen] = useState(true);
            const finalRef = useRef<HTMLButtonElement>(null);

            return (
                <>
                    <button
                        ref={finalRef}
                        type="button"
                    >
                        Final focus target
                    </button>
                    <Modal.Root
                        onOpenChange={(next) => setOpen(next)}
                        open={open}
                    >
                        <Modal.Content finalFocus={() => finalRef.current}>
                            <Modal.Header>Final focus</Modal.Header>
                            <Modal.CloseButton />
                            <Modal.Body>Body</Modal.Body>
                        </Modal.Content>
                    </Modal.Root>
                </>
            );
        }

        render(<Fixture />);

        await screen.findByRole("dialog");
        await user.click(screen.getByRole("button", { name: "Close" }));

        await waitFor(() => {
            expect(screen.getByRole("button", { name: "Final focus target" })).toHaveFocus();
        });
    });

    it("renders overlay, content, footer, and scrollBehavior cleanly", async () => {
        render(
            <Modal.Root
                open
                scrollBehavior="inside"
            >
                <Modal.Overlay data-testid="modal-overlay" />
                <Modal.Content data-testid="modal-content">
                    <Modal.Header>Props</Modal.Header>
                    <Modal.Footer>
                        <Modal.Close>OK</Modal.Close>
                    </Modal.Footer>
                </Modal.Content>
            </Modal.Root>
        );

        expect(await screen.findByTestId("modal-content")).toBeInTheDocument();
        expect(screen.getByTestId("modal-overlay")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "OK" })).toBeInTheDocument();
    });

    it("supports createDialogController with external triggers, typed payload, and returnValue", async () => {
        const user = userEvent.setup();
        type Invoice = { id: string; customer: string };
        const controller = Modal.createDialogController<Invoice, "send">();
        let resolved: { reason: string; returnValue?: "send" } | undefined;

        render(
            <>
                <Modal.Trigger
                    controller={controller}
                    payload={{ id: "INV-1", customer: "Acme" }}
                >
                    Remind Acme
                </Modal.Trigger>
                <Modal.Root controller={controller}>
                    <Modal.Overlay />
                    <Modal.Content<Invoice>>
                        {(state) => (
                            <>
                                <Modal.Title>Remind {state.payload?.customer}</Modal.Title>
                                <Modal.Description>{state.payload?.id}</Modal.Description>
                                <Modal.Footer>
                                    <Modal.Close value="send">Send</Modal.Close>
                                </Modal.Footer>
                            </>
                        )}
                    </Modal.Content>
                </Modal.Root>
            </>
        );

        await user.click(screen.getByRole("button", { name: "Remind Acme" }));
        expect(await screen.findByRole("dialog")).toHaveAccessibleName("Remind Acme");
        expect(screen.getByText("INV-1")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Send" }));
        await waitFor(() => {
            expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        });

        let openPromise!: Promise<{ reason: string; returnValue?: "send" }>;
        await act(async () => {
            openPromise = controller.open({ payload: { id: "INV-2", customer: "Globex" } });
        });
        expect(await screen.findByRole("dialog")).toHaveAccessibleName("Remind Globex");
        await user.click(screen.getByRole("button", { name: "Send" }));
        resolved = await openPromise;
        expect(resolved.returnValue).toBe("send");
    });

    it("forwards container, presentation='sheet', shortcut, and async Close action", async () => {
        const user = userEvent.setup();
        let resolveAction!: () => void;
        const actionPromise = new Promise<void>((resolve) => {
            resolveAction = resolve;
        });

        function Fixture() {
            const [container, setContainer] = useState<HTMLDivElement | null>(null);

            return (
                <>
                    <div
                        data-testid="custom-container"
                        ref={setContainer}
                    />
                    <Modal.Root presentation="sheet">
                        <Modal.Trigger shortcut="mod+j">
                            Open sheet
                            <Modal.Shortcut />
                        </Modal.Trigger>
                        <Modal.Content container={container}>
                            <Modal.Title render={<h3 />}>Sheet title</Modal.Title>
                            <Modal.Description>Sheet description</Modal.Description>
                            <Modal.Close
                                action={() => actionPromise}
                                value="done"
                            >
                                {(state) => (state.pending ? "Saving..." : "Save")}
                            </Modal.Close>
                        </Modal.Content>
                    </Modal.Root>
                </>
            );
        }

        render(<Fixture />);

        const trigger = screen.getByRole("button", { name: /Open sheet/ });
        expect(trigger).toHaveAttribute("aria-keyshortcuts");

        await user.click(trigger);

        const sheet = await screen.findByRole("dialog", { name: "Sheet title" });
        expect(sheet).toHaveAttribute("data-presentation", "sheet");
        expect(screen.getByTestId("custom-container")).toContainElement(sheet);

        const saveBtn = screen.getByRole("button", { name: "Save" });
        await user.click(saveBtn);
        expect(saveBtn).toHaveTextContent("Saving...");
        expect(saveBtn).toHaveAttribute("data-pending", "");

        await act(async () => {
            resolveAction();
        });

        await waitFor(() => {
            expect(screen.queryByRole("dialog", { name: "Sheet title" })).not.toBeInTheDocument();
        });
    });

    it("forwards inline on Modal.Content and renders in-place inside its frame", async () => {
        render(
            <div data-testid="inline-frame">
                <Modal.Root
                    modal="trap-focus"
                    open
                >
                    <Modal.Content
                        data-testid="inline-content"
                        inline
                    >
                        <Modal.Title>Inline modal</Modal.Title>
                    </Modal.Content>
                </Modal.Root>
            </div>
        );

        const content = await screen.findByTestId("inline-content");
        expect(screen.getByTestId("inline-frame")).toContainElement(content);
        expect(content).not.toHaveAttribute("popover");
    });

    it("supports nested dialogs and marks the parent with data-nested-open", async () => {
        const user = userEvent.setup();

        render(
            <Modal.Root open>
                <Modal.Overlay />
                <Modal.Content data-testid="outer-dialog">
                    <Modal.Header>Account</Modal.Header>
                    <Modal.Body>
                        <Modal.Root>
                            <Modal.Trigger>Change password</Modal.Trigger>
                            <Modal.Overlay />
                            <Modal.Content data-testid="inner-dialog">
                                <Modal.Header>New password</Modal.Header>
                                <Modal.Close>Cancel</Modal.Close>
                            </Modal.Content>
                        </Modal.Root>
                    </Modal.Body>
                </Modal.Content>
            </Modal.Root>
        );

        const outer = await screen.findByTestId("outer-dialog");
        await user.click(screen.getByRole("button", { name: "Change password" }));

        expect(await screen.findByTestId("inner-dialog")).toBeInTheDocument();
        expect(outer).toHaveAttribute("data-nested-open", "");

        await user.keyboard("{Escape}");
        await waitFor(() => {
            expect(screen.queryByTestId("inner-dialog")).not.toBeInTheDocument();
        });
        expect(outer).toBeInTheDocument();
    });

    it("renders scrollBehavior='outside' inside an outer viewport container and closes on backdrop click", async () => {
        const user = userEvent.setup();
        const onOpenChange = vi.fn();

        render(
            <Modal.Root onOpenChange={onOpenChange} scrollBehavior="outside">
                <Modal.Trigger>Open outside modal</Modal.Trigger>
                <Modal.Overlay />
                <Modal.Content data-testid="outside-dialog">
                    <Modal.Header>Long modal</Modal.Header>
                    <Modal.Body>Lots of content</Modal.Body>
                </Modal.Content>
            </Modal.Root>
        );

        await user.click(screen.getByRole("button", { name: "Open outside modal" }));

        const dialog = await screen.findByTestId("outside-dialog");
        expect(dialog).toHaveAttribute("data-outside-viewport", "");
        expect(dialog).toHaveAttribute("data-scroll-behavior", "outside");

        const viewport = dialog.parentElement!;
        expect(viewport).toHaveClass("modal__container");
        expect(viewport).toHaveAttribute("data-scroll-behavior", "outside");

        // Clicking inside dialog keeps it open
        await user.click(screen.getByText("Lots of content"));
        expect(onOpenChange).not.toHaveBeenCalledWith(false, expect.anything());

        // Clicking the outer scrollable viewport backdrop closes it with outside-press
        await user.click(viewport);
        await waitFor(() => {
            expect(onOpenChange).toHaveBeenCalledWith(
                false,
                expect.objectContaining({ reason: "outside-press" })
            );
        });
    });

    it("respects dismissible={false} when clicking the outer viewport container", async () => {
        const user = userEvent.setup();
        const onOpenChange = vi.fn();
        const onDismissAttempt = vi.fn();

        render(
            <Modal.Root
                dismissible={false}
                onDismissAttempt={onDismissAttempt}
                onOpenChange={onOpenChange}
                open
                scrollBehavior="outside"
            >
                <Modal.Content data-testid="non-dismissible-outside">
                    <Modal.Header>Form</Modal.Header>
                    <Modal.Body>Body</Modal.Body>
                </Modal.Content>
            </Modal.Root>
        );

        const dialog = await screen.findByTestId("non-dismissible-outside");
        await user.click(dialog.parentElement!);

        expect(onDismissAttempt).toHaveBeenCalledWith(
            expect.objectContaining({ reason: "outside-press" })
        );
        expect(onOpenChange).not.toHaveBeenCalledWith(false, expect.anything());
        expect(dialog).toBeInTheDocument();
    });

    it("focuses the form input instead of CloseButton when initialFocus or data-autofocus is set", async () => {
        const user = userEvent.setup();

        render(
            <Modal.Root>
                <Modal.Trigger>New Article</Modal.Trigger>
                <Modal.Overlay />
                <Modal.Content initialFocus="#article-title">
                    <Modal.Header>New article</Modal.Header>
                    <Modal.CloseButton />
                    <Modal.Body>
                        <form method="dialog">
                            <input
                                aria-label="Title"
                                defaultValue="Shipping updates"
                                id="article-title"
                            />
                        </form>
                    </Modal.Body>
                </Modal.Content>
            </Modal.Root>
        );

        await user.click(screen.getByRole("button", { name: "New Article" }));

        const input = await screen.findByRole("textbox", { name: "Title" });
        await waitFor(() => {
            expect(input).toHaveFocus();
        });
    });

    it("resets scrollPaddingTop on the sheet viewport for mobile scroll-snap alignment", async () => {
        const user = userEvent.setup();

        render(
            <Modal.Root presentation="sheet">
                <Modal.Trigger>Open sheet</Modal.Trigger>
                <Modal.Overlay />
                <Modal.Content data-testid="sheet-dialog">
                    <Modal.Header>Sheet</Modal.Header>
                    <Modal.Body>Content</Modal.Body>
                </Modal.Content>
            </Modal.Root>
        );

        await user.click(screen.getByRole("button", { name: "Open sheet" }));

        const sheet = await screen.findByTestId("sheet-dialog");
        const viewport = sheet.parentElement!;
        expect(viewport).toHaveAttribute("data-slot", "dialog-viewport");
        expect(viewport.style.scrollPaddingTop).toBe("0px");
        expect(viewport.style.scrollBehavior).toBe("auto");
    });
});
