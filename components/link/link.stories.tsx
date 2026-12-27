import { HStack, Link } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import type { ComponentProps } from "react";

export default {
    title: "Link"
} satisfies Meta;

export function Base() {
    return <Link href="/">Home</Link>;
}

export function ExternalLink() {
    return (
        <Link
            href="https://www.google.com"
            isExternal
        >
            Google
        </Link>
    );
}

export function Sizes() {
    return (
        <HStack
            gap={4}
            wrap="wrap"
        >
            {(["xs", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl", "5xl", "6xl", "7xl"] as const).map(
                (size) => (
                    <Link
                        href={`#${size}`}
                        key={size}
                        size={size}
                    >
                        {size}
                    </Link>
                )
            )}
        </HStack>
    );
}

export function Unstyled() {
    return (
        <Link
            href="/docs"
            unstyled
        >
            Unstyled link
        </Link>
    );
}

function RouterLink({ to, ...props }: Omit<ComponentProps<"a">, "href"> & { to: string }) {
    return (
        <a
            data-router-link="true"
            href={to}
            {...props}
        />
    );
}

export function CustomRender() {
    return (
        <HStack gap={4}>
            <Link render={<RouterLink to="/docs" />}>Element render</Link>
            <Link render={(props) => <RouterLink {...props} to="/components" />}>
                Function render
            </Link>
        </HStack>
    );
}
