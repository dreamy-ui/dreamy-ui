import { ContextMenu, Flex, Text, VStack } from "@/ui";
import { useState } from "react";
import {
    LuCheck,
    LuCopy,
    LuFile,
    LuPencil,
    LuShare2,
    LuTrash
} from "react-icons/lu";
import { DemoLog, useDemoLog } from "./demo-log";

export function BaseContextMenuDemo() {
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack align="flex-start" gap={3} w="full">
            <ContextMenu.Root onAction={(value) => log(`action: ${value}`)}>
                <ContextMenu.Trigger
                    border="1px dashed"
                    borderColor="border"
                    cursor="context-menu"
                    p={8}
                    rounded="l2"
                    tabIndex={0}
                    w="full"
                >
                    <Text color="fg.medium" fontSize="sm">
                        Right-click (or focus and press Shift+F10) anywhere in this box
                    </Text>
                </ContextMenu.Trigger>
                <ContextMenu.Content>
                    <ContextMenu.Item icon={<LuPencil />} value="rename">
                        Rename
                    </ContextMenu.Item>
                    <ContextMenu.Item icon={<LuCopy />} shortcut="mod+d" value="duplicate">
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

            <DemoLog entries={entries} onClear={clear} title="Context menu actions" />
        </VStack>
    );
}

export function VariantsContextMenuDemo() {
    return (
        <Flex gap={4} wrapped>
            {(["plain", "stretched"] as const).map((variant) => (
                <ContextMenu.Root key={variant} variant={variant}>
                    <ContextMenu.Trigger
                        border="1px dashed"
                        borderColor="border"
                        cursor="context-menu"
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
                        <ContextMenu.Item destructive value="delete">
                            Delete
                        </ContextMenu.Item>
                    </ContextMenu.Content>
                </ContextMenu.Root>
            ))}
        </Flex>
    );
}

export function SizesContextMenuDemo() {
    return (
        <Flex gap={3} wrapped>
            {(["xs", "sm", "md", "lg", "xl", "2xl"] as const).map((size) => (
                <ContextMenu.Root key={size} size={size}>
                    <ContextMenu.Trigger
                        border="1px dashed"
                        borderColor="border"
                        cursor="context-menu"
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

export function RichContextMenuDemo() {
    const [showGrid, setShowGrid] = useState(true);
    const [sortBy, setSortBy] = useState("name");
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack align="flex-start" gap={3} w="full">
            <ContextMenu.Root onAction={(value) => log(`action: ${value}`)}>
                <ContextMenu.Trigger
                    border="1px dashed"
                    borderColor="border"
                    cursor="context-menu"
                    p={8}
                    rounded="l2"
                    tabIndex={0}
                    w="full"
                >
                    <Text color="fg.medium" fontSize="sm">
                        Right-click for checkboxes, radios, and submenus (grid:{" "}
                        {showGrid ? "on" : "off"}, sort: {sortBy})
                    </Text>
                </ContextMenu.Trigger>
                <ContextMenu.Content>
                    <ContextMenu.CheckboxItem
                        checked={showGrid}
                        onCheckedChange={(checked) => {
                            setShowGrid(checked);
                            log(`grid: ${checked ? "on" : "off"}`);
                        }}
                        value="grid"
                    >
                        <ContextMenu.ItemIndicator keepMounted>
                            <LuCheck />
                        </ContextMenu.ItemIndicator>
                        Show grid
                    </ContextMenu.CheckboxItem>
                    <ContextMenu.Separator />
                    <ContextMenu.RadioGroup
                        onValueChange={(value) => {
                            setSortBy(value);
                            log(`sort: ${value}`);
                        }}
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
                    <ContextMenu.TriggerItem icon={<LuShare2 />} label="Share">
                        <ContextMenu.Content>
                            <ContextMenu.Item value="copy-link">Copy link</ContextMenu.Item>
                            <ContextMenu.Item value="export-pdf">Export PDF</ContextMenu.Item>
                        </ContextMenu.Content>
                    </ContextMenu.TriggerItem>
                </ContextMenu.Content>
            </ContextMenu.Root>

            <DemoLog entries={entries} onClear={clear} title="Changes" />
        </VStack>
    );
}

export function DisabledContextMenuDemo() {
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
                w="full"
            >
                <Text color="fg.muted" fontSize="sm">
                    Disabled — native browser menu remains active here
                </Text>
            </ContextMenu.Trigger>
            <ContextMenu.Content>
                <ContextMenu.Item value="copy">Copy</ContextMenu.Item>
            </ContextMenu.Content>
        </ContextMenu.Root>
    );
}

interface FileRow {
    id: string;
    name: string;
}

const FILES: FileRow[] = [
    { id: "1", name: "Roadmap.pdf" },
    { id: "2", name: "Budget.xlsx" },
    { id: "3", name: "Team-photo.png" }
];

export function SharedControllerContextMenuDemo() {
    const [controller] = useState(() => ContextMenu.createContextMenuController<FileRow>());
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack align="stretch" gap={2} w="full">
            {FILES.map((file) => (
                <ContextMenu.Trigger
                    border="1px solid"
                    borderColor="border"
                    controller={controller}
                    cursor="context-menu"
                    key={file.id}
                    payload={file}
                    px={4}
                    py={2.5}
                    rounded="l2"
                    tabIndex={0}
                >
                    <Flex align="center" gap={2}>
                        <LuFile />
                        <Text fontSize="sm">{file.name}</Text>
                    </Flex>
                </ContextMenu.Trigger>
            ))}

            <ContextMenu.Root
                controller={controller}
                onAction={(value) => log(`${value}: ${controller.getPayload()?.name ?? "unknown"}`)}
            >
                <ContextMenu.Content<FileRow>>
                    {(state) => (
                        <ContextMenu.Group>
                            <ContextMenu.GroupLabel>{state.payload?.name}</ContextMenu.GroupLabel>
                            <ContextMenu.Item value="open">Open</ContextMenu.Item>
                            <ContextMenu.Item value="rename">Rename</ContextMenu.Item>
                            <ContextMenu.Separator />
                            <ContextMenu.Item destructive value="delete">
                                Delete
                            </ContextMenu.Item>
                        </ContextMenu.Group>
                    )}
                </ContextMenu.Content>
            </ContextMenu.Root>

            <DemoLog entries={entries} onClear={clear} title="Row actions" />
        </VStack>
    );
}

const DATA_ITEMS: ContextMenu.ContextMenuData = [
    { value: "back", label: "Back", shortcut: "mod+[" },
    { value: "forward", label: "Forward", shortcut: "mod+]", disabled: true },
    { value: "reload", label: "Reload", shortcut: "mod+r" },
    { type: "separator" },
    {
        type: "submenu",
        label: "Export",
        items: ["Markdown", "PDF"]
    }
];

export function DataContextMenuDemo() {
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack align="flex-start" gap={3} w="full">
            <ContextMenu.Root
                items={DATA_ITEMS}
                onAction={(value) => log(`data action: ${value}`)}
            >
                <ContextMenu.Trigger
                    border="1px dashed"
                    borderColor="border"
                    cursor="context-menu"
                    p={8}
                    rounded="l2"
                    tabIndex={0}
                    w="full"
                >
                    <Text color="fg.medium" fontSize="sm">
                        Right-click for a menu generated from an items array
                    </Text>
                </ContextMenu.Trigger>
                <ContextMenu.Content />
            </ContextMenu.Root>

            <DemoLog entries={entries} onClear={clear} title="Data menu actions" />
        </VStack>
    );
}
