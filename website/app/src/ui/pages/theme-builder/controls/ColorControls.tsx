"use client";

import { Box, Button, Divider, Flex, Grid, HStack, Slider, Text } from "@/ui";
import { getContrastColor, getContrastRatio } from "@dreamy-ui/panda-preset/runtime";
import { useMemo } from "react";
import { dreamy } from "styled-system/jsx";
import {
    type ColorPreset,
    DARK_BG_PRESETS,
    LIGHT_BG_PRESETS,
    PRIMARY_COLOR_PRESETS,
    RADIUS_STEPS,
    SECONDARY_COLOR_PRESETS,
    findMatchingColorPresetId,
    resolveCurrentThemeTokens
} from "~/src/theme/presets";
import { useThemeCustomizer } from "~/src/ui/global/ThemeCustomizerContext";
import { ColorInputRow, ContrastBadge, ControlSection } from "./ControlPrimitives";

export interface ColorControlsProps {
    editingMode: "light" | "dark";
}

function DrawerStyleColorGrid({
    presets,
    selectedId,
    editingMode,
    highlightToken,
    onSelect
}: {
    presets: readonly ColorPreset[];
    selectedId: string | null;
    editingMode: "light" | "dark";
    highlightToken: "primary" | "secondary";
    onSelect: (preset: ColorPreset) => void;
}) {
    const activeCssVar =
        highlightToken === "primary" ? "var(--colors-primary)" : "var(--colors-secondary)";

    return (
        <Grid
            columns={3}
            gap={2}
            w="full"
        >
            {presets.map((preset) => {
                const isSelected = selectedId === preset.id;
                const dotColor = preset[editingMode];

                return (
                    <dreamy.button
                        _hover={{
                            bg: "alpha.50",
                            borderColor: isSelected ? highlightToken : "border.hover"
                        }}
                        alignItems="center"
                        aria-pressed={isSelected}
                        bg={isSelected ? "alpha.50" : "transparent"}
                        border="1px solid"
                        borderColor={isSelected ? highlightToken : "border"}
                        boxShadow={isSelected ? `0 0 0 1px ${activeCssVar}` : "none"}
                        cursor="pointer"
                        display="flex"
                        gap={2}
                        key={preset.id}
                        minW={0}
                        onClick={() => onSelect(preset)}
                        px={2.5}
                        py={1.5}
                        rounded="l1"
                        transition="border-color 0.15s, background-color 0.15s, box-shadow 0.15s"
                        type="button"
                    >
                        <Box
                            border="1px solid"
                            borderColor="alpha.200"
                            boxSize="3"
                            flexShrink={0}
                            rounded="full"
                            style={{ backgroundColor: dotColor }}
                        />
                        <Text
                            color="fg"
                            fontSize="xs"
                            fontWeight="medium"
                            truncate
                        >
                            {preset.label}
                        </Text>
                    </dreamy.button>
                );
            })}
        </Grid>
    );
}

export function ColorControls({ editingMode }: ColorControlsProps) {
    const { theme, updateTheme } = useThemeCustomizer();

    const resolvedTokens = useMemo(() => resolveCurrentThemeTokens(theme), [theme]);
    const activeTokens = editingMode === "dark" ? resolvedTokens.dark : resolvedTokens.light;

    const selectedPrimaryId = findMatchingColorPresetId(theme.primaryColor, PRIMARY_COLOR_PRESETS);
    const selectedSecondaryId = findMatchingColorPresetId(
        theme.secondaryColor,
        SECONDARY_COLOR_PRESETS
    );

    const bgPresets = editingMode === "dark" ? DARK_BG_PRESETS : LIGHT_BG_PRESETS;
    const currentBg = theme.backgrounds[editingMode];
    const currentPrimary = theme.primaryColor[editingMode];
    const currentSecondary = theme.secondaryColor[editingMode];

    const primaryContrast = getContrastRatio(activeTokens.primary, activeTokens.primaryFg);
    const secondaryContrast = getContrastRatio(activeTokens.secondary, activeTokens.secondaryFg);
    const radiusIndex = Math.max(0, RADIUS_STEPS.indexOf(theme.radius));

    return (
        <Flex
            col
            gap={6}
            w="full"
        >
            {/* Border Radius */}
            <ControlSection
                action={
                    <Text
                        color="primary"
                        fontFamily="mono"
                        fontSize="xs"
                        fontWeight="semibold"
                    >
                        rounded: &quot;{theme.radius}&quot;
                    </Text>
                }
                description="Drives l05, l1, l2, l3 and nested container radii p-2 through p-6."
                title="Border Radius"
            >
                <Flex
                    col
                    gap={3}
                    w="full"
                >
                    <Slider.Root
                        aria-label="Border radius"
                        max={RADIUS_STEPS.length - 1}
                        min={0}
                        onValueChange={(index) => {
                            const step = RADIUS_STEPS[index];
                            if (step) updateTheme({ radius: step });
                        }}
                        size="sm"
                        step={1}
                        value={radiusIndex}
                    >
                        <Slider.Track>
                            <Slider.FilledTrack />
                            {RADIUS_STEPS.map((step, i) => (
                                <Slider.Mark
                                    key={step}
                                    pointerEvents="none"
                                    value={i}
                                >
                                    <Box
                                        bg={i <= radiusIndex ? "primary.fg/80" : "fg.medium/50"}
                                        boxSize="1"
                                        rounded="full"
                                    />
                                </Slider.Mark>
                            ))}
                            <Slider.Thumb />
                        </Slider.Track>
                    </Slider.Root>

                    <Box
                        h={5}
                        mx="8px"
                        pos="relative"
                    >
                        {RADIUS_STEPS.map((step, i) => {
                            const leftPercent = (i / (RADIUS_STEPS.length - 1)) * 100;
                            const isActive = i === radiusIndex;

                            return (
                                <dreamy.button
                                    color={isActive ? "fg.max" : "fg.medium"}
                                    cursor="pointer"
                                    fontFamily="mono"
                                    fontSize="xs"
                                    fontWeight={isActive ? "semibold" : "normal"}
                                    key={step}
                                    onClick={() => updateTheme({ radius: step })}
                                    pos="absolute"
                                    style={{
                                        left: `${leftPercent}%`,
                                        transform: "translateX(-50%)"
                                    }}
                                    top={0}
                                    type="button"
                                >
                                    {step}
                                </dreamy.button>
                            );
                        })}
                    </Box>

                    <Grid
                        columns={4}
                        gap={2}
                        mt={1}
                        w="full"
                    >
                        {(["l05", "l1", "l2", "l3"] as const).map((tokenName) => (
                            <Flex
                                align="center"
                                bg="bg.subtle"
                                border="1px solid"
                                borderColor="border"
                                col
                                gap={1.5}
                                key={tokenName}
                                p={2.5}
                                rounded={tokenName}
                            >
                                <Box
                                    borderLeft="2px solid"
                                    borderTop="2px solid"
                                    borderColor="primary"
                                    boxSize="5"
                                    roundedTopLeft={tokenName}
                                />
                                <Text
                                    color="fg.medium"
                                    fontFamily="mono"
                                    fontSize="2xs"
                                >
                                    {tokenName}
                                </Text>
                            </Flex>
                        ))}
                    </Grid>
                </Flex>
            </ControlSection>

            <Divider />

            {/* Primary Color */}
            <ControlSection
                action={<ContrastBadge ratio={primaryContrast} />}
                title="Primary Color"
            >
                <Flex
                    col
                    gap={3}
                    w="full"
                >
                    <ColorInputRow
                        ariaLabel={`Primary color (${editingMode})`}
                        label={editingMode === "dark" ? "Dark" : "Light"}
                        onChange={(val) =>
                            updateTheme({
                                primaryColor: { [editingMode]: val }
                            })
                        }
                        value={currentPrimary}
                    />

                    <DrawerStyleColorGrid
                        editingMode={editingMode}
                        highlightToken="primary"
                        onSelect={(preset) =>
                            updateTheme({
                                primaryColor: {
                                    light: preset.light,
                                    dark: preset.dark
                                }
                            })
                        }
                        presets={PRIMARY_COLOR_PRESETS}
                        selectedId={selectedPrimaryId}
                    />

                    {/* Primary Button Text Color */}
                    <Flex
                        bg="bg.subtle"
                        border="1px solid"
                        borderColor="border.muted"
                        col
                        gap={2}
                        p={2.5}
                        rounded="l2"
                        w="full"
                    >
                        <HStack
                            contentBetween
                            w="full"
                        >
                            <Text
                                color="fg.medium"
                                fontSize="xs"
                                fontWeight="medium"
                            >
                                Button text (primary.fg)
                            </Text>
                            <HStack gap={1}>
                                <Button
                                    onClick={() =>
                                        updateTheme({
                                            buttonPrimaryTextColor: { mode: "auto" }
                                        })
                                    }
                                    size="xs"
                                    variant={
                                        theme.buttonPrimaryTextColor.mode === "auto"
                                            ? "solid"
                                            : "ghost"
                                    }
                                >
                                    Auto
                                </Button>
                                <Button
                                    onClick={() =>
                                        updateTheme({
                                            buttonPrimaryTextColor: {
                                                mode: "custom",
                                                light:
                                                    theme.buttonPrimaryTextColor.mode === "custom"
                                                        ? theme.buttonPrimaryTextColor.light
                                                        : getContrastColor(
                                                              theme.primaryColor.light
                                                          ),
                                                dark:
                                                    theme.buttonPrimaryTextColor.mode === "custom"
                                                        ? theme.buttonPrimaryTextColor.dark
                                                        : getContrastColor(theme.primaryColor.dark)
                                            }
                                        })
                                    }
                                    size="xs"
                                    variant={
                                        theme.buttonPrimaryTextColor.mode === "custom"
                                            ? "solid"
                                            : "ghost"
                                    }
                                >
                                    Custom
                                </Button>
                            </HStack>
                        </HStack>

                        {theme.buttonPrimaryTextColor.mode === "custom" ? (
                            <ColorInputRow
                                ariaLabel={`Primary button text (${editingMode})`}
                                label={editingMode === "dark" ? "Dark" : "Light"}
                                onChange={(val) =>
                                    updateTheme({
                                        buttonPrimaryTextColor: {
                                            mode: "custom",
                                            [editingMode]: val
                                        }
                                    })
                                }
                                value={theme.buttonPrimaryTextColor[editingMode]}
                            />
                        ) : (
                            <HStack
                                contentBetween
                                w="full"
                            >
                                <Text
                                    color="fg.medium"
                                    fontSize="xs"
                                >
                                    Auto-resolved contrast
                                </Text>
                                <HStack gap={1.5}>
                                    <Box
                                        border="1px solid"
                                        borderColor="alpha.300"
                                        boxSize="3"
                                        rounded="full"
                                        style={{ backgroundColor: activeTokens.primaryFg }}
                                    />
                                    <Text
                                        color="fg"
                                        fontFamily="mono"
                                        fontSize="xs"
                                    >
                                        {activeTokens.primaryFg}
                                    </Text>
                                </HStack>
                            </HStack>
                        )}
                    </Flex>
                </Flex>
            </ControlSection>

            <Divider />

            {/* Secondary Color */}
            <ControlSection
                action={<ContrastBadge ratio={secondaryContrast} />}
                title="Secondary Color"
            >
                <Flex
                    col
                    gap={3}
                    w="full"
                >
                    <ColorInputRow
                        ariaLabel={`Secondary color (${editingMode})`}
                        label={editingMode === "dark" ? "Dark" : "Light"}
                        onChange={(val) =>
                            updateTheme({
                                secondaryColor: { [editingMode]: val }
                            })
                        }
                        value={currentSecondary}
                    />

                    <DrawerStyleColorGrid
                        editingMode={editingMode}
                        highlightToken="secondary"
                        onSelect={(preset) =>
                            updateTheme({
                                secondaryColor: {
                                    light: preset.light,
                                    dark: preset.dark
                                }
                            })
                        }
                        presets={SECONDARY_COLOR_PRESETS}
                        selectedId={selectedSecondaryId}
                    />

                    {/* Secondary Button Text Color */}
                    <Flex
                        bg="bg.subtle"
                        border="1px solid"
                        borderColor="border.muted"
                        col
                        gap={2}
                        p={2.5}
                        rounded="l2"
                        w="full"
                    >
                        <HStack
                            contentBetween
                            w="full"
                        >
                            <Text
                                color="fg.medium"
                                fontSize="xs"
                                fontWeight="medium"
                            >
                                Button text (secondary.fg)
                            </Text>
                            <HStack gap={1}>
                                <Button
                                    onClick={() =>
                                        updateTheme({
                                            buttonSecondaryTextColor: { mode: "auto" }
                                        })
                                    }
                                    size="xs"
                                    variant={
                                        theme.buttonSecondaryTextColor.mode === "auto"
                                            ? "solid"
                                            : "ghost"
                                    }
                                >
                                    Auto
                                </Button>
                                <Button
                                    onClick={() =>
                                        updateTheme({
                                            buttonSecondaryTextColor: {
                                                mode: "custom",
                                                light:
                                                    theme.buttonSecondaryTextColor.mode === "custom"
                                                        ? theme.buttonSecondaryTextColor.light
                                                        : getContrastColor(
                                                              theme.secondaryColor.light
                                                          ),
                                                dark:
                                                    theme.buttonSecondaryTextColor.mode === "custom"
                                                        ? theme.buttonSecondaryTextColor.dark
                                                        : getContrastColor(
                                                              theme.secondaryColor.dark
                                                          )
                                            }
                                        })
                                    }
                                    size="xs"
                                    variant={
                                        theme.buttonSecondaryTextColor.mode === "custom"
                                            ? "solid"
                                            : "ghost"
                                    }
                                >
                                    Custom
                                </Button>
                            </HStack>
                        </HStack>

                        {theme.buttonSecondaryTextColor.mode === "custom" ? (
                            <ColorInputRow
                                ariaLabel={`Secondary button text (${editingMode})`}
                                label={editingMode === "dark" ? "Dark" : "Light"}
                                onChange={(val) =>
                                    updateTheme({
                                        buttonSecondaryTextColor: {
                                            mode: "custom",
                                            [editingMode]: val
                                        }
                                    })
                                }
                                value={theme.buttonSecondaryTextColor[editingMode]}
                            />
                        ) : (
                            <HStack
                                contentBetween
                                w="full"
                            >
                                <Text
                                    color="fg.medium"
                                    fontSize="xs"
                                >
                                    Auto-resolved contrast
                                </Text>
                                <HStack gap={1.5}>
                                    <Box
                                        border="1px solid"
                                        borderColor="alpha.300"
                                        boxSize="3"
                                        rounded="full"
                                        style={{ backgroundColor: activeTokens.secondaryFg }}
                                    />
                                    <Text
                                        color="fg"
                                        fontFamily="mono"
                                        fontSize="xs"
                                    >
                                        {activeTokens.secondaryFg}
                                    </Text>
                                </HStack>
                            </HStack>
                        )}
                    </Flex>
                </Flex>
            </ControlSection>

            <Divider />

            {/* Backgrounds */}
            <ControlSection
                description="Drives bg.surface, bg.subtle, bg.muted, bg.panel, and auto-generated fg tokens."
                title={`Background (${editingMode === "dark" ? "Dark" : "Light"})`}
            >
                <Flex
                    col
                    gap={3}
                    w="full"
                >
                    <ColorInputRow
                        ariaLabel={`Background (${editingMode})`}
                        label={editingMode === "dark" ? "Dark" : "Light"}
                        onChange={(val) =>
                            updateTheme({
                                backgrounds: { [editingMode]: val }
                            })
                        }
                        value={currentBg}
                    />

                    <Grid
                        columns={3}
                        gap={2}
                        w="full"
                    >
                        {bgPresets.map((preset) => {
                            const isSelected =
                                currentBg.trim().toLowerCase() === preset.value.toLowerCase();
                            return (
                                <dreamy.button
                                    _hover={{
                                        bg: "alpha.50",
                                        borderColor: isSelected ? "primary" : "border.hover"
                                    }}
                                    alignItems="center"
                                    aria-pressed={isSelected}
                                    bg={isSelected ? "alpha.50" : "transparent"}
                                    border="1px solid"
                                    borderColor={isSelected ? "primary" : "border"}
                                    boxShadow={
                                        isSelected ? "0 0 0 1px var(--colors-primary)" : "none"
                                    }
                                    cursor="pointer"
                                    display="flex"
                                    gap={2}
                                    key={preset.id}
                                    minW={0}
                                    onClick={() =>
                                        updateTheme({
                                            backgrounds: { [editingMode]: preset.value }
                                        })
                                    }
                                    px={2.5}
                                    py={1.5}
                                    rounded="l1"
                                    transition="border-color 0.15s, background-color 0.15s, box-shadow 0.15s"
                                    type="button"
                                >
                                    <Box
                                        border="1px solid"
                                        borderColor="alpha.300"
                                        boxSize="3"
                                        flexShrink={0}
                                        rounded="full"
                                        style={{ backgroundColor: preset.value }}
                                    />
                                    <Text
                                        color="fg"
                                        fontSize="xs"
                                        fontWeight="medium"
                                        truncate
                                    >
                                        {preset.label}
                                    </Text>
                                </dreamy.button>
                            );
                        })}
                    </Grid>

                    {/* Derived surface strip */}
                    <Grid
                        columns={5}
                        gap={1.5}
                        w="full"
                    >
                        {(
                            [
                                { label: "bg", color: activeTokens.bg },
                                { label: "surface", color: activeTokens.bgSurface },
                                { label: "subtle", color: activeTokens.bgSubtle },
                                { label: "muted", color: activeTokens.bgMuted },
                                { label: "panel", color: activeTokens.bgPanel }
                            ] as const
                        ).map((surface) => (
                            <Flex
                                align="center"
                                col
                                gap={1}
                                key={surface.label}
                            >
                                <Box
                                    border="1px solid"
                                    borderColor="border"
                                    h={6}
                                    rounded="l1"
                                    style={{ backgroundColor: surface.color }}
                                    w="full"
                                />
                                <Text
                                    color="fg.medium"
                                    fontFamily="mono"
                                    fontSize="2xs"
                                >
                                    {surface.label}
                                </Text>
                            </Flex>
                        ))}
                    </Grid>
                </Flex>
            </ControlSection>
        </Flex>
    );
}
