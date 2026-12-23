import { AlertDialog, Button, HStack, Text, VStack } from "@/ui";
import { useRef, useState } from "react";
import { LuTrash2 } from "react-icons/lu";
import { DemoLog, useDemoLog } from "./demo-log";

export function BasicAlertDialog() {
    return (
        <AlertDialog.Root>
            <AlertDialog.Trigger render={<Button variant="outline" />}>
                Archive Project
            </AlertDialog.Trigger>
            <AlertDialog.Overlay />
            <AlertDialog.Content>
                <AlertDialog.Header>Archive this project?</AlertDialog.Header>
                <AlertDialog.Body>
                    It moves to Archived and leaves the active list. You can restore it anytime.
                </AlertDialog.Body>
                <AlertDialog.Footer>
                    <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
                    <AlertDialog.Action>Archive</AlertDialog.Action>
                </AlertDialog.Footer>
            </AlertDialog.Content>
        </AlertDialog.Root>
    );
}

export function DestructiveAlertDialog() {
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <AlertDialog.Root
                onOpenChange={(open, details) => {
                    if (!open) {
                        log(
                            details.returnValue === "confirm"
                                ? "Project deleted"
                                : `Canceled (${details.reason})`
                        );
                    }
                }}
            >
                <AlertDialog.Trigger render={<Button variant="danger" />}>
                    <LuTrash2 />
                    Delete Project
                </AlertDialog.Trigger>
                <AlertDialog.Overlay />
                <AlertDialog.Content>
                    <AlertDialog.Header>Delete this project?</AlertDialog.Header>
                    <AlertDialog.Body>
                        This permanently deletes the project, its files, and its deployment history
                        for everyone on your team.
                    </AlertDialog.Body>
                    <AlertDialog.Footer>
                        <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
                        <AlertDialog.Action variant="danger">Delete</AlertDialog.Action>
                    </AlertDialog.Footer>
                </AlertDialog.Content>
            </AlertDialog.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function ControlledAlertDialog() {
    const [open, setOpen] = useState(false);
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <Button
                onClick={() => setOpen(true)}
                variant="outline"
            >
                Review Changes
            </Button>
            <AlertDialog.Root
                onOpenChange={(next, details) => {
                    setOpen(next);
                    if (!next) {
                        log(
                            details.returnValue === "confirm"
                                ? "Changes discarded"
                                : `Kept editing (${details.reason})`
                        );
                    }
                }}
                open={open}
            >
                <AlertDialog.Overlay />
                <AlertDialog.Content>
                    <AlertDialog.Title>Discard unsaved changes?</AlertDialog.Title>
                    <AlertDialog.Description>
                        Your edits will be lost if you leave without saving.
                    </AlertDialog.Description>
                    <AlertDialog.Footer>
                        <AlertDialog.Cancel>Keep Editing</AlertDialog.Cancel>
                        <AlertDialog.Action variant="danger">Discard</AlertDialog.Action>
                    </AlertDialog.Footer>
                </AlertDialog.Content>
            </AlertDialog.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function AsyncAlertDialog() {
    const attempts = useRef(0);
    const { entries, log, clear } = useDemoLog();

    async function deleteProject() {
        await new Promise((resolve) => setTimeout(resolve, 900));
        if (attempts.current++ === 0) {
            log("Delete failed — try again");
            throw new Error("Couldn't delete the project.");
        }
        log("Project deleted");
    }

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <AlertDialog.Root pendingAnnouncement="Deleting project">
                <AlertDialog.Trigger render={<Button variant="dangerSubtle" />}>
                    Delete with Async Action
                </AlertDialog.Trigger>
                <AlertDialog.Overlay />
                <AlertDialog.Content>
                    <AlertDialog.Header>Delete project?</AlertDialog.Header>
                    <AlertDialog.Body>
                        The first attempt simulates a failure so you can retry. While pending,
                        Cancel and Escape keep the dialog open.
                    </AlertDialog.Body>
                    <AlertDialog.Footer>
                        <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
                        <AlertDialog.Action
                            action={deleteProject}
                            variant="danger"
                        >
                            {(state) =>
                                state.pending ? "Deleting…" : state.error ? "Try Again" : "Delete"
                            }
                        </AlertDialog.Action>
                    </AlertDialog.Footer>
                </AlertDialog.Content>
            </AlertDialog.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function ConfirmAlertDialog() {
    const [confirm] = useState(() => AlertDialog.createConfirm<{ name: string }>());
    const [projects, setProjects] = useState(["Acme", "Globex", "Initech"]);
    const { entries, log, clear } = useDemoLog();

    async function remove(name: string) {
        const accepted = await confirm({ name });
        if (!accepted) {
            log(`Kept ${name}`);
            return;
        }
        setProjects((list) => list.filter((item) => item !== name));
        log(`Deleted ${name}`);
    }

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <VStack
                align="stretch"
                gap={2}
                w="full"
            >
                {projects.map((name) => (
                    <HStack
                        justify="space-between"
                        key={name}
                    >
                        <Text
                            fontSize="sm"
                            fontWeight="medium"
                        >
                            {name}
                        </Text>
                        <Button
                            onClick={() => remove(name)}
                            size="xs"
                            variant="dangerSubtle"
                        >
                            Delete
                        </Button>
                    </HStack>
                ))}
                {projects.length === 0 && (
                    <Button
                        onClick={() => setProjects(["Acme", "Globex", "Initech"])}
                        size="xs"
                        variant="outline"
                        w="fit-content"
                    >
                        Reset Projects
                    </Button>
                )}
            </VStack>
            <AlertDialog.Root controller={confirm.controller}>
                <AlertDialog.Overlay />
                <AlertDialog.Content<{ name: string }>>
                    {(state) => (
                        <>
                            <AlertDialog.Header>Delete {state.payload?.name}?</AlertDialog.Header>
                            <AlertDialog.Body>
                                The project and its files will be deleted for everyone on your team.
                            </AlertDialog.Body>
                            <AlertDialog.Footer>
                                <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
                                <AlertDialog.Action variant="danger">Delete</AlertDialog.Action>
                            </AlertDialog.Footer>
                        </>
                    )}
                </AlertDialog.Content>
            </AlertDialog.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function ShortcutAlertDialog() {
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
                <AlertDialog.Header>Clear your history?</AlertDialog.Header>
                <AlertDialog.Body>
                    Recent searches and visited pages are removed from this device.
                </AlertDialog.Body>
                <AlertDialog.Footer>
                    <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
                    <AlertDialog.Action variant="danger">Clear</AlertDialog.Action>
                </AlertDialog.Footer>
            </AlertDialog.Content>
        </AlertDialog.Root>
    );
}
