"use client";

import { Button, DatePicker, Field, HStack, Text, VStack } from "@/ui";
import { useToast } from "@dreamy-ui/react";
import { useState } from "react";
import { LuX } from "react-icons/lu";
import { DemoLog, useDemoLog } from "./demo-log";

export function ControlledDatePicker() {
    const [date, setDate] = useState<Date | null>(null);

    return (
        <DatePicker.Root
            onValueChange={setDate}
            value={date}
        >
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

export function DatePickerWithFooter() {
    const [date, setDate] = useState<Date | null>(null);

    const { toast } = useToast();

    function handleApply() {
        toast({
            title: "Date applied",
            description: date ? date.toISOString() : "No date selected",
            status: "success"
        });
    }

    function handleCancel() {
        toast({
            title: "Date selection cancelled",
            status: "info"
        });
    }

    return (
        <DatePicker.Root
            onApply={handleApply}
            onCancel={handleCancel}
            onValueChange={setDate}
            value={date}
        >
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

export function UnavailableDatesPicker() {
    return (
        <DatePicker.Root
            defaultMonth="2026-10"
            maxDate={new Date(2026, 10, 20)}
            minDate={new Date(2026, 9, 5)}
            unavailable={[
                "2026-10-08",
                { from: "2026-10-20", to: "2026-10-23" },
                { weekday: [0, 6] }
            ]}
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

export function TwoMonthsDatePicker() {
    return (
        <DatePicker.Root
            defaultMonth="2026-10"
            defaultValue={new Date(2026, 9, 16)}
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

export function MonthYearSelectDatePicker() {
    return (
        <DatePicker.Root
            defaultMonth="1990-06"
            maxDate={new Date(2026, 9, 16)}
            minDate={new Date(1920, 0, 1)}
        >
            <DatePicker.Input placeholder="Select birthday" />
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

const priceOf = (isoDate: string) => 80 + ((Number(isoDate.slice(8)) * 7) % 5) * 10;

export function CustomDaysDatePicker() {
    return (
        <DatePicker.Root
            defaultMonth="2026-10"
            defaultValue={new Date(2026, 9, 16)}
            today="2026-10-16"
        >
            <DatePicker.Input />
            <DatePicker.Content>
                <DatePicker.Header />
                <DatePicker.Calendar
                    renderDay={(state) => (
                        <VStack gap={0}>
                            <Text
                                fontSize="xs"
                                lineHeight="1"
                            >
                                {state.label}
                            </Text>
                            {!state.outside && !state.disabled ? (
                                <Text
                                    fontSize="2xs"
                                    lineHeight="1"
                                    opacity={0.75}
                                >
                                    ${priceOf(state.date)}
                                </Text>
                            ) : null}
                        </VStack>
                    )}
                />
            </DatePicker.Content>
        </DatePicker.Root>
    );
}

export function DatePickerPresetsAndClear() {
    return (
        <DatePicker.Root
            defaultValue={new Date(2026, 9, 16)}
            today="2026-10-16"
        >
            <HStack gap={2}>
                <DatePicker.Input />
                <DatePicker.Clear aria-label="Clear date">
                    <LuX />
                </DatePicker.Clear>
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
                    <DatePicker.Preset value={new Date(2026, 9, 23)}>Next Week</DatePicker.Preset>
                </HStack>
            </DatePicker.Content>
        </DatePicker.Root>
    );
}

export function DatePickerControllerDemo() {
    const [controller] = useState(() => DatePicker.createCalendarController());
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
                        controller.setValue("2026-12-25");
                        controller.setMonth("2026-12");
                    }}
                    size="sm"
                    variant="outline"
                >
                    Select Dec 25, 2026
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
            </HStack>
            <DatePicker.Root
                controller={controller}
                defaultMonth="2026-10"
                defaultValue={new Date(2026, 9, 16)}
                onMonthChange={(month, details) => log(`Month -> ${month} (${details.reason})`)}
                onOpenChange={(open, details) =>
                    log(`${open ? "Opened" : "Closed"} (${details.reason})`)
                }
                onValueChange={(next) =>
                    log(`Value -> ${next ? next.toDateString() : "null"}`)
                }
            >
                <DatePicker.Input />
                <DatePicker.Content>
                    <DatePicker.Header />
                    <DatePicker.Calendar />
                </DatePicker.Content>
            </DatePicker.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function DatePickerFormDemo() {
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <form
                onReset={() => log("Form reset to default")}
                onSubmit={(event) => {
                    event.preventDefault();
                    const data = new FormData(event.currentTarget);
                    log(`Submitted due=${String(data.get("due"))}`);
                }}
            >
                <VStack
                    align="start"
                    gap={3}
                >
                    <Field.Root required>
                        <Field.Label>Due date</Field.Label>
                        <DatePicker.Root
                            defaultValue={new Date(2026, 9, 16)}
                            name="due"
                        >
                            <HStack gap={2}>
                                <DatePicker.Input />
                                <DatePicker.Clear>Clear</DatePicker.Clear>
                            </HStack>
                            <DatePicker.Content>
                                <DatePicker.Header />
                                <DatePicker.Calendar />
                            </DatePicker.Content>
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
                </VStack>
            </form>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}
