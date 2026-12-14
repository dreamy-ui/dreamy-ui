import { Button, Field, HStack, Modal, Select, Spinner, Text, VStack } from "@/ui";
import { Fragment, useEffect, useRef, useState } from "react";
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
import { DemoLog, useDemoLog } from "./demo-log";

const fruits = [
    { value: "cherry", label: "Cherry", icon: <LuCherry /> },
    { value: "banana", label: "Banana", icon: <LuBanana /> },
    { value: "orange", label: "Orange", icon: <LuCitrus /> }
];

export function ItemsSelect() {
    return (
        <Select.Root
            defaultValue="cherry"
            items={fruits}
            renderItem={(item) => (
                <HStack gap={2}>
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

export function SelectInModal() {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button
                onClick={() => setOpen(true)}
                variant="primary"
                w="fit-content"
            >
                Open modal
            </Button>
            <Modal.Root
                onOpenChange={(nextOpen) => setOpen(nextOpen)}
                open={open}
            >
                <Modal.Overlay />
                <Modal.Content>
                    <Modal.Header>Select in a modal</Modal.Header>
                    <Modal.CloseButton />
                    <Modal.Body>
                        <Select.Root
                            defaultValue="cherry"
                            items={fruits}
                            width="xs"
                        >
                            <Select.Trigger placeholder="Select a favorite fruit" />
                            <Select.Content />
                        </Select.Root>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button onClick={() => setOpen(false)}>Close</Button>
                    </Modal.Footer>
                </Modal.Content>
            </Modal.Root>
        </>
    );
}

export function AsyncSelect() {
    const [isLoading, setIsLoading] = useState(false);
    const [items, setItems] = useState<{ value: string; label: string }[]>([]);

    function fetchFruits(open: boolean) {
        if (!open || items.length > 0) return;

        setIsLoading(true);
        fetch("/api/fake-select-data")
            .then((res) => res.json())
            .then((data: string[]) =>
                setItems(data.map((fruit) => ({ value: fruit, label: fruit })))
            )
            .finally(() => setIsLoading(false));
    }

    return (
        <Select.Root
            items={items}
            onOpenChange={fetchFruits}
            width={"xs"}
        >
            <Select.Trigger placeholder="Select a favorite fruit" />
            <Select.Content showItems={!isLoading}>
                <Spinner
                    color="primary"
                    py={4}
                />
            </Select.Content>
        </Select.Root>
    );
}

export function ControlledSelect() {
    const [value, setValue] = useState<string | null>("strawberry");

    const fruitList = [
        { value: "strawberry", label: "Strawberry" },
        { value: "banana", label: "Banana" },
        { value: "orange", label: "Orange" }
    ];

    return (
        <Select.Root
            items={fruitList}
            onValueChange={(next) => setValue(next)}
            value={value}
            width={"xs"}
        >
            <Select.Trigger placeholder="Select a favorite fruit" />
            <Select.Content />
        </Select.Root>
    );
}

export function GroupedSelect() {
    const fonts = [
        {
            label: "Sans serif",
            items: [
                { value: "inter", label: "Inter" },
                { value: "geist", label: "Geist" }
            ]
        },
        {
            label: "Serif",
            items: [
                { value: "source-serif", label: "Source Serif" },
                { value: "lora", label: "Lora" }
            ]
        },
        {
            label: "Monospace",
            items: [
                { value: "geist-mono", label: "Geist Mono" },
                { value: "jetbrains-mono", label: "JetBrains Mono" }
            ]
        }
    ];

    return (
        <Field.Root
            maxW="xs"
            w="full"
        >
            <Field.Label>Font</Field.Label>
            <Select.Root
                placeholder="Select a font"
                w="full"
            >
                <Select.Trigger />
                <Select.Content>
                    {fonts.map((group, index) => (
                        <Fragment key={group.label}>
                            {index > 0 ? <Select.Separator /> : null}
                            <Select.Group>
                                <Select.GroupLabel>{group.label}</Select.GroupLabel>
                                {group.items.map((item) => (
                                    <Select.Item
                                        key={item.value}
                                        value={item.value}
                                    >
                                        {item.label}
                                    </Select.Item>
                                ))}
                            </Select.Group>
                        </Fragment>
                    ))}
                </Select.Content>
            </Select.Root>
        </Field.Root>
    );
}

export function IconsSelect() {
    return (
        <Field.Root
            maxW="xs"
            w="full"
        >
            <Field.Label>Text alignment</Field.Label>
            <Select.Root
                defaultValue="start"
                w="full"
            >
                <Select.Trigger>
                    <Select.ValueIcon />
                    <Select.Value />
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
        </Field.Root>
    );
}

export function SearchGroupsSelect() {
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
        },
        {
            label: "Asia Pacific",
            items: [
                { value: "au", label: "Australia" },
                { value: "jp", label: "Japan" },
                { value: "sg", label: "Singapore" }
            ]
        }
    ];

    return (
        <Field.Root
            maxW="xs"
            w="full"
        >
            <Field.Label>Country</Field.Label>
            <Select.Root
                placeholder="Select a country"
                w="full"
            >
                <Select.Trigger />
                <Select.Content>
                    <Select.Input
                        aria-label="Search countries"
                        placeholder="Search countries…"
                    />
                    <Select.Empty>No countries found.</Select.Empty>
                    <Select.List>
                        {regions.map((group) => (
                            <Select.Group key={group.label}>
                                <Select.GroupLabel>{group.label}</Select.GroupLabel>
                                {group.items.map((item) => (
                                    <Select.Item
                                        key={item.value}
                                        label={item.label}
                                        value={item.value}
                                    >
                                        <Select.ItemText>
                                            {(state) =>
                                                state.segments.map((segment, index) =>
                                                    segment.match ? (
                                                        <strong key={index}>{segment.text}</strong>
                                                    ) : (
                                                        segment.text
                                                    )
                                                )
                                            }
                                        </Select.ItemText>
                                    </Select.Item>
                                ))}
                            </Select.Group>
                        ))}
                    </Select.List>
                </Select.Content>
            </Select.Root>
        </Field.Root>
    );
}

export function SelectAllSelect() {
    const regions = [
        { value: "us-east", label: "US East" },
        { value: "us-west", label: "US West" },
        { value: "europe", label: "Europe" },
        { value: "asia-pacific", label: "Asia Pacific" },
        { value: "south-america", label: "South America" }
    ];

    return (
        <Field.Root
            maxW="xs"
            w="full"
        >
            <Field.Label>Regions</Field.Label>
            <Select.Root
                defaultValue={["us-east", "europe", "asia-pacific"]}
                multiple
                placeholder="Select regions"
                w="full"
            >
                <Select.Trigger>
                    <Select.Value
                        getMoreLabel={(count) => `${count} more`}
                        maxLabels={2}
                    />
                </Select.Trigger>
                <Select.Content>
                    <Select.SelectAll>
                        {(state) => (
                            <>
                                <span>Select all</span>
                                {state.checked ? <LuCheck aria-hidden="true" /> : null}
                                {state.indeterminate ? <LuMinus aria-hidden="true" /> : null}
                            </>
                        )}
                    </Select.SelectAll>
                    <Select.Separator />
                    {regions.map((region) => (
                        <Select.Item
                            key={region.value}
                            value={region.value}
                        >
                            {region.label}
                        </Select.Item>
                    ))}
                </Select.Content>
            </Select.Root>
        </Field.Root>
    );
}

const COUNTRY_POOL = [
    { value: "ar", label: "Argentina" },
    { value: "au", label: "Australia" },
    { value: "at", label: "Austria" },
    { value: "be", label: "Belgium" },
    { value: "br", label: "Brazil" },
    { value: "ca", label: "Canada" },
    { value: "dk", label: "Denmark" },
    { value: "fr", label: "France" },
    { value: "de", label: "Germany" },
    { value: "jp", label: "Japan" },
    { value: "es", label: "Spain" },
    { value: "se", label: "Sweden" }
];

export function AsyncSearchSelect() {
    const [query, setQuery] = useState("");
    const [items, setItems] = useState(COUNTRY_POOL.slice(0, 6));
    const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        if (timerRef.current) clearTimeout(timerRef.current);
        setStatus("loading");
        timerRef.current = setTimeout(() => {
            const needle = query.trim().toLowerCase();
            setItems(COUNTRY_POOL.filter((c) => c.label.toLowerCase().includes(needle)));
            setStatus("idle");
        }, 250);
        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, [query]);

    return (
        <Field.Root
            maxW="xs"
            w="full"
        >
            <Field.Label>Country (async search)</Field.Label>
            <Select.Root
                filter={false}
                items={items}
                onQueryChange={(next) => setQuery(next)}
                placeholder="Select a country"
                query={query}
                status={status}
                w="full"
            >
                <Select.Trigger />
                <Select.Content>
                    <Select.Input
                        aria-label="Search countries"
                        placeholder="Search countries…"
                    />
                    <Select.Empty>
                        {(state) =>
                            state.empty && !state.loading
                                ? `No countries match "${state.query}".`
                                : null
                        }
                    </Select.Empty>
                    <Select.List />
                    <Select.Status>
                        {(state) => (state.loading ? "Loading…" : `${state.count} shown`)}
                    </Select.Status>
                </Select.Content>
            </Select.Root>
        </Field.Root>
    );
}

export function DisabledReadOnlySelect() {
    const countries = [
        { value: "ca", label: "Canada" },
        { value: "dk", label: "Denmark", disabled: true },
        { value: "fr", label: "France" },
        { value: "de", label: "Germany" }
    ];

    return (
        <VStack
            align="start"
            gap={4}
            maxW="xs"
            w="full"
        >
            <Field.Root>
                <Field.Label>Billing country (disabled)</Field.Label>
                <Select.Root
                    defaultValue="fr"
                    disabled
                    items={countries}
                    w="full"
                >
                    <Select.Trigger placeholder="Select a country" />
                    <Select.Content />
                </Select.Root>
            </Field.Root>
            <Field.Root>
                <Field.Label>Shipping from (read-only)</Field.Label>
                <Select.Root
                    defaultValue="fr"
                    items={countries}
                    readOnly
                    w="full"
                >
                    <Select.Trigger placeholder="Select a country" />
                    <Select.Content />
                </Select.Root>
            </Field.Root>
            <Field.Root>
                <Field.Label>Shipping to (disabled option)</Field.Label>
                <Select.Root
                    items={countries}
                    w="full"
                >
                    <Select.Trigger placeholder="Select a country" />
                    <Select.Content />
                </Select.Root>
            </Field.Root>
        </VStack>
    );
}

export function ValidationFormSelect() {
    const { entries, log, clear } = useDemoLog();
    const methods = [
        { value: "standard", label: "Standard" },
        { value: "express", label: "Express" },
        { value: "overnight", label: "Overnight" }
    ];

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
                    log(`Submitted shipping=${new FormData(event.currentTarget).get("shipping")}`);
                }}
                style={{ width: "100%" }}
            >
                <VStack
                    align="start"
                    gap={3}
                    w="full"
                >
                    <Field.Root required>
                        <Field.Label>Shipping method</Field.Label>
                        <Select.Root
                            items={methods}
                            name="shipping"
                            required
                            w="full"
                        >
                            <Select.Trigger placeholder="Select a shipping method" />
                            <Select.Content />
                        </Select.Root>
                        <Field.Hint>Express arrives in two business days.</Field.Hint>
                        <Field.Error match="valueMissing">Choose a shipping method.</Field.Error>
                    </Field.Root>
                    <HStack gap={2}>
                        <Button
                            size="sm"
                            type="submit"
                        >
                            Continue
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

export function ControllerSelect() {
    const { entries, log, clear } = useDemoLog();
    const [controller] = useState(() => Select.createSelectController<string>());
    const [value, setValue] = useState<string | null>("strawberry");

    const fruitList = [
        { value: "strawberry", label: "Strawberry" },
        { value: "banana", label: "Banana" },
        { value: "orange", label: "Orange" }
    ];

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
                    onClick={() => controller.setValue("orange")}
                    size="xs"
                    variant="outline"
                >
                    Select Orange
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
                items={fruitList}
                onOpenChange={(open, details) => log(`open=${open} (${details.reason})`)}
                onValueChange={(next, details) => {
                    setValue(next);
                    log(`value=${JSON.stringify(next)} (${details.reason})`);
                }}
                value={value}
                width="xs"
            >
                <Select.Trigger placeholder="Select a favorite fruit" />
                <Select.Content />
            </Select.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function SheetPresentationSelect() {
    const statuses = [
        { value: "backlog", label: "Backlog" },
        { value: "todo", label: "Todo" },
        { value: "in-progress", label: "In Progress" },
        { value: "in-review", label: "In Review" },
        { value: "done", label: "Done" }
    ];

    return (
        <Field.Root
            maxW="xs"
            w="full"
        >
            <Field.Label>Status</Field.Label>
            <Select.Root
                defaultValue="todo"
                items={statuses}
                presentation="sheet"
                w="full"
            >
                <Select.Trigger placeholder="Select status" />
                <Select.Content />
            </Select.Root>
        </Field.Root>
    );
}
