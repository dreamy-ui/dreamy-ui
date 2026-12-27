import { Box, Button, Flex, JsonTreeView, Text, VStack } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { useState } from "react";

export default {
    title: "JsonTreeView"
} satisfies Meta;

const samplePayload = {
    name: "dreamy-ui",
    version: "3.0.0",
    private: false,
    license: "MIT",
    keywords: ["react", "panda-css", "ui-sdk", "accessible"],
    author: {
        name: "Dreamy Team",
        verified: true,
        links: {
            github: "https://github.com/dreamy-ui",
            docs: "https://dreamy-ui.com"
        }
    },
    deprecated: null,
    stats: {
        downloads: 48210,
        rating: 4.9
    }
};

function createRichPayload() {
    const circular: Record<string, unknown> = { label: "self-referencing node" };
    circular.self = circular;

    return {
        string: "Hello, Dreamy UI!",
        longString:
            "This is a deliberately long string value used to demonstrate truncation in the preview while copying the entire original string to the clipboard.",
        number: 42,
        float: 3.14159,
        bigint: BigInt("9007199254740993"),
        boolean: true,
        empty: null,
        missing: undefined,
        createdAt: new Date("2026-11-10T14:32:00.000Z"),
        pattern: /^dreamy-[a-z]+$/i,
        metadata: new Map<string, unknown>([
            ["region", "eu-central-1"],
            ["tier", "production"]
        ]),
        flags: new Set(["ssr", "motion", "a11y"]),
        circular
    };
}

export function Base() {
    return (
        <Box maxW="xl">
            <JsonTreeView.Root
                aria-label="Package JSON"
                data={samplePayload}
                defaultExpandedDepth={2}
            />
        </Box>
    );
}

export function Variants() {
    return (
        <VStack
            align="stretch"
            gap={4}
            maxW="xl"
        >
            {(["surface", "subtle", "plain"] as const).map((variant) => (
                <Box key={variant}>
                    <Text
                        color="fg.medium"
                        fontSize="xs"
                        fontWeight="semibold"
                        mb={1.5}
                    >
                        {variant}
                    </Text>
                    <JsonTreeView.Root
                        aria-label={`${variant} json`}
                        data={samplePayload}
                        defaultExpandedDepth={1}
                        variant={variant}
                    />
                </Box>
            ))}
        </VStack>
    );
}

export function Sizes() {
    return (
        <VStack
            align="stretch"
            gap={4}
            maxW="xl"
        >
            {(["sm", "md", "lg"] as const).map((size) => (
                <Box key={size}>
                    <Text
                        color="fg.medium"
                        fontSize="xs"
                        fontWeight="semibold"
                        mb={1.5}
                    >
                        {size}
                    </Text>
                    <JsonTreeView.Root
                        aria-label={`${size} json`}
                        data={{ name: "Dreamy", count: 3, tags: ["ui", "a11y"] }}
                        defaultExpandedDepth={1}
                        size={size}
                    />
                </Box>
            ))}
        </VStack>
    );
}

export function RichTypes() {
    const [data] = useState(createRichPayload);
    return (
        <Box maxW="xl">
            <JsonTreeView.Root
                aria-label="Rich runtime types"
                data={data}
                defaultExpandedDepth={2}
                maxStringLength={48}
                showTypes
            />
        </Box>
    );
}

export function NoRootQuotedKeys() {
    return (
        <Box maxW="xl">
            <JsonTreeView.Root
                aria-label="Quoted JSON keys"
                data={samplePayload}
                defaultExpandedDepth={1}
                quotesOnKeys
                showLines
                showRoot={false}
            />
        </Box>
    );
}

export function InteractiveCopyAndController() {
    const [controller] = useState(() => JsonTreeView.createJsonTreeController());
    const [lastCopied, setLastCopied] = useState<string | null>(null);

    return (
        <VStack
            align="stretch"
            gap={3}
            maxW="xl"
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
                {lastCopied ? (
                    <Text
                        color="fg.medium"
                        fontSize="xs"
                    >
                        Copied: {lastCopied}
                    </Text>
                ) : null}
            </Flex>
            <JsonTreeView.Root
                aria-label="Copy path JSON"
                controller={controller}
                copyTarget="path"
                data={samplePayload}
                defaultExpandedDepth={1}
                onCopy={({ text }) => setLastCopied(text)}
                rootName="config"
            />
        </VStack>
    );
}

export function ControlledAndEmpty() {
    const [expanded, setExpanded] = useState<string[]>(["$"]);

    return (
        <VStack
            align="stretch"
            gap={4}
            maxW="xl"
        >
            <Text
                color="fg.medium"
                fontFamily="mono"
                fontSize="xs"
            >
                Expanded: {expanded.join(", ") || "(none)"}
            </Text>
            <JsonTreeView.Root
                aria-label="Controlled expansion JSON"
                data={samplePayload}
                expanded={expanded}
                onExpandedChange={(next) => setExpanded(next)}
            />
            <JsonTreeView.Root
                aria-label="Empty JSON"
                data={{}}
                emptyText="No properties to display"
                showRoot={false}
            />
        </VStack>
    );
}

export function HeaderWithoutLinesOrCopy() {
    return (
        <Box maxW="xl">
            <JsonTreeView.Root
                aria-label="Minimal JSON viewer"
                data={samplePayload}
                defaultExpandedDepth={2}
                header={
                    <Text
                        color="fg.medium"
                        fontSize="xs"
                        fontWeight="semibold"
                        mb={2}
                    >
                        package.json
                    </Text>
                }
                showCopy={false}
                showLines={false}
            />
        </Box>
    );
}
