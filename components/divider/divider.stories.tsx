import { Divider, HStack, Text } from "@/ui";
import type { Meta } from "@storybook/react-vite";

export default {
    title: "Divider"
} satisfies Meta;

export function Base() {
    return <Divider />;
}

export function Orientation() {
    return (
        <>
            <Text semibold>Horizontal</Text>
            <Divider orientation="horizontal" />

            <Text
                mt={4}
                semibold
            >
                Vertical
            </Text>
            <Divider
                h="100px"
                orientation="vertical"
            />
        </>
    );
}

export function ThicknessAndColor() {
    return (
        <>
            <Divider thickness="2px" />
            <Divider
                color="primary"
                mt={4}
                thickness="3px"
            />
        </>
    );
}

export function WithLabel() {
    return (
        <HStack
            align="center"
            w="full"
        >
            <Divider />
            <Text
                color="fg.medium"
                semibold
            >
                OR
            </Text>
            <Divider />
        </HStack>
    );
}
