"use client";

import { Box, Flex, HStack, Text } from "@/ui";
import { usePostHog } from "@posthog/react";
import { useMemo } from "react";
import { LuCheck } from "react-icons/lu";
import { dreamy } from "styled-system/jsx";
import {
    CURATED_THEMES,
    type CuratedThemePreset,
    createThemeFromCuratedPreset,
    getFontPresetById,
    resolveCurrentThemeTokens
} from "~/src/theme/presets";
import { useThemeCustomizer } from "~/src/ui/global/ThemeCustomizerContext";
import { ControlSection } from "./ControlPrimitives";

export interface TemplatesControlsProps {
    editingMode: "light" | "dark";
}

const PREVIEW_RADII: Record<string, string> = {
    none: "0px",
    xs: "2px",
    sm: "4px",
    md: "6px",
    lg: "8px",
    xl: "10px",
    "2xl": "12px"
};

function TemplateCard({
    preset,
    editingMode,
    isActive,
    onSelect
}: {
    preset: CuratedThemePreset;
    editingMode: "light" | "dark";
    isActive: boolean;
    onSelect: () => void;
}) {
    const previewState = useMemo(() => createThemeFromCuratedPreset(preset), [preset]);
    const tokens = useMemo(
        () => resolveCurrentThemeTokens(previewState)[editingMode],
        [previewState, editingMode]
    );

    const fontPreset = getFontPresetById(previewState.fonts.body);
    const cardRadius = PREVIEW_RADII[previewState.radius] ?? "8px";

    return (
        <dreamy.button
            _hover={{
                borderColor: isActive ? "primary" : "border.hover",
                transform: "translateY(-1px)"
            }}
            aria-pressed={isActive}
            bg={isActive ? "alpha.50" : "bg"}
            border="1px solid"
            borderColor={isActive ? "primary" : "border"}
            boxShadow={isActive ? "0 0 0 1px var(--colors-primary)" : "none"}
            cursor="pointer"
            display="flex"
            flexDirection="column"
            gap={3}
            onClick={onSelect}
            overflow="hidden"
            p={3}
            rounded="l2"
            textAlign="left"
            transition="border-color 0.15s, box-shadow 0.15s, transform 0.15s, background-color 0.15s"
            type="button"
            w="full"
        >
            {/* Miniature Live Theme Specimen */}
            <Box
                p={2.5}
                style={{
                    backgroundColor: tokens.bg,
                    border: `1px solid ${tokens.border}`,
                    borderRadius: cardRadius,
                    fontFamily: fontPreset?.previewFontFamily
                }}
                w="full"
            >
                <Flex
                    col
                    gap={2}
                    w="full"
                >
                    {/* Mini top bar */}
                    <HStack
                        contentBetween
                        w="full"
                    >
                        <HStack gap={1.5}>
                            <Box
                                boxSize="2.5"
                                style={{
                                    backgroundColor: tokens.primary,
                                    borderRadius:
                                        previewState.radius === "none" ? "0px" : "9999px"
                                }}
                            />
                            <Box
                                h="6px"
                                style={{
                                    backgroundColor: tokens.fgMax,
                                    borderRadius: "9999px",
                                    opacity: 0.85
                                }}
                                w="48px"
                            />
                        </HStack>

                        <HStack gap={1}>
                            <Box
                                h="14px"
                                px={1.5}
                                style={{
                                    backgroundColor: tokens.primary,
                                    color: tokens.primaryFg,
                                    borderRadius: cardRadius,
                                    fontSize: "8px",
                                    fontWeight: 600,
                                    display: "inline-flex",
                                    alignItems: "center"
                                }}
                            >
                                Action
                            </Box>
                            <Box
                                h="14px"
                                px={1.5}
                                style={{
                                    backgroundColor: tokens.secondary,
                                    color: tokens.secondaryFg,
                                    borderRadius: cardRadius,
                                    fontSize: "8px",
                                    fontWeight: 600,
                                    display: "inline-flex",
                                    alignItems: "center"
                                }}
                            >
                                Tag
                            </Box>
                        </HStack>
                    </HStack>

                    {/* Mini inner card + progress */}
                    <Flex
                        col
                        gap={1.5}
                        p={2}
                        style={{
                            backgroundColor: tokens.bgSurface,
                            border: `1px solid ${tokens.borderMuted}`,
                            borderRadius: cardRadius
                        }}
                        w="full"
                    >
                        <HStack
                            contentBetween
                            w="full"
                        >
                            <Box
                                h="5px"
                                style={{
                                    backgroundColor: tokens.fgMedium,
                                    borderRadius: "9999px",
                                    opacity: 0.7
                                }}
                                w="64%"
                            />
                            <Box
                                h="5px"
                                style={{
                                    backgroundColor: tokens.fgDisabled,
                                    borderRadius: "9999px",
                                    opacity: 0.7
                                }}
                                w="22%"
                            />
                        </HStack>
                        <Box
                            h="4px"
                            overflow="hidden"
                            style={{
                                backgroundColor: tokens.alpha[100],
                                borderRadius: "9999px"
                            }}
                            w="full"
                        >
                            <Box
                                h="full"
                                style={{
                                    backgroundColor: tokens.primary,
                                    width: "62%"
                                }}
                            />
                        </Box>
                    </Flex>
                </Flex>
            </Box>

            {/* Template Name & Tagline */}
            <HStack
                contentBetween
                gap={2}
                w="full"
            >
                <Flex
                    col
                    gap={0}
                    minW={0}
                >
                    <Text
                        color="fg.max"
                        fontSize="sm"
                        fontWeight="semibold"
                        truncate
                    >
                        {preset.name}
                    </Text>
                    <Text
                        color="fg.medium"
                        fontSize="xs"
                        truncate
                    >
                        {preset.tagline}
                    </Text>
                </Flex>

                {isActive && (
                    <Flex
                        align="center"
                        bg="primary"
                        boxSize="5"
                        color="primary.fg"
                        flexShrink={0}
                        justify="center"
                        rounded="full"
                    >
                        <LuCheck size={12} />
                    </Flex>
                )}
            </HStack>
        </dreamy.button>
    );
}

export function TemplatesControls({ editingMode }: TemplatesControlsProps) {
    const { theme, applyCuratedTheme } = useThemeCustomizer();
    const posthog = usePostHog();

    return (
        <ControlSection
            description="Complete ready-to-use Dreamy presets with matched surfaces, fonts, radii, and OKLCH tuning."
            title="Templates"
        >
            <Flex
                col
                gap={3}
                w="full"
            >
                {CURATED_THEMES.map((preset) => {
                    const preview = createThemeFromCuratedPreset(preset);
                    const isActive =
                        theme.backgrounds.light.toLowerCase() ===
                            preview.backgrounds.light.toLowerCase() &&
                        theme.backgrounds.dark.toLowerCase() ===
                            preview.backgrounds.dark.toLowerCase() &&
                        theme.primaryColor.light.toLowerCase() ===
                            preview.primaryColor.light.toLowerCase() &&
                        theme.primaryColor.dark.toLowerCase() ===
                            preview.primaryColor.dark.toLowerCase() &&
                        theme.secondaryColor.light.toLowerCase() ===
                            preview.secondaryColor.light.toLowerCase() &&
                        theme.secondaryColor.dark.toLowerCase() ===
                            preview.secondaryColor.dark.toLowerCase() &&
                        theme.fonts.body === preview.fonts.body &&
                        theme.fonts.heading === preview.fonts.heading &&
                        theme.radius === preview.radius;

                    return (
                        <TemplateCard
                            editingMode={editingMode}
                            isActive={isActive}
                            key={preset.id}
                            onSelect={() => {
                                posthog?.capture("theme_template_applied", {
                                    template_id: preset.id,
                                    template_name: preset.name
                                });
                                applyCuratedTheme(preset);
                            }}
                            preset={preset}
                        />
                    );
                })}
            </Flex>
        </ControlSection>
    );
}
