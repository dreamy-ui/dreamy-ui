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
            <DatePicker.Hint />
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

export function Clearable() {
    return (
        <DatePicker.Root
            clearable
            defaultValue={new Date(2026, 9, 16)}
        >
            <DatePicker.Input />
            <DatePicker.Content>
                <DatePicker.Header />
                <DatePicker.Calendar />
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
                <DatePicker.Input clearable />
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
            <DatePicker.Hint />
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
                    pb={4}
                    px={4}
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
    const [controller] = useState(() => DatePicker.createDatePickerController());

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
                <Button
                    onClick={() => controller.open()}
                    size="sm"
                    variant="outline"
                >
                    Open
                </Button>
            </HStack>
            <DatePicker.Root
                controller={controller}
                defaultMonth="2026-10"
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
                <DatePicker.Input clearable />
                <DatePicker.Content>
                    <DatePicker.Header />
                    <DatePicker.Calendar />
                </DatePicker.Content>
            </DatePicker.Root>
            <Field.Hint>Type a date or choose one from the calendar</Field.Hint>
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

export function Variants() {
    return (
        <VStack
            alignItems="flex-start"
            gap={4}
        >
            {(["outline", "solid", "filledOutline"] as const).map((variant) => (
                <DatePicker.Root
                    key={variant}
                    variant={variant}
                >
                    <DatePicker.Input placeholder={`Variant ${variant}`} />
                    <DatePicker.Content>
                        <DatePicker.Header />
                        <DatePicker.Calendar />
                    </DatePicker.Content>
                </DatePicker.Root>
            ))}
        </VStack>
    );
}

export function States() {
    return (
        <VStack
            alignItems="flex-start"
            gap={4}
        >
            <DatePicker.Root
                defaultValue={new Date(2026, 9, 16)}
                disabled
            >
                <DatePicker.Input />
                <DatePicker.Content />
            </DatePicker.Root>
            <DatePicker.Root
                defaultValue={new Date(2026, 9, 16)}
                readOnly
            >
                <DatePicker.Input />
                <DatePicker.Content />
            </DatePicker.Root>
            <DatePicker.Root invalid>
                <DatePicker.Input />
                <DatePicker.Content />
            </DatePicker.Root>
        </VStack>
    );
}

export function Locales() {
    return (
        <VStack
            alignItems="flex-start"
            gap={4}
        >
            {(["en-US", "en-GB", "de-DE", "ja-JP"] as const).map((loc) => (
                <DatePicker.Root
                    defaultValue={new Date(2026, 9, 16)}
                    key={loc}
                    locale={loc}
                >
                    <DatePicker.Input clearable />
                    <DatePicker.Content />
                </DatePicker.Root>
            ))}
        </VStack>
    );
}

export function WithFooter() {
    const [status, setStatus] = useState("Pending");

    return (
        <VStack
            alignItems="flex-start"
            gap={3}
        >
            <Text fontSize="sm">Status: {status}</Text>
            <DatePicker.Root
                onApply={() => setStatus("Applied")}
                onCancel={() => setStatus("Cancelled")}
            >
                <DatePicker.Input clearable />
                <DatePicker.Content>
                    <DatePicker.Header />
                    <DatePicker.Control>
                        <DatePicker.TodayButton>Today</DatePicker.TodayButton>
                    </DatePicker.Control>
                    <DatePicker.Calendar />
                    <DatePicker.Footer>
                        <DatePicker.CancelButton>Cancel</DatePicker.CancelButton>
                        <DatePicker.ApplyButton>Apply</DatePicker.ApplyButton>
                    </DatePicker.Footer>
                </DatePicker.Content>
            </DatePicker.Root>
        </VStack>
    );
}

export function Dismissible() {
    const [date, setDate] = useState<Date | null>(null);
    const [warning, setWarning] = useState(false);

    return (
        <DatePicker.Root
            defaultMonth="2026-10"
            dismissible={date !== null}
            onDismissAttempt={() => setWarning(true)}
            onOpenChange={(open) => open && setWarning(false)}
            onValueChange={(next) => {
                setDate(next);
                setWarning(false);
            }}
            value={date}
        >
            <DatePicker.Input />
            <DatePicker.Content>
                <DatePicker.Header />
                <DatePicker.Calendar />
                {warning ? (
                    <Text
                        color="error"
                        fontSize="xs"
                        pb={3}
                        px={4}
                        role="alert"
                    >
                        Select a date before closing.
                    </Text>
                ) : null}
            </DatePicker.Content>
        </DatePicker.Root>
    );
}

export function Forms() {
    const [submitted, setSubmitted] = useState<string | null>(null);

    return (
        <form
            onReset={() => setSubmitted(null)}
            onSubmit={(event) => {
                event.preventDefault();
                setSubmitted(String(new FormData(event.currentTarget).get("due")));
            }}
        >
            <VStack
                alignItems="flex-start"
                gap={3}
            >
                <Field.Root required>
                    <Field.Label>Due date</Field.Label>
                    <DatePicker.Root
                        defaultValue={new Date(2026, 9, 16)}
                        name="due"
                    >
                        <DatePicker.Input clearable />
                        <DatePicker.Content />
                    </DatePicker.Root>
                    <Field.Hint>Submits an ISO date string (YYYY-MM-DD).</Field.Hint>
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
                {submitted !== null ? (
                    <Text fontSize="sm">Submitted: {submitted || "(empty)"}</Text>
                ) : null}
            </VStack>
        </form>
    );
}

export function AIO() {
    return (
        <DatePicker.AIO
            clearable
            defaultValue={new Date(2026, 9, 16)}
        />
    );
}
