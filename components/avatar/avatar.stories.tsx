import { Avatar, AvatarFallback, AvatarGroup, AvatarImage, Flex, HStack, Text } from "@/ui";
import type { Meta } from "@storybook/react-vite";

export default {
    title: "Avatar"
} satisfies Meta;

export function Base() {
    return (
        <Avatar
            name="Girlfriend"
            src="/olcia.webp"
        />
    );
}

export function Sizes() {
    return (
        <HStack>
            <Avatar
                name="Girlfriend"
                size="sm"
                src="/olcia.webp"
            />
            <Avatar
                name="Girlfriend"
                size="md"
                src="/olcia.webp"
            />
            <Avatar
                name="Girlfriend"
                size="lg"
                src="/olcia.webp"
            />
        </HStack>
    );
}

export function AvatarGroup_() {
    return (
        <AvatarGroup maxAvatars={4}>
            <Avatar name="Dream" />
            <Avatar name="Dream" />
            <Avatar name="Dream" />
            <Avatar name="Dream" />
            <Avatar name="Dream" />
            <Avatar name="Dream" />
            <Avatar name="Dream" />
            <Avatar name="Dream" />
        </AvatarGroup>
    );
}

export function Persona() {
    return (
        <HStack>
            <Avatar
                name="Alexandra"
                size="md"
                src="/olcia.webp"
            />
            <Flex col>
                <Text
                    fontWeight="medium"
                    size="sm"
                >
                    Alexandra
                </Text>
                <Text
                    color="fg.medium"
                    size="sm"
                >
                    Dream
                </Text>
            </Flex>
        </HStack>
    );
}

export function CompoundAndDelay() {
    return (
        <HStack gap={4}>
            <Avatar>
                <AvatarImage
                    alt="Alexandra"
                    src="/olcia.webp"
                />
                <AvatarFallback delay={600}>
                    {(state) => (state.loadingStatus === "error" ? "?" : "AL")}
                </AvatarFallback>
            </Avatar>
            <Avatar
                render={<button type="button" aria-label="Open profile" />}
                size="md"
            >
                <AvatarImage
                    alt=""
                    src="/broken-avatar.png"
                />
                <AvatarFallback aria-hidden>
                    {(state) => (state.loadingStatus === "error" ? "?" : "AL")}
                </AvatarFallback>
            </Avatar>
        </HStack>
    );
}

export function Variants() {
    return (
        <HStack gap={3}>
            <Avatar
                name="Alexandra"
                variant="filled"
            />
            <Avatar
                name="Alexandra"
                variant="subtle"
            />
            <Avatar
                name="Alexandra"
                variant="outline"
            />
        </HStack>
    );
}

export function Schemes() {
    return (
        <HStack
            gap={3}
            wrap="wrap"
        >
            {(["primary", "secondary", "success", "warning", "error", "info", "none"] as const).map(
                (scheme) => (
                    <Avatar
                        key={scheme}
                        name={scheme}
                        scheme={scheme}
                    />
                )
            )}
        </HStack>
    );
}

export function ShowBorder() {
    return (
        <HStack gap={3}>
            <Avatar
                name="Alexandra"
                showBorder
                src="/olcia.webp"
            />
            <Avatar
                borderColor="primary"
                name="Alexandra"
                showBorder
                src="/olcia.webp"
            />
        </HStack>
    );
}
