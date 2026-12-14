import { Box, Button, Checkbox, Flex, HStack, ToastProvider, VStack } from "@/ui";
import { useToast } from "@dreamy-ui/react";
import type { Meta } from "@storybook/react-vite";
import { type ComponentType, useRef, useState } from "react";

export default {
    title: "Toast",
    decorators: [
        function ToastStoryProvider(Story: ComponentType) {
            return (
                <ToastProvider>
                    <Story />
                </ToastProvider>
            );
        }
    ]
} satisfies Meta;

export function Base() {
    const { toast } = useToast();

    return (
        <Button
            onClick={() =>
                toast({
                    title: "Welcome!",
                    description: "Make yourself at home!"
                })
            }
        >
            Toast
        </Button>
    );
}

export function Status() {
    const { toast } = useToast();

    return (
        <Flex
            gap={2}
            wrapped
        >
            {(["success", "error", "warning", "info", "loading"] as const).map((status) => (
                <Button
                    key={status}
                    onClick={() =>
                        toast({
                            title: `${status}!`,
                            description: `This is a ${status} toast!`,
                            status
                        })
                    }
                >
                    {status}
                </Button>
            ))}
        </Flex>
    );
}

export function Position() {
    const { toast } = useToast();

    return (
        <Flex
            gap={2}
            wrapped
        >
            {(
                ["top-left", "top", "top-right", "bottom-left", "bottom", "bottom-right"] as const
            ).map((position) => (
                <Button
                    key={position}
                    onClick={() =>
                        toast({
                            title: position,
                            description: `This toast is at ${position}!`,
                            position
                        })
                    }
                >
                    {position}
                </Button>
            ))}
        </Flex>
    );
}

export function Duration() {
    const { toast } = useToast();

    return (
        <HStack>
            <Button
                onClick={() =>
                    toast({
                        title: "This toast lasts 10 seconds!",
                        duration: 10_000
                    })
                }
            >
                10 seconds
            </Button>
            <Button
                onClick={() =>
                    toast({
                        title: "This toast lasts forever!",
                        description: "To close this toast, you need to click the close button.",
                        duration: Number.POSITIVE_INFINITY,
                        isClosable: true
                    })
                }
            >
                Infinite
            </Button>
        </HStack>
    );
}

export function Closable() {
    const { toast } = useToast();

    return (
        <Button
            onClick={() =>
                toast({
                    title: "Closable",
                    description: "This toast is closable!",
                    isClosable: true
                })
            }
        >
            Closable
        </Button>
    );
}

export function RightContent() {
    const { toast } = useToast();

    return (
        <Button
            onClick={() =>
                toast({
                    title: "Right content",
                    description: "This toast has custom right content!",
                    rightContent: (
                        <Button
                            size="sm"
                            variant="outline"
                        >
                            Okay
                        </Button>
                    )
                })
            }
        >
            Right content
        </Button>
    );
}

export function CustomRender() {
    const { toast } = useToast();

    return (
        <Button
            onClick={() =>
                toast({
                    title: "This toast is custom!",
                    render: () => (
                        <Box
                            bg="primary"
                            p={4}
                            rounded="l2"
                        >
                            This is a custom toast!
                        </Box>
                    )
                })
            }
        >
            Custom Render
        </Button>
    );
}

export function UpdateToast() {
    const { toast, updateToast, removeToast } = useToast();
    const [toastId, setToastId] = useState<string | null>(null);

    return (
        <HStack gap={2}>
            <Button
                onClick={() => {
                    setToastId(
                        toast({
                            id: "story-upload",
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
                            status: "success",
                            duration: 5000
                        });
                    }
                }}
                variant="outline"
            >
                Update Toast
            </Button>
            <Button
                onClick={() => removeToast()}
                variant="ghost"
            >
                Dismiss All
            </Button>
        </HStack>
    );
}

export function ActionAndCancel() {
    const { toast } = useToast();

    return (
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
                            onAction: () => {}
                        },
                        cancel: {
                            label: "Dismiss"
                        }
                    })
                }
            >
                Action + Cancel
            </Button>
            <Button
                onClick={() =>
                    toast({
                        title: "File deleted",
                        description: "Q3 report.pdf",
                        action: {
                            label: "Restore",
                            onAction: () => new Promise((resolve) => setTimeout(resolve, 1200))
                        }
                    })
                }
                variant="outline"
            >
                Async Action
            </Button>
            <Button
                onClick={() =>
                    toast({
                        title: "Invoice sent",
                        description: "Hollis Grant · $240.00",
                        status: "success",
                        action: {
                            label: "View",
                            href: "#invoice"
                        }
                    })
                }
                variant="outline"
            >
                Action Link
            </Button>
        </HStack>
    );
}

export function PromiseToast() {
    const { promise } = useToast();
    const attempts = useRef(0);

    function runPromise() {
        const succeeds = ++attempts.current % 2 === 1;
        promise(
            () =>
                new Promise<string>((resolve, reject) =>
                    setTimeout(
                        () =>
                            succeeds
                                ? resolve("report.pdf")
                                : reject(new Error("Network error")),
                        1200
                    )
                ),
            {
                loading: "Uploading report.pdf...",
                success: (file) => ({
                    title: `${file} uploaded`,
                    description: "Ready to share with your team."
                }),
                error: {
                    title: "Upload failed",
                    description: "Check your connection and retry.",
                    action: {
                        label: "Retry",
                        onAction: runPromise
                    }
                }
            }
        );
    }

    return <Button onClick={runPromise}>Run Promise Toast</Button>;
}

export function NonDismissibleAndPriority() {
    const { toast } = useToast();

    return (
        <Button
            onClick={() =>
                toast({
                    title: "Your session expires in 5 minutes",
                    description: "Save your work before being signed out.",
                    status: "warning",
                    duration: Number.POSITIVE_INFINITY,
                    dismissible: false,
                    priority: "assertive",
                    cancel: { label: "Got It" }
                })
            }
        >
            Non-dismissible Warning
        </Button>
    );
}

function StackingDemoControls() {
    const { toast, removeToast } = useToast();
    const count = useRef(0);

    return (
        <HStack gap={2}>
            <Button
                onClick={() => {
                    const index = ++count.current;
                    toast({
                        title: `Notification #${index}`,
                        description: "Hover or press Alt+T to inspect the stack."
                    });
                }}
            >
                Add Toast
            </Button>
            <Button
                onClick={() => removeToast()}
                variant="ghost"
            >
                Dismiss All
            </Button>
        </HStack>
    );
}

export function StackingAndExpanded() {
    const [expanded, setExpanded] = useState(false);

    return (
        <ToastProvider
            aria-label="Workspace alerts"
            expanded={expanded}
            maxVisible={4}
            shortcut="alt+t"
        >
            <VStack
                align="start"
                gap={3}
            >
                <Checkbox
                    checked={expanded}
                    onCheckedChange={(checked) => setExpanded(checked === true)}
                >
                    Always expanded
                </Checkbox>
                <StackingDemoControls />
            </VStack>
        </ToastProvider>
    );
}
