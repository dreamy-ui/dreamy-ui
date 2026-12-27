import { Button, Group } from "@/ui";
import type { Meta } from "@storybook/react-vite";

export default {
    title: "Group"
} satisfies Meta;

export function Base() {
    return (
        <Group>
            <Button variant="outline">Button 1</Button>
            <Button variant="outline">Button 2</Button>
            <Button variant="outline">Button 3</Button>
        </Group>
    );
}

export function Attached() {
    return (
        <Group attached>
            <Button variant="outline">Button 1</Button>
            <Button variant="outline">Button 2</Button>
            <Button variant="outline">Button 3</Button>
        </Group>
    );
}

export function Orientation() {
    return (
        <Group orientation="vertical">
            <Button variant="outline">Button 1</Button>
            <Button variant="outline">Button 2</Button>
            <Button variant="outline">Button 3</Button>
        </Group>
    );
}

export function Grow() {
    return (
        <Group
            full
            grow
        >
            <Button variant="outline">Button 1</Button>
            <Button variant="outline">Button 2</Button>
            <Button variant="outline">Button 3</Button>
        </Group>
    );
}

export function AttachedVertical() {
    return (
        <Group
            attached
            orientation="vertical"
        >
            <Button variant="outline">Top</Button>
            <Button variant="outline">Middle</Button>
            <Button variant="outline">Bottom</Button>
        </Group>
    );
}

export function Stacking() {
    return (
        <Group
            attached
            stacking="first-on-top"
        >
            <Button variant="outline">First</Button>
            <Button variant="outline">Second</Button>
            <Button variant="outline">Third</Button>
        </Group>
    );
}

export function SkipChildren() {
    return (
        <Group
            attached
            skip={(child) => child.type === "span"}
        >
            <Button variant="outline">One</Button>
            <span style={{ paddingInline: 8 }}>Skipped</span>
            <Button variant="outline">Two</Button>
        </Group>
    );
}
