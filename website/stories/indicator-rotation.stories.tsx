import {
    Accordion,
    Autocomplete,
    Button,
    Drawer,
    Field,
    HStack,
    HoverCard,
    Modal,
    Popover,
    Select,
    Tabs,
    VStack
} from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { useState } from "react";

export default {
    title: "Indicator Rotation"
} satisfies Meta;

const fontItems = [
    { value: "default", label: "System Default" },
    { value: "inter", label: "Inter" },
    { value: "geist", label: "Geist" }
];

const cityItems = [
    { value: "nyc", label: "New York" },
    { value: "ldn", label: "London" },
    { value: "tyo", label: "Tokyo" }
];

export function Standalone() {
    return (
        <VStack
            align="start"
            gap={4}
            maxW="md"
            p={4}
            w="full"
        >
            <Field.Root w="full">
                <Field.Label>Standalone Select Outline</Field.Label>
                <Select.Root
                    full
                    items={fontItems}
                    triggerVariant="outline"
                >
                    <Select.Trigger
                        data-testid="standalone-select-outline"
                        placeholder="Pick font"
                    />
                    <Select.Content />
                </Select.Root>
            </Field.Root>

            <Field.Root w="full">
                <Field.Label>Standalone Select Solid Clearable</Field.Label>
                <Select.Root
                    clearable
                    defaultValue="inter"
                    full
                    items={fontItems}
                    triggerVariant="solid"
                >
                    <Select.Trigger
                        data-testid="standalone-select-solid"
                        placeholder="Pick font"
                    />
                    <Select.Content />
                </Select.Root>
            </Field.Root>

            <Field.Root
                disabled
                w="full"
            >
                <Field.Label>Disabled Select</Field.Label>
                <Select.Root
                    disabled
                    full
                    items={fontItems}
                >
                    <Select.Trigger
                        data-testid="standalone-select-disabled"
                        placeholder="Disabled font"
                    />
                    <Select.Content />
                </Select.Root>
            </Field.Root>

            <Field.Root w="full">
                <Field.Label>Standalone Autocomplete</Field.Label>
                <Autocomplete.Root
                    clearable
                    defaultValue="nyc"
                    items={cityItems}
                >
                    <Autocomplete.Input
                        data-testid="standalone-autocomplete-input"
                        placeholder="Pick city"
                    />
                    <Autocomplete.Content />
                </Autocomplete.Root>
            </Field.Root>

            <Field.Root w="full">
                <Field.Label>Standalone Autocomplete Trigger</Field.Label>
                <Autocomplete.Root items={cityItems}>
                    <Autocomplete.Trigger data-testid="standalone-autocomplete-trigger" />
                    <Autocomplete.Content />
                </Autocomplete.Root>
            </Field.Root>

            <Accordion.Root
                collapsible
                w="full"
            >
                <Accordion.Item value="standalone-outline">
                    <Accordion.Trigger data-testid="standalone-accordion-outline">
                        Standalone Accordion Outline
                    </Accordion.Trigger>
                    <Accordion.Content>Outline content</Accordion.Content>
                </Accordion.Item>
            </Accordion.Root>

            <Accordion.Root
                collapsible
                variant="cards"
                w="full"
            >
                <Accordion.Item value="standalone-cards">
                    <Accordion.Trigger data-testid="standalone-accordion-cards">
                        Standalone Accordion Cards
                    </Accordion.Trigger>
                    <Accordion.Content>Cards content</Accordion.Content>
                </Accordion.Item>
            </Accordion.Root>
        </VStack>
    );
}

export function InDrawer() {
    const [open, setOpen] = useState(false);

    return (
        <HStack p={4}>
            <Button
                data-testid="open-drawer"
                onClick={() => setOpen(true)}
            >
                Open Make It Yours Drawer
            </Button>

            <Drawer.Root
                onOpenChange={setOpen}
                open={open}
                placement="left"
                scrollBehavior="inside"
                size="sm"
                variant="inset"
            >
                <Drawer.Content data-testid="drawer-content">
                    <Drawer.Header>Make it yours</Drawer.Header>
                    <Drawer.CloseButton />
                    <Drawer.Body gap={4}>
                        <Field.Root w="full">
                            <Field.Label>Font Family</Field.Label>
                            <Select.Root
                                full
                                items={fontItems}
                                triggerVariant="outline"
                            >
                                <Select.Trigger
                                    data-testid="drawer-select-trigger"
                                    placeholder="Select font family"
                                />
                                <Select.Content />
                            </Select.Root>
                        </Field.Root>

                        <Field.Root w="full">
                            <Field.Label>Accent Preset</Field.Label>
                            <Autocomplete.Root items={cityItems}>
                                <Autocomplete.Input
                                    data-testid="drawer-autocomplete-input"
                                    placeholder="Search preset"
                                />
                                <Autocomplete.Content />
                            </Autocomplete.Root>
                        </Field.Root>

                        <Accordion.Root
                            collapsible
                            w="full"
                        >
                            <Accordion.Item value="advanced">
                                <Accordion.Trigger data-testid="drawer-accordion-trigger">
                                    Advanced
                                </Accordion.Trigger>
                                <Accordion.Content>
                                    <Field.Root w="full">
                                        <Field.Label>Nested Drawer Accordion Select</Field.Label>
                                        <Select.Root
                                            full
                                            items={fontItems}
                                        >
                                            <Select.Trigger
                                                data-testid="drawer-accordion-select-trigger"
                                                placeholder="Select nested font"
                                            />
                                            <Select.Content />
                                        </Select.Root>
                                    </Field.Root>
                                </Accordion.Content>
                            </Accordion.Item>
                        </Accordion.Root>
                    </Drawer.Body>
                </Drawer.Content>
            </Drawer.Root>
        </HStack>
    );
}

export function InModal() {
    const [open, setOpen] = useState(false);

    return (
        <HStack p={4}>
            <Button
                data-testid="open-modal"
                onClick={() => setOpen(true)}
            >
                Open Modal
            </Button>

            <Modal.Root
                onOpenChange={setOpen}
                open={open}
            >
                <Modal.Overlay />
                <Modal.Content data-testid="modal-content">
                    <Modal.Header>Modal Settings</Modal.Header>
                    <Modal.CloseButton />
                    <Modal.Body gap={4}>
                        <Field.Root w="full">
                            <Field.Label>Modal Select</Field.Label>
                            <Select.Root
                                full
                                items={fontItems}
                            >
                                <Select.Trigger
                                    data-testid="modal-select-trigger"
                                    placeholder="Select font"
                                />
                                <Select.Content />
                            </Select.Root>
                        </Field.Root>

                        <Field.Root w="full">
                            <Field.Label>Modal Autocomplete</Field.Label>
                            <Autocomplete.Root items={cityItems}>
                                <Autocomplete.Input
                                    data-testid="modal-autocomplete-input"
                                    placeholder="Pick city"
                                />
                                <Autocomplete.Content />
                            </Autocomplete.Root>
                        </Field.Root>

                        <Accordion.Root
                            collapsible
                            w="full"
                        >
                            <Accordion.Item value="modal-acc">
                                <Accordion.Trigger data-testid="modal-accordion-trigger">
                                    Modal Accordion
                                </Accordion.Trigger>
                                <Accordion.Content>Modal accordion body</Accordion.Content>
                            </Accordion.Item>
                        </Accordion.Root>
                    </Modal.Body>
                </Modal.Content>
            </Modal.Root>
        </HStack>
    );
}

export function InPopover() {
    return (
        <HStack p={4}>
            <Popover.Root>
                <Popover.Trigger>
                    <Button data-testid="open-popover">Open Popover</Button>
                </Popover.Trigger>
                <Popover.Content data-testid="popover-content">
                    <Popover.Header>Popover Controls</Popover.Header>
                    <Popover.Body gap={3}>
                        <Field.Root w="full">
                            <Field.Label>Popover Select</Field.Label>
                            <Select.Root
                                full
                                items={fontItems}
                            >
                                <Select.Trigger
                                    data-testid="popover-select-trigger"
                                    placeholder="Select font"
                                />
                                <Select.Content />
                            </Select.Root>
                        </Field.Root>

                        <Field.Root w="full">
                            <Field.Label>Popover Autocomplete</Field.Label>
                            <Autocomplete.Root items={cityItems}>
                                <Autocomplete.Input
                                    data-testid="popover-autocomplete-input"
                                    placeholder="Pick city"
                                />
                                <Autocomplete.Content />
                            </Autocomplete.Root>
                        </Field.Root>

                        <Accordion.Root
                            collapsible
                            w="full"
                        >
                            <Accordion.Item value="pop-acc">
                                <Accordion.Trigger data-testid="popover-accordion-trigger">
                                    Popover Accordion
                                </Accordion.Trigger>
                                <Accordion.Content>Popover accordion body</Accordion.Content>
                            </Accordion.Item>
                        </Accordion.Root>
                    </Popover.Body>
                </Popover.Content>
            </Popover.Root>
        </HStack>
    );
}

export function InAccordionAndTabs() {
    return (
        <VStack
            align="start"
            maxW="md"
            p={4}
            w="full"
        >
            <Tabs.Root
                defaultValue="controls"
                w="full"
            >
                <Tabs.List>
                    <Tabs.Tab value="controls">Controls</Tabs.Tab>
                    <Tabs.Tab value="other">Other</Tabs.Tab>
                </Tabs.List>
                <Tabs.Panel value="controls">
                    <Accordion.Root
                        collapsible
                        defaultValue={["outer"]}
                        w="full"
                    >
                        <Accordion.Item value="outer">
                            <Accordion.Trigger data-testid="outer-accordion-trigger">
                                Outer Accordion
                            </Accordion.Trigger>
                            <Accordion.Content>
                                <VStack
                                    align="stretch"
                                    gap={3}
                                >
                                    <Field.Root w="full">
                                        <Field.Label>Accordion Select</Field.Label>
                                        <Select.Root
                                            full
                                            items={fontItems}
                                        >
                                            <Select.Trigger
                                                data-testid="accordion-select-trigger"
                                                placeholder="Select font"
                                            />
                                            <Select.Content />
                                        </Select.Root>
                                    </Field.Root>

                                    <Field.Root w="full">
                                        <Field.Label>Accordion Autocomplete</Field.Label>
                                        <Autocomplete.Root items={cityItems}>
                                            <Autocomplete.Input
                                                data-testid="accordion-autocomplete-input"
                                                placeholder="Pick city"
                                            />
                                            <Autocomplete.Content />
                                        </Autocomplete.Root>
                                    </Field.Root>

                                    <Accordion.Root
                                        collapsible
                                        w="full"
                                    >
                                        <Accordion.Item value="inner">
                                            <Accordion.Trigger data-testid="inner-accordion-trigger">
                                                Inner Accordion
                                            </Accordion.Trigger>
                                            <Accordion.Content>Inner body</Accordion.Content>
                                        </Accordion.Item>
                                    </Accordion.Root>
                                </VStack>
                            </Accordion.Content>
                        </Accordion.Item>
                    </Accordion.Root>
                </Tabs.Panel>
                <Tabs.Panel value="other">Other panel</Tabs.Panel>
            </Tabs.Root>
        </VStack>
    );
}

export function InHoverCard() {
    const [open, setOpen] = useState(false);

    return (
        <HStack p={4}>
            <HoverCard.Root
                onOpenChange={setOpen}
                open={open}
            >
                <HoverCard.Trigger>
                    <Button
                        data-testid="open-hovercard"
                        onClick={() => setOpen((prev) => !prev)}
                    >
                        Hover Card Trigger
                    </Button>
                </HoverCard.Trigger>
                <HoverCard.Content data-testid="hovercard-content">
                    <VStack
                        align="stretch"
                        gap={3}
                        p={2}
                    >
                        <Field.Root w="full">
                            <Field.Label>HoverCard Select</Field.Label>
                            <Select.Root
                                full
                                items={fontItems}
                            >
                                <Select.Trigger
                                    data-testid="hovercard-select-trigger"
                                    placeholder="Select font"
                                />
                                <Select.Content />
                            </Select.Root>
                        </Field.Root>

                        <Field.Root w="full">
                            <Field.Label>HoverCard Autocomplete</Field.Label>
                            <Autocomplete.Root items={cityItems}>
                                <Autocomplete.Input
                                    data-testid="hovercard-autocomplete-input"
                                    placeholder="Pick city"
                                />
                                <Autocomplete.Content />
                            </Autocomplete.Root>
                        </Field.Root>
                    </VStack>
                </HoverCard.Content>
            </HoverCard.Root>
        </HStack>
    );
}
