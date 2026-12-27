import { Button, Flex, HStack, Skeleton, SkeletonText, Text, VStack } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { useState } from "react";

export default {
    title: "Skeleton"
} satisfies Meta;

export function Base() {
    return (
        <VStack
            gap={4}
            maxW="300px"
            w="full"
        >
            <HStack full>
                <Skeleton
                    boxSize="10"
                    rounded="full"
                />
                <SkeletonText lines={2} />
            </HStack>
            <Skeleton
                full
                h="150px"
            />
        </VStack>
    );
}

export function Variants() {
    return (
        <Flex
            gap={6}
            wrapped
        >
            <Flex
                col
                gap={4}
                w="300px"
            >
                <Text>Pulse</Text>
                <Flex
                    col
                    gap={4}
                >
                    <HStack full>
                        <Skeleton
                            boxSize="10"
                            rounded="full"
                            variant="pulse"
                        />
                        <SkeletonText
                            lines={2}
                            variant="pulse"
                        />
                    </HStack>
                    <Skeleton
                        full
                        h="150px"
                        variant="pulse"
                    />
                </Flex>
            </Flex>

            <Flex
                col
                gap={4}
                w="300px"
            >
                <Text>Shine</Text>
                <Flex
                    col
                    gap={4}
                >
                    <HStack full>
                        <Skeleton
                            boxSize="10"
                            rounded="full"
                            variant="shine"
                        />
                        <SkeletonText
                            lines={2}
                            variant="shine"
                        />
                    </HStack>
                    <Skeleton
                        full
                        h="150px"
                        variant="shine"
                    />
                </Flex>
            </Flex>

            <Flex
                col
                gap={4}
                w="300px"
            >
                <Text>None</Text>
                <Flex
                    col
                    gap={4}
                >
                    <HStack full>
                        <Skeleton
                            boxSize="10"
                            rounded="full"
                            variant="none"
                        />
                        <SkeletonText
                            lines={2}
                            variant="none"
                        />
                    </HStack>
                    <Skeleton
                        full
                        h="150px"
                        variant="none"
                    />
                </Flex>
            </Flex>
        </Flex>
    );
}

export function IsLoaded() {
    const [isLoaded, setIsLoaded] = useState(false);

    return (
        <VStack
            align="start"
            gap={4}
            maxW="300px"
            w="full"
        >
            <Button
                onClick={() => setIsLoaded((prev) => !prev)}
                size="sm"
            >
                {isLoaded ? "Show Skeleton" : "Show Content"}
            </Button>
            <Skeleton
                full
                isLoaded={isLoaded}
                rounded="md"
            >
                <Text>Content finished loading.</Text>
            </Skeleton>
        </VStack>
    );
}

export function CustomDuration() {
    return (
        <VStack
            gap={4}
            maxW="300px"
            w="full"
        >
            <Skeleton
                full
                h="8"
                style={{ "--duration": "0.8s" } as React.CSSProperties}
                variant="pulse"
            />
            <Skeleton
                full
                h="8"
                style={{ "--duration": "2s" } as React.CSSProperties}
                variant="shine"
            />
        </VStack>
    );
}
