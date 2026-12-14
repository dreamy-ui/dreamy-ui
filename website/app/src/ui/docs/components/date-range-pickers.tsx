"use client";

import { Button, DateRangePicker, Field, HStack, Text, VStack } from "@/ui";
import { useState } from "react";
import { LuX } from "react-icons/lu";
import { DemoLog, useDemoLog } from "./demo-log";

export function ControlledDateRangePicker() {
    const [range, setRange] = useState<DateRangePicker.DreamyDateRange | null>({
        start: new Date(2026, 9, 12),
        end: new Date(2026, 9, 16)
    });

    return (
        <VStack
            align="start"
            gap={2}
        >
            <Text fontSize="sm">
                Selected:{" "}
                {range?.start && range?.end
                    ? `${range.start.toDateString()} – ${range.end.toDateString()}`
                    : "None"}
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

export function TwoMonthsDateRangePicker() {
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

export function DateRangePickerWithPresets() {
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
                thirty: {
                    label: "Last 30 Days",
                    value: {
                        start: new Date(2026, 8, 17),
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
                <DateRangePicker.Clear aria-label="Clear range">
                    <LuX />
                </DateRangePicker.Clear>
            </HStack>
            <DateRangePicker.Content>
                <DateRangePicker.RangePreset />
                <DateRangePicker.Calendar />
            </DateRangePicker.Content>
        </DateRangePicker.Root>
    );
}

export function DateRangePickerLimits() {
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

export function DateRangePickerWithFooter() {
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <DateRangePicker.Root
                defaultMonth="2026-10"
                onApply={() => log("Applied range")}
                onCancel={() => log("Cancelled selection")}
                onValueChange={(next) =>
                    log(
                        next?.start && next?.end
                            ? `Selected ${next.start.toDateString()} – ${next.end.toDateString()}`
                            : "Cleared"
                    )
                }
                showFooter
            >
                <DateRangePicker.Input clearable />
                <DateRangePicker.Content>
                    <DateRangePicker.Calendar />
                    <DateRangePicker.Footer />
                </DateRangePicker.Content>
            </DateRangePicker.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function DateRangePickerDismissible() {
    const [value, setValue] = useState<DateRangePicker.DreamyDateRange | null>(null);
    const [asking, setAsking] = useState(false);

    return (
        <DateRangePicker.Root
            defaultMonth="2026-10"
            dismissible={value !== null}
            onDismissAttempt={() => setAsking(true)}
            onOpenChange={(open) => open && setAsking(false)}
            onValueChange={(next) => {
                setValue(next);
                setAsking(false);
            }}
            value={value}
        >
            <DateRangePicker.Input
                endPlaceholder="Check out"
                startPlaceholder="Check in"
            />
            <DateRangePicker.Content>
                <DateRangePicker.Calendar />
                {asking ? (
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

export function DateRangePickerMonthYearSelect() {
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

export function DateRangePickerControllerDemo() {
    const [controller] = useState(() => DateRangePicker.createDatePickerController());
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <HStack
                gap={2}
                wrapped
            >
                <Button
                    onClick={() => {
                        controller.setValue(["2026-12-24", "2026-12-31"]);
                        controller.setMonth("2026-12");
                    }}
                    size="sm"
                    variant="outline"
                >
                    Holiday Week
                </Button>
                <Button
                    onClick={() => controller.previous()}
                    size="sm"
                    variant="outline"
                >
                    Previous Month
                </Button>
                <Button
                    onClick={() => controller.next()}
                    size="sm"
                    variant="outline"
                >
                    Next Month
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
                onMonthChange={(month, details) => log(`Month -> ${month} (${details.reason})`)}
                onValueChange={(next, details) =>
                    log(
                        next?.start && next?.end
                            ? `Selected ${next.start.toDateString()} – ${next.end.toDateString()} (${details?.reason ?? "unknown"})`
                            : `Cleared (${details?.reason ?? "unknown"})`
                    )
                }
            >
                <DateRangePicker.Input clearable />
                <DateRangePicker.Content>
                    <DateRangePicker.Calendar />
                </DateRangePicker.Content>
            </DateRangePicker.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function DateRangePickerFormDemo() {
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <form
                onReset={() => log("Form reset to default range")}
                onSubmit={(event) => {
                    event.preventDefault();
                    const data = new FormData(event.currentTarget);
                    log(
                        `Submitted checkIn=${String(data.get("checkIn"))}, checkOut=${String(data.get("checkOut"))}`
                    );
                }}
            >
                <VStack
                    align="start"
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
                            <DateRangePicker.Content>
                                <DateRangePicker.Calendar />
                            </DateRangePicker.Content>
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
                </VStack>
            </form>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}
