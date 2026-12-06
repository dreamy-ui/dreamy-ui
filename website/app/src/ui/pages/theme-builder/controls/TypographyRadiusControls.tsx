"use client";

import { Divider, Flex, Grid, HStack, Switch, Text } from "@/ui";
import { dreamy } from "styled-system/jsx";
import { FONT_PRESETS, type FontPreset, MONO_FONT_PRESETS } from "~/src/theme/presets";
import { useThemeCustomizer } from "~/src/ui/global/ThemeCustomizerContext";
import { ControlSection } from "./ControlPrimitives";

function FontButtonGrid({
    presets,
    selectedId,
    onSelect,
    specimen = "Aa",
    columns = 2
}: {
    presets: readonly FontPreset[];
    selectedId: string;
    onSelect: (id: string) => void;
    specimen?: string;
    columns?: 2 | 3;
}) {
    return (
        <Grid
            columns={columns}
            gap={2}
            w="full"
        >
            {presets.map((preset) => {
                const isSelected = selectedId === preset.id;
                const displayLabel =
                    preset.id === "default" && specimen === "Aa" ? "Geist / Manrope" : preset.label;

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
                        boxShadow={isSelected ? "0 0 0 1px var(--colors-primary)" : "none"}
                        cursor="pointer"
                        display="flex"
                        gap={2.5}
                        key={preset.id}
                        minW={0}
                        onClick={() => onSelect(preset.id)}
                        px={2.5}
                        py={2}
                        rounded="l1"
                        textAlign="left"
                        transition="border-color 0.15s, background-color 0.15s, box-shadow 0.15s"
                        type="button"
                    >
                        <Text
                            color={isSelected ? "primary" : "fg.max"}
                            flexShrink={0}
                            fontSize="sm"
                            fontWeight="semibold"
                            style={
                                preset.previewFontFamily
                                    ? { fontFamily: preset.previewFontFamily }
                                    : undefined
                            }
                        >
                            {specimen}
                        </Text>
                        <Text
                            color="fg"
                            fontSize="xs"
                            fontWeight="medium"
                            style={
                                preset.previewFontFamily
                                    ? { fontFamily: preset.previewFontFamily }
                                    : undefined
                            }
                            truncate
                        >
                            {displayLabel}
                        </Text>
                    </dreamy.button>
                );
            })}
        </Grid>
    );
}

export function TypographyRadiusControls() {
    const { theme, updateTheme } = useThemeCustomizer();

    const bodyValue = FONT_PRESETS.some((f) => f.id === theme.fonts.body)
        ? theme.fonts.body
        : "default";
    const headingValue = FONT_PRESETS.some((f) => f.id === theme.fonts.heading)
        ? theme.fonts.heading
        : "default";
    const monoValue = MONO_FONT_PRESETS.some((f) => f.id === theme.fonts.mono)
        ? theme.fonts.mono
        : "default";

    return (
        <Flex
            col
            gap={6}
            w="full"
        >
            {/* Body Font */}
            <ControlSection
                description="Applied to body copy and UI controls (fonts.body)."
                title="Body Font"
            >
                <FontButtonGrid
                    onSelect={(value) => {
                        updateTheme({
                            fonts: {
                                body: value,
                                ...(theme.fonts.matchBodyForHeading ? { heading: value } : {})
                            }
                        });
                    }}
                    presets={FONT_PRESETS}
                    selectedId={bodyValue}
                />
            </ControlSection>

            <Divider />

            {/* Heading Font */}
            <ControlSection
                action={
                    <HStack gap={2}>
                        <Text
                            color="fg.medium"
                            fontSize="xs"
                        >
                            Match body
                        </Text>
                        <Switch
                            checked={theme.fonts.matchBodyForHeading}
                            onCheckedChange={(details) => {
                                const checked =
                                    typeof details === "boolean" ? details : Boolean(details);
                                updateTheme({
                                    fonts: {
                                        matchBodyForHeading: checked,
                                        ...(checked ? { heading: theme.fonts.body } : {})
                                    }
                                });
                            }}
                            size="sm"
                        />
                    </HStack>
                }
                description={
                    theme.fonts.matchBodyForHeading
                        ? "Headings inherit your Body Font (omitted in preset export)."
                        : "Applied to headings and display typography (fonts.heading)."
                }
                title="Heading Font"
            >
                {!theme.fonts.matchBodyForHeading && (
                    <FontButtonGrid
                        onSelect={(value) => {
                            updateTheme({
                                fonts: { heading: value }
                            });
                        }}
                        presets={FONT_PRESETS}
                        selectedId={headingValue}
                    />
                )}
            </ControlSection>

            <Divider />

            {/* Monospace Font */}
            <ControlSection
                description="Used for code, invoice IDs, shortcuts, and tabular metrics (fonts.mono)."
                title="Monospace Font"
            >
                <Flex
                    col
                    gap={2}
                    w="full"
                >
                    {MONO_FONT_PRESETS.map((preset) => {
                        const isSelected = monoValue === preset.id;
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
                                justifyContent="space-between"
                                key={preset.id}
                                onClick={() => updateTheme({ fonts: { mono: preset.id } })}
                                px={3}
                                py={2}
                                rounded="l1"
                                transition="border-color 0.15s, background-color 0.15s, box-shadow 0.15s"
                                type="button"
                                w="full"
                            >
                                <Text
                                    color="fg"
                                    fontSize="xs"
                                    fontWeight="medium"
                                    style={
                                        preset.previewFontFamily
                                            ? { fontFamily: preset.previewFontFamily }
                                            : undefined
                                    }
                                >
                                    {preset.label}
                                </Text>
                                <Text
                                    color={isSelected ? "primary" : "fg.medium"}
                                    fontSize="xs"
                                    style={
                                        preset.previewFontFamily
                                            ? { fontFamily: preset.previewFontFamily }
                                            : { fontFamily: "var(--fonts-mono)" }
                                    }
                                >
                                    0123 · $48k
                                </Text>
                            </dreamy.button>
                        );
                    })}
                </Flex>
            </ControlSection>
        </Flex>
    );
}
