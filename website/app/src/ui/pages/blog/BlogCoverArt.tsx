import { Badge, Box, Flex, HStack, Icon, Text } from "@/ui";
import { LuBlocks, LuCpu, LuShieldCheck, LuSparkles } from "react-icons/lu";
import type { BlogPostMeta } from "~/src/data/blog";
import { DreamLogoMark } from "~/src/ui/global/Logo";
import { TOTAL_COMPONENTS } from "~/src/ui/pages/components/catalog";

interface BlogCoverArtProps {
    variant: BlogPostMeta["coverVariant"];
    compact?: boolean;
}

const floatingChips = [
    { label: "Typesafe CSS", icon: LuShieldCheck },
    { label: `${TOTAL_COMPONENTS} Components`, icon: LuBlocks },
    { label: "MCP + Skills", icon: LuCpu }
];

export default function BlogCoverArt({ variant, compact = false }: BlogCoverArtProps) {
    if (variant !== "v3-release") {
        return null;
    }

    return (
        <Box
            aria-hidden="true"
            bg="bg.subtle"
            h="full"
            minH={compact ? { base: "240px", md: "300px" } : { base: "260px", sm: "340px", md: "400px" }}
            overflow="hidden"
            pos="relative"
            w="full"
        >
            {/* Subtle theme-aware ambient glow */}
            <Box
                h="full"
                inset={0}
                pointerEvents="none"
                pos="absolute"
                style={{
                    backgroundImage:
                        "radial-gradient(circle at 22% 20%, color-mix(in srgb, var(--colors-primary) 26%, transparent), transparent 56%), radial-gradient(circle at 82% 84%, color-mix(in srgb, var(--colors-secondary) 24%, transparent), transparent 54%), radial-gradient(circle at 50% 50%, color-mix(in srgb, var(--colors-primary) 8%, transparent), transparent 70%)"
                }}
                w="full"
            />

            {/* Crisp architectural dot grid */}
            <Box
                h="full"
                inset={0}
                opacity={0.55}
                pointerEvents="none"
                pos="absolute"
                style={{
                    backgroundImage:
                        "radial-gradient(color-mix(in srgb, var(--colors-fg) 16%, transparent) 1px, transparent 1px)",
                    backgroundSize: compact ? "22px 22px" : "26px 26px",
                    maskImage: "radial-gradient(ellipse 86% 86% at 50% 50%, black 38%, transparent 100%)",
                    WebkitMaskImage:
                        "radial-gradient(ellipse 86% 86% at 50% 50%, black 38%, transparent 100%)"
                }}
                w="full"
            />

            {/* Decorative hairline ring */}
            <Box
                borderColor="primary/15"
                borderStyle="solid"
                borderWidth="1px"
                boxSize={compact ? "280px" : "420px"}
                left="50%"
                pointerEvents="none"
                pos="absolute"
                rounded="full"
                top="50%"
                transform="translate(-50%, -50%)"
            />
            <Box
                borderColor="border"
                borderStyle="dashed"
                borderWidth="1px"
                boxSize={compact ? "210px" : "300px"}
                left="50%"
                pointerEvents="none"
                pos="absolute"
                rounded="full"
                top="50%"
                transform="translate(-50%, -50%)"
            />

            {/* Centerpiece emblem */}
            <Flex
                col
                gap={compact ? 3 : 5}
                h="full"
                itemsCenter
                justify="center"
                p={compact ? 6 : 10}
                pos="relative"
                w="full"
                zIndex={1}
            >
                <Badge
                    bg="bg.surface/85"
                    borderColor="primary/30"
                    borderStyle="solid"
                    borderWidth="1px"
                    gap={1.5}
                    px={3}
                    py={1}
                    rounded="full"
                    scheme="primary"
                    textTransform="none"
                    variant="subtle"
                >
                    <Icon
                        render={<LuSparkles />}
                        boxSize="3"
                    />
                    Major Release
                </Badge>

                <HStack
                    align="center"
                    gap={compact ? 3 : 5}
                >
                    <Flex
                        bg="bg.surface"
                        border="default"
                        boxSize={compact ? "14" : { base: "14", sm: "18", md: "20" }}
                        center
                        rounded="2xl"
                        shadow="sm"
                    >
                        <DreamLogoMark
                            boxSize={compact ? "8" : { base: "8", sm: "10", md: "11" }}
                        />
                    </Flex>

                    <Text
                        color="fg.max"
                        fontSize={compact ? { base: "5xl", sm: "6xl" } : { base: "5xl", sm: "7xl", md: "8xl" }}
                        fontWeight="bold"
                        letterSpacing="-0.05em"
                        lineHeight="1"
                    >
                        v3
                        <Box
                            render={<span />}
                            color="primary"
                        >
                            .0
                        </Box>
                    </Text>
                </HStack>

                <Text
                    color="fg.medium"
                    fontFamily="mono"
                    fontSize={compact ? "xs" : "sm"}
                    letterSpacing="wider"
                    textAlign="center"
                    textTransform="uppercase"
                >
                    Built for humans & AI agents
                </Text>

                {!compact && (
                    <HStack
                        flexWrap="wrap"
                        gap={2.5}
                        justify="center"
                        pt={2}
                    >
                        {floatingChips.map((chip) => (
                            <HStack
                                backdropBlur="sm"
                                backdropFilter="auto"
                                bg="bg.surface/80"
                                border="default"
                                gap={1.5}
                                key={chip.label}
                                px={3}
                                py={1.5}
                                rounded="full"
                            >
                                <Icon
                                    render={<chip.icon />}
                                    boxSize="3.5"
                                    color="primary"
                                />
                                <Text
                                    color="fg"
                                    fontWeight="medium"
                                    size="xs"
                                >
                                    {chip.label}
                                </Text>
                            </HStack>
                        ))}
                    </HStack>
                )}
            </Flex>
        </Box>
    );
}
