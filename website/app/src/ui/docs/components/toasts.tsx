import { Button, HStack, VStack } from "@/ui";
import { useToast } from "@dreamy-ui/react";
import { useEffect, useRef, useState } from "react";
import { DemoLog, useDemoLog } from "./demo-log";

export function UpdateToast() {
    const { toast, updateToast } = useToast();
    const [toastId, setToastId] = useState<string | null>(null);

    return (
        <HStack>
            <Button
                onClick={() => {
                    setToastId(
                        toast({
                            title: "Loading",
                            description: "Please wait till file is uploaded!",
                            status: "loading",
                            duration: Number.POSITIVE_INFINITY
                        })
                    );
                }}
            >
                Send Toast
            </Button>
            <Button
                onClick={() => {
                    if (toastId) {
                        updateToast(toastId, {
                            title: "Success!",
                            description: "File uploaded successfully!",
                            status: "success"
                        });
                    }
                }}
            >
                Update Toast
            </Button>
        </HStack>
    );
}

export function ActionCancelToast() {
    const { toast } = useToast();
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <HStack
                gap={2}
                wrap="wrap"
            >
                <Button
                    onClick={() =>
                        toast({
                            title: "Message archived",
                            description: "Moved to Archive.",
                            action: {
                                label: "Undo",
                                onAction: () => log("Message restored")
                            },
                            cancel: {
                                label: "Dismiss",
                                onCancel: () => log("Kept archived")
                            },
                            onDismiss: (details) => log(`Closed (${details.reason})`)
                        })
                    }
                >
                    Archive Message
                </Button>
                <Button
                    onClick={() =>
                        toast({
                            title: "File deleted",
                            description: "Q3 report.pdf",
                            action: {
                                label: "Restore",
                                onAction: async () => {
                                    await new Promise((resolve) => setTimeout(resolve, 1200));
                                    log("Q3 report.pdf restored");
                                }
                            }
                        })
                    }
                    variant="outline"
                >
                    Async Action
                </Button>
            </HStack>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function LinkActionToast() {
    const { toast } = useToast();

    return (
        <Button
            onClick={() =>
                toast({
                    title: "Invoice sent",
                    description: "Hollis Grant · $240.00",
                    status: "success",
                    action: {
                        label: "View",
                        href: "#action-link"
                    }
                })
            }
        >
            Send Invoice
        </Button>
    );
}

export function PromiseToast() {
    const { promise } = useToast();
    const attempts = useRef(0);

    function saveChanges() {
        const succeeds = ++attempts.current % 2 === 1;
        promise(
            () =>
                new Promise<string>((resolve, reject) =>
                    setTimeout(
                        () =>
                            succeeds
                                ? resolve("Workspace settings")
                                : reject(new Error("Network error")),
                        1200
                    )
                ),
            {
                loading: "Saving changes…",
                success: (name) => ({
                    title: `${name} saved`,
                    description: "All team members can see the latest changes."
                }),
                error: {
                    title: "Couldn't save changes",
                    description: "Check your connection and try again.",
                    action: {
                        label: "Retry",
                        onAction: saveChanges
                    }
                }
            }
        );
    }

    return <Button onClick={saveChanges}>Save Changes</Button>;
}

export function NonDismissibleToast() {
    const { toast } = useToast();

    return (
        <Button
            onClick={() =>
                toast({
                    title: "Your session expires in 5 minutes",
                    status: "warning",
                    duration: Number.POSITIVE_INFINITY,
                    dismissible: false,
                    priority: "assertive",
                    cancel: { label: "Got It" }
                })
            }
        >
            Session Warning
        </Button>
    );
}

export function IdUpdateAndDismissAllToast() {
    const { toast, updateToast, removeToast } = useToast();
    const { entries, log, clear } = useDemoLog();
    const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

    useEffect(() => () => clearInterval(timer.current), []);

    function startUpload() {
        clearInterval(timer.current);
        const id = toast({
            id: "upload-demo",
            title: "Uploading report.pdf… 0%",
            status: "loading",
            duration: Number.POSITIVE_INFINITY
        });
        let progress = 0;
        timer.current = setInterval(() => {
            progress += 25;
            const done = progress >= 100;
            const open = updateToast(
                id,
                done
                    ? { title: "Report uploaded", status: "success", duration: 4000 }
                    : { title: `Uploading report.pdf… ${progress}%` }
            );
            if (!open) {
                log("Upload canceled before completion");
            }
            if (done || !open) {
                clearInterval(timer.current);
            }
        }, 600);
    }

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <HStack
                gap={2}
                wrap="wrap"
            >
                <Button onClick={startUpload}>Upload Report</Button>
                <Button
                    onClick={() => removeToast("upload-demo")}
                    variant="outline"
                >
                    Cancel Upload
                </Button>
                <Button
                    onClick={() => removeToast()}
                    variant="ghost"
                >
                    Dismiss All
                </Button>
            </HStack>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}
