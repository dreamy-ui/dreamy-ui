import { HStack, Icon } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { FiCoffee } from "react-icons/fi";

export default {
    title: "Icon"
} satisfies Meta;

export function Base() {
    return <Icon render={<FiCoffee />} />;
}

export function Sizes() {
    return (
        <HStack gap={4}>
            {(["xs", "sm", "md", "lg", "xl", "2xl"] as const).map((size) => (
                <Icon
                    key={size}
                    render={<FiCoffee />}
                    size={size}
                />
            ))}
        </HStack>
    );
}

export function Color() {
    return (
        <Icon
            color="fg.medium"
            render={<FiCoffee />}
        />
    );
}

export function Polymorphism() {
    return (
        <>
            <Icon asChild>
                <FiCoffee />
            </Icon>
            <Icon render={<FiCoffee />} />
        </>
    );
}
