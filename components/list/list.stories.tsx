import { List } from "@/ui";
import type { Meta } from "@storybook/react-vite";

export default {
    title: "List"
} satisfies Meta;

export function Base() {
    return (
        <List.Root>
            <List.Item>i5-10400f</List.Item>
            <List.Item>RTX 4060ti</List.Item>
            <List.Item>32GB RAM</List.Item>
        </List.Root>
    );
}

export function OrderedList() {
    return (
        <List.Root ordered>
            <List.Item>i5-10400f</List.Item>
            <List.Item>RTX 4060ti</List.Item>
            <List.Item>32GB RAM</List.Item>
        </List.Root>
    );
}

export function UnorderedList() {
    return (
        <List.Root unordered>
            <List.Item>i5-10400f</List.Item>
            <List.Item>RTX 4060ti</List.Item>
            <List.Item>32GB RAM</List.Item>
        </List.Root>
    );
}

export function NestedList() {
    return (
        <List.Root>
            <List.Item>
                CPU
                <List.Root>
                    <List.Item>i5-10400f</List.Item>
                    <List.Item>Ryzen 5 5600</List.Item>
                </List.Root>
            </List.Item>
            <List.Item>GPU</List.Item>
            <List.Item>Memory</List.Item>
        </List.Root>
    );
}
