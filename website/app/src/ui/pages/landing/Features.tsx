import { Box, Button, Flex, Grid, Heading, HStack, Icon, Link, Span, Text } from "@/ui";
import { MDXRemote } from "next-mdx-remote";
import { useState } from "react";
import { BiLogoTypescript } from "react-icons/bi";
import { FaBorderStyle } from "react-icons/fa";
import { LuPaintbrushVertical } from "react-icons/lu";
import { useLoaderData } from "react-router";
import type { Route } from "rr/app/routes/+types/_index";

const PANDA_YELLOW = "#F6E458";
const PANDA_YELLOW_TEXT = { _light: "#A16207", _dark: PANDA_YELLOW } as const;
const PANDA_YELLOW_BG = { _light: "rgba(234, 179, 8, 0.14)", _dark: "rgba(246, 228, 88, 0.14)" } as const;
const PANDA_YELLOW_HOVER_BG = { _light: "rgba(234, 179, 8, 0.24)", _dark: "rgba(246, 228, 88, 0.22)" } as const;

const highlights = [
    {
        text: "Slot & config recipes.",
        icon: LuPaintbrushVertical,
        description: "Generates CSS only for the variants you use."
    },
    {
        text: "Zero runtime styles.",
        icon: FaBorderStyle,
        description: "All styles are extracted statically at build time."
    },
    {
        text: "Typed JSX style props.",
        icon: BiLogoTypescript,
        description: "Ergonomic developer experience with full TypeScript safety."
    }
];

export default function Features() {
    const data = useLoaderData<Route.ComponentProps["loaderData"]>();
    const [activeFile, setActiveFile] = useState<"panda" | "theme">("panda");

    return (
        <Grid
            alignItems={"center"}
            backdropBlur={"sm"}
            backdropFilter={"auto"}
            bg={"bg.panel/60"}
            border={"1px solid"}
            borderColor={"border"}
            columns={{ base: 1, xl: 12 }}
            full
            gap={{ base: 8, xl: 12 }}
            overflow={"hidden"}
            p={{ base: 6, md: 10 }}
            rounded={"2xl"}
        >
            {/* Left: Info */}
            <Flex
                col
                gap={6}
                gridColumn={{ base: "span 1", xl: "span 5" }}
            >
                <Flex
                    col
                    gap={2}
                >
                    <Text
                        color={PANDA_YELLOW_TEXT}
                        fontFamily={"mono"}
                        fontWeight={"semibold"}
                        letterSpacing={"widest"}
                        size={"xs"}
                        textTransform={"uppercase"}
                    >
                        Styling Foundation
                    </Text>
                    <Heading
                        color={"fg.max"}
                        letterSpacing={"tight"}
                        size={{ base: "3xl", md: "4xl" }}
                    >
                        Powered by{" "}
                        <Link
                            _hover={{
                                bg: PANDA_YELLOW_HOVER_BG
                            }}
                            bg={PANDA_YELLOW_BG}
                            color={PANDA_YELLOW_TEXT}
                            href="https://panda-css.com"
                            px={2.5}
                            py={0.5}
                            rounded={"md"}
                            target="_blank"
                            transition={"background-color 0.2s"}
                        >
                            Panda CSS
                        </Link>
                    </Heading>
                </Flex>

                <Text
                    color={"fg.medium"}
                    lineHeight={"relaxed"}
                    size={"lg"}
                >
                    Write expressive JSX style props with full TypeScript autocomplete while Panda
                    compiles every style to atomic CSS at build time.
                </Text>

                <Flex
                    col
                    gap={3}
                >
                    {highlights.map((item) => (
                        <HStack
                            bg={"bg/70"}
                            border={"1px solid"}
                            borderColor={"border"}
                            gap={3}
                            key={item.text}
                            px={4}
                            py={3}
                            rounded={"xl"}
                        >
                            <Flex
                                align={"center"}
                                bg={PANDA_YELLOW_BG}
                                boxSize={"9"}
                                center
                                rounded={"lg"}
                                shrink={0}
                            >
                                <Icon
                                    render={<item.icon />}
                                    boxSize={"4"}
                                    color={PANDA_YELLOW_TEXT}
                                />
                            </Flex>
                            <Text
                                color={"fg.max"}
                                fontWeight={"medium"}
                                size={"sm"}
                            >
                                {item.text}{" "}
                                <Span
                                    color={"fg.medium"}
                                    fontWeight={"normal"}
                                >
                                    {item.description}
                                </Span>
                            </Text>
                        </HStack>
                    ))}
                </Flex>
            </Flex>

            {/* Right: Code preview */}
            <Flex
                bg={"bg"}
                border={"1px solid"}
                borderColor={"border"}
                col
                full
                gridColumn={{ base: "span 1", xl: "span 7" }}
                overflow={"hidden"}
                rounded={"xl"}
            >
                <HStack
                    bg={"bg.panel/80"}
                    borderBottomWidth={"1px"}
                    borderColor={"border"}
                    contentBetween
                    px={4}
                    py={2.5}
                >
                    <HStack gap={1.5}>
                        <Box
                            bg={"alpha.200"}
                            boxSize={"2.5"}
                            rounded={"full"}
                        />
                        <Box
                            bg={"alpha.200"}
                            boxSize={"2.5"}
                            rounded={"full"}
                        />
                        <Box
                            bg={"alpha.200"}
                            boxSize={"2.5"}
                            rounded={"full"}
                        />
                    </HStack>

                    <HStack gap={1.5}>
                        <Button
                            _hover={{
                                bg: activeFile === "panda" ? PANDA_YELLOW_BG : "alpha.50"
                            }}
                            bg={activeFile === "panda" ? PANDA_YELLOW_BG : "transparent"}
                            color={activeFile === "panda" ? PANDA_YELLOW_TEXT : "fg.medium"}
                            fontFamily={"mono"}
                            onClick={() => setActiveFile("panda")}
                            px={2.5}
                            py={1}
                            rounded={"md"}
                            size={"xs"}
                            variant={"ghost"}
                        >
                            DeployCard.tsx
                        </Button>
                        <Button
                            _hover={{
                                bg: activeFile === "theme" ? PANDA_YELLOW_BG : "alpha.50"
                            }}
                            bg={activeFile === "theme" ? PANDA_YELLOW_BG : "transparent"}
                            color={activeFile === "theme" ? PANDA_YELLOW_TEXT : "fg.medium"}
                            fontFamily={"mono"}
                            onClick={() => setActiveFile("theme")}
                            px={2.5}
                            py={1}
                            rounded={"md"}
                            size={"xs"}
                            variant={"ghost"}
                        >
                            panda.config.ts
                        </Button>
                    </HStack>
                </HStack>

                <Box
                    bg={"#1a1a1a"}
                    css={{
                        "& figure[data-rehype-pretty-code-figure]": {
                            margin: 0,
                            overflow: "hidden"
                        },
                        "& pre": {
                            margin: 0,
                            padding: "16px 0",
                            borderRadius: 0,
                            overflow: "hidden",
                            fontSize: { base: "xs", sm: "13px" },
                            lineHeight: "1.5",
                            whiteSpace: "pre-wrap",
                            overflowWrap: "anywhere"
                        },
                        "& pre [data-line]": {
                            padding: "0 16px",
                            width: "100%"
                        }
                    }}
                    h={{ base: "auto", md: "680px" }}
                    minH={{ base: "540px", md: "680px" }}
                    overflow={"hidden"}
                >
                    {activeFile === "panda" && data.panda && <MDXRemote {...data.panda} />}
                    {activeFile === "theme" && data.theme && <MDXRemote {...data.theme} />}
                </Box>
            </Flex>
        </Grid>
    );
}
