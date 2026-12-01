import { Button, Field, HStack, Icon, Input, VStack, createInputController } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { useState } from "react";
import { BiSearch } from "react-icons/bi";
import { LuX } from "react-icons/lu";

export default {
    title: "Input"
} satisfies Meta;

export function Base() {
    return <Input placeholder="Enter your username" />;
}

export function Sizes() {
    return (
        <VStack w="full">
            <Input
                placeholder="Enter your username"
                size="sm"
            />
            <Input
                placeholder="Enter your username"
                size="md"
            />
            <Input
                placeholder="Enter your username"
                size="lg"
            />
            <Input
                placeholder="Enter your username"
                size="xl"
            />
            <Input
                placeholder="Enter your username"
                size="2xl"
            />
        </VStack>
    );
}

export function Variants() {
    return (
        <VStack w="full">
            <Input
                placeholder="Enter your username"
                variant="outline"
            />
            <Input
                placeholder="Enter your username"
                variant="filled"
            />
            <Input
                placeholder="Enter your username"
                variant="flushed"
            />
            <Input
                placeholder="Enter your username"
                variant="filledOutline"
            />
        </VStack>
    );
}

export function Invalid() {
    return (
        <VStack w="full">
            <Input
                aria-invalid
                placeholder="Enter your username"
                variant="outline"
            />
            <Input
                aria-invalid
                placeholder="Enter your username"
                variant="filled"
            />
            <Input
                aria-invalid
                placeholder="Enter your username"
                variant="flushed"
            />
            <Input
                aria-invalid
                placeholder="Enter your username"
                variant="filledOutline"
            />
        </VStack>
    );
}

export function InputGroup_() {
    return (
        <>
            <Input.Group>
                <Input.StartAddon>
                    <Icon
                        as={<BiSearch />}
                        boxSize="5"
                        color="fg.medium"
                    />
                </Input.StartAddon>
                <Input
                    ps="10"
                    placeholder="Search for..."
                />
            </Input.Group>

            <Input.Group>
                <Input.Prefix>$</Input.Prefix>
                <Input placeholder="Product Price" />
            </Input.Group>

            <Input.Group>
                <Input.Prefix>https://</Input.Prefix>
                <Input placeholder="Domain" />
                <Input.Suffix>.com</Input.Suffix>
            </Input.Group>
        </>
    );
}

export function UsageWithField() {
    return (
        <Field.Root>
            <Field.Label>Username</Field.Label>
            <Input placeholder="Enter your username" />
            <Field.Hint>Username should not contain special characters.</Field.Hint>
        </Field.Root>
    );
}

export function ClearableGroup() {
    return (
        <Input.Group>
            <Input.Prefix>https://</Input.Prefix>
            <Input
                defaultValue="dreamy-ui.com"
                placeholder="example.com"
            />
            <Input.Clear aria-label="Clear website">
                <LuX aria-hidden="true" />
            </Input.Clear>
        </Input.Group>
    );
}

export function Controller() {
    const [controller] = useState(() => createInputController());

    return (
        <VStack
            align="start"
            gap={3}
            w="sm"
        >
            <HStack gap={2}>
                <Button
                    onClick={() => controller.setValue("On my way!")}
                    size="xs"
                    variant="outline"
                >
                    Quick Reply
                </Button>
                <Button
                    onClick={() => controller.clear()}
                    size="xs"
                    variant="outline"
                >
                    Clear
                </Button>
                <Button
                    onClick={() => controller.focus()}
                    size="xs"
                    variant="outline"
                >
                    Focus
                </Button>
            </HStack>
            <Input
                aria-label="Message"
                controller={controller}
                placeholder="Type a message..."
            />
        </VStack>
    );
}
