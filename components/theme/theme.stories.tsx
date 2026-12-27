import { Card, DarkTheme, Flex, Heading, LightTheme, Text } from "@/ui";
import type { Meta } from "@storybook/react-vite";

export default {
    title: "Theme"
} satisfies Meta;

export function Base() {
    return (
        <Flex gap={4} wrapped>
            <LightTheme p={4} rounded="l2">
                <Card.Root w="240px">
                    <Card.Header>
                        <Heading size="md">Light Theme</Heading>
                    </Card.Header>
                    <Card.Body>
                        <Text color="fg.medium">Always rendered with light semantic tokens.</Text>
                    </Card.Body>
                </Card.Root>
            </LightTheme>
            <DarkTheme p={4} rounded="l2">
                <Card.Root w="240px">
                    <Card.Header>
                        <Heading size="md">Dark Theme</Heading>
                    </Card.Header>
                    <Card.Body>
                        <Text color="fg.medium">Always rendered with dark semantic tokens.</Text>
                    </Card.Body>
                </Card.Root>
            </DarkTheme>
        </Flex>
    );
}

export function NestedThemes() {
    return (
        <DarkTheme
            p={6}
            rounded="l2"
        >
            <Text mb={4}>Outer dark theme</Text>
            <LightTheme
                p={4}
                rounded="l2"
            >
                <Card.Root w="240px">
                    <Card.Body>
                        <Text>Nested light theme</Text>
                    </Card.Body>
                </Card.Root>
            </LightTheme>
        </DarkTheme>
    );
}
