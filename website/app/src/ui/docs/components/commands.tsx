import { Box, Button, Command, HStack, Kbd, Text, VStack } from "@/ui";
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
import { DemoLog, useDemoLog } from "./demo-log";

export function BasicCommand() {
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="stretch"
            gap={3}
            maxW="lg"
            w="full"
        >
            <Command.Root onAction={(value) => log(`Ran ${value}`)}>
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
                            value="calculator"
                        >
                            <Command.ItemIcon>
                                <LuCreditCard />
                            </Command.ItemIcon>
                            <Command.ItemText>Billing Export (Pro)</Command.ItemText>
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
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function DialogCommand() {
    const [open, setOpen] = useState(false);
    const { entries, log, clear } = useDemoLog();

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
            w="full"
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
            <Command.Dialog
                onOpenChange={setOpen}
                open={open}
            >
                <Command.Root
                    onAction={(value) => {
                        log(`Ran ${value}`);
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
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function SizesCommand() {
    return (
        <HStack
            align="start"
            gap={4}
            w="full"
            wrapped
        >
            {(["sm", "md", "lg"] as const).map((size) => (
                <Box
                    key={size}
                    maxW="xs"
                    w="full"
                >
                    <Command.Root size={size}>
                        <Command.Input placeholder={`Size ${size}…`} />
                        <Command.List>
                            <Command.Group>
                                <Command.GroupLabel>{size.toUpperCase()}</Command.GroupLabel>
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

export function PagesCommand() {
    const [controller] = useState(() => Command.createCommandController());
    const [pages, setPages] = useState<string[]>([]);
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="stretch"
            gap={3}
            maxW="lg"
            w="full"
        >
            <Command.Root
                controller={controller}
                onAction={(value) => {
                    if (value === "back") {
                        controller.pop();
                        return;
                    }
                    log(`Selected ${value}`);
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
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function LoadingCommand() {
    const [loading, setLoading] = useState(true);

    return (
        <VStack
            align="stretch"
            gap={3}
            maxW="lg"
            w="full"
        >
            <HStack justify="space-between">
                <Text
                    color="fg.medium"
                    fontSize="sm"
                >
                    Status: <strong>{loading ? "loading" : "idle"}</strong>
                </Text>
                <Button
                    onClick={() => setLoading((prev) => !prev)}
                    size="xs"
                    variant="outline"
                >
                    Toggle loading
                </Button>
            </HStack>
            <Command.Root status={loading ? "loading" : "idle"}>
                <Command.Input placeholder="Search issues…" />
                <Command.Loading>Searching issues…</Command.Loading>
                <Command.Empty>No issues found.</Command.Empty>
                <Command.List>
                    {!loading && (
                        <>
                            <Command.Item value="redirect">Fix login redirect</Command.Item>
                            <Command.Item value="flicker">Dark mode flicker</Command.Item>
                        </>
                    )}
                </Command.List>
            </Command.Root>
        </VStack>
    );
}
