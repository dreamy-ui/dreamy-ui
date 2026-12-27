import { Button, Field, HStack, Input, Modal, Text, VStack } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { useState } from "react";

export default {
    title: "Modal"
} satisfies Meta;

export function Base() {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button
                onClick={() => setOpen(true)}
                variant="primary"
            >
                Open Modal
            </Button>

            <Modal.Root
                open={open}
                onOpenChange={(nextOpen) => setOpen(nextOpen)}
            >
                <Modal.Overlay />
                <Modal.Content>
                    <Modal.Header>Modal Header</Modal.Header>
                    <Modal.CloseButton />
                    <Modal.Body>Modal Body</Modal.Body>
                    <Modal.Footer>
                        <Button onClick={() => setOpen(false)}>Close</Button>
                    </Modal.Footer>
                </Modal.Content>
            </Modal.Root>
        </>
    );
}

export function Sizes() {
    const sizes = [
        "sm",
        "md",
        "lg",
        "xl",
        "2xl",
        "3xl",
        "4xl",
        "5xl",
        "6xl",
        "7xl",
        "8xl",
        "full"
    ] as const;

    function ModalSize({ size }: { size: (typeof sizes)[number] }) {
        const [open, setOpen] = useState(false);

        return (
            <>
                <Button
                    onClick={() => setOpen(true)}
                    variant="primary"
                >
                    Open {size} Modal
                </Button>

                <Modal.Root
                    open={open}
                    onOpenChange={(nextOpen) => setOpen(nextOpen)}
                    size={size}
                >
                    <Modal.Overlay />
                    <Modal.Content>
                        <Modal.Header>{size} Modal</Modal.Header>
                        <Modal.CloseButton />
                        <Modal.Body>This is a {size} modal!</Modal.Body>
                        <Modal.Footer>
                            <Button onClick={() => setOpen(false)}>Close</Button>
                        </Modal.Footer>
                    </Modal.Content>
                </Modal.Root>
            </>
        );
    }

    return (
        <>
            {sizes.map((size) => (
                <ModalSize
                    key={size}
                    size={size}
                />
            ))}
        </>
    );
}

export function ScrollBehaviorInside() {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button
                onClick={() => setOpen(true)}
                variant="primary"
            >
                Open Modal
            </Button>

            <Modal.Root
                open={open}
                onOpenChange={(nextOpen) => setOpen(nextOpen)}
                scrollBehavior="inside"
            >
                <Modal.Overlay />
                <Modal.Content>
                    <Modal.Header>Modal Header</Modal.Header>
                    <Modal.CloseButton />
                    <Modal.Body>Modal Body</Modal.Body>
                    <Modal.Footer>
                        <Button onClick={() => setOpen(false)}>Close</Button>
                    </Modal.Footer>
                </Modal.Content>
            </Modal.Root>
        </>
    );
}

export function ScrollBehaviorOutside() {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button
                onClick={() => setOpen(true)}
                variant="primary"
            >
                Open Modal
            </Button>

            <Modal.Root
                open={open}
                onOpenChange={(nextOpen) => setOpen(nextOpen)}
                scrollBehavior="outside"
                size="lg"
            >
                <Modal.Overlay />
                <Modal.Content>
                    <Modal.Header>Modal Header</Modal.Header>
                    <Modal.CloseButton />
                    <Modal.Body>
                        {[...Array(10)].map((_, i) => (
                            <p key={i}>
                                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Curabitur
                                nec odio vel dui euismod fermentum.
                            </p>
                        ))}
                    </Modal.Body>
                    <Modal.Footer>
                        <Button onClick={() => setOpen(false)}>Close</Button>
                    </Modal.Footer>
                </Modal.Content>
            </Modal.Root>
        </>
    );
}

export function DialogForm() {
    return (
        <Modal.Root>
            <Modal.Trigger render={<Button variant="primary" />}>New Article</Modal.Trigger>
            <Modal.Overlay />
            <Modal.Content initialFocus="#story-article-title">
                <Modal.Header>New article</Modal.Header>
                <Modal.CloseButton />
                <Modal.Body>
                    <form
                        id="story-article-form"
                        method="dialog"
                    >
                        <Field.Root required>
                            <Field.Label>Title</Field.Label>
                            <Input
                                defaultValue="Shipping updates for spring"
                                id="story-article-title"
                                required
                            />
                        </Field.Root>
                    </form>
                </Modal.Body>
                <Modal.Footer>
                    <Button
                        form="story-article-form"
                        type="submit"
                        value="draft"
                        variant="outline"
                    >
                        Save Draft
                    </Button>
                    <Button
                        form="story-article-form"
                        type="submit"
                        value="published"
                        variant="primary"
                    >
                        Publish
                    </Button>
                </Modal.Footer>
            </Modal.Content>
        </Modal.Root>
    );
}

export function Placement() {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button
                onClick={() => setOpen(true)}
                variant="primary"
            >
                Open Modal
            </Button>

            <Modal.Root
                open={open}
                onOpenChange={(nextOpen) => setOpen(nextOpen)}
                placement="top"
            >
                <Modal.Overlay />
                <Modal.Content>
                    <Modal.Header>Modal Header</Modal.Header>
                    <Modal.CloseButton />
                    <Modal.Body>Modal Body</Modal.Body>
                    <Modal.Footer>
                        <Button onClick={() => setOpen(false)}>Close</Button>
                    </Modal.Footer>
                </Modal.Content>
            </Modal.Root>
        </>
    );
}

export function ControllerPayload() {
    type Invoice = { id: string; customer: string; amount: string };
    const [controller] = useState(() => Modal.createDialogController<Invoice, "send">());
    const invoices: Invoice[] = [
        { id: "INV-001", customer: "Acme", amount: "$250.00" },
        { id: "INV-002", customer: "Globex", amount: "$150.00" }
    ];

    return (
        <VStack align="start">
            <HStack>
                {invoices.map((invoice) => (
                    <Modal.Trigger
                        controller={controller}
                        key={invoice.id}
                        payload={invoice}
                        render={<Button variant="outline" />}
                    >
                        Remind {invoice.customer}
                    </Modal.Trigger>
                ))}
            </HStack>
            <Modal.Root controller={controller}>
                <Modal.Overlay />
                <Modal.Content<Invoice>>
                    {(state) => (
                        <>
                            <Modal.Header>Remind {state.payload?.customer}</Modal.Header>
                            <Modal.CloseButton />
                            <Modal.Body>
                                <Text>
                                    {state.payload?.id} for {state.payload?.amount} is due.
                                </Text>
                            </Modal.Body>
                            <Modal.Footer>
                                <Modal.Close render={<Button variant="ghost" />}>Cancel</Modal.Close>
                                <Modal.Close
                                    render={<Button variant="primary" />}
                                    value="send"
                                >
                                    Send reminder
                                </Modal.Close>
                            </Modal.Footer>
                        </>
                    )}
                </Modal.Content>
            </Modal.Root>
        </VStack>
    );
}

export function SheetPresentation() {
    return (
        <Modal.Root presentation="sheet">
            <Modal.Trigger render={<Button variant="primary" />}>Open as Sheet</Modal.Trigger>
            <Modal.Overlay />
            <Modal.Content>
                <Modal.Header>Edit profile</Modal.Header>
                <Modal.CloseButton />
                <Modal.Body>
                    <Text>Presents as a bottom sheet that can be swiped down.</Text>
                </Modal.Body>
                <Modal.Footer>
                    <Modal.Close render={<Button variant="primary" />}>Done</Modal.Close>
                </Modal.Footer>
            </Modal.Content>
        </Modal.Root>
    );
}

export function NestedDialogs() {
    return (
        <Modal.Root>
            <Modal.Trigger render={<Button variant="primary" />}>Account</Modal.Trigger>
            <Modal.Overlay />
            <Modal.Content>
                <Modal.Header>Account</Modal.Header>
                <Modal.CloseButton />
                <Modal.Body>
                    <Modal.Root>
                        <Modal.Trigger render={<Button variant="outline" />}>
                            Change Password
                        </Modal.Trigger>
                        <Modal.Overlay />
                        <Modal.Content>
                            <Modal.Header>Change Password</Modal.Header>
                            <Modal.CloseButton />
                            <Modal.Body>Enter a new password.</Modal.Body>
                            <Modal.Footer>
                                <Modal.Close render={<Button variant="primary" />}>
                                    Update
                                </Modal.Close>
                            </Modal.Footer>
                        </Modal.Content>
                    </Modal.Root>
                </Modal.Body>
                <Modal.Footer>
                    <Modal.Close render={<Button variant="primary" />}>Done</Modal.Close>
                </Modal.Footer>
            </Modal.Content>
        </Modal.Root>
    );
}

export function ShortcutAndAsyncClose() {
    return (
        <Modal.Root>
            <Modal.Trigger
                render={<Button variant="outline" />}
                shortcut="mod+j"
            >
                New Contact <Modal.Shortcut />
            </Modal.Trigger>
            <Modal.Overlay />
            <Modal.Content>
                <Modal.Title>New Contact</Modal.Title>
                <Modal.Description>Press Save to trigger an async close action.</Modal.Description>
                <Modal.Footer>
                    <Modal.Close render={<Button variant="ghost" />}>Cancel</Modal.Close>
                    <Modal.Close
                        action={() => new Promise((resolve) => setTimeout(resolve, 1000))}
                        render={<Button variant="primary" />}
                    >
                        {(state) => (state.pending ? "Saving..." : "Save")}
                    </Modal.Close>
                </Modal.Footer>
            </Modal.Content>
        </Modal.Root>
    );
}

export function ModalModes() {
    return (
        <HStack gap={2}>
            {(
                [
                    { label: "Trap Focus", modal: "trap-focus" },
                    { label: "Non-modal", modal: false }
                ] as const
            ).map((mode) => (
                <Modal.Root
                    key={mode.label}
                    modal={mode.modal}
                >
                    <Modal.Trigger render={<Button variant="outline" />}>
                        {mode.label}
                    </Modal.Trigger>
                    <Modal.Content>
                        <Modal.Header>{mode.label}</Modal.Header>
                        <Modal.CloseButton />
                        <Modal.Body>
                            <Text>Page stays clickable in this modal mode.</Text>
                        </Modal.Body>
                        <Modal.Footer>
                            <Modal.Close render={<Button variant="primary" />}>Done</Modal.Close>
                        </Modal.Footer>
                    </Modal.Content>
                </Modal.Root>
            ))}
        </HStack>
    );
}

export function Dismissible() {
    const [attempt, setAttempt] = useState<string | null>(null);

    return (
        <Modal.Root
            dismissible={false}
            onDismissAttempt={(details) => setAttempt(details.reason)}
            onOpenChange={(next) => {
                if (!next) setAttempt(null);
            }}
        >
            <Modal.Trigger render={<Button variant="outline" />}>Edit Dirty Form</Modal.Trigger>
            <Modal.Overlay />
            <Modal.Content>
                <Modal.Header>Unsaved changes</Modal.Header>
                <Modal.Body>
                    <Text>Escape and outside clicks are blocked.</Text>
                    {attempt ? <Text fontSize="sm">Refused: {attempt}</Text> : null}
                </Modal.Body>
                <Modal.Footer>
                    <Modal.Close render={<Button variant="primary" />}>Discard</Modal.Close>
                </Modal.Footer>
            </Modal.Content>
        </Modal.Root>
    );
}
