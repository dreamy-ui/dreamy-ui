"use client";

import { Avatar, Badge, Button, HStack, HoverCard, Text, VStack } from "@/ui";
import { useRef, useState } from "react";
import { DemoLog, useDemoLog } from "./demo-log";

export function ControlledHoverCard() {
    const [open, setOpen] = useState(false);

    return (
        <VStack
            align="flex-start"
            gap={4}
        >
            <Button
                onClick={() => setOpen(!open)}
                size="sm"
                variant="outline"
            >
                {open ? "Close" : "Open"} hover card
            </Button>
            <HoverCard.Root
                open={open}
                onOpenChange={(nextOpen) => setOpen(nextOpen)}
            >
                <HoverCard.Trigger>
                    <Button variant="link">@dreamy_ui</Button>
                </HoverCard.Trigger>
                <HoverCard.Content>
                    <HoverCard.Body>
                        <HStack
                            align="flex-start"
                            gap={3}
                        >
                            <Avatar
                                flexShrink={0}
                                name="Dreamy UI"
                                rounded="none"
                                size="sm"
                                src="/dreamy-ui-no-bg.png"
                            />
                            <VStack
                                align="flex-start"
                                gap={1}
                            >
                                <Text fontWeight="semibold">Dreamy UI</Text>
                                <Text
                                    color="fg.medium"
                                    fontSize="sm"
                                >
                                    A beautiful React component library with smooth animations.
                                </Text>
                            </VStack>
                        </HStack>
                    </HoverCard.Body>
                </HoverCard.Content>
            </HoverCard.Root>
        </VStack>
    );
}

export function HrefLinkHoverCard() {
    return (
        <Text fontSize="sm">
            Explore the{" "}
            <HoverCard.Root>
                <HoverCard.Trigger
                    color="primary"
                    fontWeight="medium"
                    href="https://dreamy-ui.com"
                    rel="noreferrer"
                    target="_blank"
                    textDecoration="underline"
                >
                    @dreamy-ui/react
                </HoverCard.Trigger>
                <HoverCard.Content>
                    <HoverCard.Header>
                        <HoverCard.Title>@dreamy-ui/react</HoverCard.Title>
                    </HoverCard.Header>
                    <HoverCard.Body>
                        <Text color="fg.medium" fontSize="sm">
                            Core hooks, motion utilities, and accessible primitives powering Dreamy UI.
                        </Text>
                    </HoverCard.Body>
                </HoverCard.Content>
            </HoverCard.Root>{" "}
            documentation package.
        </Text>
    );
}

interface ContributorPayload {
    handle: string;
    name: string;
    role: string;
    bio: string;
}

const CONTRIBUTORS: ContributorPayload[] = [
    {
        handle: "@dreamy_ui",
        name: "Dreamy UI",
        role: "Design System",
        bio: "Composable React UI components styled with Panda CSS."
    },
    {
        handle: "@ui_sdk",
        name: "UI SDK",
        role: "Headless Primitives",
        bio: "Keyboard-first, top-layer popup and menu state machines."
    },
    {
        handle: "@panda_css",
        name: "Panda CSS",
        role: "Zero-Runtime Styling",
        bio: "Type-safe recipes, tokens, and semantic CSS variables."
    }
];

export function SharedControllerHoverCard() {
    const [controller] = useState(() =>
        HoverCard.createHoverCardController<ContributorPayload>()
    );
    const { entries, log, clear } = useDemoLog();
    const firstTriggerRef = useRef<HTMLAnchorElement>(null);

    return (
        <VStack align="flex-start" gap={3} w="full">
            <HStack gap={3} wrap="wrap">
                {CONTRIBUTORS.map((person, index) => (
                    <HoverCard.Trigger
                        controller={controller}
                        href={`#${person.handle.slice(1)}`}
                        key={person.handle}
                        payload={person}
                        render={(props, state) => (
                            <a
                                {...props}
                                ref={index === 0 ? firstTriggerRef : undefined}
                                style={{
                                    textDecoration: state.open ? "underline" : "none",
                                    fontWeight: 500
                                }}
                            >
                                {person.handle}
                            </a>
                        )}
                    />
                ))}
                <Button
                    onClick={() => {
                        if (firstTriggerRef.current) {
                            controller.open({
                                anchor: firstTriggerRef.current,
                                payload: CONTRIBUTORS[0]
                            });
                        }
                    }}
                    size="xs"
                    variant="outline"
                >
                    Open @dreamy_ui
                </Button>
                <Button onClick={() => controller.close()} size="xs" variant="ghost">
                    Close
                </Button>
            </HStack>

            <HoverCard.Root
                controller={controller}
                onPayloadChange={(payload, details) =>
                    log(`payload: ${(payload as ContributorPayload)?.handle} (${details.reason})`)
                }
            >
                <HoverCard.Content<ContributorPayload>>
                    {(state) => (
                        <>
                            <HoverCard.Header>
                                <HStack justify="space-between" w="full">
                                    <HoverCard.Title>
                                        {state.payload?.name ?? "Profile"}
                                    </HoverCard.Title>
                                    <Badge size="sm" variant="subtle">
                                        {state.payload?.role ?? "Member"}
                                    </Badge>
                                </HStack>
                            </HoverCard.Header>
                            <HoverCard.Body>
                                <Text color="fg.medium" fontSize="sm">
                                    {state.payload?.bio ?? "Hover a handle to inspect details."}
                                </Text>
                            </HoverCard.Body>
                        </>
                    )}
                </HoverCard.Content>
            </HoverCard.Root>

            <DemoLog entries={entries} onClear={clear} title="Payload transitions" />
        </VStack>
    );
}

export function CustomRenderHoverCard() {
    return (
        <HoverCard.Root delay={150}>
            <HoverCard.Trigger
                href="#custom-render"
                render={(props, state) => (
                    <a {...props} style={{ fontWeight: 600 }}>
                        {state.open ? "Previewing @dreamy" : "Hover @dreamy"}
                    </a>
                )}
            />
            <HoverCard.Content>
                {(state) => (
                    <HoverCard.Body>
                        <Text fontSize="sm">
                            State open: <strong>{String(state.open)}</strong>
                        </Text>
                    </HoverCard.Body>
                )}
            </HoverCard.Content>
        </HoverCard.Root>
    );
}

export function ControlledEventsHoverCard() {
    const [open, setOpen] = useState(false);
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack align="flex-start" gap={3} w="full">
            <HStack gap={2}>
                <Button onClick={() => setOpen((prev) => !prev)} size="sm" variant="outline">
                    {open ? "Close" : "Open"} hover card
                </Button>
                <HoverCard.Root
                    onOpenChange={(next, details) => {
                        setOpen(next);
                        log(`open=${next} (${details.reason})`);
                    }}
                    onOpenChangeComplete={(next) => log(`complete: open=${next}`)}
                    open={open}
                >
                    <HoverCard.Trigger href="#events">
                        Hover or focus @dreamy_ui
                    </HoverCard.Trigger>
                    <HoverCard.Content>
                        <HoverCard.Body>
                            <Text color="fg.medium" fontSize="sm">
                                Fires onOpenChange with details.reason and onOpenChangeComplete when settled.
                            </Text>
                        </HoverCard.Body>
                    </HoverCard.Content>
                </HoverCard.Root>
            </HStack>

            <DemoLog entries={entries} onClear={clear} title="Hover card events" />
        </VStack>
    );
}
