import { fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useToast } from "@dreamy-ui/react";
import { describe, expect, it, vi } from "vitest";
import { render } from "../test/render";
import { ToastProvider } from "../toast-provider";

function ToastHarness({
    onReady
}: {
    onReady: (api: ReturnType<typeof useToast>) => void;
}) {
    const api = useToast();
    onReady(api);
    return (
        <button
            onClick={() =>
                api.toast({
                    title: "Saved",
                    description: "Your changes were saved.",
                    status: "success",
                    duration: Number.POSITIVE_INFINITY,
                    isClosable: true
                })
            }
            type="button"
        >
            Show toast
        </button>
    );
}

describe("Toast", () => {
    it("announces non-urgent toasts with role=status live semantics", async () => {
        const user = userEvent.setup();

        render(
            <ToastProvider>
                <ToastHarness onReady={() => {}} />
            </ToastProvider>
        );

        await user.click(screen.getByRole("button", { name: "Show toast" }));

        const status = await waitFor(() => {
            const node =
                screen.queryByRole("status") ??
                document.body.querySelector('[role="status"]');
            expect(node).toBeTruthy();
            expect(node).toHaveTextContent("Saved");
            expect(node).toHaveTextContent("Your changes were saved.");
            return node as HTMLElement;
        });

        expect(status).not.toHaveAttribute("aria-modal");
    });

    it("uses role=alert for error / urgent toasts", async () => {
        function ErrorToastButton() {
            const { toast } = useToast();
            return (
                <button
                    onClick={() =>
                        toast({
                            title: "Failed",
                            description: "Something went wrong.",
                            status: "error",
                            duration: Number.POSITIVE_INFINITY
                        })
                    }
                    type="button"
                >
                    Show error
                </button>
            );
        }

        const user = userEvent.setup();
        render(
            <ToastProvider>
                <ErrorToastButton />
            </ToastProvider>
        );

        await user.click(screen.getByRole("button", { name: "Show error" }));

        await waitFor(() => {
            expect(screen.getByRole("alert")).toHaveTextContent("Failed");
        });
    });

    it("renders a named Close control when isClosable and removes the toast", async () => {
        const user = userEvent.setup();

        render(
            <ToastProvider>
                <ToastHarness onReady={() => {}} />
            </ToastProvider>
        );

        await user.click(screen.getByRole("button", { name: "Show toast" }));
        await waitFor(() => {
            expect(screen.getByText("Saved")).toBeInTheDocument();
        });

        const close = screen.getByRole("button", { name: "Close" });
        fireEvent.click(close);

        await waitFor(() => {
            expect(screen.queryByText("Saved")).not.toBeInTheDocument();
        });
    });

    it("does not move focus into the toast when it appears", async () => {
        const user = userEvent.setup();

        render(
            <ToastProvider>
                <ToastHarness onReady={() => {}} />
            </ToastProvider>
        );

        const trigger = screen.getByRole("button", { name: "Show toast" });
        trigger.focus();
        await user.click(trigger);

        await waitFor(() => {
            expect(screen.getByText("Saved")).toBeInTheDocument();
        });
        expect(trigger).toHaveFocus();
    });

    it("marks status icons as decorative / non-noisy", async () => {
        const user = userEvent.setup();

        render(
            <ToastProvider>
                <ToastHarness onReady={() => {}} />
            </ToastProvider>
        );

        await user.click(screen.getByRole("button", { name: "Show toast" }));
        await waitFor(() => {
            expect(screen.getByText("Saved")).toBeInTheDocument();
        });

        const icon = document.body.querySelector("[data-part='icon']");
        expect(icon).toBeTruthy();
        expect(
            icon?.getAttribute("aria-hidden") === "true" ||
                icon?.querySelector("[aria-hidden='true']") != null
        ).toBe(true);
    });

    it("forwards Icon and toast slot classes to status icons", async () => {
        function AllStatusButtons() {
            const { toast } = useToast();
            return (
                <>
                    {(["success", "error", "warning", "info"] as const).map((status) => (
                        <button
                            key={status}
                            onClick={() =>
                                toast({
                                    title: status,
                                    status,
                                    duration: Number.POSITIVE_INFINITY
                                })
                            }
                            type="button"
                        >
                            {status}
                        </button>
                    ))}
                </>
            );
        }

        const user = userEvent.setup();
        render(
            <ToastProvider>
                <AllStatusButtons />
            </ToastProvider>
        );

        for (const status of ["success", "error", "warning", "info"] as const) {
            await user.click(screen.getByRole("button", { name: status }));
            await waitFor(() => {
                const toastEl = document.body.querySelector(`li[data-status='${status}']`);
                const svg = toastEl?.querySelector("svg[data-part='icon']");
                expect(svg).toBeTruthy();
                expect(svg).toHaveClass("icon");
                expect(svg).toHaveClass("toast__icon");
            });
        }
    });

    it("supports custom render without becoming a modal dialog", async () => {
        function CustomToastButton() {
            const { toast } = useToast();
            return (
                <button
                    onClick={() =>
                        toast({
                            duration: Number.POSITIVE_INFINITY,
                            render: () => <div data-testid="custom-toast">Custom message</div>
                        })
                    }
                    type="button"
                >
                    Custom
                </button>
            );
        }

        const user = userEvent.setup();
        render(
            <ToastProvider>
                <CustomToastButton />
            </ToastProvider>
        );

        await user.click(screen.getByRole("button", { name: "Custom" }));
        expect(await screen.findByTestId("custom-toast")).toHaveTextContent("Custom message");
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("renders UI SDK action, link action, cancel button, and calls onDismiss", async () => {
        const onAction = vi.fn();
        const onCancel = vi.fn();
        const onDismiss = vi.fn();

        function ActionToastButtons() {
            const { toast } = useToast();
            return (
                <>
                    <button
                        onClick={() =>
                            toast({
                                title: "Message archived",
                                duration: Number.POSITIVE_INFINITY,
                                action: { label: "Undo", onAction },
                                cancel: { label: "Dismiss", onCancel },
                                onDismiss
                            })
                        }
                        type="button"
                    >
                        Show action
                    </button>
                    <button
                        onClick={() =>
                            toast({
                                title: "Invoice sent",
                                duration: Number.POSITIVE_INFINITY,
                                action: { label: "View", href: "#invoice" }
                            })
                        }
                        type="button"
                    >
                        Show link
                    </button>
                </>
            );
        }

        const user = userEvent.setup();
        render(
            <ToastProvider>
                <ActionToastButtons />
            </ToastProvider>
        );

        await user.click(screen.getByRole("button", { name: "Show action" }));
        const undo = await screen.findByRole("button", { name: "Undo" });
        expect(screen.getByRole("button", { name: "Dismiss" })).toBeInTheDocument();

        fireEvent.click(undo);
        expect(onAction).toHaveBeenCalledTimes(1);
        await waitFor(() => {
            expect(onDismiss).toHaveBeenCalled();
            expect(screen.queryByText("Message archived")).not.toBeInTheDocument();
        });

        await user.click(screen.getByRole("button", { name: "Show link" }));
        const viewLink = await screen.findByRole("link", { name: "View" });
        expect(viewLink).toHaveAttribute("href", "#invoice");
    });

    it("allows onDismiss to cancel dismissal and respects cancel onCancel", async () => {
        const onCancel = vi.fn();
        let allowClose = false;

        function CancelableToastButton() {
            const { toast } = useToast();
            return (
                <button
                    onClick={() =>
                        toast({
                            title: "Protected",
                            duration: Number.POSITIVE_INFINITY,
                            cancel: { label: "Keep/Close", onCancel },
                            onDismiss: (details) => {
                                if (!allowClose) {
                                    details.cancel();
                                }
                            }
                        })
                    }
                    type="button"
                >
                    Show protected
                </button>
            );
        }

        const user = userEvent.setup();
        render(
            <ToastProvider>
                <CancelableToastButton />
            </ToastProvider>
        );

        await user.click(screen.getByRole("button", { name: "Show protected" }));
        const btn = await screen.findByRole("button", { name: "Keep/Close" });
        fireEvent.click(btn);
        expect(onCancel).toHaveBeenCalledTimes(1);
        expect(screen.getByText("Protected")).toBeInTheDocument();

        allowClose = true;
        fireEvent.click(btn);
        await waitFor(() => {
            expect(screen.queryByText("Protected")).not.toBeInTheDocument();
        });
    });
});
