import {
    Badge,
    Button,
    Field,
    Flex,
    HStack,
    Input,
    Tabs,
    Text,
    Textarea,
    VStack
} from "@/ui";
import React, { useState } from "react";
import {
    LuArchive,
    LuBot,
    LuHouse,
    LuInbox,
    LuLayoutDashboard,
    LuReply,
    LuSend,
    LuSettings,
    LuShield,
    LuUser
} from "react-icons/lu";
import { capitalize } from "~/src/functions/string";
import { DemoLog, useDemoLog } from "./demo-log";

export function VariantTabs() {
    return (
        <VStack gap={6}>
            <Flex
                col
                gap={2}
            >
                {(["filled", "underline", "filled-simple", "folder"] as const).map((variant) => (
                    <React.Fragment key={variant}>
                        <Text bold>{capitalize(variant)} Variant</Text>
                        <Tabs.Root
                            defaultValue="0"
                            variant={variant}
                        >
                            <Tabs.List>
                                <Tabs.Tab>
                                    <HStack gap={1.5}>
                                        <LuHouse />
                                        Home
                                    </HStack>
                                </Tabs.Tab>
                                <Tabs.Tab>
                                    <HStack gap={1.5}>
                                        <LuSettings />
                                        Settings
                                    </HStack>
                                </Tabs.Tab>
                                <Tabs.Tab>
                                    <HStack gap={1.5}>
                                        <LuUser />
                                        Profile
                                    </HStack>
                                </Tabs.Tab>
                            </Tabs.List>
                            <Tabs.Panels>
                                <Tabs.Panel>Home content</Tabs.Panel>
                                <Tabs.Panel>Settings content</Tabs.Panel>
                                <Tabs.Panel>Profile content</Tabs.Panel>
                            </Tabs.Panels>
                        </Tabs.Root>
                    </React.Fragment>
                ))}
            </Flex>
        </VStack>
    );
}

export function ControlledTabs() {
    const [value, setValue] = useState<string | null>("0");

    const tabs = ["Dashboard", "AI Chat", "Security"];

    return (
        <>
            <Text bold>Current Tab: {tabs[Number(value ?? "0")]}</Text>

            <Tabs.Root
                onValueChange={(nextValue) => setValue(nextValue)}
                value={value}
            >
                <Tabs.List>
                    <Tabs.Tab>
                        <HStack gap={1.5}>
                            <LuLayoutDashboard />
                            Dashboard
                        </HStack>
                    </Tabs.Tab>
                    <Tabs.Tab>
                        <HStack gap={1.5}>
                            <LuBot />
                            AI Chat
                        </HStack>
                    </Tabs.Tab>
                    <Tabs.Tab>
                        <HStack gap={1.5}>
                            <LuShield />
                            Security
                        </HStack>
                    </Tabs.Tab>
                </Tabs.List>
                <Tabs.Panels>
                    <Tabs.Panel>Dashboard content</Tabs.Panel>
                    <Tabs.Panel>AI Chat content</Tabs.Panel>
                    <Tabs.Panel>Security content</Tabs.Panel>
                </Tabs.Panels>
            </Tabs.Root>
        </>
    );
}

export function SizeTabs() {
    return (
        <VStack gap={6}>
            <Flex
                col
                gap={2}
            >
                {(["sm", "md", "lg"] as const).map((size) => (
                    <React.Fragment key={size}>
                        <Text bold>{size.toUpperCase()} Size</Text>
                        <Tabs.Root
                            defaultValue="0"
                            size={size}
                        >
                            <Tabs.List>
                                <Tabs.Tab>
                                    <HStack gap={1.5}>
                                        <LuHouse />
                                        Home
                                    </HStack>
                                </Tabs.Tab>
                                <Tabs.Tab>
                                    <HStack gap={1.5}>
                                        <LuSettings />
                                        Settings
                                    </HStack>
                                </Tabs.Tab>
                                <Tabs.Tab>
                                    <HStack gap={1.5}>
                                        <LuUser />
                                        Profile
                                    </HStack>
                                </Tabs.Tab>
                            </Tabs.List>
                            <Tabs.Panels>
                                <Tabs.Panel>Home content</Tabs.Panel>
                                <Tabs.Panel>Settings content</Tabs.Panel>
                                <Tabs.Panel>Profile content</Tabs.Panel>
                            </Tabs.Panels>
                        </Tabs.Root>
                    </React.Fragment>
                ))}
            </Flex>
        </VStack>
    );
}

export function DisabledTabs() {
    return (
        <Tabs.Root defaultValue="overview">
            <Tabs.List aria-label="Dashboard">
                <Tabs.Tab value="overview">Overview</Tabs.Tab>
                <Tabs.Tab value="analytics">Analytics</Tabs.Tab>
                <Tabs.Tab
                    disabled
                    value="reports"
                >
                    Reports
                </Tabs.Tab>
            </Tabs.List>
            <Tabs.Panels>
                <Tabs.Panel value="overview">
                    Revenue, visitors and sign-ups for the last 30 days.
                </Tabs.Panel>
                <Tabs.Panel value="analytics">
                    Where your visitors come from and the pages they read most.
                </Tabs.Panel>
                <Tabs.Panel value="reports">
                    Monthly reports are available on the Pro plan.
                </Tabs.Panel>
            </Tabs.Panels>
        </Tabs.Root>
    );
}

export function IconsAndLinksTabs() {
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
                    render={<a href="#icons-and-links" />}
                    value="sent"
                >
                    <Tabs.TabIcon>
                        <LuSend />
                    </Tabs.TabIcon>
                    Sent
                </Tabs.Tab>
                <Tabs.Tab value="archive">
                    <Tabs.TabIcon>
                        <LuArchive />
                    </Tabs.TabIcon>
                    Archive
                </Tabs.Tab>
            </Tabs.List>
            <Tabs.Panels>
                <Tabs.Panel value="inbox">
                    3 new messages from Inès Moreau and Kofi Mensah.
                </Tabs.Panel>
                <Tabs.Panel value="replies">
                    Wren Takahashi replied to your message about the launch.
                </Tabs.Panel>
                <Tabs.Panel value="sent">
                    12 messages sent this week, all delivered.
                </Tabs.Panel>
                <Tabs.Panel value="archive">
                    Messages you archived stay here and in search.
                </Tabs.Panel>
            </Tabs.Panels>
        </Tabs.Root>
    );
}

export function ManualActivationTabs() {
    return (
        <Tabs.Root
            activation="manual"
            defaultValue="preview"
        >
            <Tabs.List aria-label="Snippet">
                <Tabs.Tab value="preview">Preview</Tabs.Tab>
                <Tabs.Tab value="code">Code</Tabs.Tab>
            </Tabs.List>
            <Tabs.Panels>
                <Tabs.Panel value="preview">
                    Welcome back, Hollis. You have 3 unread messages.
                </Tabs.Panel>
                <Tabs.Panel value="code">
                    <Field.Root>
                        <Field.Label>Source</Field.Label>
                        <Input defaultValue='<Welcome name="Hollis" unread={3} />' />
                    </Field.Root>
                </Tabs.Panel>
            </Tabs.Panels>
        </Tabs.Root>
    );
}

export function LoopFalseTabs() {
    return (
        <Tabs.Root
            defaultValue="day"
            loop={false}
        >
            <Tabs.List aria-label="Range">
                <Tabs.Tab value="day">Day</Tabs.Tab>
                <Tabs.Tab value="week">Week</Tabs.Tab>
                <Tabs.Tab value="month">Month</Tabs.Tab>
                <Tabs.Tab value="year">Year</Tabs.Tab>
            </Tabs.List>
            <Tabs.Panels>
                <Tabs.Panel value="day">128 visitors today, up 12% from yesterday.</Tabs.Panel>
                <Tabs.Panel value="week">1,024 visitors this week, up 8% from last week.</Tabs.Panel>
                <Tabs.Panel value="month">4,210 visitors this month, down 3% from last month.</Tabs.Panel>
                <Tabs.Panel value="year">48,930 visitors this year, up 21% from last year.</Tabs.Panel>
            </Tabs.Panels>
        </Tabs.Root>
    );
}

export function FindInPageTabs() {
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="stretch"
            gap={3}
            w="full"
        >
            <Tabs.Root
                defaultValue="shipping"
                hiddenUntilFound
                onValueChange={(next, details) => log(`selected: ${next} (${details.reason})`)}
            >
                <Tabs.List aria-label="Policies">
                    <Tabs.Tab value="shipping">Shipping</Tabs.Tab>
                    <Tabs.Tab value="returns">Returns</Tabs.Tab>
                    <Tabs.Tab value="warranty">Warranty</Tabs.Tab>
                </Tabs.List>
                <Tabs.Panels>
                    <Tabs.Panel value="shipping">
                        Orders leave our warehouse within two working days.
                    </Tabs.Panel>
                    <Tabs.Panel value="returns">
                        Send anything back within 30 days. Opened electronics carry a restocking fee of 10 percent.
                    </Tabs.Panel>
                    <Tabs.Panel value="warranty">
                        Every product has a two-year warranty.
                    </Tabs.Panel>
                </Tabs.Panels>
            </Tabs.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function ControllerTabs() {
    const [controller] = useState(() => Tabs.createTabsController());
    const [value, setValue] = useState<string | null>("inbox");
    const [blockSent, setBlockSent] = useState(false);
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="stretch"
            gap={3}
            w="full"
        >
            <HStack
                gap={2}
                wrap="wrap"
            >
                <Button
                    onClick={() => controller.select("sent")}
                    size="sm"
                    variant="outline"
                >
                    Show Sent Mail
                </Button>
                <Button
                    onClick={() => setBlockSent((prev) => !prev)}
                    size="sm"
                    variant={blockSent ? "primary" : "ghost"}
                >
                    {blockSent ? "Sent blocked (details.cancel)" : "Block switching to Sent"}
                </Button>
            </HStack>
            <Tabs.Root
                controller={controller}
                onValueChange={(next, details) => {
                    if (next === "sent" && blockSent) {
                        details.cancel();
                        log(`canceled: ${next} (${details.reason})`);
                        return;
                    }
                    setValue(next);
                    log(`value: ${next} (${details.reason})`);
                }}
                value={value}
            >
                <Tabs.List aria-label="Mail">
                    <Tabs.Tab value="inbox">Inbox</Tabs.Tab>
                    <Tabs.Tab value="drafts">Drafts</Tabs.Tab>
                    <Tabs.Tab value="sent">Sent</Tabs.Tab>
                </Tabs.List>
                <Tabs.Panels>
                    <Tabs.Panel value="inbox">
                        3 unread messages from Hollis Grant and Inès Moreau.
                    </Tabs.Panel>
                    <Tabs.Panel value="drafts">
                        2 drafts, the last one edited yesterday at 4:12 PM.
                    </Tabs.Panel>
                    <Tabs.Panel value="sent">
                        12 messages sent this week, all delivered.
                    </Tabs.Panel>
                </Tabs.Panels>
            </Tabs.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function CustomRenderTabs() {
    const folders = [
        {
            value: "inbox",
            label: "Inbox",
            count: 12,
            content: "12 conversations, 3 of them unread."
        },
        {
            value: "unread",
            label: "Unread",
            count: 3,
            content: "Hollis Grant, Inès Moreau and Kofi Mensah wrote to you."
        },
        {
            value: "archived",
            label: "Archived",
            count: 0,
            content: "Nothing archived yet. Archived mail stays searchable."
        }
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
                        {(state) => (
                            <Text>
                                {folder.content} {state.selected ? "(Active)" : ""}
                            </Text>
                        )}
                    </Tabs.Panel>
                ))}
            </Tabs.Panels>
        </Tabs.Root>
    );
}

export function KeepMountedDraftTabs() {
    return (
        <Tabs.Root defaultValue="reply">
            <Tabs.List aria-label="Comment">
                <Tabs.Tab value="reply">Reply</Tabs.Tab>
                <Tabs.Tab value="formatting">Formatting</Tabs.Tab>
            </Tabs.List>
            <Tabs.Panels>
                <Tabs.Panel
                    keepMounted
                    value="reply"
                >
                    <Field.Root>
                        <Field.Label>Message</Field.Label>
                        <Textarea
                            placeholder="Write a reply…"
                            rows={3}
                        />
                    </Field.Root>
                </Tabs.Panel>
                <Tabs.Panel value="formatting">
                    <Text>Use **bold**, _italics_ and `code` to format your reply.</Text>
                </Tabs.Panel>
            </Tabs.Panels>
        </Tabs.Root>
    );
}
