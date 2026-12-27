import { Divider, HStack, Stack, Text, VStack } from "@/ui";
import type { Meta } from "@storybook/react-vite";

export default {
    title: "Stack"
} satisfies Meta;

export function Base() {
    return (
        <Stack>
            <Text>First</Text>
            <Text>Second</Text>
            <Text>Third</Text>
        </Stack>
    );
}

export function VStack_() {
    return (
        <VStack>
            <Text>First</Text>
            <Text>Second</Text>
            <Text>Third</Text>
        </VStack>
    );
}

export function HStack_() {
    return (
        <HStack>
            <Text>First</Text>
            <Text>Second</Text>
            <Text>Third</Text>
        </HStack>
    );
}

export function Direction() {
    return (
        <Stack
            align="center"
            direction="horizontal"
            gap={4}
            justify="space-between"
            w="full"
        >
            <Text>Left</Text>
            <Text>Center</Text>
            <Text>Right</Text>
        </Stack>
    );
}

export function Separator() {
    return (
        <Stack
            direction="horizontal"
            separator={
                <Divider
                    h={5}
                    orientation="vertical"
                />
            }
        >
            <Text>First</Text>
            <Text>Second</Text>
            <Text>Third</Text>
        </Stack>
    );
}
