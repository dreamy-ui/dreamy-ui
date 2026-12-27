import { Autocomplete, Button, HStack, VStack } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { useState } from "react";
import { LuSearch, LuX } from "react-icons/lu";

const fruits = [
    { value: "strawberry", label: "Strawberry" },
    { value: "banana", label: "Banana" },
    { value: "orange", label: "Orange" },
    { value: "cherry", label: "Cherry" },
    { value: "mango", label: "Mango" }
];

export default {
    title: "Autocomplete"
} satisfies Meta;

export function Base() {
    return (
        <Autocomplete.Root
            items={fruits}
            width="xs"
        >
            <Autocomplete.Input placeholder="Search a fruit..." />
            <Autocomplete.Content />
        </Autocomplete.Root>
    );
}

export function Controlled() {
    const [value, setValue] = useState<string | null>("banana");

    return (
        <Autocomplete.Root
            items={fruits}
            onValueChange={(next) => setValue(next)}
            value={value}
            width="xs"
        >
            <Autocomplete.Input placeholder="Search a fruit..." />
            <Autocomplete.Content />
        </Autocomplete.Root>
    );
}

export function WithIcon() {
    return (
        <Autocomplete.Root
            items={fruits}
            width="xs"
        >
            <Autocomplete.Input
                icon={<LuSearch />}
                placeholder="Search a fruit..."
            />
            <Autocomplete.Content />
        </Autocomplete.Root>
    );
}

export function States() {
    return (
        <VStack align="start">
            <Autocomplete.Root
                defaultValue="strawberry"
                disabled
                items={fruits}
                width="xs"
            >
                <Autocomplete.Input placeholder="Disabled..." />
                <Autocomplete.Content />
            </Autocomplete.Root>
            <Autocomplete.Root
                defaultValue="banana"
                items={fruits}
                readOnly
                width="xs"
            >
                <Autocomplete.Input placeholder="Read only..." />
                <Autocomplete.Content />
            </Autocomplete.Root>
            <Autocomplete.Root
                invalid
                items={fruits}
                width="xs"
            >
                <Autocomplete.Input placeholder="Invalid..." />
                <Autocomplete.Content />
            </Autocomplete.Root>
        </VStack>
    );
}

export function Sizes() {
    return (
        <HStack wrapped>
            {(["xs", "sm", "md", "lg", "xl", "2xl"] as const).map((size) => (
                <Autocomplete.Root
                    items={fruits}
                    key={size}
                    size={size}
                    width="xs"
                >
                    <Autocomplete.Input placeholder={`Size ${size}`} />
                    <Autocomplete.Content />
                </Autocomplete.Root>
            ))}
        </HStack>
    );
}

export function Variants() {
    return (
        <HStack wrapped>
            {(["plain", "stretched"] as const).map((variant) => (
                <Autocomplete.Root
                    items={fruits}
                    key={variant}
                    variant={variant}
                    width="xs"
                >
                    <Autocomplete.Input placeholder={`Variant ${variant}`} />
                    <Autocomplete.Content />
                </Autocomplete.Root>
            ))}
        </HStack>
    );
}

export function TriggerVariants() {
    return (
        <HStack wrapped>
            {(["outline", "filled", "flushed", "filledOutline"] as const).map((triggerVariant) => (
                <Autocomplete.Root
                    items={fruits}
                    key={triggerVariant}
                    triggerVariant={triggerVariant}
                    width="xs"
                >
                    <Autocomplete.Input placeholder={`${triggerVariant} trigger...`} />
                    <Autocomplete.Content />
                </Autocomplete.Root>
            ))}
        </HStack>
    );
}

export function SelectedItemBackgroundScheme() {
    return (
        <HStack wrapped>
            {(["primary", "secondary", "success", "warning", "error", "info", "none"] as const).map(
                (scheme) => (
                    <Autocomplete.Root
                        defaultValue="strawberry"
                        items={fruits}
                        key={scheme}
                        selectedItemBackgroundScheme={scheme}
                        width="xs"
                    >
                        <Autocomplete.Input placeholder={scheme} />
                        <Autocomplete.Content />
                    </Autocomplete.Root>
                )
            )}
        </HStack>
    );
}

export function Groups() {
    return (
        <Autocomplete.Root width="xs">
            <Autocomplete.Label>Timezone</Autocomplete.Label>
            <Autocomplete.Input placeholder="Search cities..." />
            <Autocomplete.Content>
                <Autocomplete.Empty>No cities found.</Autocomplete.Empty>
                <Autocomplete.List>
                    <Autocomplete.Group>
                        <Autocomplete.GroupLabel>Americas</Autocomplete.GroupLabel>
                        <Autocomplete.Item
                            label="New York"
                            value="America/New_York"
                        />
                        <Autocomplete.Item
                            label="Toronto"
                            value="America/Toronto"
                        />
                    </Autocomplete.Group>
                    <Autocomplete.Separator />
                    <Autocomplete.Group>
                        <Autocomplete.GroupLabel>Europe</Autocomplete.GroupLabel>
                        <Autocomplete.Item
                            label="London"
                            value="Europe/London"
                        />
                        <Autocomplete.Item
                            label="Berlin"
                            value="Europe/Berlin"
                        />
                    </Autocomplete.Group>
                </Autocomplete.List>
            </Autocomplete.Content>
        </Autocomplete.Root>
    );
}

export function ClearableAndNoResults() {
    return (
        <VStack align="start">
            <Autocomplete.Root
                clearable={false}
                defaultValue="banana"
                items={fruits}
                width="xs"
            >
                <Autocomplete.Input placeholder="Not clearable..." />
                <Autocomplete.Content />
            </Autocomplete.Root>
            <Autocomplete.Root
                items={fruits}
                width="xs"
            >
                <Autocomplete.Input placeholder="Type 'zzz' for empty state..." />
                <Autocomplete.Content noResultsText="Nothing matched your query." />
            </Autocomplete.Root>
        </VStack>
    );
}

export function Virtualized() {
    const manyItems = Array.from({ length: 500 }, (_, i) => ({
        value: `item-${i}`,
        label: `Item ${i + 1}`
    }));

    return (
        <Autocomplete.Root
            items={manyItems}
            width="xs"
        >
            <Autocomplete.Input placeholder="Search 500 items..." />
            <Autocomplete.VirtualContent estimatedItemHeight={36} />
        </Autocomplete.Root>
    );
}

export function MultipleChipsAndCreate() {
    const [labels, setLabels] = useState([
        { value: "bug", label: "Bug" },
        { value: "feature", label: "Feature" },
        { value: "docs", label: "Documentation" },
        { value: "design", label: "Design" }
    ]);
    const [value, setValue] = useState<string[]>(["bug", "design"]);

    return (
        <Autocomplete.Root
            items={labels}
            maxSelected={4}
            multiple
            onValueChange={setValue}
            value={value}
            width="sm"
        >
            <Autocomplete.Label>Labels (up to 4)</Autocomplete.Label>
            <Autocomplete.Chips>
                <Autocomplete.Value>
                    {(state) =>
                        (state.value as string[]).map((val, index) => (
                            <Autocomplete.Chip
                                key={val}
                                value={val}
                            >
                                {state.labels[index]}
                                <Autocomplete.ChipRemove aria-label={`Remove ${state.labels[index]}`}>
                                    <LuX />
                                </Autocomplete.ChipRemove>
                            </Autocomplete.Chip>
                        ))
                    }
                </Autocomplete.Value>
                <Autocomplete.Input placeholder="Add or create label..." />
            </Autocomplete.Chips>
            <Autocomplete.Content>
                <Autocomplete.List>
                    {labels.map((label) => (
                        <Autocomplete.Item
                            key={label.value}
                            label={label.label}
                            value={label.value}
                        />
                    ))}
                    <Autocomplete.Create
                        minLength={2}
                        onCreate={(query) => {
                            const next = {
                                value: query.toLowerCase().replace(/\s+/g, "-"),
                                label: query
                            };
                            setLabels((prev) => [...prev, next]);
                            setValue((prev) => [...prev, next.value]);
                        }}
                    />
                </Autocomplete.List>
            </Autocomplete.Content>
        </Autocomplete.Root>
    );
}

export function SheetPresentation() {
    const [value, setValue] = useState<string | null>("banana");

    return (
        <Autocomplete.Root
            items={fruits}
            onValueChange={setValue}
            presentation="sheet"
            value={value}
            width="xs"
        >
            <Autocomplete.Label>Fruit (sheet)</Autocomplete.Label>
            <Autocomplete.Input placeholder="Search a fruit..." />
            <Autocomplete.Content />
        </Autocomplete.Root>
    );
}

export function ControllerAndSheet() {
    const [controller] = useState(() => Autocomplete.createComboboxController<string>());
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
                    onClick={() => controller.setValue("mango")}
                    size="xs"
                    variant="outline"
                >
                    Choose Mango
                </Button>
                <Button
                    onClick={() => controller.clear()}
                    size="xs"
                    variant="outline"
                >
                    Clear
                </Button>
            </HStack>
            <Autocomplete.Root
                controller={controller}
                items={fruits}
                onValueChange={setValue}
                presentation="sheet"
                value={value}
                width="xs"
            >
                <Autocomplete.Input placeholder="Search a fruit..." />
                <Autocomplete.Content />
            </Autocomplete.Root>
        </VStack>
    );
}
