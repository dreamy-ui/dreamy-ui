import { AlertDialog, Button, HStack, Text, VStack } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { useState } from "react";

export default {
    title: "AlertDialog"
} satisfies Meta;

export function Base() {
    return (
        <AlertDialog.Root>
            <AlertDialog.Trigger render={<Button variant="outline" />}>
                Archive Project
            </AlertDialog.Trigger>
            <AlertDialog.Overlay />
            <AlertDialog.Content>
                <AlertDialog.Header>Archive this project?</AlertDialog.Header>
                <AlertDialog.Body>
                    It will be moved to Archived and hidden from the active workspace list. You can
                    restore it at any time.
                </AlertDialog.Body>
                <AlertDialog.Footer>
                    <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
                    <AlertDialog.Action>Archive</AlertDialog.Action>
                </AlertDialog.Footer>
            </AlertDialog.Content>
        </AlertDialog.Root>
    );
}

export function Destructive() {
    return (
        <AlertDialog.Root>
            <AlertDialog.Trigger render={<Button variant="danger" />}>
                Delete Project
            </AlertDialog.Trigger>
            <AlertDialog.Overlay />
            <AlertDialog.Content>
                <AlertDialog.Header>Delete this project?</AlertDialog.Header>
                <AlertDialog.Body>
                    This permanently deletes the project, its files, and its deployment history for
                    everyone on your team. This action cannot be undone.
                </AlertDialog.Body>
                <AlertDialog.Footer>
                    <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
                    <AlertDialog.Action variant="danger">Delete Project</AlertDialog.Action>
                </AlertDialog.Footer>
            </AlertDialog.Content>
        </AlertDialog.Root>
    );
}

export function Controlled() {
    const [open, setOpen] = useState(false);

    return (
        <VStack
            align="start"
            gap={3}
        >
            <Button
                onClick={() => setOpen(true)}
                variant="outline"
            >
                Review Unsaved Changes
            </Button>
            <AlertDialog.Root
                onOpenChange={(next) => setOpen(next)}
                open={open}
            >
                <AlertDialog.Overlay />
                <AlertDialog.Content>
                    <AlertDialog.Header>Discard unsaved changes?</AlertDialog.Header>
                    <AlertDialog.Body>
                        Your edits will be lost if you leave this page without saving.
                    </AlertDialog.Body>
                    <AlertDialog.Footer>
                        <AlertDialog.Cancel>Keep Editing</AlertDialog.Cancel>
                        <AlertDialog.Action variant="danger">Discard Changes</AlertDialog.Action>
                    </AlertDialog.Footer>
                </AlertDialog.Content>
            </AlertDialog.Root>
        </VStack>
    );
}

export function AsyncAction() {
    async function deleteKey() {
        await new Promise((resolve) => setTimeout(resolve, 1200));
    }

    return (
        <AlertDialog.Root pendingAnnouncement="Revoking API key">
            <AlertDialog.Trigger render={<Button variant="dangerSubtle" />}>
                Revoke API Key
            </AlertDialog.Trigger>
            <AlertDialog.Overlay />
            <AlertDialog.Content>
                <AlertDialog.Header>Revoke production key?</AlertDialog.Header>
                <AlertDialog.Body>
                    Applications currently using this key will immediately lose access.
                </AlertDialog.Body>
                <AlertDialog.Footer>
                    <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
                    <AlertDialog.Action
                        action={deleteKey}
                        variant="danger"
                    >
                        {(state) => (state.pending ? "Revoking…" : "Revoke Key")}
                    </AlertDialog.Action>
                </AlertDialog.Footer>
            </AlertDialog.Content>
        </AlertDialog.Root>
    );
}

export function ConfirmController() {
    const [confirm] = useState(() => AlertDialog.createConfirm<{ name: string }>());
    const [projects, setProjects] = useState(["Acme", "Globex", "Initech"]);

    async function remove(name: string) {
        if (await confirm({ name })) {
            setProjects((list) => list.filter((item) => item !== name));
        }
    }

    return (
        <VStack
            align="start"
            gap={3}
        >
            {projects.map((name) => (
                <HStack
                    gap={4}
                    key={name}
                >
                    <Text fontWeight="medium">{name}</Text>
                    <Button
                        onClick={() => remove(name)}
                        size="sm"
                        variant="dangerSubtle"
                    >
                        Delete
                    </Button>
                </HStack>
            ))}
            {projects.length === 0 && (
                <Button
                    onClick={() => setProjects(["Acme", "Globex", "Initech"])}
                    size="sm"
                    variant="outline"
                >
                    Reset Projects
                </Button>
            )}
            <AlertDialog.Root controller={confirm.controller}>
                <AlertDialog.Overlay />
                <AlertDialog.Content<{ name: string }>>
                    {(state) => (
                        <>
                            <AlertDialog.Header>Delete {state.payload?.name}?</AlertDialog.Header>
                            <AlertDialog.Body>
                                This removes the project and its deployments permanently.
                            </AlertDialog.Body>
                            <AlertDialog.Footer>
                                <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
                                <AlertDialog.Action variant="danger">Delete</AlertDialog.Action>
                            </AlertDialog.Footer>
                        </>
                    )}
                </AlertDialog.Content>
            </AlertDialog.Root>
        </VStack>
    );
}

export function Sizes() {
    const sizes = ["sm", "md", "lg"] as const;

    return (
        <HStack gap={2}>
            {sizes.map((size) => (
                <AlertDialog.Root
                    key={size}
                    size={size}
                >
                    <AlertDialog.Trigger render={<Button variant="outline" />}>
                        Open {size}
                    </AlertDialog.Trigger>
                    <AlertDialog.Overlay />
                    <AlertDialog.Content>
                        <AlertDialog.Header>{size.toUpperCase()} Alert Dialog</AlertDialog.Header>
                        <AlertDialog.Body>
                            AlertDialog inherits all size variants from the shared Modal recipe.
                        </AlertDialog.Body>
                        <AlertDialog.Footer>
                            <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
                            <AlertDialog.Action>Confirm</AlertDialog.Action>
                        </AlertDialog.Footer>
                    </AlertDialog.Content>
                </AlertDialog.Root>
            ))}
        </HStack>
    );
}

export function Shortcut() {
    return (
        <AlertDialog.Root>
            <AlertDialog.Trigger
                render={<Button variant="outline" />}
                shortcut="mod+shift+h"
            >
                Clear History
                <AlertDialog.Shortcut />
            </AlertDialog.Trigger>
            <AlertDialog.Overlay />
            <AlertDialog.Content>
                <AlertDialog.Header>Clear browsing history?</AlertDialog.Header>
                <AlertDialog.Body>
                    Recent searches and visited pages will be removed from this device.
                </AlertDialog.Body>
                <AlertDialog.Footer>
                    <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
                    <AlertDialog.Action variant="danger">Clear</AlertDialog.Action>
                </AlertDialog.Footer>
            </AlertDialog.Content>
        </AlertDialog.Root>
    );
}

export function Placement() {
    return (
        <HStack gap={2}>
            {(["center", "top"] as const).map((placement) => (
                <AlertDialog.Root
                    key={placement}
                    placement={placement}
                >
                    <AlertDialog.Trigger render={<Button variant="outline" />}>
                        Placement: {placement}
                    </AlertDialog.Trigger>
                    <AlertDialog.Overlay />
                    <AlertDialog.Content>
                        <AlertDialog.Title>Placed at {placement}</AlertDialog.Title>
                        <AlertDialog.Description>
                            AlertDialog shares placement variants with Modal.
                        </AlertDialog.Description>
                        <AlertDialog.Footer>
                            <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
                            <AlertDialog.Action>OK</AlertDialog.Action>
                        </AlertDialog.Footer>
                    </AlertDialog.Content>
                </AlertDialog.Root>
            ))}
        </HStack>
    );
}

export function NonDismissible() {
    return (
        <AlertDialog.Root dismissible={false}>
            <AlertDialog.Trigger render={<Button variant="outline" />}>
                Open Non-Dismissible
            </AlertDialog.Trigger>
            <AlertDialog.Overlay />
            <AlertDialog.Content>
                <AlertDialog.Header>Action required</AlertDialog.Header>
                <AlertDialog.Body>
                    Escape and backdrop presses are ignored. Choose one of the actions below.
                </AlertDialog.Body>
                <AlertDialog.Footer>
                    <AlertDialog.Cancel>Keep editing</AlertDialog.Cancel>
                    <AlertDialog.Action variant="danger">Discard</AlertDialog.Action>
                </AlertDialog.Footer>
            </AlertDialog.Content>
        </AlertDialog.Root>
    );
}

export function ScrollBehavior() {
    return (
        <AlertDialog.Root scrollBehavior="outside">
            <AlertDialog.Trigger render={<Button variant="outline" />}>
                Outside Scroll
            </AlertDialog.Trigger>
            <AlertDialog.Overlay />
            <AlertDialog.Content>
                <AlertDialog.Header>Updated terms</AlertDialog.Header>
                <AlertDialog.Body>
                    {Array.from({ length: 12 }, (_, i) => (
                        <Text key={i}>
                            Clause {i + 1}: Please review the updated workspace terms and
                            confirm whether you want to continue using this configuration.
                        </Text>
                    ))}
                </AlertDialog.Body>
                <AlertDialog.Footer>
                    <AlertDialog.Cancel>Decline</AlertDialog.Cancel>
                    <AlertDialog.Action>Accept</AlertDialog.Action>
                </AlertDialog.Footer>
            </AlertDialog.Content>
        </AlertDialog.Root>
    );
}
