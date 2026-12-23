import { Button, ColorPicker, Flex, HStack, Text, VStack } from "@/ui";
import { useState } from "react";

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

export function BasicColorPickerDemo() {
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

export function InlineColorPickerDemo() {
    return (
        <ColorPicker.Inline
            aria-label="Inline accent color"
            defaultValue="#6885DA"
        />
    );
}

export function WheelToggleColorPickerDemo() {
    const [view, setView] = useState<"area" | "wheel">("wheel");

    return (
        <VStack
            align="flex-start"
            gap="3"
        >
            <HStack gap="2">
                <Button
                    onClick={() => setView("area")}
                    size="xs"
                    variant={view === "area" ? "primary" : "outline"}
                >
                    Area + Hue
                </Button>
                <Button
                    onClick={() => setView("wheel")}
                    size="xs"
                    variant={view === "wheel" ? "primary" : "outline"}
                >
                    Color Wheel
                </Button>
            </HStack>
            <ColorPicker.Inline
                aria-label="Wheel toggle color picker"
                defaultValue="#6885DA"
                onViewChange={setView}
                view={view}
            />
        </VStack>
    );
}

export function FullColorPickerDemo() {
    return (
        <ColorPicker.Inline
            aria-label="Full color picker"
            defaultFormat="hex"
            defaultValue="#6885DA"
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

export function ControlledColorPickerDemo() {
    const [value, setValue] = useState("#6885DA");

    return (
        <VStack
            align="flex-start"
            gap="3"
        >
            <ColorPicker.Inline
                aria-label="Controlled color picker"
                onValueChange={(next) => setValue(next)}
                value={value}
            />
            <Flex
                align="center"
                gap="2"
            >
                <Text
                    color="fg.medium"
                    fontSize="sm"
                >
                    Value:
                </Text>
                <Text
                    fontFamily="mono"
                    fontSize="sm"
                    fontWeight="semibold"
                >
                    {value}
                </Text>
            </Flex>
        </VStack>
    );
}
