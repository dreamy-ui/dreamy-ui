import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useToast, useToastActions } from "@dreamy-ui/react";
import { useEffect, useRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { render } from "../test/render";
import { ToastProvider } from "./index";

function EmitToast({
    payload
}: {
    payload: Parameters<ReturnType<typeof useToast>["toast"]>[0];
}) {
    const { toast } = useToast();
    const fired = useRef(false);

    useEffect(() => {
        if (fired.current) return;
        fired.current = true;
        toast(payload);
    }, [toast, payload]);

    return null;
}

describe("ToastProvider", () => {
    it("provides useToast and portals visible toasts into the document body", async () => {
        render(
            <ToastProvider>
                <EmitToast
                    payload={{
                        title: "Hello",
                        status: "info",
                        duration: Number.POSITIVE_INFINITY
                    }}
                />
            </ToastProvider>
        );

        await waitFor(() => {
            expect(screen.getByText("Hello")).toBeInTheDocument();
        });

        const toastNode = screen.getByText("Hello").closest("[data-slot='toast']") ?? screen.getByText("Hello");
        expect(document.body.contains(toastNode)).toBe(true);
        expect(toastNode.closest("[aria-hidden='true']")).toBeNull();
        expect(toastNode).toHaveClass("toast__root");
        const region = toastNode.closest("[data-slot='toast-region']");
        expect(region).toHaveClass("toast__region");
    });

    it("applies defaultToastProps to created toasts", async () => {
        render(
            <ToastProvider
                defaultToastProps={{
                    status: "warning",
                    position: "top-left",
                    isClosable: true,
                    duration: Number.POSITIVE_INFINITY
                }}
            >
                <EmitToast payload={{ title: "Defaulted" }} />
            </ToastProvider>
        );

        await waitFor(() => {
            expect(screen.getByText("Defaulted")).toBeInTheDocument();
        });

        const root =
            screen.getByText("Defaulted").closest("[data-status]") ??
            document.body.querySelector("[data-status='warning']");
        expect(root).toHaveAttribute("data-status", "warning");
        expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
    });

    it("supports updateToast and removeToast", async () => {
        let api: ReturnType<typeof useToast> | null = null;

        function Capture() {
            api = useToast();
            return null;
        }

        render(
            <ToastProvider>
                <Capture />
            </ToastProvider>
        );

        let id = "";
        act(() => {
            id = api!.toast({
                title: "Original",
                duration: Number.POSITIVE_INFINITY
            });
        });

        await waitFor(() => {
            expect(screen.getByText("Original")).toBeInTheDocument();
        });

        act(() => {
            api!.updateToast(id, { title: "Updated" });
        });

        await waitFor(() => {
            expect(screen.getByText("Updated")).toBeInTheDocument();
        });

        act(() => {
            api!.removeToast(id);
        });

        await waitFor(() => {
            expect(screen.queryByText("Updated")).not.toBeInTheDocument();
        });
    });

    it("exposes pauseToast and resumeToast on the provider context", () => {
        let api: ReturnType<typeof useToast> | null = null;

        function Capture() {
            api = useToast();
            return null;
        }

        render(
            <ToastProvider>
                <Capture />
            </ToastProvider>
        );

        expect(typeof api!.pauseToast).toBe("function");
        expect(typeof api!.resumeToast).toBe("function");

        let id = "";
        act(() => {
            id = api!.toast({
                title: "Pausable",
                duration: Number.POSITIVE_INFINITY
            });
        });

        expect(() => {
            api!.pauseToast(id);
            api!.resumeToast(id);
        }).not.toThrow();
    });

    it("does not create a focus trap around the toast manager", async () => {
        const user = userEvent.setup();

        render(
            <ToastProvider>
                <button type="button">Before</button>
                <EmitToast
                    payload={{
                        title: "No trap",
                        duration: Number.POSITIVE_INFINITY
                    }}
                />
                <button type="button">After</button>
            </ToastProvider>
        );

        await waitFor(() => {
            expect(screen.getByText("No trap")).toBeInTheDocument();
        });

        await user.tab();
        expect(screen.getByRole("button", { name: "Before" })).toHaveFocus();
        await user.tab();
        expect(screen.getByRole("button", { name: "After" })).toHaveFocus();
    });

    it("supports id reuse, updateToast boolean return, removeToast() dismiss-all, and promise()", async () => {
        let api: ReturnType<typeof useToast> | null = null;

        function Capture() {
            api = useToast();
            return null;
        }

        render(
            <ToastProvider
                aria-label="Custom alerts"
                expanded
                shortcut="alt+t"
            >
                <Capture />
            </ToastProvider>
        );

        let reusedId = "";
        act(() => {
            reusedId = api!.toast({
                id: "sync-job",
                title: "Syncing 0%",
                duration: Number.POSITIVE_INFINITY
            });
            api!.toast({
                id: "sync-job",
                title: "Syncing 100%",
                duration: Number.POSITIVE_INFINITY
            });
        });

        expect(reusedId).toBe("sync-job");
        await waitFor(() => {
            expect(screen.getByText("Syncing 100%")).toBeInTheDocument();
        });
        expect(screen.queryByText("Syncing 0%")).not.toBeInTheDocument();

        let updatedExisting = false;
        let updatedMissing = true;
        act(() => {
            updatedExisting = api!.updateToast("sync-job", { title: "Done" });
            updatedMissing = api!.updateToast("non-existent", { title: "Nope" });
        });
        expect(updatedExisting).toBe(true);
        expect(updatedMissing).toBe(false);

        const region = document.body.querySelector('[data-slot="toast-region"][aria-label="Custom alerts"]');
        expect(region).toBeInTheDocument();
        expect(region).toHaveAttribute("data-expanded");
        expect(region).toHaveAttribute("aria-keyshortcuts", "Alt+T");

        let resolveDeferred!: (v: string) => void;
        const deferred = new Promise<string>((resolve) => {
            resolveDeferred = resolve;
        });

        act(() => {
            api!.promise(deferred, {
                loading: "Uploading...",
                success: (file) => `Uploaded ${file}`,
                error: "Upload failed"
            });
        });

        await waitFor(() => {
            expect(screen.getByText("Uploading...")).toBeInTheDocument();
        });

        await act(async () => {
            resolveDeferred("report.pdf");
            await deferred;
        });

        await waitFor(() => {
            expect(screen.getByText("Uploaded report.pdf")).toBeInTheDocument();
        });

        act(() => {
            api!.removeToast();
        });

        await waitFor(() => {
            expect(screen.queryByText("Done")).not.toBeInTheDocument();
            expect(screen.queryByText("Uploaded report.pdf")).not.toBeInTheDocument();
        });
    });

    it("falls back to getId when crypto.randomUUID is unavailable", async () => {
        const originalCrypto = globalThis.crypto;
        Object.defineProperty(globalThis, "crypto", {
            configurable: true,
            value: {}
        });

        try {
            let api: ReturnType<typeof useToast> | null = null;
            function Capture() {
                api = useToast();
                return null;
            }

            render(
                <ToastProvider>
                    <Capture />
                </ToastProvider>
            );

            let id = "";
            act(() => {
                id = api!.toast({ title: "Fallback ID", duration: Number.POSITIVE_INFINITY });
            });

            expect(id.length).toBeGreaterThan(0);
            await waitFor(() => {
                expect(screen.getByText("Fallback ID")).toBeInTheDocument();
            });
        } finally {
            Object.defineProperty(globalThis, "crypto", {
                configurable: true,
                value: originalCrypto
            });
        }
    });

    it("transitions promise() toast to error on sync throw or message-builder throw", async () => {
        let api: ReturnType<typeof useToast> | null = null;
        function Capture() {
            api = useToast();
            return null;
        }

        render(
            <ToastProvider>
                <Capture />
            </ToastProvider>
        );

        let syncId = "";
        act(() => {
            syncId = api!.promise(
                () => {
                    throw new Error("Sync boom");
                },
                {
                    loading: "Starting...",
                    error: (err) => `Failed: ${err instanceof Error ? err.message : String(err)}`
                },
                { duration: 4000 }
            );
        });

        await waitFor(() => {
            expect(screen.getByText("Failed: Sync boom")).toBeInTheDocument();
        });
        expect(api!.toasts.find((t) => t.id === syncId)?.duration).toBe(4000);
        expect(api!.toasts.find((t) => t.id === syncId)?.status).toBe("error");

        let resolverId = "";
        act(() => {
            resolverId = api!.promise(
                Promise.resolve("ok"),
                {
                    loading: "Saving...",
                    success: () => {
                        throw new Error("Bad formatter");
                    }
                },
                { duration: 3000 }
            );
        });

        await waitFor(() => {
            expect(screen.getByText("Bad formatter")).toBeInTheDocument();
        });
        expect(api!.toasts.find((t) => t.id === resolverId)?.duration).toBe(3000);
        expect(api!.toasts.find((t) => t.id === resolverId)?.status).toBe("error");
    });

    it("migrates toasts across positions without firing onDismiss or creating duplicates", async () => {
        const onDismiss = vi.fn();
        let api: ReturnType<typeof useToast> | null = null;
        function Capture() {
            api = useToast();
            return null;
        }

        render(
            <ToastProvider>
                <Capture />
            </ToastProvider>
        );

        act(() => {
            api!.toast({
                id: "move-me",
                title: "At bottom",
                position: "bottom-right",
                duration: Number.POSITIVE_INFINITY,
                onDismiss
            });
        });

        await waitFor(() => {
            expect(screen.getByText("At bottom")).toBeInTheDocument();
        });

        act(() => {
            api!.updateToast("move-me", {
                title: "At top",
                position: "top-left"
            });
        });

        await waitFor(() => {
            expect(screen.getAllByText("At top")).toHaveLength(1);
        });
        expect(onDismiss).not.toHaveBeenCalled();

        act(() => {
            api!.toast({
                id: "move-me",
                title: "Back to bottom",
                position: "bottom-left",
                duration: Number.POSITIVE_INFINITY,
                onDismiss
            });
        });

        await waitFor(() => {
            expect(screen.getAllByText("Back to bottom")).toHaveLength(1);
        });
        expect(onDismiss).not.toHaveBeenCalled();
        expect(api!.toasts).toHaveLength(1);

        const nextOnDismiss = vi.fn();
        act(() => {
            api!.updateToast("move-me", { onDismiss: nextOnDismiss });
            api!.removeToast("move-me");
        });

        await waitFor(() => {
            expect(screen.queryByText("Back to bottom")).not.toBeInTheDocument();
        });
        expect(nextOnDismiss).toHaveBeenCalledTimes(1);
        expect(api!.toasts).toHaveLength(0);
    });

    it("does not re-render useToastActions consumers when toasts change", async () => {
        let actionsRenderCount = 0;
        let actionsApi: ReturnType<typeof useToastActions> | null = null;

        function ActionsOnly() {
            actionsRenderCount += 1;
            actionsApi = useToastActions();
            return null;
        }

        render(
            <ToastProvider>
                <ActionsOnly />
            </ToastProvider>
        );

        expect(actionsRenderCount).toBe(1);
        act(() => {
            actionsApi!.toast({ title: "Quiet toast", duration: Number.POSITIVE_INFINITY });
        });

        await waitFor(() => {
            expect(screen.getByText("Quiet toast")).toBeInTheDocument();
        });
        expect(actionsRenderCount).toBe(1);
    });
});
