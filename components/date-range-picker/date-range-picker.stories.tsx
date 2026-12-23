import { DateRangePicker, Field, HStack, Text, VStack } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { useState } from "react";

export default {
    title: "Date Range Picker"
} satisfies Meta;

export function Base() {
    return (
        <DateRangePicker.Root>
            <DateRangePicker.Input />
            <DateRangePicker.Hint />
            <DateRangePicker.Content>
                <DateRangePicker.Calendar />
            </DateRangePicker.Content>
        </DateRangePicker.Root>
    );
}

export function Clearable() {
    return (
        <DateRangePicker.Root
            clearable
            defaultValue={{
                start: new Date(2026, 9, 12),
                end: new Date(2026, 9, 16)
            }}
        >
            <DateRangePicker.Input />
            <DateRangePicker.Content>
                <DateRangePicker.Calendar />
            </DateRangePicker.Content>
        </DateRangePicker.Root>
    );
}

export function TwoMonths() {
    return (
        <DateRangePicker.Root
            defaultMonth="2026-10"
            defaultValue={{
                start: new Date(2026, 9, 12),
                end: new Date(2026, 9, 16)
            }}
            monthFormat="short"
            months={2}
            pageBy="page"
        >
            <DateRangePicker.Input clearable />
            <DateRangePicker.Content>
                <DateRangePicker.Calendar />
            </DateRangePicker.Content>
        </DateRangePicker.Root>
    );
}

export function WithPresets() {
    return (
        <DateRangePicker.Root
            presets={{
                week: {
                    label: "Last 7 Days",
                    value: {
                        start: new Date(2026, 9, 10),
                        end: new Date(2026, 9, 16)
                    }
                },
                month: {
                    label: "This Month",
                    value: {
                        start: new Date(2026, 9, 1),
                        end: new Date(2026, 9, 31)
                    }
                }
            }}
            today="2026-10-16"
        >
            <HStack gap={2}>
                <DateRangePicker.Input />
                <DateRangePicker.Clear />
            </HStack>
            <DateRangePicker.Content>
                <DateRangePicker.RangePreset />
                <DateRangePicker.Calendar />
            </DateRangePicker.Content>
        </DateRangePicker.Root>
    );
}

export function RangeLimitsAndUnavailable() {
    return (
        <DateRangePicker.Root
            allowUnavailable
            defaultMonth="2026-10"
            maxDays={8}
            minDays={3}
            unavailable={{ from: "2026-10-17", to: "2026-10-18" }}
        >
            <DateRangePicker.Input />
            <DateRangePicker.Hint />
            <DateRangePicker.Content>
                <DateRangePicker.Calendar />
            </DateRangePicker.Content>
        </DateRangePicker.Root>
    );
}

export function WithFooter() {
    return (
        <DateRangePicker.Root showFooter>
            <DateRangePicker.Input clearable />
            <DateRangePicker.Content>
                <DateRangePicker.Calendar />
                <DateRangePicker.Footer />
            </DateRangePicker.Content>
        </DateRangePicker.Root>
    );
}

export function Controlled() {
    const [range, setRange] = useState<DateRangePicker.DreamyDateRange | null>({
        start: new Date(2026, 9, 12),
        end: new Date(2026, 9, 16)
    });

    return (
        <VStack
            alignItems="flex-start"
            gap={3}
        >
            <Text fontSize="sm">
                {range?.start && range?.end
                    ? `${range.start.toDateString()} – ${range.end.toDateString()}`
                    : "No range selected"}
            </Text>
            <DateRangePicker.Root
                onValueChange={setRange}
                value={range}
            >
                <DateRangePicker.Input clearable />
                <DateRangePicker.Content>
                    <DateRangePicker.Calendar />
                </DateRangePicker.Content>
            </DateRangePicker.Root>
        </VStack>
    );
}

export function WithField() {
    return (
        <Field.Root required>
            <Field.Label>Booking dates</Field.Label>
            <DateRangePicker.Root
                endName="checkOut"
                startName="checkIn"
            >
                <DateRangePicker.Input clearable />
                <DateRangePicker.Content>
                    <DateRangePicker.Calendar />
                </DateRangePicker.Content>
            </DateRangePicker.Root>
            <Field.Hint>Type check-in and check-out dates or pick from the calendar</Field.Hint>
        </Field.Root>
    );
}

export function Sizes() {
    return (
        <VStack
            alignItems="flex-start"
            gap={4}
        >
            {(["xs", "sm", "md", "lg", "xl", "2xl"] as const).map((size) => (
                <DateRangePicker.Root
                    key={size}
                    size={size}
                >
                    <DateRangePicker.Input
                        endPlaceholder="End"
                        startPlaceholder={`Start (${size})`}
                    />
                    <DateRangePicker.Content>
                        <DateRangePicker.Calendar />
                    </DateRangePicker.Content>
                </DateRangePicker.Root>
            ))}
        </VStack>
    );
}

export function Variants() {
    return (
        <VStack
            alignItems="flex-start"
            gap={4}
        >
            {(["outline", "solid", "filledOutline"] as const).map((variant) => (
                <DateRangePicker.Root
                    key={variant}
                    variant={variant}
                >
                    <DateRangePicker.Input
                        endPlaceholder="End"
                        startPlaceholder={variant}
                    />
                    <DateRangePicker.Content>
                        <DateRangePicker.Calendar />
                    </DateRangePicker.Content>
                </DateRangePicker.Root>
            ))}
        </VStack>
    );
}

export function Locales() {
    return (
        <VStack
            alignItems="flex-start"
            gap={4}
        >
            {(["en-US", "en-GB", "de-DE"] as const).map((loc) => (
                <DateRangePicker.Root
                    defaultValue={{
                        start: new Date(2026, 9, 12),
                        end: new Date(2026, 9, 16)
                    }}
                    key={loc}
                    locale={loc}
                >
                    <DateRangePicker.Input clearable />
                    <DateRangePicker.Content />
                </DateRangePicker.Root>
            ))}
        </VStack>
    );
}
