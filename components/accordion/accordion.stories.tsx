import { Accordion, Button, HStack, Icon, Text, VStack } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { useState } from "react";
import { PiConfetti } from "react-icons/pi";

export default {
    title: "Accordion"
} satisfies Meta;

const items = ["item-1", "item-2", "item-3"];

export function Base() {
    return (
        <Accordion.Root multiple>
            {items.map((value, index) => (
                <Accordion.Item
                    key={value}
                    value={value}
                >
                    <Accordion.Trigger>Item {index + 1}</Accordion.Trigger>
                    <Accordion.Content>Hi!</Accordion.Content>
                </Accordion.Item>
            ))}
        </Accordion.Root>
    );
}

export function AllowSingle() {
    return (
        <Accordion.Root>
            {items.map((value, index) => (
                <Accordion.Item
                    key={value}
                    value={value}
                >
                    <Accordion.Trigger>Item {index + 1}</Accordion.Trigger>
                    <Accordion.Content>Hi!</Accordion.Content>
                </Accordion.Item>
            ))}
        </Accordion.Root>
    );
}

export function Collapsible() {
    return (
        <Accordion.Root
            collapsible={false}
            defaultValue={["item-1"]}
        >
            {items.map((value, index) => (
                <Accordion.Item
                    key={value}
                    value={value}
                >
                    <Accordion.Trigger>Item {index + 1}</Accordion.Trigger>
                    <Accordion.Content>Hi!</Accordion.Content>
                </Accordion.Item>
            ))}
        </Accordion.Root>
    );
}

export function DisabledItems() {
    return (
        <Accordion.Root>
            <Accordion.Item value="access">
                <Accordion.Trigger>Account history</Accordion.Trigger>
                <Accordion.Content>View your past orders and invoices.</Accordion.Content>
            </Accordion.Item>
            <Accordion.Item
                disabled
                value="premium"
            >
                <Accordion.Trigger>Premium support</Accordion.Trigger>
                <Accordion.Content>Available on the Pro plan.</Accordion.Content>
            </Accordion.Item>
            <Accordion.Item value="email">
                <Accordion.Trigger>Update email</Accordion.Trigger>
                <Accordion.Content>Change your email in Settings.</Accordion.Content>
            </Accordion.Item>
        </Accordion.Root>
    );
}

export function ImperativeController() {
    const [controller] = useState(() => Accordion.createAccordionController());

    return (
        <VStack
            align="stretch"
            gap={3}
        >
            <HStack gap={2}>
                <Button
                    onClick={() => controller.openAll()}
                    size="sm"
                    variant="outline"
                >
                    Expand all
                </Button>
                <Button
                    onClick={() => controller.closeAll()}
                    size="sm"
                    variant="outline"
                >
                    Collapse all
                </Button>
            </HStack>
            <Accordion.Root
                controller={controller}
                multiple
            >
                {items.map((value, index) => (
                    <Accordion.Item
                        key={value}
                        value={value}
                    >
                        <Accordion.Trigger>Item {index + 1}</Accordion.Trigger>
                        <Accordion.Content>Content {index + 1}</Accordion.Content>
                    </Accordion.Item>
                ))}
            </Accordion.Root>
        </VStack>
    );
}

export function CustomRendering() {
    return (
        <Accordion.Root
            defaultValue={["item-1"]}
            multiple
        >
            {items.map((value, index) => (
                <Accordion.Item
                    key={value}
                    value={value}
                >
                    <Accordion.Header render={<h4 />}>
                        <Accordion.Trigger>
                            {(state) => `Item ${index + 1} (${state.open ? "Hide" : "Show"})`}
                        </Accordion.Trigger>
                    </Accordion.Header>
                    <Accordion.Content>Custom rendered content {index + 1}</Accordion.Content>
                </Accordion.Item>
            ))}
        </Accordion.Root>
    );
}

export function Controlled() {
    const [value, setValue] = useState<string[]>(["item-1"]);

    return (
        <Accordion.Root
            value={value}
            onValueChange={(next) => setValue(next)}
        >
            {items.map((itemValue, index) => (
                <Accordion.Item
                    key={itemValue}
                    value={itemValue}
                >
                    <Accordion.Trigger>Item {index + 1}</Accordion.Trigger>
                    <Accordion.Content>Hi!</Accordion.Content>
                </Accordion.Item>
            ))}
        </Accordion.Root>
    );
}

export function WithIcon() {
    return (
        <Accordion.Root multiple>
            {items.map((value, index) => (
                <Accordion.Item
                    key={value}
                    value={value}
                >
                    <Accordion.Trigger>
                        <HStack>
                            <Icon
                                color="fg.medium"
                                render={<PiConfetti />}
                            />
                            <Text>Item {index + 1}</Text>
                        </HStack>
                    </Accordion.Trigger>
                    <Accordion.Content>Hi!</Accordion.Content>
                </Accordion.Item>
            ))}
        </Accordion.Root>
    );
}

export function Variants() {
    return (
        <>
            <Text bold>Outline</Text>
            <Accordion.Root
                multiple
                variant="outline"
            >
                {items.map((value, index) => (
                    <Accordion.Item
                        key={value}
                        value={value}
                    >
                        <Accordion.Trigger>Item {index + 1}</Accordion.Trigger>
                        <Accordion.Content>Hi!</Accordion.Content>
                    </Accordion.Item>
                ))}
            </Accordion.Root>

            <Text bold>Cards</Text>
            <Accordion.Root
                multiple
                variant="cards"
            >
                {items.map((value, index) => (
                    <Accordion.Item
                        key={value}
                        value={value}
                    >
                        <Accordion.Trigger>Item {index + 1}</Accordion.Trigger>
                        <Accordion.Content>Hi!</Accordion.Content>
                    </Accordion.Item>
                ))}
            </Accordion.Root>

            <Text bold>Solid</Text>
            <Accordion.Root
                multiple
                variant="solid"
            >
                {items.map((value, index) => (
                    <Accordion.Item
                        key={value}
                        value={value}
                    >
                        <Accordion.Trigger>Item {index + 1}</Accordion.Trigger>
                        <Accordion.Content>Hi!</Accordion.Content>
                    </Accordion.Item>
                ))}
            </Accordion.Root>

            <Text bold>Subtle</Text>
            <Accordion.Root
                multiple
                variant="subtle"
            >
                {items.map((value, index) => (
                    <Accordion.Item
                        key={value}
                        value={value}
                    >
                        <Accordion.Trigger>Item {index + 1}</Accordion.Trigger>
                        <Accordion.Content>Hi!</Accordion.Content>
                    </Accordion.Item>
                ))}
            </Accordion.Root>
        </>
    );
}

export function Sizes() {
    return (
        <>
            <Text
                bold
                mt={4}
            >
                Small
            </Text>
            <Accordion.Root
                multiple
                size="sm"
            >
                {items.map((value, index) => (
                    <Accordion.Item
                        key={value}
                        value={value}
                    >
                        <Accordion.Trigger>Item {index + 1}</Accordion.Trigger>
                        <Accordion.Content>Hi!</Accordion.Content>
                    </Accordion.Item>
                ))}
            </Accordion.Root>

            <Text
                bold
                mt={4}
            >
                Medium
            </Text>
            <Accordion.Root
                multiple
                size="md"
            >
                {items.map((value, index) => (
                    <Accordion.Item
                        key={value}
                        value={value}
                    >
                        <Accordion.Trigger>Item {index + 1}</Accordion.Trigger>
                        <Accordion.Content>Hi!</Accordion.Content>
                    </Accordion.Item>
                ))}
            </Accordion.Root>

            <Text
                bold
                mt={4}
            >
                Large
            </Text>
            <Accordion.Root
                multiple
                size="lg"
            >
                {items.map((value, index) => (
                    <Accordion.Item
                        key={value}
                        value={value}
                    >
                        <Accordion.Trigger>Item {index + 1}</Accordion.Trigger>
                        <Accordion.Content>Hi!</Accordion.Content>
                    </Accordion.Item>
                ))}
            </Accordion.Root>
        </>
    );
}

export function DisabledRoot() {
    return (
        <Accordion.Root disabled>
            {items.map((value, index) => (
                <Accordion.Item
                    key={value}
                    value={value}
                >
                    <Accordion.Trigger>Item {index + 1}</Accordion.Trigger>
                    <Accordion.Content>Content {index + 1}</Accordion.Content>
                </Accordion.Item>
            ))}
        </Accordion.Root>
    );
}

export function KeepMounted() {
    return (
        <Accordion.Root
            defaultValue={["item-1"]}
            keepMounted
        >
            <Accordion.Item value="item-1">
                <Accordion.Trigger>Draft</Accordion.Trigger>
                <Accordion.Content>This panel stays mounted while collapsed.</Accordion.Content>
            </Accordion.Item>
            <Accordion.Item value="item-2">
                <Accordion.Trigger>Formatting</Accordion.Trigger>
                <Accordion.Content>Use Markdown syntax for rich formatting.</Accordion.Content>
            </Accordion.Item>
        </Accordion.Root>
    );
}

export function FindInPage() {
    return (
        <Accordion.Root hiddenUntilFound>
            <Accordion.Item value="shipping">
                <Accordion.Trigger>Shipping</Accordion.Trigger>
                <Accordion.Content>Orders ship worldwide with tracking.</Accordion.Content>
            </Accordion.Item>
            <Accordion.Item value="refunds">
                <Accordion.Trigger>Refunds</Accordion.Trigger>
                <Accordion.Content>
                    <Text id="story-refund-timeline">Timeline: 5 to 7 business days.</Text>
                </Accordion.Content>
            </Accordion.Item>
        </Accordion.Root>
    );
}

export function Nested() {
    return (
        <Accordion.Root defaultValue={["notifications"]}>
            <Accordion.Item value="profile">
                <Accordion.Trigger>Profile</Accordion.Trigger>
                <Accordion.Content>Manage your name and avatar.</Accordion.Content>
            </Accordion.Item>
            <Accordion.Item value="notifications">
                <Accordion.Trigger>Notifications</Accordion.Trigger>
                <Accordion.Content>
                    <Accordion.Root
                        multiple
                        variant="subtle"
                    >
                        <Accordion.Item value="email">
                            <Accordion.Header render={<h4 />}>
                                <Accordion.Trigger>Email</Accordion.Trigger>
                            </Accordion.Header>
                            <Accordion.Content>Weekly digest and mentions.</Accordion.Content>
                        </Accordion.Item>
                        <Accordion.Item value="push">
                            <Accordion.Header render={<h4 />}>
                                <Accordion.Trigger>Push</Accordion.Trigger>
                            </Accordion.Header>
                            <Accordion.Content>Direct messages and replies.</Accordion.Content>
                        </Accordion.Item>
                    </Accordion.Root>
                </Accordion.Content>
            </Accordion.Item>
        </Accordion.Root>
    );
}
