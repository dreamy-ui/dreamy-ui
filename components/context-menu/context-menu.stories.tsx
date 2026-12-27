import { ContextMenu, Flex, Text, VStack } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { useState } from "react";
import { LuCheck, LuCopy, LuPencil, LuShare2, LuTrash } from "react-icons/lu";

export default {
    title: "ContextMenu"
} satisfies Meta;

export function Base() {
    const [lastAction, setLastAction] = useState<string | null>(null);

    return (
        <VStack
            align="start"
            gap={3}
        >
            <ContextMenu.Root onAction={(value) => setLastAction(value)}>
                <ContextMenu.Trigger
                    border="1px dashed"
                    borderColor="border"
                    p={8}
                    rounded="l2"
                    tabIndex={0}
                    w="sm"
                >
                    <Text
                        color="fg.medium"
                        fontSize="sm"
                    >
                        Right-click or focus and press Shift+F10
                    </Text>
                </ContextMenu.Trigger>
                <ContextMenu.Content>
                    <ContextMenu.Item
                        icon={<LuPencil />}
                        value="rename"
                    >
                        Rename
                    </ContextMenu.Item>
                    <ContextMenu.Item
                        icon={<LuCopy />}
                        shortcut="mod+d"
                        value="duplicate"
                    >
                        Duplicate
                    </ContextMenu.Item>
                    <ContextMenu.Separator />
                    <ContextMenu.Item
                        destructive
                        icon={<LuTrash />}
                        shortcut="backspace"
                        value="delete"
                    >
                        Delete
                    </ContextMenu.Item>
                </ContextMenu.Content>
            </ContextMenu.Root>
            <Text
                color="fg.muted"
                fontSize="xs"
            >
                Last action: {lastAction ?? "none"}
            </Text>
        </VStack>
    );
}

export function Variants() {
    return (
        <Flex
            gap={4}
            wrapped
        >
            {(["plain", "stretched"] as const).map((variant) => (
                <ContextMenu.Root
                    key={variant}
                    variant={variant}
                >
                    <ContextMenu.Trigger
                        border="1px dashed"
                        borderColor="border"
                        p={6}
                        rounded="l2"
                        tabIndex={0}
                    >
                        <Text fontSize="sm">Right-click ({variant})</Text>
                    </ContextMenu.Trigger>
                    <ContextMenu.Content>
                        <ContextMenu.Item value="open">Open</ContextMenu.Item>
                        <ContextMenu.Item value="rename">Rename</ContextMenu.Item>
                        <ContextMenu.Separator />
                        <ContextMenu.Item
                            destructive
                            value="delete"
                        >
                            Delete
                        </ContextMenu.Item>
                    </ContextMenu.Content>
                </ContextMenu.Root>
            ))}
        </Flex>
    );
}

export function Sizes() {
    return (
        <Flex
            gap={3}
            wrapped
        >
            {(["xs", "sm", "md", "lg", "xl", "2xl"] as const).map((size) => (
                <ContextMenu.Root
                    key={size}
                    size={size}
                >
                    <ContextMenu.Trigger
                        border="1px dashed"
                        borderColor="border"
                        px={5}
                        py={4}
                        rounded="l2"
                        tabIndex={0}
                    >
                        <Text fontSize="sm">{size}</Text>
                    </ContextMenu.Trigger>
                    <ContextMenu.Content>
                        <ContextMenu.Item value="copy">Copy</ContextMenu.Item>
                        <ContextMenu.Item value="paste">Paste</ContextMenu.Item>
                    </ContextMenu.Content>
                </ContextMenu.Root>
            ))}
        </Flex>
    );
}

export function RichItemsAndSubmenu() {
    const [showGrid, setShowGrid] = useState(true);
    const [sortBy, setSortBy] = useState("name");

    return (
        <ContextMenu.Root>
            <ContextMenu.Trigger
                border="1px dashed"
                borderColor="border"
                p={8}
                rounded="l2"
                tabIndex={0}
                w="sm"
            >
                <Text
                    color="fg.medium"
                    fontSize="sm"
                >
                    Right-click for checkboxes, radios, and submenus
                </Text>
            </ContextMenu.Trigger>
            <ContextMenu.Content>
                <ContextMenu.CheckboxItem
                    checked={showGrid}
                    onCheckedChange={(checked) => setShowGrid(checked)}
                    value="grid"
                >
                    <ContextMenu.ItemIndicator keepMounted>
                        <LuCheck />
                    </ContextMenu.ItemIndicator>
                    Show grid
                </ContextMenu.CheckboxItem>
                <ContextMenu.Separator />
                <ContextMenu.RadioGroup
                    onValueChange={(value) => setSortBy(value)}
                    value={sortBy}
                >
                    <ContextMenu.GroupLabel>Sort by</ContextMenu.GroupLabel>
                    <ContextMenu.RadioItem value="name">
                        <ContextMenu.ItemIndicator />
                        Name
                    </ContextMenu.RadioItem>
                    <ContextMenu.RadioItem value="date">
                        <ContextMenu.ItemIndicator />
                        Date modified
                    </ContextMenu.RadioItem>
                </ContextMenu.RadioGroup>
                <ContextMenu.Separator />
                <ContextMenu.TriggerItem
                    icon={<LuShare2 />}
                    label="Share"
                >
                    <ContextMenu.Content>
                        <ContextMenu.Item value="copy-link">Copy link</ContextMenu.Item>
                        <ContextMenu.Item value="export-pdf">Export PDF</ContextMenu.Item>
                    </ContextMenu.Content>
                </ContextMenu.TriggerItem>
            </ContextMenu.Content>
        </ContextMenu.Root>
    );
}

export function DisabledTrigger() {
    return (
        <ContextMenu.Root>
            <ContextMenu.Trigger
                border="1px dashed"
                borderColor="border"
                disabled
                opacity={0.6}
                p={6}
                rounded="l2"
                tabIndex={0}
                w="sm"
            >
                <Text
                    color="fg.muted"
                    fontSize="sm"
                >
                    Disabled — native browser menu remains active
                </Text>
            </ContextMenu.Trigger>
            <ContextMenu.Content>
                <ContextMenu.Item value="copy">Copy</ContextMenu.Item>
            </ContextMenu.Content>
        </ContextMenu.Root>
    );
}

export function SharedController() {
    type FileRow = { id: string; name: string };
    const files: FileRow[] = [
        { id: "1", name: "Roadmap.pdf" },
        { id: "2", name: "Budget.xlsx" },
        { id: "3", name: "Team-photo.png" }
    ];
    const [controller] = useState(() => ContextMenu.createContextMenuController<FileRow>());

    return (
        <VStack
            align="stretch"
            gap={2}
            w="sm"
        >
            {files.map((file) => (
                <ContextMenu.Trigger
                    border="1px solid"
                    borderColor="border"
                    controller={controller}
                    key={file.id}
                    payload={file}
                    px={4}
                    py={2.5}
                    rounded="l2"
                    tabIndex={0}
                >
                    <Text fontSize="sm">{file.name}</Text>
                </ContextMenu.Trigger>
            ))}
            <ContextMenu.Root controller={controller}>
                <ContextMenu.Content<FileRow>>
                    {(state) => (
                        <>
                            <ContextMenu.Group>
                                <ContextMenu.GroupLabel>
                                    {state.payload?.name}
                                </ContextMenu.GroupLabel>
                                <ContextMenu.Item value="open">Open</ContextMenu.Item>
                                <ContextMenu.Item value="rename">Rename</ContextMenu.Item>
                            </ContextMenu.Group>
                            <ContextMenu.Separator />
                            <ContextMenu.Item
                                destructive
                                value="delete"
                            >
                                Delete
                            </ContextMenu.Item>
                        </>
                    )}
                </ContextMenu.Content>
            </ContextMenu.Root>
        </VStack>
    );
}
