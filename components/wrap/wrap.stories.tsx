import { Badge, Wrap } from "@/ui";
import type { Meta } from "@storybook/react-vite";

export default {
    title: "Wrap"
} satisfies Meta;

export function Base() {
    return (
        <Wrap gap={2} maxW="300px">
            {["React", "Panda CSS", "TypeScript", "Motion", "UI SDK", "Dreamy UI", "Bun"].map(
                (label) => (
                    <Badge key={label} scheme="primary" variant="subtle">
                        {label}
                    </Badge>
                )
            )}
        </Wrap>
    );
}
