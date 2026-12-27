import { Box, Button, Command, HStack, Kbd, Text, VStack } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import {
    LuArrowLeft,
    LuCalendar,
    LuCreditCard,
    LuFilePlus,
    LuFolderPlus,
    LuMoon,
    LuSearch,
    LuSettings,
    LuSmile,
    LuUser,
    LuUsers
} from "react-icons/lu";

export default {
    title: "Command"
} satisfies Meta;

export function Inline() {
    const [lastAction, setLastAction] = useState<string | null>(null);

    return (
        <VStack
            align="stretch"
            gap={3}
            maxW="lg"
            w="full"
        >
            <Command.Root onAction={(value) => setLastAction(value)}>
                <Command.Input placeholder="Type a command or search…" />
                <Command.Empty>No results found.</Command.Empty>
                <Command.List>
                    <Command.Group>
                        <Command.GroupLabel>Suggestions</Command.GroupLabel>
                        <Command.Item value="calendar">
                            <Command.ItemIcon>
                                <LuCalendar />
                            </Command.ItemIcon>
                            <Command.ItemText>Calendar</Command.ItemText>
                        </Command.Item>
                        <Command.Item value="emoji">
                            <Command.ItemIcon>
                                <LuSmile />
                            </Command.ItemIcon>
                            <Command.ItemText>Search Emoji</Command.ItemText>
                        </Command.Item>
                        <Command.Item
                            disabled
                            value="billing-export"
                        >
                            <Command.ItemIcon>
                                <LuCreditCard />
                            </Command.ItemIcon>
                            <Command.ItemText>Export Invoices (Pro)</Command.ItemText>
                        </Command.Item>
                    </Command.Group>
                    <Command.Separator />
                    <Command.Group>
                        <Command.GroupLabel>Settings</Command.GroupLabel>
                        <Command.Item
                            shortcut="mod+p"
                            value="profile"
                        >
                            <Command.ItemIcon>
                                <LuUser />
                            </Command.ItemIcon>
                            <Command.ItemText>Profile</Command.ItemText>
                            <Command.Shortcut />
                        </Command.Item>
                        <Command.Item
                            shortcut="mod+b"
                            value="billing"
                        >
                            <Command.ItemIcon>
                                <LuCreditCard />
                            </Command.ItemIcon>
                            <Command.ItemText>Billing</Command.ItemText>
                            <Command.Shortcut />
                        </Command.Item>
                        <Command.Item
                            shortcut="mod+s"
                            value="settings"
                        >
                            <Command.ItemIcon>
                                <LuSettings />
                            </Command.ItemIcon>
                            <Command.ItemText>Settings</Command.ItemText>
                            <Command.Shortcut />
                        </Command.Item>
                    </Command.Group>
                </Command.List>
                <Command.Footer />
            </Command.Root>
            {lastAction && (
                <Text
                    color="fg.medium"
                    fontSize="sm"
                >
                    Ran action: <strong>{lastAction}</strong>
                </Text>
            )}
        </VStack>
    );
}

export function DialogPalette() {
    const [open, setOpen] = useState(false);
    const [lastAction, setLastAction] = useState<string | null>(null);

    useEffect(() => {
        function onKeyDown(event: KeyboardEvent) {
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
                event.preventDefault();
                setOpen((prev) => !prev);
            }
        }
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, []);

    return (
        <VStack
            align="start"
            gap={3}
        >
            <Button
                onClick={() => setOpen(true)}
                variant="outline"
            >
                <LuSearch />
                Search commands…
                <Kbd
                    size="sm"
                    variant="subtle"
                >
                    ⌘K
                </Kbd>
            </Button>
            {lastAction && (
                <Text
                    color="fg.medium"
                    fontSize="sm"
                >
                    Last command: <strong>{lastAction}</strong>
                </Text>
            )}
            <Command.Dialog
                onOpenChange={setOpen}
                open={open}
            >
                <Command.Root
                    onAction={(value) => {
                        setLastAction(value);
                        setOpen(false);
                    }}
                >
                    <Command.Input
                        endElement={
                            <Kbd
                                size="sm"
                                variant="subtle"
                            >
                                Esc
                            </Kbd>
                        }
                        placeholder="Type a command or search…"
                    />
                    <Command.Empty>No matching commands found.</Command.Empty>
                    <Command.List>
                        <Command.Group>
                            <Command.GroupLabel>Create</Command.GroupLabel>
                            <Command.Item
                                shortcut="mod+n"
                                value="new-file"
                            >
                                <Command.ItemIcon>
                                    <LuFilePlus />
                                </Command.ItemIcon>
                                <Command.ItemText>New File</Command.ItemText>
                                <Command.Shortcut />
                            </Command.Item>
                            <Command.Item value="new-folder">
                                <Command.ItemIcon>
                                    <LuFolderPlus />
                                </Command.ItemIcon>
                                <Command.ItemText>New Folder</Command.ItemText>
                            </Command.Item>
                        </Command.Group>
                        <Command.Separator />
                        <Command.Group>
                            <Command.GroupLabel>Workspace</Command.GroupLabel>
                            <Command.Item
                                shortcut="mod+p"
                                value="profile"
                            >
                                <Command.ItemIcon>
                                    <LuUser />
                                </Command.ItemIcon>
                                <Command.ItemText>Profile</Command.ItemText>
                                <Command.Shortcut />
                            </Command.Item>
                            <Command.Item
                                shortcut="mod+s"
                                value="settings"
                            >
                                <Command.ItemIcon>
                                    <LuSettings />
                                </Command.ItemIcon>
                                <Command.ItemText>Settings</Command.ItemText>
                                <Command.Shortcut />
                            </Command.Item>
                        </Command.Group>
                    </Command.List>
                    <Command.Footer />
                </Command.Root>
            </Command.Dialog>
        </VStack>
    );
}

export function Sizes() {
    return (
        <HStack
            align="start"
            gap={4}
            wrapped
        >
            {(["sm", "md", "lg"] as const).map((size) => (
                <Box
                    key={size}
                    maxW="sm"
                    w="full"
                >
                    <Command.Root size={size}>
                        <Command.Input placeholder={`Size ${size}…`} />
                        <Command.List>
                            <Command.Group>
                                <Command.GroupLabel>{size.toUpperCase()} Menu</Command.GroupLabel>
                                <Command.Item
                                    shortcut="mod+p"
                                    value="profile"
                                >
                                    <Command.ItemIcon>
                                        <LuUser />
                                    </Command.ItemIcon>
                                    <Command.ItemText>Profile</Command.ItemText>
                                    <Command.Shortcut />
                                </Command.Item>
                                <Command.Item
                                    shortcut="mod+s"
                                    value="settings"
                                >
                                    <Command.ItemIcon>
                                        <LuSettings />
                                    </Command.ItemIcon>
                                    <Command.ItemText>Settings</Command.ItemText>
                                    <Command.Shortcut />
                                </Command.Item>
                            </Command.Group>
                        </Command.List>
                    </Command.Root>
                </Box>
            ))}
        </HStack>
    );
}

export function NestedPages() {
    const [controller] = useState(() => Command.createCommandController());
    const [pages, setPages] = useState<string[]>([]);

    return (
        <Box
            maxW="lg"
            w="full"
        >
            <Command.Root
                controller={controller}
                onAction={(value) => {
                    if (value === "back") {
                        controller.pop();
                    }
                }}
                onPagesChange={setPages}
                pages={pages}
            >
                <Command.Input
                    placeholder={
                        pages.length ? "Search… (Backspace to go back)" : "What do you need?"
                    }
                />
                <Command.Empty>No results found.</Command.Empty>
                <Command.List>
                    <Command.Page>
                        <Command.Group>
                            <Command.GroupLabel>Workspace</Command.GroupLabel>
                            <Command.Item
                                page="theme"
                                value="theme"
                            >
                                <Command.ItemIcon>
                                    <LuMoon />
                                </Command.ItemIcon>
                                <Command.ItemText>Change theme…</Command.ItemText>
                            </Command.Item>
                            <Command.Item
                                page="teams"
                                value="teams"
                            >
                                <Command.ItemIcon>
                                    <LuUsers />
                                </Command.ItemIcon>
                                <Command.ItemText>Switch team…</Command.ItemText>
                            </Command.Item>
                        </Command.Group>
                    </Command.Page>
                    <Command.Page value="theme">
                        <Command.Item value="light">Light</Command.Item>
                        <Command.Item value="dark">Dark</Command.Item>
                        <Command.Item value="system">System</Command.Item>
                    </Command.Page>
                    <Command.Page value="teams">
                        <Command.Item value="design">Design</Command.Item>
                        <Command.Item value="engineering">Engineering</Command.Item>
                        <Command.Item value="marketing">Marketing</Command.Item>
                    </Command.Page>
                    {pages.length > 0 && (
                        <Command.Item value="back">
                            <Command.ItemIcon mirror>
                                <LuArrowLeft />
                            </Command.ItemIcon>
                            <Command.ItemText>Go back</Command.ItemText>
                        </Command.Item>
                    )}
                </Command.List>
                <Command.Footer />
            </Command.Root>
        </Box>
    );
}

export function LoadingAndEmpty() {
    const [loading, setLoading] = useState(true);

    return (
        <VStack
            align="stretch"
            gap={3}
            maxW="lg"
            w="full"
        >
            <Button
                onClick={() => setLoading((prev) => !prev)}
                size="sm"
                variant="outline"
                w="fit-content"
            >
                Toggle loading ({loading ? "on" : "off"})
            </Button>
            <Command.Root status={loading ? "loading" : "idle"}>
                <Command.Input placeholder="Search issues…" />
                <Command.Loading>Searching issues…</Command.Loading>
                <Command.Empty>No matching issues found.</Command.Empty>
                <Command.List>
                    {!loading && (
                        <Command.Item value="fix-auth">Fix OAuth callback redirect</Command.Item>
                    )}
                </Command.List>
            </Command.Root>
        </VStack>
    );
}

export function Variants() {
    return (
        <HStack
            align="start"
            gap={6}
            wrapped
        >
            {(["inline", "plain"] as const).map((variant) => (
                <VStack
                    align="stretch"
                    gap={2}
                    key={variant}
                    maxW="sm"
                    w="full"
                >
                    <Text
                        color="fg.medium"
                        fontSize="xs"
                        fontWeight="semibold"
                        textTransform="uppercase"
                    >
                        {variant}
                    </Text>
                    <Command.Root variant={variant}>
                        <Command.Input placeholder={`Variant ${variant}…`} />
                        <Command.List>
                            <Command.Item value="profile">Profile</Command.Item>
                            <Command.Item value="settings">Settings</Command.Item>
                        </Command.List>
                    </Command.Root>
                </VStack>
            ))}
        </HStack>
    );
}

export function DataItems() {
    const items: Command.CommandData = [
        {
            type: "group",
            label: "Navigation",
            items: [
                { value: "home", label: "Go home", keywords: ["start"] },
                { value: "inbox", label: "Open inbox", shortcut: "mod+i" }
            ]
        },
        { type: "separator" },
        {
            type: "group",
            label: "Preferences",
            items: [
                {
                    value: "theme",
                    label: "Change theme…",
                    items: [
                        { value: "light", label: "Light" },
                        { value: "dark", label: "Dark" }
                    ]
                },
                { value: "sign-out", label: "Sign out", shortcut: "mod+shift+q" }
            ]
        }
    ];
    const emptyItems: Command.CommandData = [
        {
            type: "group",
            label: "Recent",
            items: [{ value: "inbox", label: "Open inbox", shortcut: "mod+i" }]
        }
    ];

    return (
        <Box
            maxW="lg"
            w="full"
        >
            <Command.Root
                emptyItems={emptyItems}
                items={items}
            >
                <Command.Input placeholder="Type to search all commands…" />
                <Command.Empty>No results found.</Command.Empty>
                <Command.List />
                <Command.Footer />
            </Command.Root>
        </Box>
    );
}

export function CustomFilter() {
    const [mode, setMode] = useState<"fuzzy" | "contains" | "startsWith">("fuzzy");

    return (
        <VStack
            align="stretch"
            gap={3}
            maxW="lg"
            w="full"
        >
            <HStack gap={2}>
                {(["fuzzy", "contains", "startsWith"] as const).map((next) => (
                    <Button
                        key={next}
                        onClick={() => setMode(next)}
                        size="sm"
                        variant={mode === next ? "primary" : "outline"}
                    >
                        {next}
                    </Button>
                ))}
            </HStack>
            <Command.Root filter={mode}>
                <Command.Input placeholder={`Filter (${mode}) — try "nf" or "trash"…`} />
                <Command.Empty>No matching commands.</Command.Empty>
                <Command.List>
                    <Command.Item value="new-file">New file</Command.Item>
                    <Command.Item
                        keywords={["remove", "trash"]}
                        value="delete"
                    >
                        Delete
                    </Command.Item>
                    <Command.Item
                        keywords={["preferences"]}
                        value="settings"
                    >
                        Settings
                    </Command.Item>
                </Command.List>
            </Command.Root>
        </VStack>
    );
}
