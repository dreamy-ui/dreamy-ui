"use client";

import { Button, Flex, JsonTreeView, Text, VStack } from "@/ui";
import { useState } from "react";

const configSample = {
    name: "dreamy-ui",
    version: "3.0.0",
    private: false,
    tags: ["react", "panda-css", "ui-sdk"],
    theme: {
        colorMode: "system",
        accent: "primary",
        radius: "md"
    },
    deprecated: null
};

export function BasicJsonTreeDemo() {
    return (
        <JsonTreeView.Root
            aria-label="Configuration JSON"
            data={configSample}
            defaultExpandedDepth={2}
        />
    );
}

export function RichTypesJsonTreeDemo() {
    const [data] = useState(() => {
        const circular: Record<string, unknown> = { label: "cycle" };
        circular.self = circular;
        return {
            message: "Inspect any runtime JavaScript value safely.",
            count: 42,
            big: BigInt("9007199254740993"),
            enabled: true,
            empty: null,
            unset: undefined,
            createdAt: new Date("2026-11-10T14:32:00.000Z"),
            pattern: /dreamy-\d+/i,
            headers: new Map([["x-env", "production"]]),
            roles: new Set(["admin", "editor"]),
            circular
        };
    });

    return (
        <JsonTreeView.Root
            aria-label="Rich JSON types"
            data={data}
            defaultExpandedDepth={2}
            maxStringLength={36}
            showTypes
        />
    );
}

export function ControlledJsonTreeDemo() {
    const [controller] = useState(() => JsonTreeView.createJsonTreeController());
    const [copied, setCopied] = useState<string | null>(null);

    return (
        <VStack
            align="stretch"
            gap={3}
            w="full"
        >
            <Flex
                align="center"
                gap={2}
            >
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
                {copied ? (
                    <Text
                        color="fg.medium"
                        fontSize="xs"
                    >
                        Last copied: {copied}
                    </Text>
                ) : null}
            </Flex>
            <JsonTreeView.Root
                aria-label="Interactive JSON tree"
                controller={controller}
                copyTarget="path"
                data={configSample}
                defaultExpandedDepth={1}
                onCopy={({ text }) => setCopied(text)}
                rootName="config"
            />
        </VStack>
    );
}
