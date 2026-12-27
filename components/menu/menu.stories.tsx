import { Button, HStack, Menu, Text, VStack } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { useState } from "react";
import { IoAdd } from "react-icons/io5";
import { LuAlarmClock, LuBattery, LuCheck, LuChevronRight, LuTrash } from "react-icons/lu";

export default {
    title: "Menu"
} satisfies Meta;

export function Base() {
    return (
        <Menu.Root>
            <Menu.Trigger>
                <Button w="fit-content">Open Menu</Button>
            </Menu.Trigger>
            <Menu.Content>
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

export function Placement() {
    return (
        <Menu.Root positioning={{ placement: "bottom-start" }}>
            <Menu.Trigger>
                <Button w="fit-content">Open Menu</Button>
            </Menu.Trigger>
            <Menu.Content>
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

export function Sizes() {
    return (
        <>
            {(["xs", "sm", "md", "lg", "xl", "2xl"] as const).map(function mapSize(size) {
                return (
                    <Menu.Root
                        key={size}
                        size={size}
                    >
                        <Menu.Trigger>
                            <Button w="fit-content">Open {size} Menu</Button>
                        </Menu.Trigger>
                        <Menu.Content>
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
            })}
        </>
    );
}

export function Variants() {
    return (
        <>
            {(["plain", "stretched"] as const).map((variant) => (
                <Menu.Root
                    key={variant}
                    variant={variant}
                >
                    <Menu.Trigger>
                        <Button w="fit-content">Open {variant} Menu</Button>
                    </Menu.Trigger>
                    <Menu.Content>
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
            ))}
        </>
    );
}

export function NestedMenu() {
    return (
        <Menu.Root>
            <Menu.Trigger>
                <Button w="fit-content">Open Menu</Button>
            </Menu.Trigger>
            <Menu.Content>
                <Menu.Item icon={<IoAdd />}>Add new</Menu.Item>
                <Menu.Item icon={<LuAlarmClock />}>Set alarm</Menu.Item>
                <Menu.TriggerItem label="More options">
                    <Menu.Content>
                        <Menu.Item icon={<LuBattery />}>Battery</Menu.Item>
                        <Menu.Item icon={<LuTrash />}>Delete</Menu.Item>
                        <Menu.TriggerItem label="Advanced">
                            <Menu.Content>
                                <Menu.Item>Export data</Menu.Item>
                                <Menu.Item>Import data</Menu.Item>
                                <Menu.Item>Reset settings</Menu.Item>
                            </Menu.Content>
                        </Menu.TriggerItem>
                    </Menu.Content>
                </Menu.TriggerItem>
            </Menu.Content>
        </Menu.Root>
    );
}

export function DataMenu() {
    const fileMenu: Menu.MenuData = [
        { value: "open", label: "Open...", shortcut: "mod+o" },
        { type: "separator" },
        { type: "checkbox", value: "toolbar", label: "Toolbar", defaultChecked: true },
        {
            type: "radio-group",
            name: "sort",
            label: "Sort by",
            defaultValue: "name",
            items: [
                { value: "name", label: "Name" },
                { value: "date", label: "Date modified" }
            ]
        },
        { type: "submenu", label: "Share", items: ["Copy link", "Email"] }
    ];

    return (
        <Menu.Root items={fileMenu}>
            <Menu.Trigger>
                <Button w="fit-content">File</Button>
            </Menu.Trigger>
            <Menu.Content />
        </Menu.Root>
    );
}

export function CheckboxAndRadio() {
    return (
        <Menu.Root>
            <Menu.Trigger>
                <Button w="fit-content">View</Button>
            </Menu.Trigger>
            <Menu.Content>
                <Menu.Group>
                    <Menu.GroupLabel>Appearance</Menu.GroupLabel>
                    <Menu.CheckboxItem
                        defaultChecked
                        value="status-bar"
                    >
                        <Menu.ItemIndicator keepMounted>
                            <LuCheck />
                        </Menu.ItemIndicator>
                        Status bar
                    </Menu.CheckboxItem>
                    <Menu.CheckboxItem value="minimap">
                        <Menu.ItemIndicator keepMounted>
                            <LuCheck />
                        </Menu.ItemIndicator>
                        Minimap
                    </Menu.CheckboxItem>
                </Menu.Group>
                <Menu.Separator />
                <Menu.RadioGroup defaultValue="comfortable">
                    <Menu.GroupLabel>Density</Menu.GroupLabel>
                    <Menu.RadioItem value="compact">
                        <Menu.ItemIndicator />
                        Compact
                    </Menu.RadioItem>
                    <Menu.RadioItem value="comfortable">
                        <Menu.ItemIndicator />
                        Comfortable
                    </Menu.RadioItem>
                </Menu.RadioGroup>
            </Menu.Content>
        </Menu.Root>
    );
}

export function SubmenuComposition() {
    return (
        <Menu.Root>
            <Menu.Trigger>
                <Button w="fit-content">Edit</Button>
            </Menu.Trigger>
            <Menu.Content>
                <Menu.Item
                    shortcut="mod+z"
                    value="undo"
                >
                    Undo
                </Menu.Item>
                <Menu.Sub>
                    <Menu.SubTrigger>
                        <span>Find</span>
                        <LuChevronRight />
                    </Menu.SubTrigger>
                    <Menu.SubContent>
                        <Menu.Item value="find">Find...</Menu.Item>
                        <Menu.Item value="find-next">Find next</Menu.Item>
                    </Menu.SubContent>
                </Menu.Sub>
            </Menu.Content>
        </Menu.Root>
    );
}

export function SharedController() {
    type FileRow = { name: string; size: string };
    const [controller] = useState(() => Menu.createMenuController<FileRow>());
    const files: FileRow[] = [
        { name: "Roadmap.pdf", size: "2.4 MB" },
        { name: "Budget.xlsx", size: "860 KB" }
    ];

    return (
        <VStack align="start">
            <HStack>
                {files.map((file) => (
                    <Menu.Trigger
                        controller={controller}
                        key={file.name}
                        payload={file}
                        render={
                            <Button
                                size="sm"
                                variant="outline"
                            />
                        }
                    >
                        {file.name}
                    </Menu.Trigger>
                ))}
            </HStack>
            <Menu.Root controller={controller}>
                <Menu.Content<FileRow>>
                    {(state) => (
                        <>
                            <Menu.Group>
                                <Menu.GroupLabel>{state.payload?.name}</Menu.GroupLabel>
                                <Menu.Item value="open">Open</Menu.Item>
                                <Menu.Item value="rename">Rename</Menu.Item>
                            </Menu.Group>
                            <Menu.Separator />
                            <Menu.Item
                                destructive
                                value="delete"
                            >
                                Delete
                            </Menu.Item>
                        </>
                    )}
                </Menu.Content>
            </Menu.Root>
        </VStack>
    );
}

export function ContextMenu() {
    return (
        <Menu.Root>
            <Menu.ContextTrigger
                border="1px dashed"
                borderColor="border"
                p={6}
                rounded="l2"
                tabIndex={0}
            >
                <Text fontSize="sm">Right-click or press Shift+F10 here</Text>
            </Menu.ContextTrigger>
            <Menu.Content>
                <Menu.Item value="back">Back</Menu.Item>
                <Menu.Item value="reload">Reload</Menu.Item>
                <Menu.Separator />
                <Menu.Item value="save">Save page as...</Menu.Item>
            </Menu.Content>
        </Menu.Root>
    );
}

export function DisabledAndDestructive() {
    return (
        <Menu.Root>
            <Menu.Trigger>
                <Button w="fit-content">Document</Button>
            </Menu.Trigger>
            <Menu.Content>
                <Menu.Item
                    disabled
                    shortcut="mod+z"
                    value="undo"
                >
                    Undo
                </Menu.Item>
                <Menu.Item
                    shortcut="mod+shift+z"
                    value="redo"
                >
                    Redo
                </Menu.Item>
                <Menu.Separator />
                <Menu.Item
                    destructive
                    icon={<LuTrash />}
                    shortcut="backspace"
                    value="delete"
                >
                    Delete
                </Menu.Item>
            </Menu.Content>
        </Menu.Root>
    );
}

export function Controlled() {
    const [open, setOpen] = useState(false);

    return (
        <VStack align="start">
            <Text fontSize="sm">State: {open ? "open" : "closed"}</Text>
            <Menu.Root
                onOpenChange={(next) => setOpen(next)}
                open={open}
            >
                <Menu.Trigger>
                    <Button w="fit-content">Toggle Menu</Button>
                </Menu.Trigger>
                <Menu.Content>
                    <Menu.Item value="edit">Edit</Menu.Item>
                    <Menu.Item value="duplicate">Duplicate</Menu.Item>
                </Menu.Content>
            </Menu.Root>
        </VStack>
    );
}

export function AsyncPending() {
    return (
        <Menu.Root>
            <Menu.Trigger>
                <Button w="fit-content">Export</Button>
            </Menu.Trigger>
            <Menu.Content>
                <Menu.Item
                    onSelect={() => new Promise((resolve) => setTimeout(resolve, 1000))}
                    value="csv"
                >
                    {(state) => (state.pending ? "Preparing CSV..." : "Download CSV")}
                </Menu.Item>
            </Menu.Content>
        </Menu.Root>
    );
}

export function SheetPresentation() {
    return (
        <Menu.Root presentation="sheet">
            <Menu.Trigger>
                <Button w="fit-content">Open Sheet Menu</Button>
            </Menu.Trigger>
            <Menu.Content>
                <Menu.Item value="share">Share</Menu.Item>
                <Menu.Item value="copy">Copy link</Menu.Item>
                <Menu.Separator />
                <Menu.Item
                    destructive
                    value="delete"
                >
                    Delete
                </Menu.Item>
            </Menu.Content>
        </Menu.Root>
    );
}
