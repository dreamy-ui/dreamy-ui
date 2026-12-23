"use client";

import { Button, Flex, Text, Tree, VStack } from "@/ui";
import { useState } from "react";

interface NodeData {
    value: string;
    label: string;
    children?: NodeData[];
}

const files: NodeData[] = [
    {
        value: "src",
        label: "src",
        children: [
            { value: "src/index.ts", label: "index.ts" },
            {
                value: "src/components",
                label: "components",
                children: [
                    { value: "src/components/button.tsx", label: "button.tsx" },
                    { value: "src/components/tree.tsx", label: "tree.tsx" }
                ]
            }
        ]
    },
    { value: "package.json", label: "package.json" },
    { value: "README.md", label: "README.md" }
];

function RenderTreeNodes({
    items,
    checkable = false
}: {
    items: NodeData[];
    checkable?: boolean;
}) {
    return items.map((item) => (
        <Tree.Item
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
                    <RenderTreeNodes
                        checkable={checkable}
                        items={item.children}
                    />
                </Tree.Group>
            ) : null}
        </Tree.Item>
    ));
}

export function BasicTreeDemo() {
    return (
        <Tree.Root
            aria-label="Project files"
            defaultExpanded={["src"]}
            defaultValue="src/index.ts"
            items={files}
            showLines
        >
            <RenderTreeNodes items={files} />
        </Tree.Root>
    );
}

export function CheckableTreeDemo() {
    const [checked, setChecked] = useState<string[]>(["src/components/tree.tsx"]);

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <Tree.Root
                aria-label="Files checklist"
                checkStrategy="trunk"
                checkable
                checked={checked}
                defaultExpanded={["src", "src/components"]}
                items={files}
                mode="none"
                onCheckedChange={(next) => setChecked(next)}
                showLines
            >
                <RenderTreeNodes
                    checkable
                    items={files}
                />
            </Tree.Root>
            <Text
                color="fg.medium"
                fontSize="xs"
            >
                Checked: {checked.length > 0 ? checked.join(", ") : "none"}
            </Text>
        </VStack>
    );
}

export function ControlledTreeDemo() {
    const [controller] = useState(() => Tree.createTreeController());

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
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
                        controller.setValue("src/components/button.tsx");
                        controller.reveal("src/components/button.tsx");
                    }}
                    size="xs"
                >
                    Reveal button.tsx
                </Button>
            </Flex>
            <Tree.Root
                aria-label="Controller demo"
                controller={controller}
                items={files}
                showLines
            >
                <RenderTreeNodes items={files} />
            </Tree.Root>
        </VStack>
    );
}
