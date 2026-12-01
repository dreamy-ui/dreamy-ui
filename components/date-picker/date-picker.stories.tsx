import { Button, DatePicker, Field, HStack, Text, VStack } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { useState } from "react";

export default {
    title: "Date Picker"
} satisfies Meta;

export function Base() {
    return (
        <DatePicker.Root>
            <DatePicker.Input />
            <DatePicker.Content>
                <DatePicker.Header>
                    <DatePicker.Previous aria-label="Previous month" />
                    <DatePicker.Heading />
                    <DatePicker.Next aria-label="Next month" />
                </DatePicker.Header>
                <DatePicker.Control>
                    <DatePicker.DateInput />
                    <DatePicker.TodayButton>Today</DatePicker.TodayButton>
                </DatePicker.Control>
                <DatePicker.Calendar />
                <DatePicker.Footer>
                    <DatePicker.CancelButton>Cancel</DatePicker.CancelButton>
                    <DatePicker.ApplyButton>Apply</DatePicker.ApplyButton>
                </DatePicker.Footer>
            </DatePicker.Content>
        </DatePicker.Root>
    );
}

export function WithTrigger() {
    return (
        <DatePicker.Root>
            <DatePicker.Trigger>Select date</DatePicker.Trigger>
            <DatePicker.Content>
                <DatePicker.Header>
                    <DatePicker.Previous aria-label="Previous month" />
                    <DatePicker.Heading />
                    <DatePicker.Next aria-label="Next month" />
                </DatePicker.Header>
                <DatePicker.Calendar />
            </DatePicker.Content>
        </DatePicker.Root>
    );
}

export function Controlled() {
    const [date, setDate] = useState<Date | null>(new Date(2026, 9, 16));

    return (
        <VStack
            alignItems="flex-start"
            gap={3}
        >
            <Text fontSize="sm">Selected: {date ? date.toDateString() : "None"}</Text>
            <DatePicker.Root
                onValueChange={setDate}
                value={date}
            >
                <DatePicker.Input />
                <DatePicker.Content>
                    <DatePicker.Header />
                    <DatePicker.Calendar />
                </DatePicker.Content>
            </DatePicker.Root>
        </VStack>
    );
}

export function TwoMonths() {
    return (
        <DatePicker.Root
            defaultMonth="2026-10"
            monthFormat="short"
            months={2}
            pageBy="page"
        >
            <DatePicker.Input />
            <DatePicker.Content>
                <DatePicker.Header>
                    <DatePicker.Previous aria-label="Previous month" />
                    <DatePicker.Heading />
                    <DatePicker.Next aria-label="Next month" />
                </DatePicker.Header>
                <DatePicker.Calendar />
            </DatePicker.Content>
        </DatePicker.Root>
    );
}

export function UnavailableDates() {
    return (
        <DatePicker.Root
            defaultMonth="2026-10"
            maxDate={new Date(2026, 10, 20)}
            minDate={new Date(2026, 9, 5)}
            unavailable={[{ weekday: [0, 6] }]}
        >
            <DatePicker.Input />
            <DatePicker.Content>
                <DatePicker.Header>
                    <DatePicker.Previous aria-label="Previous month" />
                    <DatePicker.Heading />
                    <DatePicker.Next aria-label="Next month" />
                </DatePicker.Header>
                <DatePicker.Calendar />
            </DatePicker.Content>
        </DatePicker.Root>
    );
}

export function MonthAndYearSelects() {
    return (
        <DatePicker.Root
            defaultMonth="1995-06"
            maxDate={new Date(2030, 11, 31)}
            minDate={new Date(1950, 0, 1)}
        >
            <DatePicker.Input />
            <DatePicker.Content>
                <DatePicker.Header>
                    <DatePicker.Previous aria-label="Previous month" />
                    <HStack gap={1.5}>
                        <DatePicker.MonthSelect />
                        <DatePicker.YearSelect />
                    </HStack>
                    <DatePicker.Next aria-label="Next month" />
                </DatePicker.Header>
                <DatePicker.Calendar />
            </DatePicker.Content>
        </DatePicker.Root>
    );
}

export function PresetsAndClear() {
    return (
        <DatePicker.Root today="2026-10-16">
            <HStack gap={2}>
                <DatePicker.Input />
                <DatePicker.Clear />
            </HStack>
            <DatePicker.Content>
                <DatePicker.Header />
                <DatePicker.Calendar />
                <HStack
                    gap={2}
                    px={4}
                    pb={4}
                >
                    <DatePicker.Preset value={new Date(2026, 9, 16)}>Today</DatePicker.Preset>
                    <DatePicker.Preset value={new Date(2026, 9, 17)}>Tomorrow</DatePicker.Preset>
                    <DatePicker.Preset value={new Date(2026, 9, 23)}>Next week</DatePicker.Preset>
                </HStack>
            </DatePicker.Content>
        </DatePicker.Root>
    );
}

export function CustomDays() {
    return (
        <DatePicker.Root
            defaultMonth="2026-10"
            defaultValue={new Date(2026, 9, 16)}
        >
            <DatePicker.Input />
            <DatePicker.Content>
                <DatePicker.Header />
                <DatePicker.Calendar
                    renderDay={(state) => (
                        <VStack gap={0}>
                            <Text fontSize="xs">{state.label}</Text>
                            {!state.outside && !state.disabled ? (
                                <Text
                                    color="fg.medium"
                                    fontSize="2xs"
                                >
                                    $90
                                </Text>
                            ) : null}
                        </VStack>
                    )}
                />
            </DatePicker.Content>
        </DatePicker.Root>
    );
}

export function WithController() {
    const [controller] = useState(() => DatePicker.createCalendarController());

    return (
        <VStack
            alignItems="flex-start"
            gap={3}
        >
            <HStack gap={2}>
                <Button
                    onClick={() => {
                        controller.setValue("2026-12-25");
                        controller.setMonth("2026-12");
                    }}
                    size="sm"
                    variant="outline"
                >
                    Jump to Dec 25
                </Button>
            </HStack>
            <DatePicker.Root
                controller={controller}
                defaultMonth="2026-10"
                open
            >
                <DatePicker.Input />
                <DatePicker.Content>
                    <DatePicker.Header />
                    <DatePicker.Calendar />
                </DatePicker.Content>
            </DatePicker.Root>
        </VStack>
    );
}

export function WithField() {
    return (
        <Field.Root required>
            <Field.Label>Due date</Field.Label>
            <DatePicker.Root name="dueDate">
                <DatePicker.Input />
                <DatePicker.Content>
                    <DatePicker.Header />
                    <DatePicker.Calendar />
                </DatePicker.Content>
            </DatePicker.Root>
            <Field.Hint>Choose a target completion date</Field.Hint>
        </Field.Root>
    );
}

export function Sizes() {
    return (
        <VStack
            alignItems="flex-start"
            gap={4}
        >
            {(["sm", "md", "lg"] as const).map((size) => (
                <DatePicker.Root
                    key={size}
                    size={size}
                >
                    <DatePicker.Input placeholder={`Size ${size}`} />
                    <DatePicker.Content>
                        <DatePicker.Header />
                        <DatePicker.Calendar />
                    </DatePicker.Content>
                </DatePicker.Root>
            ))}
        </VStack>
    );
}
