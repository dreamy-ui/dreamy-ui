import { Badge, Box, Button, Flex, HStack, Tabs, Text, VStack } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { useState } from "react";
import { LuInbox, LuReply, LuSend } from "react-icons/lu";

export default {
    title: "Tabs"
} satisfies Meta;

export function Base() {
    return (
        <Tabs.Root>
            <Tabs.List>
                <Tabs.Tab>Tab 1</Tabs.Tab>
                <Tabs.Tab>Tab 2</Tabs.Tab>
                <Tabs.Tab>Tab 3</Tabs.Tab>
            </Tabs.List>
            <Tabs.Panels>
                <Tabs.Panel>
                    <p>Tab 1</p>
                </Tabs.Panel>
                <Tabs.Panel>
                    <p>Tab 2</p>
                </Tabs.Panel>
                <Tabs.Panel>
                    <p>Tab 3</p>
                </Tabs.Panel>
            </Tabs.Panels>
        </Tabs.Root>
    );
}

export function Variants() {
    return (
        <Flex
            col
            gap={6}
        >
            {(["filled", "underline", "filled-simple", "folder"] as const).map((variant) => (
                <Flex
                    col
                    gap={2}
                    key={variant}
                >
                    <Text bold>{variant.charAt(0).toUpperCase() + variant.slice(1)} Variant</Text>
                    <Tabs.Root variant={variant}>
                        <Tabs.List>
                            <Tabs.Tab>Tab 1</Tabs.Tab>
                            <Tabs.Tab>Tab 2</Tabs.Tab>
                            <Tabs.Tab>Tab 3</Tabs.Tab>
                        </Tabs.List>
                        <Tabs.Panels>
                            <Tabs.Panel>
                                <p>Tab 1 content</p>
                            </Tabs.Panel>
                            <Tabs.Panel>
                                <p>Tab 2 content</p>
                            </Tabs.Panel>
                            <Tabs.Panel>
                                <p>Tab 3 content</p>
                            </Tabs.Panel>
                        </Tabs.Panels>
                    </Tabs.Root>
                </Flex>
            ))}
        </Flex>
    );
}

export function Fitted() {
    return (
        <Tabs.Root fitted>
            <Tabs.List>
                <Tabs.Tab>Tab 1</Tabs.Tab>
                <Tabs.Tab>Tab 2</Tabs.Tab>
                <Tabs.Tab>Tab 3</Tabs.Tab>
            </Tabs.List>
            <Tabs.Panels>
                <Tabs.Panel>
                    <p>Tab 1</p>
                </Tabs.Panel>
                <Tabs.Panel>
                    <p>Tab 2</p>
                </Tabs.Panel>
                <Tabs.Panel>
                    <p>Tab 3</p>
                </Tabs.Panel>
            </Tabs.Panels>
        </Tabs.Root>
    );
}

export function Controlled() {
    const [value, setValue] = useState<string | null>("2");

    return (
        <>
            <Text bold>Current Tab: {Number(value ?? "0") + 1}</Text>

            <Tabs.Root
                onValueChange={(next) => setValue(next)}
                value={value}
            >
                <Tabs.List>
                    <Tabs.Tab>Tab 1</Tabs.Tab>
                    <Tabs.Tab>Tab 2</Tabs.Tab>
                    <Tabs.Tab>Tab 3</Tabs.Tab>
                </Tabs.List>
                <Tabs.Panels>
                    <Tabs.Panel>
                        <p>Tab 1 content</p>
                    </Tabs.Panel>
                    <Tabs.Panel>
                        <p>Tab 2 content</p>
                    </Tabs.Panel>
                    <Tabs.Panel>
                        <p>Tab 3 content</p>
                    </Tabs.Panel>
                </Tabs.Panels>
            </Tabs.Root>
        </>
    );
}

export function KeepMounted() {
    return (
        <Tabs.Root>
            <Tabs.List>
                <Tabs.Tab>Tab 1</Tabs.Tab>
                <Tabs.Tab>Tab 2</Tabs.Tab>
                <Tabs.Tab>Tab 3</Tabs.Tab>
            </Tabs.List>
            <Tabs.Panels>
                <Tabs.Panel keepMounted>
                    <p>Tab 1</p>
                </Tabs.Panel>
                <Tabs.Panel keepMounted>
                    <p>Tab 2</p>
                </Tabs.Panel>
                <Tabs.Panel keepMounted>
                    <p>Tab 3</p>
                </Tabs.Panel>
            </Tabs.Panels>
        </Tabs.Root>
    );
}

export function Overflow() {
    return (
        <Box
            maxW="xs"
            w="xs"
        >
            <Tabs.Root>
                <Tabs.List overflowX="scroll">
                    <Tabs.Tab>Tab 1</Tabs.Tab>
                    <Tabs.Tab>Tab 2</Tabs.Tab>
                    <Tabs.Tab>Tab 3</Tabs.Tab>
                    <Tabs.Tab>Tab 4</Tabs.Tab>
                    <Tabs.Tab>Tab 5</Tabs.Tab>
                    <Tabs.Tab>Tab 6</Tabs.Tab>
                    <Tabs.Tab>Tab 7</Tabs.Tab>
                </Tabs.List>
                <Tabs.Panels>
                    <Tabs.Panel>1</Tabs.Panel>
                    <Tabs.Panel>2</Tabs.Panel>
                    <Tabs.Panel>3</Tabs.Panel>
                    <Tabs.Panel>4</Tabs.Panel>
                    <Tabs.Panel>5</Tabs.Panel>
                    <Tabs.Panel>6</Tabs.Panel>
                    <Tabs.Panel>7</Tabs.Panel>
                </Tabs.Panels>
            </Tabs.Root>
        </Box>
    );
}

export function ManualAndDisabled() {
    return (
        <Tabs.Root activation="manual">
            <Tabs.List aria-label="Dashboard">
                <Tabs.Tab value="overview">Overview</Tabs.Tab>
                <Tabs.Tab
                    disabled
                    value="reports"
                >
                    Reports (Disabled)
                </Tabs.Tab>
                <Tabs.Tab value="settings">Settings</Tabs.Tab>
            </Tabs.List>
            <Tabs.Panels>
                <Tabs.Panel value="overview">Overview content</Tabs.Panel>
                <Tabs.Panel value="reports">Reports content</Tabs.Panel>
                <Tabs.Panel value="settings">Settings content</Tabs.Panel>
            </Tabs.Panels>
        </Tabs.Root>
    );
}

export function WithIconsAndLinks() {
    return (
        <Tabs.Root defaultValue="inbox">
            <Tabs.List aria-label="Mail">
                <Tabs.Tab value="inbox">
                    <Tabs.TabIcon>
                        <LuInbox />
                    </Tabs.TabIcon>
                    Inbox
                </Tabs.Tab>
                <Tabs.Tab value="replies">
                    <Tabs.TabIcon mirror>
                        <LuReply />
                    </Tabs.TabIcon>
                    Replies
                </Tabs.Tab>
                <Tabs.Tab
                    render={<a href="#sent" />}
                    value="sent"
                >
                    <Tabs.TabIcon>
                        <LuSend />
                    </Tabs.TabIcon>
                    Sent
                </Tabs.Tab>
            </Tabs.List>
            <Tabs.Panels>
                <Tabs.Panel value="inbox">Inbox messages</Tabs.Panel>
                <Tabs.Panel value="replies">Replies messages</Tabs.Panel>
                <Tabs.Panel value="sent">Sent messages</Tabs.Panel>
            </Tabs.Panels>
        </Tabs.Root>
    );
}

export function ImperativeController() {
    const [controller] = useState(() => Tabs.createTabsController());

    return (
        <VStack
            align="start"
            gap={3}
        >
            <HStack gap={2}>
                <Button
                    onClick={() => controller.select("inbox")}
                    size="sm"
                    variant="outline"
                >
                    Select Inbox
                </Button>
                <Button
                    onClick={() => controller.select("sent")}
                    size="sm"
                    variant="outline"
                >
                    Select Sent
                </Button>
            </HStack>
            <Tabs.Root
                controller={controller}
                defaultValue="inbox"
            >
                <Tabs.List aria-label="Mail">
                    <Tabs.Tab value="inbox">Inbox</Tabs.Tab>
                    <Tabs.Tab value="drafts">Drafts</Tabs.Tab>
                    <Tabs.Tab value="sent">Sent</Tabs.Tab>
                </Tabs.List>
                <Tabs.Panels>
                    <Tabs.Panel value="inbox">Inbox view</Tabs.Panel>
                    <Tabs.Panel value="drafts">Drafts view</Tabs.Panel>
                    <Tabs.Panel value="sent">Sent view</Tabs.Panel>
                </Tabs.Panels>
            </Tabs.Root>
        </VStack>
    );
}

export function Vertical() {
    return (
        <Tabs.Root
            orientation="vertical"
            variant="underline"
        >
            <Tabs.List>
                <Tabs.Tab>General</Tabs.Tab>
                <Tabs.Tab>Security</Tabs.Tab>
                <Tabs.Tab>Notifications</Tabs.Tab>
            </Tabs.List>
            <Tabs.Panels>
                <Tabs.Panel>General settings</Tabs.Panel>
                <Tabs.Panel>Security settings</Tabs.Panel>
                <Tabs.Panel>Notification preferences</Tabs.Panel>
            </Tabs.Panels>
        </Tabs.Root>
    );
}

export function CustomRendering() {
    const folders = [
        { value: "inbox", label: "Inbox", count: 12, content: "12 conversations." },
        { value: "unread", label: "Unread", count: 3, content: "3 unread messages." },
        { value: "archived", label: "Archived", count: 0, content: "Nothing archived yet." }
    ];

    return (
        <Tabs.Root defaultValue="inbox">
            <Tabs.List aria-label="Mail">
                {folders.map((folder) => (
                    <Tabs.Tab
                        key={folder.value}
                        value={folder.value}
                    >
                        {(state) => (
                            <HStack gap={1.5}>
                                <span>{folder.label}</span>
                                {folder.count > 0 ? (
                                    <Badge
                                        scheme={state.selected ? "primary" : "none"}
                                        variant="pill"
                                    >
                                        {folder.count}
                                    </Badge>
                                ) : null}
                            </HStack>
                        )}
                    </Tabs.Tab>
                ))}
            </Tabs.List>
            <Tabs.Panels>
                {folders.map((folder) => (
                    <Tabs.Panel
                        key={folder.value}
                        value={folder.value}
                    >
                        {folder.content}
                    </Tabs.Panel>
                ))}
            </Tabs.Panels>
        </Tabs.Root>
    );
}

export function Sizes() {
    return (
        <Flex
            col
            gap={6}
        >
            {(["sm", "md", "lg"] as const).map((size) => (
                <Flex
                    col
                    gap={2}
                    key={size}
                >
                    <Text bold>{size.toUpperCase()}</Text>
                    <Tabs.Root size={size}>
                        <Tabs.List>
                            <Tabs.Tab>Tab 1</Tabs.Tab>
                            <Tabs.Tab>Tab 2</Tabs.Tab>
                            <Tabs.Tab>Tab 3</Tabs.Tab>
                        </Tabs.List>
                        <Tabs.Panels>
                            <Tabs.Panel>Tab 1 content</Tabs.Panel>
                            <Tabs.Panel>Tab 2 content</Tabs.Panel>
                            <Tabs.Panel>Tab 3 content</Tabs.Panel>
                        </Tabs.Panels>
                    </Tabs.Root>
                </Flex>
            ))}
        </Flex>
    );
}

export function LoopFalseAndFindInPage() {
    return (
        <VStack
            align="start"
            gap={6}
        >
            <Tabs.Root
                defaultValue="day"
                loop={false}
                reduceMotion
            >
                <Tabs.List aria-label="Range">
                    <Tabs.Tab value="day">Day</Tabs.Tab>
                    <Tabs.Tab value="week">Week</Tabs.Tab>
                    <Tabs.Tab value="month">Month</Tabs.Tab>
                </Tabs.List>
                <Tabs.Panels>
                    <Tabs.Panel value="day">Day view (no wrap, reduced motion)</Tabs.Panel>
                    <Tabs.Panel value="week">Week view</Tabs.Panel>
                    <Tabs.Panel value="month">Month view</Tabs.Panel>
                </Tabs.Panels>
            </Tabs.Root>
            <Tabs.Root
                defaultValue="shipping"
                hiddenUntilFound
            >
                <Tabs.List aria-label="Policies">
                    <Tabs.Tab value="shipping">Shipping</Tabs.Tab>
                    <Tabs.Tab value="returns">Returns</Tabs.Tab>
                </Tabs.List>
                <Tabs.Panels>
                    <Tabs.Panel value="shipping">Standard shipping takes 2 days.</Tabs.Panel>
                    <Tabs.Panel value="returns">Opened electronics carry a restocking fee.</Tabs.Panel>
                </Tabs.Panels>
            </Tabs.Root>
        </VStack>
    );
}
