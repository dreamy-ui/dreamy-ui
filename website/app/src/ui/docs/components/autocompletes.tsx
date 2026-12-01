import { Autocomplete, Button, Field, HStack, Spinner, Text, VStack } from "@/ui";
import { Fragment, useEffect, useState } from "react";
import {
    LuAlignCenter,
    LuAlignLeft,
    LuAlignRight,
    LuCheck,
    LuMinus,
    LuPlus,
    LuSearch,
    LuX
} from "react-icons/lu";
import { DemoLog, useDemoLog } from "./demo-log";

const fruits: Autocomplete.AutocompleteItem[] = [
    { value: "strawberry", label: "Strawberry" },
    { value: "banana", label: "Banana" },
    { value: "orange", label: "Orange" },
    { value: "cherry", label: "Cherry" },
    { value: "mango", label: "Mango" }
];

export function ControlledAutocomplete() {
    const [value, setValue] = useState<string | null>(null);

    return (
        <VStack
            align="start"
            gap={2}
        >
            <Text>Selected: {value ?? "none"}</Text>
            <Autocomplete.Root
                items={fruits}
                onValueChange={(next) => setValue(next)}
                value={value}
                width="xs"
            >
                <Autocomplete.Input placeholder="Search a fruit..." />
                <Autocomplete.Content />
            </Autocomplete.Root>
        </VStack>
    );
}

export function AutocompleteWithIcon() {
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

export function AsyncSearchAutocomplete() {
    const [value, setValue] = useState("");
    const [items, setItems] = useState<Autocomplete.AutocompleteItem[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (!value) {
            setItems([]);
            setIsLoading(false);
            return;
        }

        setIsLoading(true);

        const timeoutId = setTimeout(() => {
            fetch("/api/fake-select-data")
                .then((res) => res.json())
                .then((data: string[]) => {
                    setItems(
                        data
                            .filter((item) => item.toLowerCase().includes(value.toLowerCase()))
                            .map((item) => ({
                                value: item,
                                label: item.charAt(0).toUpperCase() + item.slice(1)
                            }))
                    );
                })
                .finally(() => setIsLoading(false));
        }, 300);

        return () => clearTimeout(timeoutId);
    }, [value]);

    return (
        <VStack
            align="start"
            gap={2}
        >
            <Text>Query: {value || "none"}</Text>
            <Autocomplete.Root
                filter={false}
                items={items}
                onQueryChange={(next) => setValue(next)}
                query={value}
                width="xs"
            >
                <Autocomplete.Input placeholder="Search fruits..." />
                <Autocomplete.Content
                    noResultsContent={
                        isLoading ? (
                            <Spinner
                                color="primary"
                                py={4}
                            />
                        ) : value ? undefined : (
                            <Text
                                color="fg.medium"
                                px={3}
                                py={2}
                            >
                                Type to search...
                            </Text>
                        )
                    }
                    noResultsText="No fruits found"
                />
            </Autocomplete.Root>
        </VStack>
    );
}

export function AsyncAutocomplete() {
    const [isLoading, setIsLoading] = useState(true);
    const [items, setItems] = useState<Autocomplete.AutocompleteItem[]>([]);

    function fetchItems(open: boolean) {
        if (!open || items.length > 0) return;

        fetch("/api/fake-select-data")
            .then((res) => res.json())
            .then((data: string[]) =>
                setItems(
                    data.map((s) => ({
                        value: s,
                        label: s.charAt(0).toUpperCase() + s.slice(1)
                    }))
                )
            )
            .finally(() => setIsLoading(false));
    }

    return (
        <Autocomplete.Root
            items={items}
            onOpenChange={fetchItems}
            width="xs"
        >
            <Autocomplete.Input placeholder="Search a fruit..." />
            <Autocomplete.Content
                noResultsContent={
                    isLoading ? (
                        <Spinner
                            color="primary"
                            py={4}
                        />
                    ) : undefined
                }
            />
        </Autocomplete.Root>
    );
}

const manyItems: Autocomplete.AutocompleteItem[] = Array.from({ length: 1000 }, (_, i) => ({
    value: `item-${i}`,
    label: `Item ${i + 1}`
}));

export function VirtualAutocomplete() {
    return (
        <Autocomplete.Root
            items={manyItems}
            width="xs"
        >
            <Autocomplete.Input placeholder="Search items..." />
            <Autocomplete.VirtualContent />
        </Autocomplete.Root>
    );
}

function useDebouncedEffect(effect: () => void, dependencies: any[], delay: number) {
    useEffect(() => {
        const timer = setTimeout(() => {
            effect();
        }, delay);

        return () => {
            clearTimeout(timer);
        };
    }, [...dependencies]);
}

export function StationAutocomplete() {
    const [value, setValue] = useState<string | null>("");
    const [raw, setRaw] = useState("");
    const [items, setItems] = useState<any[]>([]);

    useDebouncedEffect(
        async () => {
            if (!raw) {
                return;
            }

            const data = [
                {
                    value: "Station1",
                    label: "Station 1"
                },
                {
                    value: "Station2",
                    label: "Station 2"
                },
                {
                    value: "Station2",
                    label: "Station 2"
                }
            ];

            setItems(data);
        },
        [raw],
        200
    );

    return (
        <>
            <HStack>
                <Text>Input: {raw}</Text>
                <Text>Value: {value}</Text>
            </HStack>
            <Autocomplete.Root
                filter={false}
                items={items}
                onQueryChange={(next) => setRaw(next)}
                onValueChange={(next) => setValue(next)}
                query={raw}
                size={"lg"}
                value={value}
            >
                <Autocomplete.Input placeholder="Enter station name..." />
                <Autocomplete.Content />
            </Autocomplete.Root>
        </>
    );
}

export function GroupedAutocomplete() {
    const timezones = [
        {
            label: "Americas",
            items: [
                { value: "America/New_York", label: "New York" },
                { value: "America/Chicago", label: "Chicago" },
                { value: "America/Los_Angeles", label: "Los Angeles" }
            ]
        },
        {
            label: "Europe",
            items: [
                { value: "Europe/London", label: "London" },
                { value: "Europe/Paris", label: "Paris" },
                { value: "Europe/Berlin", label: "Berlin" }
            ]
        }
    ];

    return (
        <Autocomplete.Root width="xs">
            <Autocomplete.Label>Timezone</Autocomplete.Label>
            <Autocomplete.Input placeholder="Search cities…" />
            <Autocomplete.Content>
                <Autocomplete.Empty>No cities found.</Autocomplete.Empty>
                <Autocomplete.List>
                    {timezones.map((group, index) => (
                        <Fragment key={group.label}>
                            {index > 0 ? <Autocomplete.Separator /> : null}
                            <Autocomplete.Group>
                                <Autocomplete.GroupLabel>{group.label}</Autocomplete.GroupLabel>
                                {group.items.map((item) => (
                                    <Autocomplete.Item
                                        key={item.value}
                                        label={item.label}
                                        value={item.value}
                                    />
                                ))}
                            </Autocomplete.Group>
                        </Fragment>
                    ))}
                </Autocomplete.List>
            </Autocomplete.Content>
        </Autocomplete.Root>
    );
}

export function IconsAutocomplete() {
    return (
        <Autocomplete.Root
            defaultValue="start"
            width="xs"
        >
            <Autocomplete.Label>Alignment</Autocomplete.Label>
            <HStack
                align="center"
                gap={2}
            >
                <Autocomplete.ValueIcon />
                <Autocomplete.Input placeholder="Select alignment..." />
            </HStack>
            <Autocomplete.Content>
                <Autocomplete.Empty>No alignment found.</Autocomplete.Empty>
                <Autocomplete.List>
                    <Autocomplete.Item
                        label="Start"
                        value="start"
                    >
                        <HStack gap={2}>
                            <Autocomplete.ItemIcon mirror>
                                <LuAlignLeft />
                            </Autocomplete.ItemIcon>
                            <Autocomplete.ItemText>Start</Autocomplete.ItemText>
                        </HStack>
                    </Autocomplete.Item>
                    <Autocomplete.Item
                        label="Center"
                        value="center"
                    >
                        <HStack gap={2}>
                            <Autocomplete.ItemIcon>
                                <LuAlignCenter />
                            </Autocomplete.ItemIcon>
                            <Autocomplete.ItemText>Center</Autocomplete.ItemText>
                        </HStack>
                    </Autocomplete.Item>
                    <Autocomplete.Item
                        label="End"
                        value="end"
                    >
                        <HStack gap={2}>
                            <Autocomplete.ItemIcon mirror>
                                <LuAlignRight />
                            </Autocomplete.ItemIcon>
                            <Autocomplete.ItemText>End</Autocomplete.ItemText>
                        </HStack>
                    </Autocomplete.Item>
                </Autocomplete.List>
            </Autocomplete.Content>
        </Autocomplete.Root>
    );
}

export function MultipleChipsAutocomplete() {
    const frameworks = [
        { value: "next", label: "Next.js" },
        { value: "remix", label: "Remix" },
        { value: "astro", label: "Astro" },
        { value: "sveltekit", label: "SvelteKit" },
        { value: "nuxt", label: "Nuxt" }
    ];

    return (
        <Autocomplete.Root
            defaultValue={["next", "astro"]}
            items={frameworks}
            maxSelected={4}
            multiple
            width="sm"
        >
            <Autocomplete.Label>Frameworks (max 4)</Autocomplete.Label>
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
                <Autocomplete.ChipsOverflow />
                <Autocomplete.Input placeholder="Add framework…" />
            </Autocomplete.Chips>
            <Autocomplete.Content>
                <Autocomplete.Empty>No frameworks found.</Autocomplete.Empty>
                <Autocomplete.List>
                    <Autocomplete.SelectAll>
                        {(state) => (
                            <>
                                <span>Select all</span>
                                {state.checked ? <LuCheck aria-hidden="true" /> : null}
                                {state.indeterminate ? <LuMinus aria-hidden="true" /> : null}
                            </>
                        )}
                    </Autocomplete.SelectAll>
                    <Autocomplete.Separator />
                    {frameworks.map((fw) => (
                        <Autocomplete.Item
                            key={fw.value}
                            label={fw.label}
                            value={fw.value}
                        />
                    ))}
                </Autocomplete.List>
            </Autocomplete.Content>
        </Autocomplete.Root>
    );
}

export function CreateOptionAutocomplete() {
    const [labels, setLabels] = useState([
        { value: "bug", label: "Bug" },
        { value: "feature", label: "Feature" },
        { value: "docs", label: "Documentation" },
        { value: "design", label: "Design" }
    ]);
    const [value, setValue] = useState<string[]>(["bug"]);

    return (
        <Autocomplete.Root
            items={labels}
            multiple
            onValueChange={setValue}
            value={value}
            width="sm"
        >
            <Autocomplete.Label>Labels</Autocomplete.Label>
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
                <Autocomplete.Input placeholder="Add or create label…" />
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
                        onCreate={async (query) => {
                            await new Promise((r) => setTimeout(r, 400));
                            const next = {
                                value: query.toLowerCase().replace(/\s+/g, "-"),
                                label: query
                            };
                            setLabels((prev) => [...prev, next]);
                            setValue((prev) => [...prev, next.value]);
                        }}
                    >
                        {(state) =>
                            state.pending ? (
                                <HStack gap={2}>
                                    <Spinner size="sm" />
                                    <span>Creating “{state.query}”…</span>
                                </HStack>
                            ) : (
                                <HStack gap={2}>
                                    <LuPlus aria-hidden="true" />
                                    <span>Create “{state.query}”</span>
                                </HStack>
                            )
                        }
                    </Autocomplete.Create>
                </Autocomplete.List>
            </Autocomplete.Content>
        </Autocomplete.Root>
    );
}

export function CustomValueAutocomplete() {
    const { entries, log, clear } = useDemoLog();
    const titles = [
        { value: "Designer", label: "Designer" },
        { value: "Engineer", label: "Engineer" },
        { value: "Product manager", label: "Product manager" }
    ];

    return (
        <VStack
            align="start"
            gap={4}
            maxW="sm"
            w="full"
        >
            <Autocomplete.Root
                allowCustomValue
                items={titles}
                onValueChange={(next, details) =>
                    log(`${next ? `"${next}"` : "Cleared"} (${details.reason})`)
                }
                width="xs"
            >
                <Autocomplete.Label>Job title</Autocomplete.Label>
                <Autocomplete.Input placeholder="Type any title…" />
                <Autocomplete.Content>
                    <Autocomplete.Empty>
                        {(state) =>
                            state.empty ? `Press Enter to use "${state.query}".` : null
                        }
                    </Autocomplete.Empty>
                    <Autocomplete.List />
                </Autocomplete.Content>
            </Autocomplete.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function ControllerAutocomplete() {
    const { entries, log, clear } = useDemoLog();
    const [controller] = useState(() => Autocomplete.createComboboxController<string>());

    return (
        <VStack
            align="start"
            gap={4}
            maxW="sm"
            w="full"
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
                onOpenChange={(open, details) => log(`open=${open} (${details.reason})`)}
                onValueChange={(next, details) =>
                    log(`value=${JSON.stringify(next)} (${details.reason})`)
                }
                width="xs"
            >
                <Autocomplete.Input placeholder="Search a fruit..." />
                <Autocomplete.Content />
            </Autocomplete.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function ValidationFormAutocomplete() {
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="start"
            gap={4}
            maxW="sm"
            w="full"
        >
            <form
                onReset={() => log("Form reset")}
                onSubmit={(event) => {
                    event.preventDefault();
                    log(`Submitted fruit=${new FormData(event.currentTarget).get("fruit")}`);
                }}
                style={{ width: "100%" }}
            >
                <VStack
                    align="start"
                    gap={3}
                    w="full"
                >
                    <Field.Root required>
                        <Field.Label>Favorite fruit</Field.Label>
                        <Autocomplete.Root
                            items={fruits}
                            name="fruit"
                            required
                            width="xs"
                        >
                            <Autocomplete.Input placeholder="Search fruits..." />
                            <Autocomplete.Content />
                        </Autocomplete.Root>
                        <Field.Error match="valueMissing">Select a fruit.</Field.Error>
                    </Field.Root>
                    <HStack gap={2}>
                        <Button
                            size="sm"
                            type="submit"
                        >
                            Submit
                        </Button>
                        <Button
                            size="sm"
                            type="reset"
                            variant="outline"
                        >
                            Reset
                        </Button>
                    </HStack>
                </VStack>
            </form>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function SheetPresentationAutocomplete() {
    return (
        <Autocomplete.Root
            items={fruits}
            presentation="sheet"
            width="xs"
        >
            <Autocomplete.Label>Fruit (sheet)</Autocomplete.Label>
            <Autocomplete.Input placeholder="Search a fruit..." />
            <Autocomplete.Content />
        </Autocomplete.Root>
    );
}
