import { Button, Icon, IconButton, Snippet, Text, VStack } from "@/ui";
import { useSnippetContext } from "@dreamy-ui/react";
import type { Meta } from "@storybook/react-vite";
import { useState } from "react";
import { LuCheck, LuCopy, LuLink, LuTerminal } from "react-icons/lu";

export default {
    title: "Snippet"
} satisfies Meta;

export function Base() {
    return (
        <Snippet.Root w="full">
            <Snippet.Header />
            <Snippet.Body>bunx @dreamy-ui/cli add --all</Snippet.Body>
        </Snippet.Root>
    );
}

export function HeaderChildren() {
    const [pm, setPm] = useState<"npm" | "pnpm" | "yarn" | "bun">("bun");
    const commands = {
        npm: "npx dreamy init",
        pnpm: "pnpm dlx dreamy init",
        yarn: "yarn dlx dreamy init",
        bun: "bunx dreamy init"
    };

    return (
        <Snippet.Root w="full">
            <Snippet.Header>
                {(["npm", "pnpm", "yarn", "bun"] as const).map((name) => (
                    <Button
                        color={pm === name ? "fg" : "fg.medium"}
                        fontWeight={"medium"}
                        key={name}
                        onClick={() => setPm(name)}
                        px={2}
                        py={1}
                        size={"sm"}
                        variant={"link"}
                    >
                        {name}
                    </Button>
                ))}
            </Snippet.Header>
            <Snippet.Body codeString={commands[pm]}>{commands[pm]}</Snippet.Body>
        </Snippet.Root>
    );
}

export function Sizes() {
    return (
        <VStack w="full">
            <Snippet.Root
                size="sm"
                w="full"
            >
                <Snippet.Header />
                <Snippet.Body>bunx @dreamy-ui/cli add --all</Snippet.Body>
            </Snippet.Root>
            <Snippet.Root
                size="md"
                w="full"
            >
                <Snippet.Header />
                <Snippet.Body>bunx @dreamy-ui/cli add --all</Snippet.Body>
            </Snippet.Root>
            <Snippet.Root
                size="lg"
                w="full"
            >
                <Snippet.Header />
                <Snippet.Body>bunx @dreamy-ui/cli add --all</Snippet.Body>
            </Snippet.Root>
        </VStack>
    );
}

export function HideCopyButton() {
    return (
        <Snippet.Root w="full">
            <Snippet.Header hideCopyButton />
            <Snippet.Body>bunx @dreamy-ui/cli add --all</Snippet.Body>
        </Snippet.Root>
    );
}

export function CustomIcons() {
    return (
        <Snippet.Root w="full">
            <Snippet.Header
                checkIcon={<Icon render={<LuCheck />} />}
                copyIcon={<Icon render={<LuCopy />} />}
                icon={LuLink}
            >
                Install command
            </Snippet.Header>
            <Snippet.Body>bunx @dreamy-ui/cli add snippet</Snippet.Body>
        </Snippet.Root>
    );
}

function CustomCopyAction() {
    const { copy, copied } = useSnippetContext();

    return (
        <IconButton
            aria-label="Copy command"
            icon={<Icon render={copied ? <LuCheck /> : <LuCopy />} />}
            onClick={() => copy()}
            size="sm"
            variant="link"
        />
    );
}

export function CustomCopyButton() {
    return (
        <Snippet.Root w="full">
            <Snippet.Header
                hideCopyButton
                icon={LuTerminal}
            >
                <CustomCopyAction />
            </Snippet.Header>
            <Snippet.Body>bunx @dreamy-ui/cli add --all</Snippet.Body>
        </Snippet.Root>
    );
}

export function DisableCopyAndCallback() {
    const [copiedText, setCopiedText] = useState<string | null>(null);

    return (
        <VStack
            align="stretch"
            gap={4}
            w="full"
        >
            <Snippet.Root
                disableCopy
                w="full"
            >
                <Snippet.Header>Copy disabled</Snippet.Header>
                <Snippet.Body>bunx @dreamy-ui/cli add snippet</Snippet.Body>
            </Snippet.Root>
            <Snippet.Root
                onCopy={(value) => setCopiedText(value)}
                timeout={1500}
                w="full"
            >
                <Snippet.Header>With callback (1.5s timeout)</Snippet.Header>
                <Snippet.Body>bunx @dreamy-ui/cli add snippet</Snippet.Body>
            </Snippet.Root>
            {copiedText ? (
                <Text
                    color="fg.medium"
                    size="sm"
                >
                    Last copied: {copiedText}
                </Text>
            ) : null}
        </VStack>
    );
}
