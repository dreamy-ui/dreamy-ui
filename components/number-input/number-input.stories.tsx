import { Button, Field, Flex, HStack, NumberInput, Text, VStack } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { useState } from "react";

export default {
    title: "Number Input"
} satisfies Meta;

export function Base() {
    return (
        <NumberInput.Root
            defaultValue={1}
            min={0}
        />
    );
}

export function Variants() {
    return (
        <VStack alignItems="flex-start">
            {(["outline", "filled", "flushed", "filledOutline"] as const).map((variant) => (
                <NumberInput.Root
                    defaultValue={5}
                    key={variant}
                    variant={variant}
                />
            ))}
        </VStack>
    );
}

export function Sizes() {
    return (
        <Flex
            alignItems="flex-start"
            gap={4}
            wrap="wrap"
        >
            {(["sm", "md", "lg", "xl", "2xl"] as const).map((size) => (
                <NumberInput.Root
                    defaultValue={10}
                    key={size}
                    size={size}
                />
            ))}
        </Flex>
    );
}

export function MinMaxStep() {
    return (
        <NumberInput.Root
            defaultValue={1.5}
            largeStep={1}
            max={10}
            min={0}
            smallStep={0.05}
            step={0.25}
        />
    );
}

export function FormattedCurrencyAndPercent() {
    return (
        <VStack alignItems="flex-start">
            <NumberInput.Root
                defaultValue={19.99}
                format={{ style: "currency", currency: "USD" }}
                locale="en-US"
                min={0}
                step={0.5}
            />
            <NumberInput.Root
                defaultValue={0.15}
                format={{ style: "percent" }}
                locale="en-US"
                max={1}
                min={0}
                step={0.01}
            />
            <NumberInput.Root
                defaultValue={1234.5}
                format={{ style: "currency", currency: "EUR" }}
                locale="de-DE"
                min={0}
                step={0.5}
            />
        </VStack>
    );
}

export function WithScrubArea() {
    return (
        <NumberInput.Root
            defaultValue={120}
            min={0}
        >
            <NumberInput.ScrubArea pixelsPerStep={4}>
                <Text fontSize="sm">Width (drag horizontally)</Text>
                <NumberInput.ScrubAreaCursor />
            </NumberInput.ScrubArea>
            <NumberInput.Group>
                <NumberInput.Decrement />
                <NumberInput.Input aria-label="Width" />
                <NumberInput.Increment />
            </NumberInput.Group>
        </NumberInput.Root>
    );
}

export function Controlled() {
    const [value, setValue] = useState<number | null>(4);

    return (
        <VStack alignItems="flex-start">
            <Text>Value: {value ?? "empty"}</Text>
            <HStack gap={2}>
                <Button
                    onClick={() => setValue(4)}
                    size="sm"
                    variant="outline"
                >
                    Reset to 4
                </Button>
                <Button
                    onClick={() => setValue(null)}
                    size="sm"
                    variant="outline"
                >
                    Clear
                </Button>
            </HStack>
            <NumberInput.Root
                max={12}
                min={1}
                onValueChange={(next) => setValue(next)}
                value={value}
            />
        </VStack>
    );
}

export function WithField() {
    return (
        <Field.Root>
            <Field.Label>Quantity</Field.Label>
            <NumberInput.Root
                defaultValue={2}
                max={20}
                min={1}
                wheel
            />
            <Field.Hint>Scroll when focused or use arrow keys to adjust.</Field.Hint>
        </Field.Root>
    );
}

export function Disabled() {
    return (
        <NumberInput.Root
            defaultValue={3}
            disabled
        />
    );
}

export function ReadOnly() {
    return (
        <NumberInput.Root
            defaultValue={5}
            readOnly
        />
    );
}

export function Invalid() {
    return (
        <NumberInput.Root
            defaultValue={0}
            invalid
        />
    );
}

export function Controller() {
    const [controller] = useState(() => NumberInput.createNumberInputController());

    return (
        <VStack
            alignItems="flex-start"
            gap={3}
        >
            <HStack gap={2}>
                <Button
                    onClick={() => controller.increment()}
                    size="xs"
                    variant="outline"
                >
                    Increment
                </Button>
                <Button
                    onClick={() => controller.decrement()}
                    size="xs"
                    variant="outline"
                >
                    Decrement
                </Button>
                <Button
                    onClick={() => controller.setValue(200)}
                    size="xs"
                    variant="outline"
                >
                    Set 200
                </Button>
                <Button
                    onClick={() => controller.focus()}
                    size="xs"
                    variant="outline"
                >
                    Focus
                </Button>
            </HStack>
            <NumberInput.Root
                controller={controller}
                defaultValue={100}
                max={400}
                min={10}
                step={10}
            />
        </VStack>
    );
}
