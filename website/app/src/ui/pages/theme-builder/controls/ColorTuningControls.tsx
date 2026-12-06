"use client";

import { Box, Button, Divider, Flex, Grid, HStack, Text } from "@/ui";
import { getColorHue, getContrastRatio } from "@dreamy-ui/panda-preset/runtime";
import { useMemo, useState } from "react";
import { LuSparkles } from "react-icons/lu";
import { dreamy } from "styled-system/jsx";
import { resolveCurrentThemeTokens } from "~/src/theme/presets";
import { useThemeCustomizer } from "~/src/ui/global/ThemeCustomizerContext";
import {
    ContrastBadge,
    ControlSection,
    ModeLinkToggle,
    TuningSliderRow
} from "./ControlPrimitives";

export interface ColorTuningControlsProps {
    editingMode: "light" | "dark";
}

const HUE_PRESETS = [
    { label: "Red", hue: 25, preview: "oklch(0.65 0.18 25)" },
    { label: "Orange", hue: 50, preview: "oklch(0.72 0.16 50)" },
    { label: "Amber", hue: 75, preview: "oklch(0.76 0.15 75)" },
    { label: "Green", hue: 145, preview: "oklch(0.68 0.16 145)" },
    { label: "Teal", hue: 180, preview: "oklch(0.68 0.14 180)" },
    { label: "Cyan", hue: 210, preview: "oklch(0.70 0.14 210)" },
    { label: "Blue", hue: 245, preview: "oklch(0.64 0.16 245)" },
    { label: "Violet", hue: 285, preview: "oklch(0.62 0.18 285)" },
    { label: "Pink", hue: 340, preview: "oklch(0.68 0.18 340)" }
] as const;

const HUE_GRADIENT =
    "linear-gradient(to right, oklch(0.68 0.15 0), oklch(0.72 0.15 60), oklch(0.70 0.15 120), oklch(0.70 0.15 180), oklch(0.65 0.15 240), oklch(0.65 0.15 300), oklch(0.68 0.15 360))";

const ALPHA_PREVIEW_STEPS = [50, 100, 200, 300, 500, 700, 950] as const;

export function ColorTuningControls({ editingMode }: ColorTuningControlsProps) {
    const { theme, updateTheme } = useThemeCustomizer();
    const [linkFg, setLinkFg] = useState(true);
    const [linkAlpha, setLinkAlpha] = useState(true);

    const resolvedTokens = useMemo(() => resolveCurrentThemeTokens(theme), [theme]);
    const active = editingMode === "dark" ? resolvedTokens.dark : resolvedTokens.light;

    const fgTuning = theme.colorTuning.fg;
    const alphaTuning = theme.colorTuning.alpha;

    const setFgChroma = (val: number) => {
        updateTheme({
            colorTuning: {
                fg: {
                    chroma: linkFg ? { light: val, dark: val } : { [editingMode]: val }
                }
            }
        });
    };

    const setFgLightness = (key: "max" | "normal" | "medium" | "disabled", val: number) => {
        updateTheme({
            colorTuning: {
                fg: {
                    lightness: {
                        [key]: linkFg ? { light: val, dark: val } : { [editingMode]: val }
                    }
                }
            }
        });
    };

    const setAlphaHue = (val: number) => {
        updateTheme({
            colorTuning: {
                alpha: {
                    hue: linkAlpha ? { light: val, dark: val } : { [editingMode]: val }
                }
            }
        });
    };

    const setAlphaChroma = (val: number) => {
        updateTheme({
            colorTuning: {
                alpha: {
                    chroma: linkAlpha ? { light: val, dark: val } : { [editingMode]: val }
                }
            }
        });
    };

    const handleMatchPrimaryHue = () => {
        const lightHue = getColorHue(theme.primaryColor.light);
        const darkHue = getColorHue(theme.primaryColor.dark);
        const currentChroma = alphaTuning.chroma[editingMode];
        const nextChroma = currentChroma === 0 ? 0.016 : currentChroma;

        updateTheme({
            colorTuning: {
                alpha: {
                    hue: linkAlpha
                        ? { light: lightHue, dark: darkHue }
                        : { [editingMode]: editingMode === "dark" ? darkHue : lightHue },
                    chroma:
                        currentChroma === 0
                            ? { light: nextChroma, dark: nextChroma }
                            : undefined
                }
            }
        });
    };

    const formatSigned = (v: number) => `${v > 0 ? "+" : ""}${v.toFixed(2)}`;

    const fgRows = [
        { key: "max" as const, label: "fg.max", color: active.fgMax, minAA: 7 },
        { key: "normal" as const, label: "fg", color: active.fg, minAA: 4.5 },
        { key: "medium" as const, label: "fg.medium", color: active.fgMedium, minAA: 3 },
        { key: "disabled" as const, label: "fg.disabled", color: active.fgDisabled, minAA: 2 }
    ];

    return (
        <Flex
            col
            gap={5}
            w="full"
        >
            {/* Foreground Tuning */}
            <ControlSection
                action={
                    <ModeLinkToggle
                        linked={linkFg}
                        onToggle={() => setLinkFg((prev) => !prev)}
                    />
                }
                description="Tune OKLCH tint intensity and per-token lightness offsets for auto-generated text."
                title="Foreground"
            >
                <Flex
                    col
                    gap={4}
                    w="full"
                >
                    <TuningSliderRow
                        defaultValue={1}
                        formatValue={(v) => `${v.toFixed(2)}×`}
                        label="Chroma scale"
                        max={3}
                        min={0}
                        onChange={setFgChroma}
                        step={0.05}
                        value={fgTuning.chroma[editingMode]}
                    />

                    <Flex
                        bg="bg.subtle"
                        border="1px solid"
                        borderColor="border.muted"
                        col
                        gap={3.5}
                        p={3}
                        rounded="l2"
                        w="full"
                    >
                        <Text
                            color="fg.medium"
                            fontSize="2xs"
                            fontWeight="semibold"
                            letterSpacing="wide"
                            textTransform="uppercase"
                        >
                            Lightness Offsets (OKLCH)
                        </Text>

                        {fgRows.map((row) => (
                            <TuningSliderRow
                                defaultValue={0}
                                formatValue={formatSigned}
                                key={row.key}
                                label={row.label}
                                max={0.25}
                                min={-0.25}
                                onChange={(val) => setFgLightness(row.key, val)}
                                rightSlot={
                                    <ContrastBadge
                                        minAA={row.minAA}
                                        ratio={getContrastRatio(row.color, active.bg)}
                                    />
                                }
                                step={0.01}
                                swatchColor={row.color}
                                value={fgTuning.lightness[row.key][editingMode]}
                            />
                        ))}
                    </Flex>
                </Flex>
            </ControlSection>

            <Divider />

            {/* Alpha & Borders Tuning */}
            <ControlSection
                action={
                    <HStack gap={1}>
                        <Button
                            leftIcon={<LuSparkles />}
                            onClick={handleMatchPrimaryHue}
                            size="xs"
                            variant="ghost"
                        >
                            Match Primary
                        </Button>
                        <ModeLinkToggle
                            linked={linkAlpha}
                            onToggle={() => setLinkAlpha((prev) => !prev)}
                        />
                    </HStack>
                }
                description="Tints alpha.50–950 overlays and border tokens (border, border.muted, border.hover)."
                title="Alpha & Borders"
            >
                <Flex
                    col
                    gap={4}
                    w="full"
                >
                    <TuningSliderRow
                        defaultValue={245}
                        formatValue={(v) => `${Math.round(v)}°`}
                        label="OKLCH Hue"
                        max={360}
                        min={0}
                        onChange={setAlphaHue}
                        step={1}
                        thumbColor={`oklch(0.68 0.16 ${alphaTuning.hue[editingMode]})`}
                        trackBackground={HUE_GRADIENT}
                        value={alphaTuning.hue[editingMode]}
                    />

                    {/* Quick hue chips */}
                    <HStack
                        flexWrap="wrap"
                        gap={1.5}
                        w="full"
                    >
                        {HUE_PRESETS.map((chip) => {
                            const isSelected = Math.abs(alphaTuning.hue[editingMode] - chip.hue) <= 5;
                            return (
                                <dreamy.button
                                    aria-label={`Set alpha hue to ${chip.label} (${chip.hue}°)`}
                                    border="2px solid"
                                    borderColor={isSelected ? "fg.max" : "transparent"}
                                    boxSize="5.5"
                                    cursor="pointer"
                                    key={chip.label}
                                    onClick={() => setAlphaHue(chip.hue)}
                                    p="2px"
                                    rounded="full"
                                    title={`${chip.label} (${chip.hue}°)`}
                                    type="button"
                                >
                                    <Box
                                        boxSize="full"
                                        rounded="full"
                                        style={{ backgroundColor: chip.preview }}
                                    />
                                </dreamy.button>
                            );
                        })}
                    </HStack>

                    <TuningSliderRow
                        defaultValue={0}
                        formatValue={(v) => v.toFixed(3)}
                        label="Tint Chroma"
                        max={0.06}
                        min={0}
                        onChange={setAlphaChroma}
                        step={0.002}
                        value={alphaTuning.chroma[editingMode]}
                    />

                    <HStack
                        contentBetween
                        mt={-2}
                        w="full"
                    >
                        {(
                            [
                                { label: "Neutral", val: 0 },
                                { label: "Subtle", val: 0.012 },
                                { label: "Tinted", val: 0.024 },
                                { label: "Bold", val: 0.045 }
                            ] as const
                        ).map((tier) => (
                            <dreamy.button
                                color={
                                    Math.abs(alphaTuning.chroma[editingMode] - tier.val) < 0.003
                                        ? "fg.max"
                                        : "fg.medium"
                                }
                                cursor="pointer"
                                fontSize="2xs"
                                fontWeight={
                                    Math.abs(alphaTuning.chroma[editingMode] - tier.val) < 0.003
                                        ? "semibold"
                                        : "normal"
                                }
                                key={tier.label}
                                onClick={() => setAlphaChroma(tier.val)}
                                type="button"
                            >
                                {tier.label}
                            </dreamy.button>
                        ))}
                    </HStack>

                    {/* Live alpha ramp strip */}
                    <Flex
                        col
                        gap={1.5}
                        w="full"
                    >
                        <Text
                            color="fg.medium"
                            fontSize="2xs"
                        >
                            Live alpha.* ramp (borders use 50 / 200 / 300)
                        </Text>
                        <Grid
                            gap={1}
                            gridTemplateColumns="repeat(7, minmax(0, 1fr))"
                            w="full"
                        >
                            {ALPHA_PREVIEW_STEPS.map((step) => (
                                <Flex
                                    align="center"
                                    col
                                    gap={1}
                                    key={step}
                                >
                                    <Box
                                        border="1px solid"
                                        borderColor="border.muted"
                                        h={6}
                                        rounded="l05"
                                        style={{ backgroundColor: active.alpha[step] }}
                                        w="full"
                                    />
                                    <Text
                                        color="fg.medium"
                                        fontFamily="mono"
                                        fontSize="2xs"
                                    >
                                        {step}
                                    </Text>
                                </Flex>
                            ))}
                        </Grid>
                    </Flex>
                </Flex>
            </ControlSection>
        </Flex>
    );
}
