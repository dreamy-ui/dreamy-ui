"use client";

import {
    Badge,
    Box,
    Button,
    Card,
    DarkTheme,
    Flex,
    Grid,
    HStack,
    Heading,
    LightTheme,
    Text
} from "@/ui";
import {
    type AlphaStep,
    type ResolvedModeTokens,
    getContrastRatio
} from "@dreamy-ui/panda-preset/runtime";
import { useMemo } from "react";
import { resolveCurrentThemeTokens } from "~/src/theme/presets";
import { useThemeCustomizer } from "~/src/ui/global/ThemeCustomizerContext";
import { ContrastBadge } from "../controls/ControlPrimitives";

const ALPHA_STEPS: readonly AlphaStep[] = [
    50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950
];

function ModeComparisonCard({
    mode,
    tokens
}: {
    mode: "light" | "dark";
    tokens: ResolvedModeTokens;
}) {
    const Wrapper = mode === "dark" ? DarkTheme : LightTheme;

    return (
        <Wrapper
            bg="bg"
            border="1px solid"
            borderColor="border"
            overflow="hidden"
            p={5}
            rounded="l3"
            w="full"
        >
            <Flex
                col
                gap={4}
                w="full"
            >
                <HStack
                    contentBetween
                    w="full"
                >
                    <Heading
                        color="fg.max"
                        size="sm"
                    >
                        {mode === "dark" ? "Dark Mode" : "Light Mode"}
                    </Heading>
                    <Text
                        color="fg.medium"
                        fontFamily="mono"
                        fontSize="xs"
                    >
                        bg: {tokens.bg}
                    </Text>
                </HStack>

                {/* Surface hierarchy */}
                <Grid
                    columns={5}
                    gap={2}
                    w="full"
                >
                    {(
                        [
                            { name: "bg", val: tokens.bg },
                            { name: "bg.surface", val: tokens.bgSurface },
                            { name: "bg.subtle", val: tokens.bgSubtle },
                            { name: "bg.muted", val: tokens.bgMuted },
                            { name: "bg.panel", val: tokens.bgPanel }
                        ] as const
                    ).map((item) => (
                        <Flex
                            col
                            gap={1}
                            key={item.name}
                        >
                            <Box
                                border="1px solid"
                                borderColor="border"
                                h={10}
                                rounded="l2"
                                style={{ backgroundColor: item.val }}
                                w="full"
                            />
                            <Text
                                color="fg.medium"
                                fontFamily="mono"
                                fontSize="2xs"
                                truncate
                            >
                                {item.name}
                            </Text>
                        </Flex>
                    ))}
                </Grid>

                {/* Foreground contrast table */}
                <Flex
                    bg="bg.subtle"
                    border="1px solid"
                    borderColor="border.muted"
                    col
                    gap={2}
                    p={3}
                    rounded="l2"
                    w="full"
                >
                    {(
                        [
                            { name: "fg.max", color: tokens.fgMax, minAA: 7 },
                            { name: "fg", color: tokens.fg, minAA: 4.5 },
                            { name: "fg.medium", color: tokens.fgMedium, minAA: 3 },
                            { name: "fg.disabled", color: tokens.fgDisabled, minAA: 2 }
                        ] as const
                    ).map((fg) => (
                        <HStack
                            contentBetween
                            gap={2}
                            key={fg.name}
                            w="full"
                        >
                            <HStack
                                gap={2}
                                minW={0}
                            >
                                <Box
                                    border="1px solid"
                                    borderColor="border"
                                    boxSize="3"
                                    flexShrink={0}
                                    rounded="full"
                                    style={{ backgroundColor: fg.color }}
                                />
                                <Text
                                    fontFamily="mono"
                                    fontSize="xs"
                                    style={{ color: fg.color }}
                                >
                                    {fg.name}
                                </Text>
                            </HStack>
                            <ContrastBadge
                                minAA={fg.minAA}
                                ratio={getContrastRatio(fg.color, tokens.bg)}
                            />
                        </HStack>
                    ))}
                </Flex>

                {/* Brand buttons + contrast */}
                <HStack
                    flexWrap="wrap"
                    gap={2}
                    w="full"
                >
                    <Button
                        size="sm"
                        variant="primary"
                    >
                        Primary · {getContrastRatio(tokens.primary, tokens.primaryFg).toFixed(1)}:1
                    </Button>
                    <Button
                        size="sm"
                        variant="secondary"
                    >
                        Secondary ·{" "}
                        {getContrastRatio(tokens.secondary, tokens.secondaryFg).toFixed(1)}:1
                    </Button>
                    <Badge
                        rounded="full"
                        scheme="primary"
                        variant="subtle"
                    >
                        Badge
                    </Badge>
                </HStack>

                {/* Alpha ramp */}
                <Flex
                    col
                    gap={1}
                    w="full"
                >
                    <Text
                        color="fg.medium"
                        fontFamily="mono"
                        fontSize="2xs"
                    >
                        alpha.50 → alpha.950
                    </Text>
                    <Grid
                        gap={1}
                        gridTemplateColumns="repeat(11, minmax(0, 1fr))"
                        w="full"
                    >
                        {ALPHA_STEPS.map((step) => (
                            <Box
                                border="1px solid"
                                borderColor="border.muted"
                                h={5}
                                key={step}
                                rounded="l05"
                                style={{ backgroundColor: tokens.alpha[step] }}
                                title={`alpha.${step}: ${tokens.alpha[step]}`}
                            />
                        ))}
                    </Grid>
                </Flex>
            </Flex>
        </Wrapper>
    );
}

export function TokensPreview() {
    const { theme } = useThemeCustomizer();
    const resolved = useMemo(() => resolveCurrentThemeTokens(theme), [theme]);

    const radiiEntries = Object.entries(resolved.radii);

    return (
        <Flex
            col
            gap={4}
            w="full"
        >
            {/* Side-by-side Light & Dark Live Audit */}
            <Grid
                columns={{ base: 1, xl: 2 }}
                gap={4}
                w="full"
            >
                <ModeComparisonCard
                    mode="light"
                    tokens={resolved.light}
                />
                <ModeComparisonCard
                    mode="dark"
                    tokens={resolved.dark}
                />
            </Grid>

            {/* Semantic Radii Table */}
            <Card.Root
                bg="bg"
                border="1px solid"
                borderColor="border"
                p={5}
                rounded="l3"
                w="full"
            >
                <Card.Body
                    col
                    gap={3}
                    p={0}
                >
                    <HStack
                        contentBetween
                        w="full"
                    >
                        <Heading size="sm">Semantic Radii Scale</Heading>
                        <Text
                            color="primary"
                            fontFamily="mono"
                            fontSize="xs"
                        >
                            rounded: &quot;{theme.radius}&quot;
                        </Text>
                    </HStack>

                    <Grid
                        columns={{ base: 3, sm: 5, md: 9 }}
                        gap={2}
                        w="full"
                    >
                        {radiiEntries.map(([key, rawVal]) => (
                            <Flex
                                align="center"
                                bg="bg.surface"
                                border="1px solid"
                                borderColor="border"
                                col
                                gap={1.5}
                                key={key}
                                p={2.5}
                                rounded="l2"
                            >
                                <Box
                                    bg="primary/15"
                                    border="1.5px solid"
                                    borderColor="primary"
                                    boxSize="8"
                                    style={{
                                        borderRadius: `var(--radii-${key})`
                                    }}
                                />
                                <Text
                                    color="fg.max"
                                    fontFamily="mono"
                                    fontSize="xs"
                                    fontWeight="semibold"
                                >
                                    {key}
                                </Text>
                                <Text
                                    color="fg.medium"
                                    fontFamily="mono"
                                    fontSize="2xs"
                                    truncate
                                >
                                    {rawVal.replace(/^\{radii\.([^}]+)\}$/, "$1")}
                                </Text>
                            </Flex>
                        ))}
                    </Grid>
                </Card.Body>
            </Card.Root>
        </Flex>
    );
}
