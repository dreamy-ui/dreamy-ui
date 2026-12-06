"use client";

import { Badge, Box, Flex, HStack, IconButton, Slider, Text, Tooltip } from "@/ui";
import { isValidCssColor } from "@dreamy-ui/panda-preset/runtime";
import { type ReactNode, useEffect, useState } from "react";
import { LuLink2, LuRotateCcw, LuUnlink2 } from "react-icons/lu";
import { dreamy } from "styled-system/jsx";

export interface ControlSectionProps {
    title: string;
    description?: string;
    action?: ReactNode;
    children: ReactNode;
}

export function ControlSection({ title, description, action, children }: ControlSectionProps) {
    return (
        <Flex
            col
            gap={3}
            w="full"
        >
            <Flex
                col
                gap={0.5}
                w="full"
            >
                <HStack
                    contentBetween
                    gap={2}
                    w="full"
                >
                    <Text
                        color="fg.max"
                        fontSize="xs"
                        fontWeight="semibold"
                        letterSpacing="wide"
                        textTransform="uppercase"
                    >
                        {title}
                    </Text>
                    {action}
                </HStack>
                {description && (
                    <Text
                        color="fg.medium"
                        fontSize="xs"
                    >
                        {description}
                    </Text>
                )}
            </Flex>
            {children}
        </Flex>
    );
}

export interface ContrastBadgeProps {
    ratio: number;
    minAA?: number;
}

export function ContrastBadge({ ratio, minAA = 4.5 }: ContrastBadgeProps) {
    const rounded = ratio.toFixed(1);
    const level = ratio >= 7 ? "AAA" : ratio >= minAA ? "AA" : "Low";
    const scheme = ratio >= minAA ? "success" : ratio >= 3 ? "warning" : "error";

    return (
        <Badge
            fontFamily="mono"
            px={1.5}
            py={0.5}
            rounded="l1"
            scheme={scheme}
            textTransform="none"
            variant="subtle"
        >
            {rounded}:1 {level}
        </Badge>
    );
}

export interface ModeLinkToggleProps {
    linked: boolean;
    onToggle: () => void;
}

export function ModeLinkToggle({ linked, onToggle }: ModeLinkToggleProps) {
    return (
        <Tooltip
            content={linked ? "Synced for Light & Dark (click to unlink)" : "Editing active mode independently (click to sync)"}
        >
            <IconButton
                aria-label={linked ? "Unlink light and dark values" : "Link light and dark values"}
                color={linked ? "primary" : "fg.medium"}
                icon={linked ? <LuLink2 /> : <LuUnlink2 />}
                onClick={onToggle}
                size="xs"
                variant="ghost"
            />
        </Tooltip>
    );
}

function toPickerHex(value: string): string {
    const trimmed = value.trim();
    if (/^#[0-9a-f]{6}$/i.test(trimmed)) return trimmed;
    if (/^#[0-9a-f]{3}$/i.test(trimmed)) {
        return `#${trimmed[1]}${trimmed[1]}${trimmed[2]}${trimmed[2]}${trimmed[3]}${trimmed[3]}`;
    }
    return "#3b82f6";
}

export interface ColorInputRowProps {
    label: string;
    value: string;
    onChange: (value: string) => void;
    endSlot?: ReactNode;
    ariaLabel?: string;
}

export function ColorInputRow({
    label,
    value,
    onChange,
    endSlot,
    ariaLabel
}: ColorInputRowProps) {
    const [draft, setDraft] = useState(value);

    useEffect(() => {
        setDraft(value);
    }, [value]);

    const handleTextChange = (next: string) => {
        setDraft(next);
        if (isValidCssColor(next)) {
            onChange(next.trim());
        }
    };

    const handleBlur = () => {
        if (!isValidCssColor(draft)) {
            setDraft(value);
        }
    };

    return (
        <HStack
            bg="bg"
            border="1px solid"
            borderColor="border"
            contentBetween
            gap={2}
            px={2.5}
            py={1.5}
            rounded="l2"
            transition="border-color 0.15s"
            w="full"
            _focusWithin={{
                borderColor: "primary"
            }}
        >
            <HStack
                flex={1}
                gap={2.5}
                minW={0}
            >
                <Box
                    border="1px solid"
                    borderColor="alpha.300"
                    boxSize="5"
                    flexShrink={0}
                    overflow="hidden"
                    pos="relative"
                    rounded="l1"
                    style={{ backgroundColor: value }}
                >
                    <dreamy.input
                        aria-label={ariaLabel ?? `${label} color picker`}
                        cursor="pointer"
                        h="full"
                        inset={0}
                        onChange={(e) => {
                            setDraft(e.target.value);
                            onChange(e.target.value);
                        }}
                        opacity={0}
                        pos="absolute"
                        type="color"
                        value={toPickerHex(value)}
                        w="full"
                    />
                </Box>

                <Text
                    color="fg.medium"
                    flexShrink={0}
                    fontSize="xs"
                    fontWeight="medium"
                >
                    {label}
                </Text>

                <dreamy.input
                    aria-label={ariaLabel ? `${ariaLabel} hex value` : `${label} color value`}
                    bg="transparent"
                    color="fg.max"
                    flex={1}
                    fontFamily="mono"
                    fontSize="xs"
                    minW={0}
                    onBlur={handleBlur}
                    onChange={(e) => handleTextChange(e.target.value)}
                    outline="none"
                    textAlign="right"
                    type="text"
                    value={draft}
                />
            </HStack>

            {endSlot}
        </HStack>
    );
}

export interface TuningSliderRowProps {
    label: string;
    value: number;
    defaultValue: number;
    min: number;
    max: number;
    step: number;
    formatValue?: (val: number) => string;
    onChange: (val: number) => void;
    swatchColor?: string;
    rightSlot?: ReactNode;
    trackBackground?: string;
    thumbColor?: string;
}

export function TuningSliderRow({
    label,
    value,
    defaultValue,
    min,
    max,
    step,
    formatValue = (v) => String(v),
    onChange,
    swatchColor,
    rightSlot,
    trackBackground,
    thumbColor
}: TuningSliderRowProps) {
    const isModified = Math.abs(value - defaultValue) > 1e-6;

    return (
        <Flex
            col
            gap={1.5}
            w="full"
        >
            <HStack
                contentBetween
                gap={2}
                w="full"
            >
                <HStack
                    gap={2}
                    minW={0}
                >
                    {swatchColor && (
                        <Box
                            border="1px solid"
                            borderColor="alpha.200"
                            boxSize="3"
                            flexShrink={0}
                            rounded="full"
                            style={{ backgroundColor: swatchColor }}
                        />
                    )}
                    <Text
                        color="fg"
                        fontSize="xs"
                        fontWeight="medium"
                        truncate
                    >
                        {label}
                    </Text>
                </HStack>

                <HStack
                    flexShrink={0}
                    gap={1.5}
                >
                    {rightSlot}
                    <Text
                        color={isModified ? "fg.max" : "fg.medium"}
                        fontFamily="mono"
                        fontSize="xs"
                        fontWeight={isModified ? "semibold" : "normal"}
                    >
                        {formatValue(value)}
                    </Text>
                    {isModified && (
                        <IconButton
                            aria-label={`Reset ${label}`}
                            icon={<LuRotateCcw />}
                            onClick={() => onChange(defaultValue)}
                            size="xs"
                            variant="ghost"
                        />
                    )}
                </HStack>
            </HStack>

            <Slider.Root
                aria-label={label}
                max={max}
                min={min}
                onValueChange={onChange}
                size="sm"
                step={step}
                value={value}
            >
                <Slider.Track
                    style={
                        trackBackground
                            ? {
                                  background: trackBackground,
                                  backgroundOrigin: "border-box",
                                  borderInlineStartColor: "transparent",
                                  borderInlineEndColor: "transparent"
                              }
                            : undefined
                    }
                >
                    {!trackBackground && <Slider.FilledTrack />}
                    <Slider.Thumb
                        style={
                            thumbColor
                                ? { backgroundColor: thumbColor }
                                : undefined
                        }
                    />
                </Slider.Track>
            </Slider.Root>
        </Flex>
    );
}
