"use client";

import { Box, Button, Flex, HStack, Icon, Snippet, Text } from "@/ui";
import { useClipboard, useReducedMotion, useSnippetContext } from "@dreamy-ui/react";
import { usePostHog } from "@posthog/react";
import { m } from "motion/react";
import { useState } from "react";
import { LuCheck, LuCopy, LuSparkles, LuTerminal } from "react-icons/lu";
import { dreamy } from "styled-system/jsx";
import { INSTALL_PROMPT } from "~/src/functions/install-prompt";
import { type PM, useGlobalContext } from "../../global/GlobalContext";

const pmPrefixes = {
    npm: "npx @dreamy-ui/cli",
    pnpm: "pnpm dlx @dreamy-ui/cli",
    yarn: "yarn dlx @dreamy-ui/cli",
    bun: "bunx @dreamy-ui/cli"
} as const satisfies Record<PM, string>;

type InstallMode = "cli" | "prompt";

const MODE_OPTIONS = [
    { id: "cli" as const, label: "CLI", icon: LuTerminal },
    { id: "prompt" as const, label: "Prompt", icon: LuSparkles }
];

const SWITCHER_SPRING = {
    type: "spring" as const,
    stiffness: 520,
    damping: 38,
    mass: 0.7
};

const MotionSpan = m.create(dreamy.span);

function PackageManagerTabs() {
    const { pm, updatePm } = useGlobalContext();
    const { resetCopied } = useSnippetContext();
    const posthog = usePostHog();

    return (
        <HStack gap={{ base: 0.5, sm: 1 }}>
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
                    px={{ base: 1.5, sm: 2 }}
                    py={1}
                    size={"sm"}
                    variant={"link"}
                >
                    {name}
                </Button>
            ))}
        </HStack>
    );
}

interface InstallModeSwitcherProps {
    mode: InstallMode;
    onModeChange: (mode: InstallMode) => void;
    /** Unique per responsive slot so Framer Motion never animates from a hidden duplicate. */
    layoutId: string;
    /** `page` adapts to light/dark canvas (mobile); `dark` sits inside the dark snippet header (desktop). */
    tone: "page" | "dark";
}

function InstallModeSwitcher({ mode, onModeChange, layoutId, tone }: InstallModeSwitcherProps) {
    const reduceMotion = useReducedMotion();
    const isDarkSlot = tone === "dark";
    const isPrompt = mode === "prompt";

    return (
        <HStack
            aria-label="Install mode"
            bg={isDarkSlot ? "black/40" : { _light: "bg.muted", _dark: "alpha.50" }}
            border={"1px solid"}
            borderColor={isDarkSlot ? "transparent" : "border"}
            gap={0.5}
            isolation={"isolate"}
            p={isDarkSlot ? "3px" : 1}
            pos={"relative"}
            role="group"
            rounded={"full"}
            style={
                isDarkSlot
                    ? {
                          borderColor: "rgba(255,255,255,0.1)",
                          boxShadow: "inset 0 1px 2px rgba(0,0,0,0.4)"
                      }
                    : {
                          boxShadow: "inset 0 1px 2px rgba(0,0,0,0.04)"
                      }
            }
        >
            {MODE_OPTIONS.map((option) => {
                const isActive = mode === option.id;
                const OptionIcon = option.icon;

                return (
                    <dreamy.button
                        _focusVisible={{
                            boxShadow: "0 0 0 2px var(--colors-primary)",
                            outline: "none"
                        }}
                        _hover={{
                            color: isActive ? "fg.max" : "fg"
                        }}
                        alignItems={"center"}
                        aria-pressed={isActive}
                        bg={"transparent"}
                        border={"none"}
                        color={isActive ? "fg.max" : "fg.medium"}
                        cursor={"pointer"}
                        display={"inline-flex"}
                        fontSize={isDarkSlot ? "xs" : "sm"}
                        fontWeight={isActive ? "medium" : "normal"}
                        gap={1.5}
                        h={isDarkSlot ? 6 : 7}
                        justifyContent={"center"}
                        key={option.id}
                        letterSpacing={"-0.01em"}
                        lineHeight={"1"}
                        onClick={() => onModeChange(option.id)}
                        pos={"relative"}
                        px={isDarkSlot ? 2.5 : 3.5}
                        rounded={"full"}
                        transition={"color 0.18s ease"}
                        type="button"
                        userSelect={"none"}
                        whiteSpace={"nowrap"}
                    >
                        {isActive && (
                            <MotionSpan
                                bg={
                                    isDarkSlot
                                        ? undefined
                                        : isPrompt
                                          ? {
                                                _light: "primary/10",
                                                _dark: "primary/18"
                                            }
                                          : {
                                                _light: "bg.surface",
                                                _dark: "alpha.200"
                                            }
                                }
                                border={"1px solid"}
                                borderColor={
                                    isDarkSlot
                                        ? "transparent"
                                        : isPrompt
                                          ? "primary/30"
                                          : {
                                                _light: "border",
                                                _dark: "alpha.200"
                                            }
                                }
                                boxShadow={isDarkSlot ? undefined : "xs"}
                                inset={0}
                                layoutId={layoutId}
                                pointerEvents={"none"}
                                pos={"absolute"}
                                rounded={"full"}
                                style={
                                    isDarkSlot
                                        ? isPrompt
                                            ? {
                                                  background:
                                                      "linear-gradient(180deg, color-mix(in srgb, var(--colors-primary) 22%, rgba(255,255,255,0.06)) 0%, color-mix(in srgb, var(--colors-primary) 13%, rgba(255,255,255,0.02)) 100%)",
                                                  borderColor:
                                                      "color-mix(in srgb, var(--colors-primary) 42%, rgba(255,255,255,0.12))",
                                                  boxShadow:
                                                      "inset 0 1px 0 rgba(255,255,255,0.16), 0 1px 8px color-mix(in srgb, var(--colors-primary) 22%, transparent)"
                                              }
                                            : {
                                                  background:
                                                      "linear-gradient(180deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.08) 100%)",
                                                  borderColor: "rgba(255,255,255,0.14)",
                                                  boxShadow:
                                                      "inset 0 1px 0 rgba(255,255,255,0.18), 0 1px 3px rgba(0,0,0,0.4)"
                                              }
                                        : undefined
                                }
                                transition={reduceMotion ? { duration: 0 } : SWITCHER_SPRING}
                                zIndex={0}
                            />
                        )}
                        <Icon
                            boxSize={isDarkSlot ? "3" : "3.5"}
                            color={
                                isActive && option.id === "prompt"
                                    ? "primary"
                                    : isActive
                                      ? "fg.max"
                                      : "fg.medium"
                            }
                            pos={"relative"}
                            render={<OptionIcon />}
                            transition={"color 0.18s ease"}
                            zIndex={1}
                        />
                        <Box
                            as="span"
                            pos={"relative"}
                            zIndex={1}
                        >
                            {option.label}
                        </Box>
                    </dreamy.button>
                );
            })}
        </HStack>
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

function CliCopyButton({ command }: { command: string }) {
    const { copied, copy } = useSnippetContext();
    const posthog = usePostHog();

    return (
        <Button
            h={8}
            leftIcon={
                <Icon
                    boxSize={"3.5"}
                    render={copied ? <LuCheck /> : <LuCopy />}
                />
            }
            onClick={() => {
                posthog?.capture("install_command_copied", {
                    location: "landing_hero"
                });
                copy(command);
            }}
            size={"xs"}
            variant={copied ? "outline" : "primary"}
            w={"full"}
        >
            {copied ? "Copied command" : "Copy command"}
        </Button>
    );
}

export function LandingSnippet() {
    const [mode, setMode] = useState<InstallMode>("cli");
    const { pm } = useGlobalContext();
    const command = `${pmPrefixes[pm]} init`;
    const { copied, copy } = useClipboard({ timeout: 2000 });
    const reduceMotion = useReducedMotion();
    const posthog = usePostHog();

    function handleModeChange(nextMode: InstallMode) {
        posthog?.capture("install_snippet_mode_switched", { mode: nextMode });
        setMode(nextMode);
    }

    return (
        <Flex
            col
            gap={2.5}
            w="full"
        >
            {/* On mobile, float a crisp pill switcher above the snippet so the dark card stays clean and airy. */}
            <Flex display={{ base: "flex", sm: "none" }}>
                <InstallModeSwitcher
                    layoutId="install-mode-mobile"
                    mode={mode}
                    onModeChange={handleModeChange}
                    tone="page"
                />
            </Flex>

            <Snippet.Root w="full">
                <Snippet.Header
                    aria-label={mode === "cli" ? "Package manager" : "AI install prompt"}
                    css={{
                        "& [data-part=copy]": {
                            display: { base: "none", sm: "inline-flex" }
                        }
                    }}
                    hideCopyButton={mode === "prompt"}
                    icon={mode === "prompt" ? LuSparkles : undefined}
                >
                    <HStack
                        contentBetween
                        gap={3}
                        minH={8}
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

                        <Box
                            display={{ base: "none", sm: "flex" }}
                            ml={"auto"}
                        >
                            <InstallModeSwitcher
                                layoutId="install-mode-desktop"
                                mode={mode}
                                onModeChange={handleModeChange}
                                tone="dark"
                            />
                        </Box>
                    </HStack>
                </Snippet.Header>

                {/* Stack both bodies in the same grid cell so height never shifts when toggling CLI ↔ Prompt. */}
                <Box
                    display={"grid"}
                    gridTemplateColumns={"1fr"}
                    w={"full"}
                >
                    <Flex
                        aria-hidden={mode !== "cli"}
                        direction={"column"}
                        gap={3}
                        gridArea={"1 / 1"}
                        inert={mode !== "cli" ? true : undefined}
                        justify={"space-between"}
                        opacity={mode === "cli" ? 1 : 0}
                        pointerEvents={mode === "cli" ? "auto" : "none"}
                        transition={reduceMotion ? "none" : "opacity 0.15s ease"}
                        visibility={mode === "cli" ? "visible" : "hidden"}
                        w={"full"}
                    >
                        <Snippet.Body
                            codeString={command}
                            pb={{ base: 0, sm: 4 }}
                            pt={{ base: 3, sm: 4 }}
                        >
                            {command}
                        </Snippet.Body>

                        <Box
                            display={{ base: "block", sm: "none" }}
                            pb={3}
                            px={4}
                        >
                            <CliCopyButton command={command} />
                        </Box>
                    </Flex>

                    <Flex
                        align={{ base: "stretch", sm: "center" }}
                        aria-hidden={mode !== "prompt"}
                        direction={{ base: "column", sm: "row" }}
                        gap={3}
                        gridArea={"1 / 1"}
                        inert={mode !== "prompt" ? true : undefined}
                        justify={"space-between"}
                        opacity={mode === "prompt" ? 1 : 0}
                        pointerEvents={mode === "prompt" ? "auto" : "none"}
                        px={4}
                        py={{ base: 3, sm: 2.5 }}
                        transition={reduceMotion ? "none" : "opacity 0.15s ease"}
                        visibility={mode === "prompt" ? "visible" : "hidden"}
                        w={"full"}
                    >
                        <Text
                            color={"fg.medium"}
                            fontFamily={"mono"}
                            overflow={{ base: "visible", sm: "hidden" }}
                            size={"xs"}
                            textOverflow={{ base: "clip", sm: "ellipsis" }}
                            textWrap={{ base: "balance", sm: "nowrap" }}
                            whiteSpace={{ base: "normal", sm: "nowrap" }}
                        >
                            Install Dreamy UI via Cursor, Claude Code, or Codex
                        </Text>
                        <Button
                            flexShrink={0}
                            h={{ base: 8, sm: 6 }}
                            leftIcon={
                                <Icon
                                    boxSize={"3.5"}
                                    render={copied ? <LuCheck /> : <LuCopy />}
                                />
                            }
                            onClick={() => {
                                posthog?.capture("install_prompt_copied", {
                                    location: "landing_hero"
                                });
                                copy(INSTALL_PROMPT);
                            }}
                            size={"xs"}
                            variant={copied ? "outline" : "primary"}
                            w={{ base: "full", sm: "auto" }}
                        >
                            {copied ? "Copied prompt" : "Copy prompt"}
                        </Button>
                    </Flex>
                </Box>
            </Snippet.Root>
        </Flex>
    );
}
