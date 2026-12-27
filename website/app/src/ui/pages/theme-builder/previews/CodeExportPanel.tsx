"use client";

import { Alert, Box, Button, Flex, HStack, Tabs, Text } from "@/ui";
import { useClipboard, useToast } from "@dreamy-ui/react";
import { usePostHog } from "@posthog/react";
import { useMemo, useState } from "react";
import { LuCheck, LuCopy, LuDownload } from "react-icons/lu";
import {
    generateCssVariablesSnippet,
    generatePandaConfigSnippet,
    generatePresetSnippet,
    getFontSetupInstructions
} from "~/src/theme/codegen";
import { useThemeCustomizer } from "~/src/ui/global/ThemeCustomizerContext";

type ExportFormat = "preset" | "config" | "css";

export function CodeExportPanel() {
    const { theme } = useThemeCustomizer();
    const { toast } = useToast();
    const posthog = usePostHog();
    const [format, setFormat] = useState<ExportFormat>("preset");

    const presetCode = useMemo(() => generatePresetSnippet(theme), [theme]);
    const configCode = useMemo(() => generatePandaConfigSnippet(theme), [theme]);
    const cssCode = useMemo(() => generateCssVariablesSnippet(theme), [theme]);
    const fontInstructions = useMemo(() => getFontSetupInstructions(theme), [theme]);

    const activeCode =
        format === "preset" ? presetCode : format === "config" ? configCode : cssCode;

    const { copy, copied } = useClipboard();

    const handleCopy = () => {
        posthog?.capture("theme_code_copied", { format });
        copy(activeCode);
        toast({
            title: "Copied to clipboard",
            description:
                format === "preset"
                    ? "Copied createDreamyPresets(...) options."
                    : format === "config"
                      ? "Copied full panda.config.ts."
                      : "Copied CSS variables.",
            status: "success"
        });
    };

    const handleDownload = () => {
        const filename =
            format === "css" ? "dreamy-theme.css" : "panda.config.ts";
        posthog?.capture("theme_code_downloaded", { format, filename });
        const content = format === "preset" ? configCode : activeCode;
        const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <Flex
            col
            gap={4}
            w="full"
        >
            <HStack
                contentBetween
                flexWrap="wrap"
                gap={2}
                w="full"
            >
                <Tabs.Root
                    onValueChange={(details) => {
                        const val = typeof details === "string" ? details : details;
                        if (val === "preset" || val === "config" || val === "css") {
                            setFormat(val);
                        }
                    }}
                    size="sm"
                    value={format}
                    variant="filled"
                >
                    <Tabs.List>
                        <Tabs.Tab value="preset">Preset Call</Tabs.Tab>
                        <Tabs.Tab value="config">panda.config.ts</Tabs.Tab>
                        <Tabs.Tab value="css">CSS Variables</Tabs.Tab>
                    </Tabs.List>
                </Tabs.Root>

                <HStack gap={2}>
                    <Button
                        leftIcon={<LuDownload />}
                        onClick={handleDownload}
                        size="sm"
                        variant="outline"
                    >
                        Download
                    </Button>
                    <Button
                        leftIcon={copied ? <LuCheck /> : <LuCopy />}
                        onClick={handleCopy}
                        size="sm"
                        variant="primary"
                    >
                        {copied ? "Copied" : "Copy"}
                    </Button>
                </HStack>
            </HStack>

            {fontInstructions.packages.length > 0 && (
                <Alert
                    description={
                        <Flex
                            col
                            gap={1.5}
                            mt={1}
                        >
                            <Text fontSize="xs">
                                Install the selected variable font package(s) and import them in
                                your app entry:
                            </Text>
                            <Box
                                render={<code />}
                                bg="alpha.100"
                                fontFamily="mono"
                                fontSize="xs"
                                px={2.5}
                                py={1.5}
                                rounded="l1"
                            >
                                bun add {fontInstructions.packages.join(" ")}
                            </Box>
                            <Box
                                render={<pre />}
                                bg="alpha.100"
                                fontFamily="mono"
                                fontSize="xs"
                                m={0}
                                overflowX="auto"
                                px={2.5}
                                py={1.5}
                                rounded="l1"
                            >
                                {fontInstructions.imports.join("\n")}
                            </Box>
                        </Flex>
                    }
                    status="info"
                    title="Font Setup"
                />
            )}

            <Box
                bg="bg.subtle"
                border="1px solid"
                borderColor="border"
                overflow="hidden"
                rounded="l3"
                w="full"
            >
                <HStack
                    borderBottom="1px solid"
                    borderColor="border"
                    contentBetween
                    px={4}
                    py={2.5}
                    w="full"
                >
                    <Text
                        color="fg.medium"
                        fontFamily="mono"
                        fontSize="xs"
                    >
                        {format === "css" ? "theme.css" : "panda.config.ts"}
                    </Text>
                    <Text
                        color="fg.medium"
                        fontSize="xs"
                    >
                        Run bun panda codegen after updating
                    </Text>
                </HStack>
                <Box
                    render={<pre />}
                    color="fg"
                    fontFamily="mono"
                    fontSize="xs"
                    lineHeight="relaxed"
                    m={0}
                    maxH="560px"
                    overflow="auto"
                    p={4}
                    w="full"
                >
                    <code>{activeCode}</code>
                </Box>
            </Box>
        </Flex>
    );
}
