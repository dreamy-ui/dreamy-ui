import { useId } from "react";
import { Box, Flex, HStack, Text } from "@/ui";
import { dreamy } from "styled-system/jsx";
import type { BlogPostMeta } from "~/src/data/blog";
import { DreamLogoMark } from "~/src/ui/global/Logo";
import { TOTAL_COMPONENTS } from "~/src/ui/pages/components/catalog";

interface BlogCoverArtProps {
    variant: BlogPostMeta["coverVariant"];
    compact?: boolean;
}

const DREAM_CONTOUR_PATH =
    "M34 264.581 C34.08 213.391 30.26 156.001 74.49 138.001 C84.3 134.001 95 132.741 105.28 130.301 C139.87 122.121 151.87 88.641 177.64 68.121 C204.72 46.34 238.349 34.32 273.1 34.001 C311.35 33.781 349.47 47.131 380 70.461 C414 96.461 459.91 98.491 493.8 125.001 C528.07 151.851 541.79 194.001 544.23 236.111 C544.56 241.741 544.7 247.371 544.7 253.001 L544.7 264.581";

const CONTOUR_LAYERS = [
    { scaleY: 1, opacity: 0.95, strokeWidth: 1.5, color: "primary" },
    { scaleY: 0.84, opacity: 0.52, strokeWidth: 1.25, color: "primary" },
    { scaleY: 0.68, opacity: 0.28, strokeWidth: 1, color: "fg.medium" },
    { scaleY: 0.52, opacity: 0.16, strokeWidth: 1, color: "fg.medium" }
] as const;

const TOKEN_SWATCH_COLORS = ["fg.max", "primary", "secondary", "border"] as const;

function RegistrationMark({
    top,
    left,
    right,
    bottom
}: {
    top?: number | string;
    left?: number | string;
    right?: number | string;
    bottom?: number | string;
}) {
    return (
        <Box
            bottom={bottom}
            boxSize="9px"
            left={left}
            pointerEvents="none"
            pos="absolute"
            right={right}
            top={top}
            transform="translate(-50%, -50%)"
            zIndex={2}
        >
            <Box
                bg="fg.medium/45"
                h="1px"
                left={0}
                pos="absolute"
                top="50%"
                transform="translateY(-50%)"
                w="full"
            />
            <Box
                bg="fg.medium/45"
                h="full"
                left="50%"
                pos="absolute"
                top={0}
                transform="translateX(-50%)"
                w="1px"
            />
        </Box>
    );
}

function ContourHorizon({ compact }: { compact: boolean }) {
    const patternId = useId();
    const clipId = useId();

    return (
        <Box
            aria-hidden="true"
            bottom={0}
            h={compact ? "64%" : "78%"}
            left={compact ? "auto" : { base: "auto", md: "0" }}
            overflow="hidden"
            pointerEvents="none"
            pos="absolute"
            right={compact ? "-14%" : { base: "-6%", md: "0" }}
            w={compact ? "90%" : { base: "76%", md: "full" }}
            zIndex={0}
        >
            <dreamy.svg
                h="full"
                preserveAspectRatio={compact ? "xMaxYMax meet" : "xMidYMax meet"}
                viewBox="24 26 530.7 238.58"
                w="full"
                xmlns="http://www.w3.org/2000/svg"
            >
                <defs>
                    <pattern
                        height="6"
                        id={patternId}
                        patternUnits="userSpaceOnUse"
                        width="6"
                    >
                        <line
                            stroke="var(--colors-primary)"
                            strokeOpacity="0.22"
                            strokeWidth="1"
                            x1="0"
                            x2="6"
                            y1="0.5"
                            y2="0.5"
                        />
                    </pattern>
                    <clipPath id={clipId}>
                        <rect
                            height="238.58"
                            width="530.7"
                            x="24"
                            y="26"
                        />
                    </clipPath>
                </defs>

                <g clipPath={`url(#${clipId})`}>
                    {/* Ruled scanline fill tucked cleanly inside the outermost contour */}
                    <path
                        d={`${DREAM_CONTOUR_PATH} Z`}
                        fill={`url(#${patternId})`}
                        stroke="none"
                    />

                    {/* Precision elevation contours derived from the Dreamy logo mark */}
                    {CONTOUR_LAYERS.map((layer) => (
                        <path
                            d={DREAM_CONTOUR_PATH}
                            fill="none"
                            key={layer.scaleY}
                            stroke={
                                layer.color === "primary"
                                    ? "var(--colors-primary)"
                                    : "var(--colors-fg-medium)"
                            }
                            strokeLinecap="round"
                            strokeOpacity={layer.opacity}
                            strokeWidth={layer.strokeWidth}
                            transform={`translate(0 ${264.581 - 264.581 * layer.scaleY}) scale(1 ${layer.scaleY})`}
                            vectorEffect="non-scaling-stroke"
                        />
                    ))}
                </g>
            </dreamy.svg>
        </Box>
    );
}

export default function BlogCoverArt({ variant, compact = false }: BlogCoverArtProps) {
    if (variant !== "v3-release") {
        return null;
    }

    const baselineBottom = compact ? "28px" : { base: "28px", md: "44px" };

    return (
        <Flex
            aria-hidden="true"
            bg="bg.subtle"
            col
            h="full"
            minH={
                compact
                    ? { base: "240px", md: "300px" }
                    : { base: "260px", sm: "340px", md: "400px" }
            }
            overflow="hidden"
            pos="relative"
            w="full"
        >
            {/* Top editorial rule bar */}
            <Flex
                align="center"
                borderBottom="muted"
                justify="space-between"
                px={compact ? 5 : { base: 5, md: 8 }}
                py={compact ? 3 : 3.5}
                w="full"
                zIndex={2}
            >
                <HStack gap={2}>
                    <DreamLogoMark boxSize={compact ? "4" : "5"} />
                    <Text
                        color="fg.max"
                        fontFamily="mono"
                        fontSize="2xs"
                        fontWeight="semibold"
                        letterSpacing="0.14em"
                        textTransform="uppercase"
                    >
                        Dreamy UI
                    </Text>
                </HStack>

                <Text
                    color="fg.medium"
                    fontFamily="mono"
                    fontSize="2xs"
                    letterSpacing="0.14em"
                    textTransform="uppercase"
                >
                    {compact ? "Release 03" : "Release Note · 03 · 2026"}
                </Text>
            </Flex>

            {/* Primary typographic & architectural stage */}
            <Flex
                align="flex-end"
                flex={1}
                justify="space-between"
                overflow="hidden"
                pos="relative"
                px={compact ? 5 : { base: 5, md: 8 }}
                w="full"
            >
                {/* Structural vertical rule (full view only) */}
                {!compact && (
                    <Box
                        bg="border.muted"
                        bottom={0}
                        display={{ base: "none", md: "block" }}
                        left="56%"
                        pointerEvents="none"
                        pos="absolute"
                        top={0}
                        w="1px"
                        zIndex={1}
                    />
                )}

                {/* Whisper-quiet horizontal baseline drafting rule */}
                <Box
                    bg="border.muted"
                    bottom={baselineBottom}
                    h="1px"
                    left={0}
                    pointerEvents="none"
                    pos="absolute"
                    right={0}
                    zIndex={1}
                />

                {!compact && (
                    <>
                        <Box
                            display={{ base: "none", md: "block" }}
                            left="56%"
                            pointerEvents="none"
                            pos="absolute"
                            top={0}
                            zIndex={2}
                        >
                            <RegistrationMark
                                left={0}
                                top={0}
                            />
                        </Box>
                        <Box
                            bottom={baselineBottom}
                            display={{ base: "none", md: "block" }}
                            left="56%"
                            pointerEvents="none"
                            pos="absolute"
                            transform="translateY(50%)"
                            zIndex={2}
                        >
                            <RegistrationMark
                                left={0}
                                top={0}
                            />
                        </Box>
                    </>
                )}

                {/* Real Dreamy silhouette contours framed cleanly inside right quadrant */}
                <Box
                    bottom={baselineBottom}
                    left={compact ? 0 : { base: 0, md: "56%" }}
                    pointerEvents="none"
                    pos="absolute"
                    px={compact ? 0 : { base: 0, md: 7 }}
                    right={0}
                    top={0}
                    zIndex={0}
                >
                    <Box
                        h="full"
                        pos="relative"
                        w="full"
                    >
                        <ContourHorizon compact={compact} />
                    </Box>
                </Box>

                {/* Monumental release numeral with signature scanline .0 */}
                <Flex
                    align="baseline"
                    gap={compact ? 1 : { base: 1.5, md: 2.5 }}
                    pb={compact ? "28px" : { base: "28px", md: "44px" }}
                    pos="relative"
                    zIndex={2}
                >
                    <Text
                        color="fg.medium"
                        fontFamily="mono"
                        fontSize={compact ? "sm" : { base: "sm", md: "md" }}
                        fontWeight="medium"
                        letterSpacing="0.04em"
                        mr={0.5}
                    >
                        v
                    </Text>

                    <Flex
                        align="baseline"
                        fontFamily="heading"
                        fontSize={
                            compact
                                ? { base: "5.5rem", sm: "6.5rem", lg: "7.25rem" }
                                : { base: "5.75rem", sm: "8.5rem", md: "11.5rem" }
                        }
                        fontWeight={700}
                        letterSpacing="-0.065em"
                        lineHeight={0.82}
                        userSelect="none"
                    >
                        <Box
                            as="span"
                            color="fg.max"
                        >
                            3
                        </Box>
                        <Box
                            as="span"
                            bgClip="text"
                            color="transparent"
                            pt="0.04em"
                            style={{
                                backgroundImage:
                                    "repeating-linear-gradient(to bottom, var(--colors-primary) 0 2px, transparent 2px 4px)",
                                WebkitTextFillColor: "transparent"
                            }}
                        >
                            .0
                        </Box>
                    </Flex>
                </Flex>

                {/* Compact semantic palette index (full view, upper-right quadrant — clear of contour) */}
                {!compact && (
                    <Flex
                        align="center"
                        display={{ base: "none", md: "flex" }}
                        gap={3}
                        pos="absolute"
                        right={8}
                        top={6}
                        zIndex={2}
                    >
                        <Text
                            color="fg.medium"
                            fontFamily="mono"
                            fontSize="2xs"
                            letterSpacing="0.14em"
                            textTransform="uppercase"
                        >
                            OKLCH
                        </Text>
                        <HStack gap={1.5}>
                            {TOKEN_SWATCH_COLORS.map((token) => (
                                <Box
                                    bg={token}
                                    borderColor="border"
                                    borderStyle="solid"
                                    borderWidth="1px"
                                    boxSize="3.5"
                                    key={token}
                                    rounded="xs"
                                />
                            ))}
                        </HStack>
                    </Flex>
                )}
            </Flex>

            {/* Bottom colophon strip */}
            <Flex
                align="center"
                borderTop="muted"
                justify="space-between"
                px={compact ? 5 : { base: 5, md: 8 }}
                py={compact ? 3 : 3.5}
                w="full"
                zIndex={2}
            >
                <Text
                    color="fg.medium"
                    fontFamily="mono"
                    fontSize="2xs"
                    letterSpacing="0.12em"
                    textTransform="uppercase"
                >
                    {compact ? "Panda CSS v2 · UI SDK" : "Panda CSS v2 · UI SDK · Motion · MCP"}
                </Text>

                <Text
                    color="fg.max"
                    fontFamily="mono"
                    fontSize="2xs"
                    fontWeight="semibold"
                    letterSpacing="0.12em"
                    style={{ fontVariantNumeric: "tabular-nums" }}
                    textTransform="uppercase"
                >
                    {TOTAL_COMPONENTS} Components
                </Text>
            </Flex>
        </Flex>
    );
}
