"use client";

import { Box, Button, Drawer, Field, Flex, Grid, Heading, Select, Slider, Text } from "@/ui";
import { useColorMode } from "@dreamy-ui/react";
import { usePostHog } from "@posthog/react";
import { LuArrowUpRight, LuRotateCcw } from "react-icons/lu";
import { Link as RouterLink } from "react-router";
import { dreamy } from "styled-system/jsx";
import {
    type ColorPreset,
    FONT_PRESETS,
    PRIMARY_COLOR_PRESETS,
    RADIUS_STEPS,
    SECONDARY_COLOR_PRESETS,
    findMatchingColorPresetId
} from "~/src/theme/presets";
import { useThemeCustomizer } from "./ThemeCustomizerContext";

const fontSelectItems = FONT_PRESETS.map((preset) => ({
    value: preset.id,
    label: preset.label,
    previewFontFamily: preset.previewFontFamily
}));

interface ColorSwatchGridProps {
    label: string;
    presets: readonly ColorPreset[];
    selectedId: string | null;
    highlightToken: "primary" | "secondary";
    onSelect: (preset: ColorPreset) => void;
}

function ColorSwatchGrid({
    label,
    presets,
    selectedId,
    highlightToken,
    onSelect
}: ColorSwatchGridProps) {
    const { colorMode } = useColorMode();

    return (
        <Flex
            col
            gap={2.5}
            w="full"
        >
            <Text
                color="fg.max"
                fontSize="sm"
                fontWeight="semibold"
            >
                {label}
            </Text>
            <Grid
                columns={3}
                gap={2}
                w="full"
            >
                {presets.map((preset) => {
                    const isSelected = selectedId === preset.id;
                    const dotColor = colorMode === "dark" ? preset.dark : preset.light;
                    const activeCssVar =
                        highlightToken === "primary"
                            ? "var(--colors-primary)"
                            : "var(--colors-secondary)";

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
        </Flex>
    );
}

export default function ThemeCustomizerDrawer() {
    const { theme, isModified, isOpen, setIsOpen, updateTheme, resetTheme } =
        useThemeCustomizer();
    const posthog = usePostHog();

    const radiusIndex = Math.max(0, RADIUS_STEPS.indexOf(theme.radius));
    const selectedPrimaryId = findMatchingColorPresetId(theme.primaryColor, PRIMARY_COLOR_PRESETS);
    const selectedSecondaryId = findMatchingColorPresetId(
        theme.secondaryColor,
        SECONDARY_COLOR_PRESETS
    );

    const fontSelectValue = FONT_PRESETS.some((f) => f.id === theme.fonts.body)
        ? theme.fonts.body
        : "default";

    return (
        <Drawer.Root
            onOpenChange={setIsOpen}
            open={isOpen}
            placement="left"
            scrollBehavior="inside"
            size="sm"
            variant="inset"
        >
            <Drawer.Content>
                <Drawer.Header
                    alignItems="flex-start"
                    flexDirection="column"
                    gap={1}
                    pb={4}
                    pr={12}
                    pt={5}
                    px={5}
                >
                    <Heading
                        render={<h2 />}
                        size="lg"
                    >
                        Make it yours
                    </Heading>
                    <Text
                        color="fg.medium"
                        fontSize="sm"
                        fontWeight="normal"
                    >
                        Change the theme to match your style.
                    </Text>
                </Drawer.Header>
                <Drawer.CloseButton
                    right={4}
                    top={4}
                />

                <Drawer.Body
                    gap={6}
                    px={5}
                    py={5}
                >
                    <Field.Root w="full">
                        <Field.Label
                            color="fg.max"
                            fontSize="sm"
                            fontWeight="semibold"
                        >
                            Font Family
                        </Field.Label>
                        <Select.Root
                            full
                            items={fontSelectItems}
                            onValueChange={(value) => {
                                if (value) {
                                    updateTheme({
                                        fonts: {
                                            body: value,
                                            heading: value,
                                            matchBodyForHeading: value !== "default"
                                        }
                                    });
                                }
                            }}
                            renderItem={(item) => (
                                <Text
                                    style={
                                        item.previewFontFamily
                                            ? { fontFamily: String(item.previewFontFamily) }
                                            : undefined
                                    }
                                    truncate
                                >
                                    {item.label}
                                </Text>
                            )}
                            size="md"
                            triggerVariant="outline"
                            value={fontSelectValue}
                        >
                            <Select.Trigger placeholder="Select font family" />
                            <Select.Content />
                        </Select.Root>
                    </Field.Root>

                    <ColorSwatchGrid
                        highlightToken="primary"
                        label="Primary Color"
                        onSelect={(preset) =>
                            updateTheme({
                                primaryColor: { light: preset.light, dark: preset.dark }
                            })
                        }
                        presets={PRIMARY_COLOR_PRESETS}
                        selectedId={selectedPrimaryId}
                    />

                    <ColorSwatchGrid
                        highlightToken="secondary"
                        label="Secondary Color"
                        onSelect={(preset) =>
                            updateTheme({
                                secondaryColor: { light: preset.light, dark: preset.dark }
                            })
                        }
                        presets={SECONDARY_COLOR_PRESETS}
                        selectedId={selectedSecondaryId}
                    />

                    <Flex
                        col
                        gap={2.5}
                        w="full"
                    >
                        <Text
                            color="fg.max"
                            fontSize="sm"
                            fontWeight="semibold"
                        >
                            Radius
                        </Text>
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
                                            bg={
                                                i <= radiusIndex
                                                    ? "primary.fg/80"
                                                    : "fg.medium/50"
                                            }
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
                            mt={1}
                            mx="10px"
                            pos="relative"
                        >
                            {RADIUS_STEPS.map((step, i) => {
                                const leftPercent = (i / (RADIUS_STEPS.length - 1)) * 100;
                                const isActive = i === radiusIndex;

                                return (
                                    <dreamy.button
                                        color={isActive ? "fg.max" : "fg.medium"}
                                        cursor="pointer"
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
                    </Flex>
                </Drawer.Body>

                <Drawer.Footer
                    justifyContent="space-between"
                    px={5}
                    py={3.5}
                >
                    <Button
                        onClick={() => {
                            posthog?.capture("theme_customizer_opened_full_builder", {
                                is_modified: isModified
                            });
                            setIsOpen(false);
                        }}
                        render={
                            <RouterLink
                                prefetch="intent"
                                to="/theme-builder"
                            />
                        }
                        rightIcon={<LuArrowUpRight />}
                        size="sm"
                        variant="ghost"
                    >
                        Full Theme Builder
                    </Button>
                    <Button
                        disabled={!isModified}
                        leftIcon={<LuRotateCcw />}
                        onClick={() => {
                            posthog?.capture("theme_preset_reset", { location: "drawer" });
                            resetTheme();
                        }}
                        size="sm"
                        variant="outline"
                    >
                        Reset
                    </Button>
                </Drawer.Footer>
            </Drawer.Content>
        </Drawer.Root>
    );
}
