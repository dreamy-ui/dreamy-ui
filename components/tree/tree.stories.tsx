import { Box, Button, Flex, Tree, VStack } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { useState } from "react";

export default {
    title: "Tree"
} satisfies Meta;

interface FileNode {
    value: string;
    label: string;
    disabled?: boolean;
    children?: FileNode[];
}

const projectFiles: FileNode[] = [
    {
        value: "app",
        label: "app",
        children: [
            { value: "app/layout.tsx", label: "layout.tsx" },
            { value: "app/page.tsx", label: "page.tsx" },
            {
                value: "app/settings",
                label: "settings",
                children: [
                    { value: "app/settings/page.tsx", label: "page.tsx" },
                    { value: "app/settings/security.tsx", label: "security.tsx" }
                ]
            }
        ]
    },
    {
        value: "components",
        label: "components",
        children: [
            { value: "components/button.tsx", label: "button.tsx" },
            { value: "components/tree.tsx", label: "tree.tsx" },
            { value: "components/legacy.tsx", label: "legacy.tsx", disabled: true }
        ]
    },
    { value: "package.json", label: "package.json" },
    { value: "README.md", label: "README.md" }
];

function RenderNodes({ items, checkable = false }: { items: FileNode[]; checkable?: boolean }) {
    return items.map((item) => (
        <Tree.Item
            disabled={item.disabled}
            key={item.value}
            value={item.value}
        >
            <Tree.ItemLabel>
                {item.children ? <Tree.ItemIndicator /> : null}
                {checkable ? <Tree.ItemCheckbox /> : null}
                <span>{item.label}</span>
            </Tree.ItemLabel>
            {item.children ? (
                <Tree.Group>
                    <RenderNodes
                        checkable={checkable}
                        items={item.children}
                    />
                </Tree.Group>
            ) : null}
        </Tree.Item>
    ));
}

export function Base() {
    return (
        <Box maxW="sm">
            <Tree.Root
                aria-label="Project files"
                defaultExpanded={["app"]}
                defaultValue="app/page.tsx"
                items={projectFiles}
            >
                <RenderNodes items={projectFiles} />
            </Tree.Root>
        </Box>
    );
}

export function WithGuideLines() {
    return (
        <Box maxW="sm">
            <Tree.Root
                aria-label="Files with guides"
                defaultExpanded={["app", "app/settings", "components"]}
                items={projectFiles}
                showLines
            >
                <RenderNodes items={projectFiles} />
            </Tree.Root>
        </Box>
    );
}

export function Variants() {
    return (
        <Flex
            flexWrap="wrap"
            gap={8}
        >
            {(["subtle", "solid"] as const).map((variant) => (
                <Box
                    key={variant}
                    w="260px"
                >
                    <Tree.Root
                        aria-label={`${variant} tree`}
                        defaultExpanded={["app"]}
                        defaultValue="app/page.tsx"
                        items={projectFiles}
                        variant={variant}
                    >
                        <RenderNodes items={projectFiles} />
                    </Tree.Root>
                </Box>
            ))}
        </Flex>
    );
}

export function Sizes() {
    return (
        <Flex
            flexWrap="wrap"
            gap={8}
        >
            {(["sm", "md", "lg"] as const).map((size) => (
                <Box
                    key={size}
                    w="260px"
                >
                    <Tree.Root
                        aria-label={`${size} tree`}
                        defaultExpanded={["app"]}
                        defaultValue="app/layout.tsx"
                        items={projectFiles}
                        size={size}
                    >
                        <RenderNodes items={projectFiles} />
                    </Tree.Root>
                </Box>
            ))}
        </Flex>
    );
}

export function MultipleSelection() {
    return (
        <Box maxW="sm">
            <Tree.Root
                aria-label="Multi-select files"
                defaultExpanded={["app", "components"]}
                defaultValue={["app/page.tsx", "components/button.tsx"]}
                expandOnPress={false}
                items={projectFiles}
                mode="multiple"
            >
                <RenderNodes items={projectFiles} />
            </Tree.Root>
        </Box>
    );
}

export function Checkboxes() {
    return (
        <Box maxW="sm">
            <Tree.Root
                aria-label="Checkable stack"
                checkStrategy="trunk"
                checkable
                defaultChecked={["app/layout.tsx", "components/tree.tsx"]}
                defaultExpanded={["app", "components"]}
                items={projectFiles}
                mode="none"
                showLines
            >
                <RenderNodes
                    checkable
                    items={projectFiles}
                />
            </Tree.Root>
        </Box>
    );
}

export function ControlledWithController() {
    const [controller] = useState(() => Tree.createTreeController());
    return (
        <VStack
            align="start"
            gap={3}
            maxW="sm"
        >
            <Flex gap={2}>
                <Button
                    onClick={() => controller.expandAll()}
                    size="xs"
                    variant="outline"
                >
                    Expand all
                </Button>
                <Button
                    onClick={() => controller.collapseAll()}
                    size="xs"
                    variant="outline"
                >
                    Collapse all
                </Button>
                <Button
                    onClick={() => {
                        controller.setValue("app/settings/security.tsx");
                        controller.reveal("app/settings/security.tsx");
                    }}
                    size="xs"
                >
                    Reveal security.tsx
                </Button>
            </Flex>
            <Tree.Root
                aria-label="Controlled project tree"
                controller={controller}
                items={projectFiles}
                showLines
            >
                <RenderNodes items={projectFiles} />
            </Tree.Root>
        </VStack>
    );
}
