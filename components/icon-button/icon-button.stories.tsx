import { Flex, IconButton } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { LuHeart, LuPlus, LuSettings, LuTrash } from "react-icons/lu";

export default {
    title: "IconButton"
} satisfies Meta;

export function Base() {
    return (
        <Flex
            gap={3}
            wrapped
        >
            <IconButton
                aria-label="Settings"
                icon={<LuSettings />}
            />
            <IconButton
                aria-label="Add"
                icon={<LuPlus />}
                variant="primary"
            />
            <IconButton
                aria-label="Like"
                icon={<LuHeart />}
                scheme="error"
                variant="solid"
            />
            <IconButton
                aria-label="Delete"
                icon={<LuTrash />}
                scheme="error"
                variant="outline"
            />
        </Flex>
    );
}

export function Variants() {
    return (
        <Flex
            gap={2}
            wrapped
        >
            {(
                [
                    "primary",
                    "secondary",
                    "danger",
                    "dangerSubtle",
                    "solid",
                    "outline",
                    "filledOutline",
                    "ghost"
                ] as const
            ).map((variant) => (
                <IconButton
                    aria-label={`${variant} action`}
                    icon={<LuSettings />}
                    key={variant}
                    variant={variant}
                />
            ))}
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
                <IconButton
                    aria-label={`Settings ${size}`}
                    icon={<LuSettings />}
                    key={size}
                    size={size}
                />
            ))}
        </Flex>
    );
}

export function Schemes() {
    return (
        <Flex
            gap={2}
            wrapped
        >
            {(["primary", "secondary", "success", "warning", "error", "info"] as const).map(
                (scheme) => (
                    <IconButton
                        aria-label={`${scheme} action`}
                        icon={<LuHeart />}
                        key={scheme}
                        scheme={scheme}
                        variant="outline"
                    />
                )
            )}
        </Flex>
    );
}

export function States() {
    return (
        <Flex
            gap={2}
            wrapped
        >
            <IconButton
                aria-label="Disabled"
                disabled
                icon={<LuSettings />}
            />
            <IconButton
                aria-label="Focusable disabled"
                disabled
                focusableWhenDisabled
                icon={<LuSettings />}
                variant="outline"
            />
            <IconButton
                aria-label="Loading"
                icon={<LuSettings />}
                isLoading
                variant="primary"
            />
            <IconButton
                aria-label="Success"
                icon={<LuPlus />}
                isSuccess
                variant="outline"
            />
            <IconButton
                aria-label="Error"
                icon={<LuTrash />}
                isError
                variant="outline"
            />
        </Flex>
    );
}

export function WithChildren() {
    return (
        <IconButton
            aria-label="Add item"
            variant="primary"
        >
            <LuPlus />
        </IconButton>
    );
}
