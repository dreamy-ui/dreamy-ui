import { Button, Calendar, HStack, Text, VStack } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { useState } from "react";

export default {
    title: "Calendar"
} satisfies Meta;

export function Base() {
    return (
        <Calendar.Root
            defaultMonth="2026-10"
            defaultValue={new Date(2026, 9, 16)}
        />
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
            <Calendar.Root
                defaultMonth="2026-10"
                deselectable
                onValueChange={setDate}
                value={date}
            />
        </VStack>
    );
}

export function Range() {
    const [range, setRange] = useState<Calendar.DreamyDateRange | null>({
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
                    : "Pick a range"}
            </Text>
            <Calendar.Root
                defaultMonth="2026-10"
                mode="range"
                monthFormat="short"
                months={2}
                onValueChange={setRange}
                pageBy="page"
                value={range}
            />
        </VStack>
    );
}

export function Multiple() {
    const [dates, setDates] = useState<Date[]>([
        new Date(2026, 9, 7),
        new Date(2026, 9, 16),
        new Date(2026, 9, 26)
    ]);

    return (
        <VStack
            alignItems="flex-start"
            gap={3}
        >
            <Text fontSize="sm">Selected: {dates.length} dates</Text>
            <Calendar.Root
                defaultMonth="2026-10"
                mode="multiple"
                onValueChange={setDates}
                value={dates}
            />
        </VStack>
    );
}

export function TwoMonths() {
    return (
        <Calendar.Root
            defaultMonth="2026-10"
            defaultValue={new Date(2026, 9, 16)}
            monthFormat="short"
            months={2}
            pageBy="page"
        />
    );
}

export function UnavailableDates() {
    return (
        <Calendar.Root
            defaultMonth="2026-10"
            maxDate={new Date(2026, 10, 20)}
            minDate={new Date(2026, 9, 5)}
            unavailable={[
                "2026-10-08",
                { from: "2026-10-20", to: "2026-10-23" },
                { weekday: [0, 6] }
            ]}
        />
    );
}

export function MonthAndYearSelects() {
    return (
        <Calendar.Root
            defaultMonth="1995-06"
            maxDate={new Date(2030, 11, 31)}
            minDate={new Date(1950, 0, 1)}
        >
            <Calendar.Header>
                <Calendar.Previous aria-label="Previous month" />
                <HStack gap={1.5}>
                    <Calendar.MonthSelect />
                    <Calendar.YearSelect />
                </HStack>
                <Calendar.Next aria-label="Next month" />
            </Calendar.Header>
            <Calendar.Grid />
        </Calendar.Root>
    );
}

export function WithFooter() {
    return (
        <Calendar.Root
            defaultMonth="2026-10"
            defaultValue={new Date(2026, 9, 16)}
            today="2026-10-16"
        >
            <Calendar.Header />
            <Calendar.Grid />
            <Calendar.Footer>
                <Calendar.Clear />
                <Calendar.TodayButton />
            </Calendar.Footer>
        </Calendar.Root>
    );
}

export function CustomDays() {
    return (
        <Calendar.Root
            defaultMonth="2026-10"
            defaultValue={new Date(2026, 9, 16)}
        >
            <Calendar.Header />
            <Calendar.Grid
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
        </Calendar.Root>
    );
}

export function WithController() {
    const [controller] = useState(() => Calendar.createCalendarController());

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
                    onClick={() => controller.focus("2026-10-16")}
                    size="sm"
                    variant="outline"
                >
                    Focus Oct 16
                </Button>
            </HStack>
            <Calendar.Root
                controller={controller}
                defaultMonth="2026-10"
            />
        </VStack>
    );
}

export function Variants() {
    return (
        <HStack
            alignItems="flex-start"
            flexWrap="wrap"
            gap={6}
        >
            {(["outline", "elevated", "plain"] as const).map((variant) => (
                <VStack
                    alignItems="flex-start"
                    gap={2}
                    key={variant}
                >
                    <Text
                        color="fg.medium"
                        fontSize="xs"
                        textTransform="capitalize"
                    >
                        {variant}
                    </Text>
                    <Calendar.Root
                        defaultMonth="2026-10"
                        defaultValue={new Date(2026, 9, 16)}
                        variant={variant}
                    />
                </VStack>
            ))}
        </HStack>
    );
}

export function Sizes() {
    return (
        <HStack
            alignItems="flex-start"
            flexWrap="wrap"
            gap={6}
        >
            {(["sm", "md", "lg"] as const).map((size) => (
                <VStack
                    alignItems="flex-start"
                    gap={2}
                    key={size}
                >
                    <Text
                        color="fg.medium"
                        fontSize="xs"
                    >
                        {size}
                    </Text>
                    <Calendar.Root
                        defaultMonth="2026-10"
                        defaultValue={new Date(2026, 9, 16)}
                        size={size}
                    />
                </VStack>
            ))}
        </HStack>
    );
}

export function States() {
    return (
        <HStack
            alignItems="flex-start"
            flexWrap="wrap"
            gap={6}
        >
            <Calendar.Root
                defaultMonth="2026-10"
                defaultValue={new Date(2026, 9, 16)}
                disabled
            />
            <Calendar.Root
                defaultMonth="2026-10"
                defaultValue={new Date(2026, 9, 16)}
                readOnly
            />
        </HStack>
    );
}

export function Locales() {
    return (
        <HStack
            alignItems="flex-start"
            flexWrap="wrap"
            gap={6}
        >
            <Calendar.Root
                defaultMonth="2026-10"
                defaultValue={new Date(2026, 9, 16)}
                locale="de-DE"
                weekdayFormat="narrow"
            />
            <Calendar.Root
                defaultMonth="2026-10"
                defaultValue={new Date(2026, 9, 16)}
                locale="ja-JP"
            />
        </HStack>
    );
}
