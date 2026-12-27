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

export function Gap() {
    return (
        <Wrap gap={6} maxW="320px">
            {["One", "Two", "Three", "Four", "Five", "Six"].map((label) => (
                <Badge key={label} scheme="primary" variant="subtle">
                    {label}
                </Badge>
            ))}
        </Wrap>
    );
}

export function Align() {
    return (
        <Wrap align="start" gap={3} maxW="320px">
            <Badge py={3} scheme="primary" variant="subtle">
                Tall item
            </Badge>
            <Badge scheme="primary" variant="subtle">
                Short
            </Badge>
            <Badge py={2} scheme="primary" variant="subtle">
                Medium
            </Badge>
        </Wrap>
    );
}

export function Justify() {
    return (
        <Wrap gap={3} justify="center" maxW="320px">
            {["Alpha", "Beta", "Gamma", "Delta", "Epsilon"].map((label) => (
                <Badge key={label} scheme="primary" variant="subtle">
                    {label}
                </Badge>
            ))}
        </Wrap>
    );
}

export function RowAndColumnGap() {
    return (
        <Wrap columnGap={6} maxW="320px" rowGap={2}>
            {["One", "Two", "Three", "Four", "Five", "Six", "Seven"].map((label) => (
                <Badge key={label} scheme="primary" variant="subtle">
                    {label}
                </Badge>
            ))}
        </Wrap>
    );
}
