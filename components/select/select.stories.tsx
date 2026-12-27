import { Box, Button, Field, HStack, Modal, Select, Spinner, Text, VStack } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { useState } from "react";
import {
    LuAlignCenter,
    LuAlignLeft,
    LuAlignRight,
    LuBanana,
    LuCheck,
    LuCherry,
    LuCitrus,
    LuMinus
} from "react-icons/lu";

const fruits = [
    { value: "strawberry", label: "Strawberry" },
    { value: "banana", label: "Banana" },
    { value: "orange", label: "Orange" }
];

const fruitsWithIcons = [
    { value: "cherry", label: "Cherry", icon: <LuCherry /> },
    { value: "banana", label: "Banana", icon: <LuBanana /> },
    { value: "orange", label: "Orange", icon: <LuCitrus /> }
];

export default {
    title: "Select"
} satisfies Meta;

export function Base() {
    return (
        <Select.Root
            items={fruits}
            width="xs"
        >
            <Select.Trigger placeholder="Select a favorite fruit" />
            <Select.Content />
        </Select.Root>
    );
}

export function Size() {
    return (
        <HStack>
            {(["xs", "sm", "md", "lg", "xl", "2xl"] as const).map((size) => (
                <Select.Root
                    items={fruits}
                    key={size}
                    size={size}
                    width="xs"
                >
                    <Select.Trigger placeholder="Select a favorite fruit" />
                    <Select.Content />
                </Select.Root>
            ))}
        </HStack>
    );
}

export function TriggerVariant() {
    return (
        <HStack>
            {(["outline", "solid", "filledOutline"] as const).map((triggerVariant) => (
                <Select.Root
                    items={fruits}
                    key={triggerVariant}
                    triggerVariant={triggerVariant}
                    width="xs"
                >
                    <Select.Trigger placeholder="Select a favorite fruit" />
                    <Select.Content />
                </Select.Root>
            ))}
        </HStack>
    );
}

export function Variant() {
    return (
        <HStack>
            {(["plain", "stretched"] as const).map((variant) => (
                <Select.Root
                    items={fruits}
                    key={variant}
                    variant={variant}
                    width="xs"
                >
                    <Select.Trigger placeholder="Select a favorite fruit" />
                    <Select.Content />
                </Select.Root>
            ))}
        </HStack>
    );
}

export function SelectedItemVariant() {
    const schemes = [
        "primary",
        "secondary",
        "success",
        "warning",
        "error",
        "info",
        "none"
    ] as const;

    return (
        <VStack
            align="start"
            gap={6}
        >
            {(["solid", "subtle"] as const).map((selectedItemVariant) => (
                <VStack
                    align="start"
                    gap={2}
                    key={selectedItemVariant}
                >
                    <Text fontWeight="semibold">{selectedItemVariant}</Text>
                    <HStack wrap="wrap">
                        {schemes.map((scheme) => (
                            <VStack
                                align="start"
                                gap={1}
                                key={scheme}
                            >
                                <Text
                                    color="fg.medium"
                                    textStyle="xs"
                                >
                                    {scheme}
                                </Text>
                                <Select.Root
                                    defaultValue="strawberry"
                                    items={fruits}
                                    selectedItemBackgroundScheme={scheme}
                                    selectedItemVariant={selectedItemVariant}
                                    width="xs"
                                >
                                    <Select.Trigger placeholder="Select a favorite fruit" />
                                    <Select.Content />
                                </Select.Root>
                            </VStack>
                        ))}
                    </HStack>
                </VStack>
            ))}
        </VStack>
    );
}

export function Icons() {
    return (
        <HStack wrap="wrap">
            {(["solid", "subtle"] as const).map((selectedItemVariant) => (
                <Select.Root
                    defaultValue="start"
                    key={selectedItemVariant}
                    selectedItemVariant={selectedItemVariant}
                    width="xs"
                >
                    <Select.Trigger>
                        <Select.ValueIcon />
                        <Select.Value placeholder="Select alignment" />
                    </Select.Trigger>
                    <Select.Content>
                        <Select.Item
                            label="Start"
                            value="start"
                        >
                            <HStack gap={2}>
                                <Select.ItemIcon mirror>
                                    <LuAlignLeft />
                                </Select.ItemIcon>
                                <Select.ItemText>Start</Select.ItemText>
                            </HStack>
                        </Select.Item>
                        <Select.Item
                            label="Center"
                            value="center"
                        >
                            <HStack gap={2}>
                                <Select.ItemIcon>
                                    <LuAlignCenter />
                                </Select.ItemIcon>
                                <Select.ItemText>Center</Select.ItemText>
                            </HStack>
                        </Select.Item>
                        <Select.Item
                            label="End"
                            value="end"
                        >
                            <HStack gap={2}>
                                <Select.ItemIcon mirror>
                                    <LuAlignRight />
                                </Select.ItemIcon>
                                <Select.ItemText>End</Select.ItemText>
                            </HStack>
                        </Select.Item>
                    </Select.Content>
                </Select.Root>
            ))}
        </HStack>
    );
}

export function Controlled() {
    const [value, setValue] = useState<string | null>("strawberry");

    return (
        <Select.Root
            items={fruits}
            onValueChange={(next) => setValue(next)}
            value={value}
            width="xs"
        >
            <Select.Trigger placeholder="Select a favorite fruit" />
            <Select.Content />
        </Select.Root>
    );
}

export function WithItems() {
    return (
        <Select.Root
            defaultValue="cherry"
            items={fruitsWithIcons}
            renderItem={(item) => (
                <HStack>
                    {item.icon}
                    <Text>{item.label}</Text>
                </HStack>
            )}
            width="xs"
        >
            <Select.Trigger placeholder="Select a favorite fruit" />
            <Select.Content />
        </Select.Root>
    );
}

export function WithOneIcon() {
    return (
        <Select.Root
            items={fruitsWithIcons}
            width="xs"
        >
            <Select.Trigger
                icon={<LuCherry />}
                placeholder="Select a favorite fruit"
            />
            <Select.Content />
        </Select.Root>
    );
}

export function Clearable() {
    return (
        <Select.Root
            clearable
            items={fruitsWithIcons}
            width="xs"
        >
            <Select.Trigger placeholder="Select a favorite fruit" />
            <Select.Content />
        </Select.Root>
    );
}

export function Multiple() {
    return (
        <Select.Root
            items={fruits}
            multiple
            width="xs"
        >
            <Select.Trigger placeholder="Select a favorite fruit" />
            <Select.Content />
        </Select.Root>
    );
}

export function CustomMultipleSelectedText() {
    return (
        <Select.Root
            items={fruits}
            multiple
            width="xs"
        >
            <Select.Trigger
                multipleSelectedText={(selected) => `${selected.length} selected`}
                placeholder="Select a favorite fruit"
            />
            <Select.Content />
        </Select.Root>
    );
}

export function AsyncLoading() {
    const [isLoading, setIsLoading] = useState(false);
    const [items, setItems] = useState<{ value: string; label: string }[]>([]);

    function fetchFruits(open: boolean) {
        if (!open || items.length > 0) return;

        setIsLoading(true);
        setTimeout(() => {
            setItems([
                { value: "Cherry", label: "Cherry" },
                { value: "Banana", label: "Banana" },
                { value: "Orange", label: "Orange" }
            ]);
            setIsLoading(false);
        }, 1000);
    }

    return (
        <Box>
            <Select.Root
                items={items}
                onOpenChange={fetchFruits}
                width="xs"
            >
                <Select.Trigger placeholder="Select a favorite fruit" />
                <Select.Content />
            </Select.Root>
            {isLoading && (
                <Spinner
                    color="primary"
                    py={4}
                />
            )}
        </Box>
    );
}

export function Virtualized() {
    const manyItems = Array.from({ length: 250 }, (_, index) => ({
        value: index.toString(),
        label: `Item ${index + 1}`
    }));

    return (
        <Select.Root
            items={manyItems}
            width="xs"
        >
            <Select.Trigger placeholder="Select a number" />
            <Select.VirtualContent />
        </Select.Root>
    );
}

export function CloseOnSelect() {
    const [open, setOpen] = useState(false);

    return (
        <Select.Root
            items={fruits}
            onOpenChange={(nextOpen, details) => {
                if (details.reason !== "item-press") {
                    setOpen(nextOpen);
                }
            }}
            open={open}
            width="xs"
        >
            <Select.Trigger placeholder="Select a favorite fruit" />
            <Select.Content />
        </Select.Root>
    );
}

export function SharedOverlayStack() {
    return (
        <>
            <Select.Root
                items={fruits}
                open
                width="xs"
            >
                <Select.Trigger placeholder="Page Select" />
                <Select.Content data-testid="page-select-content" />
            </Select.Root>

            <Modal.Root
                open
            >
                <Modal.Overlay />
                <Modal.Content data-testid="modal-content">
                    <Modal.Header>Shared overlay stack</Modal.Header>
                    <Modal.Body>
                        <Text>Nested overlays automatically stack above this Modal.</Text>
                        <Select.Root
                            items={fruits}
                            open
                            width="xs"
                        >
                            <Select.Trigger placeholder="Modal Select" />
                            <Select.Content data-testid="modal-select-content" />
                        </Select.Root>
                    </Modal.Body>
                </Modal.Content>
            </Modal.Root>
        </>
    );
}

export function SearchableGroupsAndSelectAll() {
    const regions = [
        {
            label: "Americas",
            items: [
                { value: "br", label: "Brazil" },
                { value: "ca", label: "Canada" },
                { value: "mx", label: "Mexico" }
            ]
        },
        {
            label: "Europe",
            items: [
                { value: "fr", label: "France" },
                { value: "de", label: "Germany" },
                { value: "es", label: "Spain" }
            ]
        }
    ];

    return (
        <Select.Root
            defaultValue={["ca"]}
            multiple
            placeholder="Select countries"
            width="xs"
        >
            <Select.Label>Countries</Select.Label>
            <Select.Trigger />
            <Select.Content>
                <Select.Input
                    aria-label="Search countries"
                    placeholder="Search countries…"
                />
                <Select.Empty>No countries found.</Select.Empty>
                <Select.List>
                    <Select.SelectAll>
                        {(state) => (
                            <>
                                <span>Select all</span>
                                {state.checked ? <LuCheck /> : null}
                                {state.indeterminate ? <LuMinus /> : null}
                            </>
                        )}
                    </Select.SelectAll>
                    <Select.Separator />
                    {regions.map((group) => (
                        <Select.Group key={group.label}>
                            <Select.GroupLabel>{group.label}</Select.GroupLabel>
                            {group.items.map((item) => (
                                <Select.Item
                                    key={item.value}
                                    label={item.label}
                                    value={item.value}
                                >
                                    <Select.ItemText />
                                </Select.Item>
                            ))}
                        </Select.Group>
                    ))}
                </Select.List>
            </Select.Content>
        </Select.Root>
    );
}

export function ControllerAndSheet() {
    const [controller] = useState(() => Select.createSelectController<string>());
    const [value, setValue] = useState<string | null>("banana");

    return (
        <VStack
            align="start"
            gap={3}
        >
            <HStack gap={2}>
                <Button
                    onClick={() => controller.open()}
                    size="xs"
                    variant="outline"
                >
                    Open
                </Button>
                <Button
                    onClick={() => controller.setValue("orange")}
                    size="xs"
                    variant="outline"
                >
                    Set Orange
                </Button>
                <Button
                    onClick={() => controller.clear()}
                    size="xs"
                    variant="outline"
                >
                    Clear
                </Button>
            </HStack>
            <Select.Root
                controller={controller}
                items={fruits}
                onValueChange={(next) => setValue(next)}
                presentation="sheet"
                value={value}
                width="xs"
            >
                <Select.Trigger placeholder="Select a fruit" />
                <Select.Content />
            </Select.Root>
        </VStack>
    );
}

export function SelectedStrategy() {
    return (
        <HStack wrap="wrap">
            {(["both", "checkmark", "background"] as const).map((strategy) => (
                <VStack
                    align="start"
                    gap={1}
                    key={strategy}
                >
                    <Text
                        color="fg.medium"
                        textStyle="xs"
                    >
                        {strategy}
                    </Text>
                    <Select.Root
                        defaultValue="strawberry"
                        items={fruits}
                        selectedStrategy={strategy}
                        width="xs"
                    >
                        <Select.Trigger placeholder="Select a favorite fruit" />
                        <Select.Content />
                    </Select.Root>
                </VStack>
            ))}
        </HStack>
    );
}

export function DisabledAndReadOnly() {
    const itemsWithDisabled = [
        { value: "strawberry", label: "Strawberry" },
        { value: "banana", label: "Banana", disabled: true },
        { value: "orange", label: "Orange" }
    ];

    return (
        <HStack wrap="wrap">
            <Select.Root
                defaultValue="strawberry"
                disabled
                items={fruits}
                width="xs"
            >
                <Select.Trigger placeholder="Disabled select" />
                <Select.Content />
            </Select.Root>
            <Select.Root
                defaultValue="strawberry"
                items={fruits}
                readOnly
                width="xs"
            >
                <Select.Trigger placeholder="Read-only select" />
                <Select.Content />
            </Select.Root>
            <Select.Root
                items={itemsWithDisabled}
                width="xs"
            >
                <Select.Trigger placeholder="Disabled item" />
                <Select.Content />
            </Select.Root>
        </HStack>
    );
}

export function InvalidAndForm() {
    return (
        <Field.Root
            invalid
            required
            width="xs"
        >
            <Field.Label>Favorite fruit</Field.Label>
            <Select.Root
                items={fruits}
                name="fruit"
                required
            >
                <Select.Trigger placeholder="Select a fruit" />
                <Select.Content />
            </Select.Root>
            <Field.Error>Please select a fruit.</Field.Error>
        </Field.Root>
    );
}

export function AsyncSearch() {
    const [query, setQuery] = useState("");
    const filtered = fruits.filter((item) =>
        item.label.toLowerCase().includes(query.trim().toLowerCase())
    );

    return (
        <Select.Root
            filter={false}
            items={filtered}
            onQueryChange={setQuery}
            query={query}
            status="idle"
            width="xs"
        >
            <Select.Trigger placeholder="Search fruit…" />
            <Select.Content>
                <Select.Input
                    aria-label="Search fruit"
                    placeholder="Type to filter…"
                />
                <Select.Empty>No matching fruits.</Select.Empty>
                <Select.List />
                <Select.Status>{(s) => `${s.count} shown`}</Select.Status>
            </Select.Content>
        </Select.Root>
    );
}

export function ReduceMotion() {
    return (
        <Select.Root
            items={fruits}
            reduceMotion
            width="xs"
        >
            <Select.Trigger placeholder="Select a favorite fruit" />
            <Select.Content />
        </Select.Root>
    );
}
