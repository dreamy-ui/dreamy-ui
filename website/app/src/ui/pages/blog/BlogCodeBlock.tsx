"use client";

import { Box, DarkTheme, Flex, HStack, Icon, IconButton, Text } from "@/ui";
import { useClipboard } from "@dreamy-ui/react";
import { LuCheck, LuCopy, LuFileCode2, LuTerminal } from "react-icons/lu";
import type { BlogCodeSnippet } from "~/src/.server/blog-codes";

interface BlogCodeBlockProps {
    snippet: BlogCodeSnippet;
}

export default function BlogCodeBlock({ snippet }: BlogCodeBlockProps) {
    const { copied, copy } = useClipboard();
    const isTerminal = snippet.lang === "bash" || snippet.lang === "sh";

    return (
        <DarkTheme>
            <Box
                bg="#0c0c0e"
                borderColor="white/10"
                borderStyle="solid"
                borderWidth="1px"
                overflow="hidden"
                rounded="xl"
                shadow="sm"
                w="full"
            >
                <Flex
                    align="center"
                    bg="#141417"
                    borderBottomColor="white/8"
                    borderBottomStyle="solid"
                    borderBottomWidth="1px"
                    justify="space-between"
                    px={4}
                    py={2.5}
                >
                    <HStack gap={2}>
                        <Icon
                            render={isTerminal ? <LuTerminal /> : <LuFileCode2 />}
                            boxSize="3.5"
                            color="primary"
                        />
                        <Text
                            color="white/85"
                            fontFamily="mono"
                            fontWeight="medium"
                            size="xs"
                        >
                            {snippet.title}
                        </Text>
                    </HStack>

                    <HStack gap={2}>
                        <Text
                            color="white/45"
                            fontFamily="mono"
                            fontSize="2xs"
                            textTransform="uppercase"
                        >
                            {snippet.lang}
                        </Text>
                        <IconButton
                            _hover={{ bg: "white/10", color: "white" }}
                            aria-label={copied ? "Copied code" : "Copy code"}
                            color={copied ? "success" : "white/65"}
                            icon={
                                <Icon
                                    render={copied ? <LuCheck /> : <LuCopy />}
                                    boxSize="3.5"
                                />
                            }
                            onClick={() => copy(snippet.raw)}
                            size="xs"
                            variant="ghost"
                        />
                    </HStack>
                </Flex>

                <Box
                    css={{
                        "& pre": {
                            margin: 0,
                            padding: "16px 20px",
                            background: "transparent !important",
                            overflowX: "auto",
                            fontSize: "13.5px",
                            lineHeight: 1.7,
                            fontFamily: "var(--fonts-mono)"
                        },
                        "& code": {
                            fontFamily: "var(--fonts-mono)",
                            background: "transparent !important"
                        }
                    }}
                    // Shiki generates trusted static HTML from our own source snippets.
                    dangerouslySetInnerHTML={{ __html: snippet.html }}
                    w="full"
                />
            </Box>
        </DarkTheme>
    );
}
