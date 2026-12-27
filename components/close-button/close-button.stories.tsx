import { CloseButton, Flex } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { LuCircleX } from "react-icons/lu";

export default {
    title: "Close Button"
} satisfies Meta;

export function Base() {
    return (
        <CloseButton
            aria-label="Close Modal"
            w="fit-content"
        />
    );
}

export function Variants() {
    return (
        <Flex
            gap={2}
            wrapped
        >
            <CloseButton
                aria-label="Close ghost"
                variant="ghost"
            />
            <CloseButton
                aria-label="Close solid"
                variant="solid"
            />
            <CloseButton
                aria-label="Close outline"
                variant="outline"
            />
            <CloseButton
                aria-label="Close filled outline"
                variant="filledOutline"
            />
            <CloseButton
                aria-label="Close danger subtle"
                variant="dangerSubtle"
            />
        </Flex>
    );
}

export function Sizes() {
    return (
        <Flex
            align="center"
            gap={2}
            wrapped
        >
            {(["xs", "sm", "md", "lg", "xl", "2xl"] as const).map((size) => (
                <CloseButton
                    aria-label={`Close ${size}`}
                    key={size}
                    size={size}
                />
            ))}
        </Flex>
    );
}

export function States() {
    return (
        <Flex
            gap={2}
            wrapped
        >
            <CloseButton
                aria-label="Close disabled"
                disabled
            />
            <CloseButton
                aria-label="Close loading"
                isLoading
            />
            <CloseButton
                aria-label="Close custom icon"
                icon={<LuCircleX />}
            />
        </Flex>
    );
}
