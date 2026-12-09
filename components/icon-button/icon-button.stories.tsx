import { Flex, IconButton } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { LuHeart, LuPlus, LuSettings, LuTrash } from "react-icons/lu";

export default {
    title: "IconButton"
} satisfies Meta;

export function Base() {
    return (
        <Flex gap={3} wrapped>
            <IconButton aria-label="Settings" icon={<LuSettings />} />
            <IconButton aria-label="Add" icon={<LuPlus />} variant="primary" />
            <IconButton aria-label="Like" icon={<LuHeart />} scheme="error" variant="solid" />
            <IconButton aria-label="Delete" icon={<LuTrash />} scheme="error" variant="outline" />
        </Flex>
    );
}
