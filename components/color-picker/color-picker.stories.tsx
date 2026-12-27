import { ColorPicker, Flex, Text, VStack } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { useState } from "react";

export default {
    title: "ColorPicker"
} satisfies Meta;

const PRESETS = [
    "#ef4444",
    "#f97316",
    "#eab308",
    "#22c55e",
    "#0ea5e9",
    "#6885da",
    "#8b5cf6",
    "#ec4899"
];

export function Base() {
    return (
        <ColorPicker.Root
            aria-label="Accent color"
            defaultValue="#6885DA"
        >
            <ColorPicker.Trigger />
            <ColorPicker.Content />
        </ColorPicker.Root>
    );
}

export function Standalone() {
    return (
        <ColorPicker.Inline
            aria-label="Accent color"
            defaultValue="#6885DA"
        />
    );
}

export function WheelMode() {
    return (
        <ColorPicker.Inline
            aria-label="Color wheel picker"
            defaultValue="#6885DA"
            defaultView="wheel"
        />
    );
}

export function AlphaFormatsAndSwatches() {
    return (
        <ColorPicker.Inline
            aria-label="Full color picker"
            defaultFormat="hsl"
            defaultValue="hsl(225 60% 63% / 0.85)"
            space="hsv"
        >
            <ColorPicker.Header />
            <ColorPicker.Body />
            <ColorPicker.AlphaSlider />
            <ColorPicker.Controls>
                <ColorPicker.FormatSelect />
                <ColorPicker.Input aria-label="Color value" />
            </ColorPicker.Controls>
            <ColorPicker.Swatches aria-label="Preset colors">
                {PRESETS.map((preset) => (
                    <ColorPicker.SwatchItem
                        key={preset}
                        value={preset}
                    />
                ))}
            </ColorPicker.Swatches>
        </ColorPicker.Inline>
    );
}

export function Sizes() {
    return (
        <Flex
            align="flex-start"
            flexWrap="wrap"
            gap="6"
        >
            {(["sm", "md", "lg"] as const).map((size) => (
                <VStack
                    align="flex-start"
                    gap="2"
                    key={size}
                >
                    <Text
                        color="fg.medium"
                        fontSize="xs"
                        textTransform="uppercase"
                    >
                        {size}
                    </Text>
                    <ColorPicker.Inline
                        aria-label={`${size} color picker`}
                        defaultValue="#6885DA"
                        size={size}
                    />
                </VStack>
            ))}
        </Flex>
    );
}

export function Disabled() {
    return (
        <ColorPicker.Inline
            aria-label="Disabled color picker"
            defaultValue="#6885DA"
            disabled
        />
    );
}

export function Controlled() {
    const [value, setValue] = useState("#6885DA");
    const [view, setView] = useState<"area" | "wheel">("area");

    return (
        <VStack
            align="flex-start"
            gap="3"
        >
            <Text
                fontFamily="mono"
                fontSize="sm"
            >
                Selected: {value} ({view})
            </Text>
            <ColorPicker.Inline
                aria-label="Controlled color picker"
                onValueChange={(next) => setValue(next)}
                onViewChange={setView}
                value={value}
                view={view}
            />
        </VStack>
    );
}

export function ReadOnly() {
    return (
        <ColorPicker.Inline
            aria-label="Read-only color picker"
            defaultValue="#6885DA"
            readOnly
        />
    );
}

export function ChannelInputsAndEyeDropper() {
    return (
        <ColorPicker.Inline
            aria-label="RGB channel color picker"
            defaultFormat="hex"
            defaultValue="#0ea5e9"
            space="srgb"
        >
            <ColorPicker.Header />
            <ColorPicker.Swatches aria-label="Preset colors">
                {PRESETS.map((preset) => (
                    <ColorPicker.SwatchItem
                        key={preset}
                        value={preset}
                    />
                ))}
            </ColorPicker.Swatches>
            <ColorPicker.Controls>
                <ColorPicker.Swatch />
                <ColorPicker.ChannelInput
                    aria-label="Red"
                    channel="red"
                />
                <ColorPicker.ChannelInput
                    aria-label="Green"
                    channel="green"
                />
                <ColorPicker.ChannelInput
                    aria-label="Blue"
                    channel="blue"
                />
                <ColorPicker.EyeDropper aria-label="Pick from screen" />
            </ColorPicker.Controls>
        </ColorPicker.Inline>
    );
}

export function OklchCanvas() {
    return (
        <ColorPicker.Inline
            aria-label="OKLCH color picker"
            defaultValue="oklch(0.62 0.19 259)"
            gamut="p3"
            space="oklch"
        >
            <ColorPicker.Header />
            <ColorPicker.Area>
                <ColorPicker.AreaCanvas />
                <ColorPicker.AreaThumb />
            </ColorPicker.Area>
            <ColorPicker.HueSlider orientation="horizontal" />
            <ColorPicker.AlphaSlider />
            <ColorPicker.Controls>
                <ColorPicker.FormatSelect />
                <ColorPicker.Input aria-label="OKLCH value" />
            </ColorPicker.Controls>
        </ColorPicker.Inline>
    );
}
