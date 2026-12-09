import { Span, Text } from "@/ui";
import type { Meta } from "@storybook/react-vite";

export default {
    title: "Span"
} satisfies Meta;

export function Base() {
    return (
        <Text>
            This sentence contains a{" "}
            <Span color="primary" fontWeight="semibold">
                highlighted span
            </Span>{" "}
            and a{" "}
            <Span color="fg.medium" textDecoration="underline">
                muted underlined span
            </Span>
            .
        </Text>
    );
}
