import { Button, HStack, HoverCard, Text, VStack } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { useState } from "react";

export default {
    title: "HoverCard"
} satisfies Meta;

export function Base() {
    return (
        <HoverCard.Root>
            <HoverCard.Trigger>
                <Button variant="link">@dreamy_ui</Button>
            </HoverCard.Trigger>
            <HoverCard.Content>
                <HoverCard.Header>Dreamy UI</HoverCard.Header>
                <HoverCard.Body>
                    <Text
                        color="fg.medium"
                        fontSize="sm"
                    >
                        A React component library powered by UI SDK and Panda CSS.
                    </Text>
                </HoverCard.Body>
                <HoverCard.Footer>
                    <Text
                        color="fg.medium"
                        fontSize="xs"
                    >
                        Hover card preview
                    </Text>
                </HoverCard.Footer>
            </HoverCard.Content>
        </HoverCard.Root>
    );
}

export function Sizes() {
    return (
        <HStack gap={4}>
            {(["sm", "md", "lg"] as const).map((size) => (
                <HoverCard.Root
                    delay={0}
                    key={size}
                    size={size}
                >
                    <HoverCard.Trigger>
                        <Button
                            size="sm"
                            variant="outline"
                        >
                            {size}
                        </Button>
                    </HoverCard.Trigger>
                    <HoverCard.Content>
                        <HoverCard.Body>
                            <Text fontSize="sm">Hover card size {size}</Text>
                        </HoverCard.Body>
                    </HoverCard.Content>
                </HoverCard.Root>
            ))}
        </HStack>
    );
}

export function Controlled() {
    const [open, setOpen] = useState(false);

    return (
        <VStack align="start">
            <Button
                onClick={() => setOpen((prev) => !prev)}
                size="sm"
                variant="outline"
            >
                {open ? "Close" : "Open"} hover card
            </Button>
            <HoverCard.Root
                onOpenChange={(next) => setOpen(next)}
                open={open}
            >
                <HoverCard.Trigger>
                    <Button variant="link">@dreamy_ui</Button>
                </HoverCard.Trigger>
                <HoverCard.Content>
                    <HoverCard.Body>
                        <Text fontSize="sm">Controlled hover card content</Text>
                    </HoverCard.Body>
                </HoverCard.Content>
            </HoverCard.Root>
        </VStack>
    );
}

export function States() {
    return (
        <HStack gap={4}>
            <HoverCard.Root
                delay={0}
                hasArrow={false}
            >
                <HoverCard.Trigger>
                    <Button
                        size="sm"
                        variant="outline"
                    >
                        No arrow
                    </Button>
                </HoverCard.Trigger>
                <HoverCard.Content>
                    <HoverCard.Body>
                        <Text fontSize="sm">Without arrow</Text>
                    </HoverCard.Body>
                </HoverCard.Content>
            </HoverCard.Root>
            <HoverCard.Root
                delay={0}
                disabled
            >
                <HoverCard.Trigger>
                    <Button
                        size="sm"
                        variant="outline"
                    >
                        Disabled
                    </Button>
                </HoverCard.Trigger>
                <HoverCard.Content>
                    <HoverCard.Body>
                        <Text fontSize="sm">Disabled hover card</Text>
                    </HoverCard.Body>
                </HoverCard.Content>
            </HoverCard.Root>
        </HStack>
    );
}

export function SharedController() {
    type Person = { handle: string; name: string; bio: string };
    const [controller] = useState(() => HoverCard.createHoverCardController<Person>());
    const people: Person[] = [
        { handle: "@hollis", name: "Hollis Grant", bio: "Design engineer on the payments team." },
        { handle: "@ines", name: "Ines Moreau", bio: "Product designer leading checkout." }
    ];

    return (
        <HStack gap={4}>
            {people.map((person) => (
                <HoverCard.Trigger
                    controller={controller}
                    href={`https://example.com/${person.handle}`}
                    key={person.handle}
                    payload={person}
                >
                    {person.handle}
                </HoverCard.Trigger>
            ))}
            <HoverCard.Root controller={controller}>
                <HoverCard.Content<Person>>
                    {(state) => (
                        <>
                            <HoverCard.Header>{state.payload?.name}</HoverCard.Header>
                            <HoverCard.Body>
                                <Text fontSize="sm">{state.payload?.bio}</Text>
                            </HoverCard.Body>
                        </>
                    )}
                </HoverCard.Content>
            </HoverCard.Root>
        </HStack>
    );
}

export function Placements() {
    return (
        <HStack gap={4} wrapped>
            {(["top", "bottom", "left", "right"] as const).map((side) => (
                <HoverCard.Root
                    delay={0}
                    key={side}
                >
                    <HoverCard.Trigger>
                        <Button
                            size="sm"
                            variant="outline"
                        >
                            {side}
                        </Button>
                    </HoverCard.Trigger>
                    <HoverCard.Content side={side}>
                        <HoverCard.Body>
                            <Text fontSize="sm">Placed on the {side}.</Text>
                        </HoverCard.Body>
                    </HoverCard.Content>
                </HoverCard.Root>
            ))}
        </HStack>
    );
}

export function DelaysAndArrowSize() {
    return (
        <HStack gap={4}>
            <HoverCard.Root
                closeDelay={100}
                delay={600}
            >
                <HoverCard.Trigger>
                    <Button
                        size="sm"
                        variant="outline"
                    >
                        600ms open / 100ms close
                    </Button>
                </HoverCard.Trigger>
                <HoverCard.Content>
                    <HoverCard.Body>
                        <Text fontSize="sm">Custom open and close delay.</Text>
                    </HoverCard.Body>
                </HoverCard.Content>
            </HoverCard.Root>
            <HoverCard.Root
                arrowSize={14}
                delay={0}
                reduceMotion
            >
                <HoverCard.Trigger>
                    <Button
                        size="sm"
                        variant="outline"
                    >
                        Large arrow (reduced motion)
                    </Button>
                </HoverCard.Trigger>
                <HoverCard.Content>
                    <HoverCard.Body>
                        <Text fontSize="sm">Arrow size set to 14px.</Text>
                    </HoverCard.Body>
                </HoverCard.Content>
            </HoverCard.Root>
        </HStack>
    );
}

export function CustomRender() {
    return (
        <HoverCard.Root delay={150}>
            <HoverCard.Trigger
                href="#custom-render"
                render={(props, state) => (
                    <a
                        {...props}
                        style={{ fontWeight: 600 }}
                    >
                        {state.open ? "Previewing @dreamy" : "Hover @dreamy"}
                    </a>
                )}
            />
            <HoverCard.Content>
                {(state) => (
                    <HoverCard.Body>
                        <Text fontSize="sm">Open: {String(state.open)}</Text>
                    </HoverCard.Body>
                )}
            </HoverCard.Content>
        </HoverCard.Root>
    );
}
