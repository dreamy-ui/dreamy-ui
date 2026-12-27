"use client";

import { Button, HStack, Icon, Snippet, Text } from "@/ui";
import { useClipboard, useSnippetContext } from "@dreamy-ui/react";
import { usePostHog } from "@posthog/react";
import { useState } from "react";
import { LuCheck, LuCopy, LuSparkles, LuTerminal } from "react-icons/lu";
import { INSTALL_PROMPT } from "~/src/functions/install-prompt";
import { type PM, useGlobalContext } from "../../global/GlobalContext";

const pmPrefixes = {
    npm: "npx @dreamy-ui/cli",
    pnpm: "pnpm dlx @dreamy-ui/cli",
    yarn: "yarn dlx @dreamy-ui/cli",
    bun: "bunx @dreamy-ui/cli"
} as const satisfies Record<PM, string>;

function PackageManagerTabs() {
    const { pm, updatePm } = useGlobalContext();
    const { resetCopied } = useSnippetContext();
    const posthog = usePostHog();

    return (
        <>
            {(Object.keys(pmPrefixes) as PM[]).map((name) => (
                <Button
                    color={pm === name ? "fg" : "fg.medium"}
                    fontWeight={pm === name ? "semibold" : "medium"}
                    key={name}
                    onClick={() => {
                        posthog?.capture("package_manager_selected", { pm: name });
                        updatePm(name);
                        resetCopied();
                    }}
                    px={2}
                    py={1}
                    size={"sm"}
                    variant={"link"}
                >
                    {name}
                </Button>
            ))}
        </>
    );
}

export interface PmCommandSnippetProps {
    commandSuffix?: string;
}

export function PmCommandSnippet({ commandSuffix = "init" }: PmCommandSnippetProps) {
    const { pm } = useGlobalContext();
    const command = `${pmPrefixes[pm]} ${commandSuffix}`;

    return (
        <Snippet.Root w="full">
            <Snippet.Header aria-label="Package manager">
                <PackageManagerTabs />
            </Snippet.Header>
            <Snippet.Body codeString={command}>{command}</Snippet.Body>
        </Snippet.Root>
    );
}

export function LandingSnippet() {
    const [mode, setMode] = useState<"cli" | "prompt">("cli");
    const { pm } = useGlobalContext();
    const command = `${pmPrefixes[pm]} init`;
    const { copied, copy } = useClipboard({ timeout: 2000 });
    const posthog = usePostHog();

    return (
        <Snippet.Root w="full">
            <Snippet.Header
                aria-label={mode === "cli" ? "Package manager" : "AI install prompt"}
                hideCopyButton={mode === "prompt"}
                icon={mode === "prompt" ? LuSparkles : undefined}
            >
                <HStack
                    contentBetween
                    gap={3}
                    w={"full"}
                >
                    {mode === "cli" ? (
                        <PackageManagerTabs />
                    ) : (
                        <Text
                            color={"fg.medium"}
                            fontFamily={"mono"}
                            size={"xs"}
                        >
                            AI Assistant Setup
                        </Text>
                    )}

                    <HStack
                        bg={"alpha.100"}
                        gap={0.5}
                        ml={"auto"}
                        p={0.5}
                        rounded={"l1"}
                    >
                        <Button
                            bg={mode === "cli" ? "alpha.200" : "transparent"}
                            color={mode === "cli" ? "fg" : "fg.medium"}
                            fontFamily={"mono"}
                            fontWeight={mode === "cli" ? "semibold" : "normal"}
                            gap={1}
                            h={6}
                            leftIcon={<Icon render={<LuTerminal />} boxSize={"3"} />}
                            onClick={() => {
                                posthog?.capture("install_snippet_mode_switched", { mode: "cli" });
                                setMode("cli");
                            }}
                            px={2}
                            rounded={"xs"}
                            size={"xs"}
                            variant={"ghost"}
                        >
                            CLI
                        </Button>
                        <Button
                            bg={mode === "prompt" ? "alpha.200" : "transparent"}
                            color={mode === "prompt" ? "fg" : "fg.medium"}
                            fontFamily={"mono"}
                            fontWeight={mode === "prompt" ? "semibold" : "normal"}
                            gap={1}
                            h={6}
                            leftIcon={<Icon render={<LuSparkles />} boxSize={"3"} />}
                            onClick={() => {
                                posthog?.capture("install_snippet_mode_switched", {
                                    mode: "prompt"
                                });
                                setMode("prompt");
                            }}
                            px={2}
                            rounded={"xs"}
                            size={"xs"}
                            variant={"ghost"}
                        >
                            Prompt
                        </Button>
                    </HStack>
                </HStack>
            </Snippet.Header>

            {mode === "cli" ? (
                <Snippet.Body codeString={command}>{command}</Snippet.Body>
            ) : (
                <HStack
                    contentBetween
                    gap={3}
                    px={4}
                    py={2.5}
                    w={"full"}
                >
                    <Text
                        color={"fg.medium"}
                        fontFamily={"mono"}
                        size={"xs"}
                        truncate
                    >
                        Install Dreamy UI via Cursor, Claude Code, or Codex
                    </Text>
                    <Button
                        flexShrink={0}
                        leftIcon={<Icon render={copied ? <LuCheck /> : <LuCopy />} boxSize={"3.5"} />}
                        onClick={() => {
                            posthog?.capture("install_prompt_copied", {
                                location: "landing_hero"
                            });
                            copy(INSTALL_PROMPT);
                        }}
                        size={"xs"}
                        variant={copied ? "outline" : "primary"}
                    >
                        {copied ? "Copied prompt" : "Copy prompt"}
                    </Button>
                </HStack>
            )}
        </Snippet.Root>
    );
}
