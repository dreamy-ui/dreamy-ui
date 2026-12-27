import { Button, Field, HStack, Input, Popover, Text, VStack } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { useCallback, useRef, useState } from "react";

export default {
    title: "Popover"
} satisfies Meta;

export function Base() {
    return (
        <Popover.Root hasArrow>
            <Popover.Trigger>
                <Button
                    variant="primary"
                    w="fit-content"
                >
                    Open Popover
                </Button>
            </Popover.Trigger>

            <Popover.Content>
                <Popover.CloseButton />
                <Popover.Header>Delete Post</Popover.Header>
                <Popover.Body>
                    Are you sure you want to delete this post? This action cannot be undone.
                </Popover.Body>
                <Popover.Footer>
                    <Button variant="primary">Delete</Button>
                </Popover.Footer>
            </Popover.Content>
        </Popover.Root>
    );
}

export function CustomPortalContainer() {
    const containerRef = useRef<HTMLDivElement>(null);

    return (
        <div ref={containerRef}>
            <Popover.Root portalProps={{ containerRef }}>
                <Popover.Trigger>
                    <Button variant="primary">Open contained Popover</Button>
                </Popover.Trigger>
                <Popover.Content>
                    <Popover.Body>Rendered in the supplied portal container.</Popover.Body>
                </Popover.Content>
            </Popover.Root>
        </div>
    );
}

export function ControlledPopover() {
    const [open, setOpen] = useState(false);

    const handleDelete = useCallback(() => {
        setOpen(false);
    }, []);

    return (
        <Popover.Root
            hasArrow
            open={open}
            onOpenChange={(nextOpen) => setOpen(nextOpen)}
        >
            <Popover.Trigger>
                <Button variant="primary">Open Popover</Button>
            </Popover.Trigger>

            <Popover.Content>
                <Popover.CloseButton />
                <Popover.Header>Delete Post</Popover.Header>
                <Popover.Body>
                    Are you sure you want to delete this post? This action cannot be undone.
                </Popover.Body>
                <Popover.Footer>
                    <Button
                        onClick={() => setOpen(false)}
                        variant="solid"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleDelete}
                        variant="primary"
                    >
                        Delete
                    </Button>
                </Popover.Footer>
            </Popover.Content>
        </Popover.Root>
    );
}

export function InitialFocus() {
    const [open, setOpen] = useState(false);
    const initialFocusRef = useRef<HTMLButtonElement>(null);

    return (
        <Popover.Root
            hasArrow
            initialFocusRef={initialFocusRef}
            open={open}
            onOpenChange={(nextOpen) => setOpen(nextOpen)}
        >
            <Popover.Trigger>
                <Button variant="primary">Open Popover</Button>
            </Popover.Trigger>

            <Popover.Content>
                <Popover.CloseButton />
                <Popover.Header>Delete Post</Popover.Header>
                <Popover.Body>
                    Are you sure you want to delete this post? This action cannot be undone.
                </Popover.Body>
                <Popover.Footer>
                    <Button
                        onClick={() => setOpen(false)}
                        ref={initialFocusRef}
                        variant="solid"
                    >
                        Cancel
                    </Button>
                    <Button variant="primary">Delete</Button>
                </Popover.Footer>
            </Popover.Content>
        </Popover.Root>
    );
}

export function Sizes() {
    return (
        <>
            {(
                ["sm", "md", "lg", "xl", "2xl", "3xl", "4xl", "5xl", "6xl", "7xl", "8xl"] as const
            ).map((size) => (
                <Popover.Root
                    hasArrow
                    key={size}
                    size={size}
                >
                    <Popover.Trigger>
                        <Button
                            variant="primary"
                            w="fit-content"
                        >
                            {size}
                        </Button>
                    </Popover.Trigger>

                    <Popover.Content>
                        <Popover.CloseButton />
                        <Popover.Header>Delete Post</Popover.Header>
                        <Popover.Body>
                            Are you sure you want to delete this post? This action cannot be undone.
                        </Popover.Body>
                        <Popover.Footer>
                            <Button variant="primary">Delete</Button>
                        </Popover.Footer>
                    </Popover.Content>
                </Popover.Root>
            ))}
        </>
    );
}

export function ReduceMotion() {
    return (
        <Popover.Root
            hasArrow
            reduceMotion
        >
            <Popover.Trigger>
                <Button
                    variant="primary"
                    w="fit-content"
                >
                    Reduced Motion
                </Button>
            </Popover.Trigger>

            <Popover.Content>
                <Popover.CloseButton />
                <Popover.Header>Delete Post</Popover.Header>
                <Popover.Body>
                    Are you sure you want to delete this post? This action cannot be undone.
                </Popover.Body>
                <Popover.Footer>
                    <Button variant="primary">Delete</Button>
                </Popover.Footer>
            </Popover.Content>
        </Popover.Root>
    );
}

export function HoverPopover() {
    return (
        <Popover.Root
            closeDelay={150}
            delay={200}
            hasArrow
            openOnHover
        >
            <Popover.Trigger render={<Button variant="outline" />}>@kofi</Popover.Trigger>
            <Popover.Content>
                <Popover.Title>Kofi Mensah</Popover.Title>
                <Popover.Description>Engineering manager, platform team.</Popover.Description>
            </Popover.Content>
        </Popover.Root>
    );
}

export function ControllerPayload() {
    type Member = { name: string; role: string };
    const [controller] = useState(() => Popover.createPopoverController<Member>());
    const members: Member[] = [
        { name: "Ines Moreau", role: "Editor" },
        { name: "Kofi Mensah", role: "Viewer" }
    ];

    return (
        <VStack align="start">
            <HStack>
                {members.map((member) => (
                    <Popover.Trigger
                        controller={controller}
                        key={member.name}
                        payload={member}
                        render={
                            <Button
                                size="sm"
                                variant="outline"
                            />
                        }
                    >
                        Edit {member.name}
                    </Popover.Trigger>
                ))}
            </HStack>
            <Popover.Root controller={controller}>
                <Popover.Content<Member>>
                    {(state) => (
                        <>
                            <Popover.Title>{state.payload?.name}</Popover.Title>
                            <Popover.Description>Role: {state.payload?.role}</Popover.Description>
                            <Popover.Footer>
                                <Popover.Close render={<Button size="sm" />}>Done</Popover.Close>
                            </Popover.Footer>
                        </>
                    )}
                </Popover.Content>
            </Popover.Root>
        </VStack>
    );
}

export function SheetPresentation() {
    return (
        <Popover.Root presentation="sheet">
            <Popover.Trigger render={<Button variant="primary" />}>Add Reminder</Popover.Trigger>
            <Popover.Content>
                <Popover.Title>New reminder</Popover.Title>
                <Popover.Description>
                    Presents as a swipeable sheet on mobile or when requested.
                </Popover.Description>
                <Popover.Footer>
                    <Popover.Close render={<Button variant="primary" />}>Save</Popover.Close>
                </Popover.Footer>
            </Popover.Content>
        </Popover.Root>
    );
}

export function FormPopover() {
    const [open, setOpen] = useState(false);

    return (
        <Popover.Root
            hasArrow
            open={open}
            onOpenChange={setOpen}
        >
            <Popover.Trigger render={<Button variant="primary" />}>Edit Profile</Popover.Trigger>
            <Popover.Content initialFocus="#story-popover-name">
                <Popover.CloseButton />
                <Popover.Header>Edit profile</Popover.Header>
                <Popover.Body>
                    <form
                        id="story-popover-form"
                        onSubmit={(event) => {
                            event.preventDefault();
                            setOpen(false);
                        }}
                    >
                        <Field.Root required>
                            <Field.Label>Name</Field.Label>
                            <Input
                                defaultValue="Hollis Grant"
                                id="story-popover-name"
                                name="name"
                                required
                            />
                        </Field.Root>
                    </form>
                </Popover.Body>
                <Popover.Footer>
                    <Popover.Close render={<Button variant="ghost" />}>Cancel</Popover.Close>
                    <Button
                        form="story-popover-form"
                        type="submit"
                        variant="primary"
                    >
                        Save
                    </Button>
                </Popover.Footer>
            </Popover.Content>
        </Popover.Root>
    );
}

export function PlacementsAndArrow() {
    return (
        <HStack gap={3} wrapped>
            {(["top", "bottom", "left", "right"] as const).map((side) => (
                <Popover.Root
                    arrowSize={14}
                    hasArrow
                    key={side}
                >
                    <Popover.Trigger render={<Button variant="outline" />}>{side}</Popover.Trigger>
                    <Popover.Content side={side}>
                        <Popover.Body>Placed on the {side}.</Popover.Body>
                    </Popover.Content>
                </Popover.Root>
            ))}
        </HStack>
    );
}

export function DismissibleAndShortcut() {
    const [attempt, setAttempt] = useState<string | null>(null);

    return (
        <Popover.Root
            dismissible={false}
            onDismissAttempt={(details) => setAttempt(details.reason)}
            onOpenChange={(next) => {
                if (!next) setAttempt(null);
            }}
        >
            <Popover.Trigger
                render={<Button variant="outline" />}
                shortcut="mod+u"
            >
                Pinned Draft <Popover.Shortcut />
            </Popover.Trigger>
            <Popover.Content>
                <Popover.Title>Unsaved Draft</Popover.Title>
                <Popover.Description>
                    Escape and outside clicks are ignored until dismissed.
                </Popover.Description>
                {attempt ? <Text fontSize="sm">Refused: {attempt}</Text> : null}
                <Popover.Footer>
                    <Popover.Close render={<Button size="sm" />}>Discard</Popover.Close>
                </Popover.Footer>
            </Popover.Content>
        </Popover.Root>
    );
}

export function ModalModes() {
    return (
        <HStack gap={2}>
            {(
                [
                    { label: "Trap Focus", modal: "trap-focus" },
                    { label: "Modal", modal: true }
                ] as const
            ).map((mode) => (
                <Popover.Root
                    key={mode.label}
                    modal={mode.modal}
                >
                    <Popover.Trigger render={<Button variant="outline" />}>
                        {mode.label}
                    </Popover.Trigger>
                    <Popover.Content>
                        <Popover.Title>{mode.label}</Popover.Title>
                        <Popover.Description>Modal mode: {String(mode.modal)}</Popover.Description>
                        <Popover.Footer>
                            <Popover.Close render={<Button size="sm" />}>Done</Popover.Close>
                        </Popover.Footer>
                    </Popover.Content>
                </Popover.Root>
            ))}
        </HStack>
    );
}
