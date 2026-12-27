import { Button, DateRangePicker, Field, HStack, Text, VStack } from "@/ui";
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

export function WithTrigger() {
    return (
        <DateRangePicker.Root>
            <DateRangePicker.Trigger>Select date range</DateRangePicker.Trigger>
            <DateRangePicker.Content>
                <DateRangePicker.Calendar />
            </DateRangePicker.Content>
        </DateRangePicker.Root>
    );
}

export function MonthAndYearSelects() {
    return (
        <DateRangePicker.Root
            defaultMonth="2026-10"
            maxDate={new Date(2030, 11, 31)}
            minDate={new Date(2020, 0, 1)}
        >
            <DateRangePicker.Input />
            <DateRangePicker.Content>
                <DateRangePicker.Calendar
                    headerProps={{ showMonthSelect: true, showYearSelect: true }}
                />
            </DateRangePicker.Content>
        </DateRangePicker.Root>
    );
}

export function CustomDays() {
    return (
        <DateRangePicker.Root
            defaultMonth="2026-10"
            defaultValue={{
                start: new Date(2026, 9, 12),
                end: new Date(2026, 9, 16)
            }}
        >
            <DateRangePicker.Input />
            <DateRangePicker.Content>
                <DateRangePicker.Calendar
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
            </DateRangePicker.Content>
        </DateRangePicker.Root>
    );
}

export function Dismissible() {
    const [value, setValue] = useState<DateRangePicker.DreamyDateRange | null>(null);
    const [warning, setWarning] = useState(false);

    return (
        <DateRangePicker.Root
            defaultMonth="2026-10"
            dismissible={value !== null}
            onDismissAttempt={() => setWarning(true)}
            onOpenChange={(open) => open && setWarning(false)}
            onValueChange={(next) => {
                setValue(next);
                setWarning(false);
            }}
            value={value}
        >
            <DateRangePicker.Input />
            <DateRangePicker.Content>
                <DateRangePicker.Calendar />
                {warning ? (
                    <Text
                        color="error"
                        fontSize="xs"
                        pb={3}
                        px={4}
                        role="alert"
                    >
                        Pick both check-in and check-out dates before closing.
                    </Text>
                ) : null}
            </DateRangePicker.Content>
        </DateRangePicker.Root>
    );
}

export function WithController() {
    const [controller] = useState(() => DateRangePicker.createDatePickerController());

    return (
        <VStack
            alignItems="flex-start"
            gap={3}
        >
            <HStack gap={2}>
                <Button
                    onClick={() => {
                        controller.setValue(["2026-12-24", "2026-12-31"]);
                        controller.setMonth("2026-12");
                    }}
                    size="sm"
                    variant="outline"
                >
                    Holiday week
                </Button>
                <Button
                    onClick={() => controller.open()}
                    size="sm"
                    variant="outline"
                >
                    Open
                </Button>
            </HStack>
            <DateRangePicker.Root
                controller={controller}
                defaultMonth="2026-10"
            >
                <DateRangePicker.Input clearable />
                <DateRangePicker.Content>
                    <DateRangePicker.Calendar />
                </DateRangePicker.Content>
            </DateRangePicker.Root>
        </VStack>
    );
}

export function States() {
    return (
        <VStack
            alignItems="flex-start"
            gap={4}
        >
            <DateRangePicker.Root
                defaultValue={{
                    start: new Date(2026, 9, 12),
                    end: new Date(2026, 9, 16)
                }}
                disabled
            >
                <DateRangePicker.Input />
                <DateRangePicker.Content />
            </DateRangePicker.Root>
            <DateRangePicker.Root
                defaultValue={{
                    start: new Date(2026, 9, 12),
                    end: new Date(2026, 9, 16)
                }}
                readOnly
            >
                <DateRangePicker.Input />
                <DateRangePicker.Content />
            </DateRangePicker.Root>
            <DateRangePicker.Root invalid>
                <DateRangePicker.Input />
                <DateRangePicker.Content />
            </DateRangePicker.Root>
        </VStack>
    );
}

export function Forms() {
    const [submitted, setSubmitted] = useState<string | null>(null);

    return (
        <form
            onReset={() => setSubmitted(null)}
            onSubmit={(event) => {
                event.preventDefault();
                const data = new FormData(event.currentTarget);
                setSubmitted(
                    `${String(data.get("checkIn"))} → ${String(data.get("checkOut"))}`
                );
            }}
        >
            <VStack
                alignItems="flex-start"
                gap={3}
            >
                <Field.Root required>
                    <Field.Label>Stay dates</Field.Label>
                    <DateRangePicker.Root
                        defaultValue={{
                            start: new Date(2026, 9, 10),
                            end: new Date(2026, 9, 16)
                        }}
                        endName="checkOut"
                        startName="checkIn"
                    >
                        <DateRangePicker.Input clearable />
                        <DateRangePicker.Content />
                    </DateRangePicker.Root>
                    <Field.Hint>Submits checkIn and checkOut ISO dates.</Field.Hint>
                </Field.Root>
                <HStack gap={2}>
                    <Button
                        size="sm"
                        type="submit"
                        variant="primary"
                    >
                        Submit
                    </Button>
                    <Button
                        size="sm"
                        type="reset"
                        variant="outline"
                    >
                        Reset
                    </Button>
                </HStack>
                {submitted !== null ? <Text fontSize="sm">Submitted: {submitted}</Text> : null}
            </VStack>
        </form>
    );
}

export function AIO() {
    return (
        <DateRangePicker.AIO
            clearable
            defaultValue={{
                start: new Date(2026, 9, 12),
                end: new Date(2026, 9, 16)
            }}
            showFooter
        />
    );
}
