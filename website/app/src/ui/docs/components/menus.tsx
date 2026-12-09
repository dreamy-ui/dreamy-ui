import { Button, Flex, HStack, Menu, Spinner, Text, VStack } from "@/ui";
import { getActionKeyCode, useEventListener } from "@dreamy-ui/react";
import { useState } from "react";
import { IoAdd } from "react-icons/io5";
import {
    LuAlarmClock,
    LuBattery,
    LuCheck,
    LuChevronRight,
    LuCopy,
    LuDownload,
    LuFile,
    LuPencil,
    LuSave,
    LuShare2,
    LuTrash,
    LuWarehouse
} from "react-icons/lu";
import { Link, useNavigate } from "react-router";
import { DemoLog, useDemoLog } from "./demo-log";

export function ControlledMenu() {
    const [open, setOpen] = useState(false);

    return (
        <Menu.Root
            open={open}
            onOpenChange={(nextOpen) => setOpen(nextOpen)}
        >
            <Text>{open ? "Open" : "Closed"}</Text>
            <Menu.Trigger>
                <Button w={"fit-content"}>Open Menu</Button>
            </Menu.Trigger>
            <Menu.Content>
                <Menu.Item
                    command="{actionKey} h"
                    icon={<LuWarehouse />}
                    render={<Link to="/" />}
                >
                    Homepage
                </Menu.Item>
                <Menu.Item
                    command="{actionKey} n"
                    icon={<IoAdd />}
                >
                    Add new
                </Menu.Item>
                <Menu.Item
                    command="{actionKey} a"
                    icon={<LuAlarmClock />}
                >
                    Set alarm
                </Menu.Item>
                <Menu.Item
                    command="{actionKey} b"
                    icon={<LuBattery />}
                >
                    Battery
                </Menu.Item>
                <Menu.Item
                    command="{actionKey} d"
                    icon={<LuTrash />}
                >
                    Delete
                </Menu.Item>
            </Menu.Content>
        </Menu.Root>
    );
}

export function InteractiveMenu() {
    const navigate = useNavigate();

    useEventListener("keydown", (event) => {
        if (!event[getActionKeyCode()]) return; // Making sure the ctrl/cmd key is pressed

        switch (event.key) {
            case "h": {
                event.preventDefault();
                navigate("/");
                alert("Homepage");
                break;
            }
            case "n": {
                event.preventDefault();
                alert("New");
                break;
            }
            case "a": {
                event.preventDefault();
                alert("Alarm");
                break;
            }
            case "b": {
                event.preventDefault();
                alert("Battery");
                break;
            }
            case "d": {
                event.preventDefault();
                alert("Delete");
                break;
            }
        }
    });

    return (
        <Menu.Root>
            <Menu.Trigger>
                <Button w={"fit-content"}>Open Menu</Button>
            </Menu.Trigger>
            <Menu.Content>
                <Menu.Item
                    command="{actionKey} h"
                    icon={<LuWarehouse />}
                    render={<Link to="/" />}
                >
                    Homepage
                </Menu.Item>
                <Menu.Item
                    command="{actionKey} n"
                    icon={<IoAdd />}
                >
                    Add new
                </Menu.Item>
                <Menu.Item
                    command="{actionKey} a"
                    icon={<LuAlarmClock />}
                >
                    Set alarm
                </Menu.Item>
                <Menu.Item
                    command="{actionKey} b"
                    icon={<LuBattery />}
                >
                    Battery
                </Menu.Item>
                <Menu.Item
                    command="{actionKey} d"
                    icon={<LuTrash />}
                >
                    Delete
                </Menu.Item>
            </Menu.Content>
        </Menu.Root>
    );
}

export function VariantMenus() {
    return (
        <Flex
            gap={5}
            wrapped
        >
            {["plain", "stretched"].map((variant) => (
                <VariantMenu
                    key={variant}
                    variant={variant}
                />
            ))}
        </Flex>
    );
}

export function VariantMenu({ variant }: { variant: string }) {
    return (
        <Menu.Root variant={variant as any}>
            <Menu.Trigger>
                <Button w={"fit-content"}>Open Menu</Button>
            </Menu.Trigger>
            <Menu.Content>
                <Menu.Item
                    command="{actionKey} h"
                    icon={<LuWarehouse />}
                    render={<Link to="/" />}
                >
                    Homepage
                </Menu.Item>
                <Menu.Item
                    command="{actionKey} n"
                    icon={<IoAdd />}
                >
                    Add new
                </Menu.Item>
                <Menu.Item
                    command="{actionKey} a"
                    icon={<LuAlarmClock />}
                >
                    Set alarm
                </Menu.Item>
                <Menu.Item
                    command="{actionKey} b"
                    icon={<LuBattery />}
                >
                    Battery
                </Menu.Item>
                <Menu.Item
                    command="{actionKey} d"
                    icon={<LuTrash />}
                >
                    Delete
                </Menu.Item>
            </Menu.Content>
        </Menu.Root>
    );
}

export function IconsAndShortcutsMenu() {
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack align="flex-start" gap={3} w="full">
            <Menu.Root
                onAction={(value, details) =>
                    log(`action="${value}" (${details.event?.type ?? "shortcut"})`)
                }
            >
                <Menu.Trigger render={<Button size="sm" variant="outline" />}>
                    Document actions
                </Menu.Trigger>
                <Menu.Content>
                    <Menu.Group>
                        <Menu.GroupLabel>File</Menu.GroupLabel>
                        <Menu.Item shortcut="mod+s" value="save">
                            <Menu.ItemIcon>
                                <LuSave />
                            </Menu.ItemIcon>
                            <span>Save</span>
                            <Menu.Shortcut />
                        </Menu.Item>
                        <Menu.Item shortcut="mod+d" value="duplicate">
                            <Menu.ItemIcon>
                                <LuCopy />
                            </Menu.ItemIcon>
                            <span>Duplicate</span>
                            <Menu.Shortcut />
                        </Menu.Item>
                    </Menu.Group>
                    <Menu.Separator />
                    <Menu.Item destructive shortcut="backspace" value="delete">
                        <Menu.ItemIcon>
                            <LuTrash />
                        </Menu.ItemIcon>
                        <span>Delete</span>
                        <Menu.Shortcut />
                    </Menu.Item>
                </Menu.Content>
            </Menu.Root>

            <DemoLog entries={entries} onClear={clear} title="Item actions" />
        </VStack>
    );
}

export function CheckboxMenuDemo() {
    const [showStatus, setShowStatus] = useState(true);
    const [showMinimap, setShowMinimap] = useState(false);
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack align="flex-start" gap={3} w="full">
            <Menu.Root>
                <Menu.Trigger render={<Button size="sm" variant="outline" />}>
                    View options
                </Menu.Trigger>
                <Menu.Content>
                    <Menu.Group>
                        <Menu.GroupLabel>Panels</Menu.GroupLabel>
                        <Menu.CheckboxItem
                            checked={showStatus}
                            onCheckedChange={(checked, details) => {
                                setShowStatus(checked);
                                log(`status-bar=${checked} (${details.reason})`);
                            }}
                            value="status-bar"
                        >
                            <Menu.ItemIndicator keepMounted>
                                <LuCheck />
                            </Menu.ItemIndicator>
                            Status bar
                        </Menu.CheckboxItem>
                        <Menu.CheckboxItem
                            checked={showMinimap}
                            onCheckedChange={(checked, details) => {
                                setShowMinimap(checked);
                                log(`minimap=${checked} (${details.reason})`);
                            }}
                            value="minimap"
                        >
                            <Menu.ItemIndicator keepMounted>
                                <LuCheck />
                            </Menu.ItemIndicator>
                            Minimap
                        </Menu.CheckboxItem>
                    </Menu.Group>
                </Menu.Content>
            </Menu.Root>

            <DemoLog entries={entries} onClear={clear} title="Checkbox changes" />
        </VStack>
    );
}

export function RadioGroupMenuDemo() {
    const [density, setDensity] = useState("comfortable");
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack align="flex-start" gap={3} w="full">
            <Menu.Root>
                <Menu.Trigger render={<Button size="sm" variant="outline" />}>
                    Density: {density}
                </Menu.Trigger>
                <Menu.Content>
                    <Menu.RadioGroup
                        onValueChange={(value, details) => {
                            setDensity(value);
                            log(`density="${value}" (${details.reason})`);
                        }}
                        value={density}
                    >
                        <Menu.GroupLabel>Row density</Menu.GroupLabel>
                        <Menu.RadioItem value="compact">
                            <Menu.ItemIndicator />
                            Compact
                        </Menu.RadioItem>
                        <Menu.RadioItem value="comfortable">
                            <Menu.ItemIndicator />
                            Comfortable
                        </Menu.RadioItem>
                        <Menu.RadioItem value="spacious">
                            <Menu.ItemIndicator />
                            Spacious
                        </Menu.RadioItem>
                    </Menu.RadioGroup>
                </Menu.Content>
            </Menu.Root>

            <DemoLog entries={entries} onClear={clear} title="Radio group selection" />
        </VStack>
    );
}

export function SubmenuCompositionMenu() {
    return (
        <Menu.Root>
            <Menu.Trigger render={<Button size="sm" variant="outline" />}>
                Edit
            </Menu.Trigger>
            <Menu.Content>
                <Menu.Item shortcut="mod+z" value="undo">
                    <span>Undo</span>
                    <Menu.Shortcut />
                </Menu.Item>
                <Menu.Item shortcut="mod+y" value="redo">
                    <span>Redo</span>
                    <Menu.Shortcut />
                </Menu.Item>
                <Menu.Separator />
                <Menu.Sub>
                    <Menu.SubTrigger>
                        <HStack justify="space-between" w="full">
                            <HStack gap={2}>
                                <Menu.ItemIcon>
                                    <LuShare2 />
                                </Menu.ItemIcon>
                                <span>Share</span>
                            </HStack>
                            <LuChevronRight />
                        </HStack>
                    </Menu.SubTrigger>
                    <Menu.SubContent>
                        <Menu.Item value="copy-link">
                            <Menu.ItemIcon>
                                <LuCopy />
                            </Menu.ItemIcon>
                            Copy link
                        </Menu.Item>
                        <Menu.Item value="export-pdf">
                            <Menu.ItemIcon>
                                <LuDownload />
                            </Menu.ItemIcon>
                            Export PDF
                        </Menu.Item>
                    </Menu.SubContent>
                </Menu.Sub>
            </Menu.Content>
        </Menu.Root>
    );
}

export function ContextMenuDemo() {
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack align="flex-start" gap={3} w="full">
            <Menu.Root onAction={(value) => log(`context action: ${value}`)}>
                <Menu.ContextTrigger
                    border="1px dashed"
                    borderColor="border"
                    p={6}
                    rounded="l2"
                    tabIndex={0}
                    w="full"
                >
                    <Text color="fg.medium" fontSize="sm">
                        Right-click (or focus and press Shift+F10) anywhere in this box
                    </Text>
                </Menu.ContextTrigger>
                <Menu.Content>
                    <Menu.Item value="rename">
                        <Menu.ItemIcon>
                            <LuPencil />
                        </Menu.ItemIcon>
                        Rename
                    </Menu.Item>
                    <Menu.Item value="duplicate">
                        <Menu.ItemIcon>
                            <LuCopy />
                        </Menu.ItemIcon>
                        Duplicate
                    </Menu.Item>
                    <Menu.Separator />
                    <Menu.Item destructive value="delete">
                        <Menu.ItemIcon>
                            <LuTrash />
                        </Menu.ItemIcon>
                        Delete
                    </Menu.Item>
                </Menu.Content>
            </Menu.Root>

            <DemoLog entries={entries} onClear={clear} title="Context menu actions" />
        </VStack>
    );
}

export function DisabledItemsMenu() {
    return (
        <Menu.Root>
            <Menu.Trigger render={<Button size="sm" variant="outline" />}>
                Item states
            </Menu.Trigger>
            <Menu.Content>
                <Menu.Item value="open">
                    <Menu.ItemIcon>
                        <LuFile />
                    </Menu.ItemIcon>
                    Open file
                </Menu.Item>
                <Menu.Item disabled value="rename-disabled">
                    Rename (disabled, skipped)
                </Menu.Item>
                <Menu.Item disabled value="publish-locked">
                    Publish (disabled)
                </Menu.Item>
                <Menu.Separator />
                <Menu.Item destructive value="archive">
                    <Menu.ItemIcon>
                        <LuTrash />
                    </Menu.ItemIcon>
                    Move to trash
                </Menu.Item>
            </Menu.Content>
        </Menu.Root>
    );
}

export function AsyncPendingMenu() {
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack align="flex-start" gap={3} w="full">
            <Menu.Root>
                <Menu.Trigger render={<Button size="sm" variant="outline" />}>
                    Export
                </Menu.Trigger>
                <Menu.Content>
                    <Menu.Item
                        onSelect={async () => {
                            log("Exporting CSV...");
                            await new Promise((resolve) => setTimeout(resolve, 900));
                            log("CSV export ready");
                        }}
                        value="csv"
                    >
                        {(state) => (
                            <HStack justify="space-between" w="full">
                                <span>{state.pending ? "Preparing CSV..." : "Download CSV"}</span>
                                {state.pending ? <Spinner size="sm" /> : null}
                            </HStack>
                        )}
                    </Menu.Item>
                    <Menu.Item
                        onSelect={() => log("Copied share URL")}
                        value="copy"
                    >
                        Copy share URL
                    </Menu.Item>
                </Menu.Content>
            </Menu.Root>

            <DemoLog entries={entries} onClear={clear} title="Async status" />
        </VStack>
    );
}

export function SheetPresentationMenu() {
    return (
        <Menu.Root presentation="sheet">
            <Menu.Trigger render={<Button size="sm" variant="outline" />}>
                Open as sheet
            </Menu.Trigger>
            <Menu.Content>
                <Menu.Group>
                    <Menu.GroupLabel>Quick Actions</Menu.GroupLabel>
                    <Menu.Item value="edit">Edit details</Menu.Item>
                    <Menu.Item value="share">Share link</Menu.Item>
                </Menu.Group>
                <Menu.Separator />
                <Menu.Item destructive value="remove">
                    Remove item
                </Menu.Item>
            </Menu.Content>
        </Menu.Root>
    );
}

interface FileRowPayload {
    id: string;
    name: string;
    size: string;
}

const FILES: FileRowPayload[] = [
    { id: "1", name: "Roadmap.pdf", size: "2.4 MB" },
    { id: "2", name: "Budget.xlsx", size: "860 KB" },
    { id: "3", name: "Specs.md", size: "42 KB" }
];

export function SharedControllerMenu() {
    const [controller] = useState(() => Menu.createMenuController<FileRowPayload>());
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack align="flex-start" gap={3} w="full">
            <HStack gap={2} wrap="wrap">
                {FILES.map((file) => (
                    <Menu.Trigger
                        controller={controller}
                        key={file.id}
                        payload={file}
                        render={<Button size="sm" variant="outline" />}
                    >
                        {file.name}
                    </Menu.Trigger>
                ))}
            </HStack>

            <Menu.Root
                controller={controller}
                onAction={(value, details) => {
                    const current = controller.getPayload();
                    log(`${value} on ${current?.name ?? "unknown"} (${details.event?.type ?? "shortcut"})`);
                }}
            >
                <Menu.Content<FileRowPayload>>
                    {(state) => (
                        <>
                            <Menu.Group>
                                <Menu.GroupLabel>
                                    {state.payload
                                        ? `${state.payload.name} (${state.payload.size})`
                                        : "File"}
                                </Menu.GroupLabel>
                                <Menu.Item value="open">Open</Menu.Item>
                                <Menu.Item value="rename">Rename</Menu.Item>
                            </Menu.Group>
                            <Menu.Separator />
                            <Menu.Item destructive value="delete">
                                Delete
                            </Menu.Item>
                        </>
                    )}
                </Menu.Content>
            </Menu.Root>

            <DemoLog entries={entries} onClear={clear} title="Shared menu actions" />
        </VStack>
    );
}

const DATA_MENU_ITEMS: Menu.MenuData = [
    { value: "new-file", label: "New file", shortcut: "mod+n" },
    { value: "open", label: "Open...", shortcut: "mod+o" },
    { type: "separator" },
    {
        type: "group",
        label: "Preferences",
        items: [
            { type: "checkbox", value: "autosave", label: "Auto Save", defaultChecked: true },
            { type: "checkbox", value: "word-wrap", label: "Word Wrap" }
        ]
    },
    { type: "separator" },
    {
        type: "radio-group",
        name: "sort",
        label: "Sort by",
        defaultValue: "name",
        items: [
            { value: "name", label: "Name" },
            { value: "modified", label: "Date modified" }
        ]
    },
    {
        type: "submenu",
        label: "Export",
        items: ["Markdown", "PDF", "HTML"]
    },
    { type: "separator" },
    { value: "delete", label: "Delete workspace", destructive: true }
];

export function DataMenuDemo() {
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack align="flex-start" gap={3} w="full">
            <Menu.Root
                items={DATA_MENU_ITEMS}
                onAction={(value) => log(`selected: ${value}`)}
            >
                <Menu.Trigger render={<Button size="sm" variant="outline" />}>
                    Data-driven File Menu
                </Menu.Trigger>
                <Menu.Content />
            </Menu.Root>

            <DemoLog entries={entries} onClear={clear} title="MenuData actions" />
        </VStack>
    );
}
