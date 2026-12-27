import { Button, Field, Flex, HStack, Text, TimeInput, VStack } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { useState } from "react";

export default {
    title: "Time Input"
} satisfies Meta;

export function Base() {
    return <TimeInput.Root />;
}

export function Hour12() {
    return <TimeInput.Root hourCycle={12} />;
}

export function WithSeconds() {
    return (
        <TimeInput.Root
            defaultValue="14:30:45"
            granularity="second"
            hourCycle={12}
        />
    );
}

export function HourOnly() {
    return (
        <TimeInput.Root
            defaultValue="09:00"
            granularity="hour"
            hourCycle={24}
        />
    );
}

export function Clearable() {
    return (
        <TimeInput.Root
            clearable
            defaultValue="14:30"
            hourCycle={12}
        />
    );
}

export function Sizes() {
    return (
        <Flex
            alignItems="flex-start"
            gap={4}
            wrap="wrap"
        >
            {(["xs", "sm", "md", "lg", "xl", "2xl"] as const).map((size) => (
                <TimeInput.Root
                    defaultValue="09:30"
                    hourCycle={12}
                    key={size}
                    size={size}
                />
            ))}
        </Flex>
    );
}

export function Variants() {
    return (
        <VStack alignItems="flex-start">
            {(["outline", "solid", "filledOutline"] as const).map((variant) => (
                <TimeInput.Root
                    defaultValue="09:30"
                    hourCycle={12}
                    key={variant}
                    variant={variant}
                />
            ))}
        </VStack>
    );
}

export function Controlled() {
    const [value, setValue] = useState<string | null>("14:30");

    return (
        <VStack alignItems="flex-start">
            <Text>Value: {value || "(empty)"}</Text>
            <TimeInput.Root
                hourCycle={12}
                onValueChange={(next) => setValue(next)}
                value={value}
            />
        </VStack>
    );
}

export function MinAndMax() {
    return (
        <TimeInput.Root
            defaultValue="08:30"
            hourCycle={24}
            max="17:30"
            min="09:00"
        />
    );
}

export function ReadOnly() {
    return (
        <TimeInput.Root
            defaultValue="10:30"
            hourCycle={12}
            readOnly
        />
    );
}

export function WithController() {
    const [controller] = useState(() => TimeInput.createTimeInputController());

    return (
        <VStack
            alignItems="flex-start"
            gap={3}
        >
            <HStack gap={2}>
                <Button
                    onClick={() => controller.setValue("09:00")}
                    size="sm"
                    variant="outline"
                >
                    9:00 AM
                </Button>
                <Button
                    onClick={() => controller.focus("minute")}
                    size="sm"
                    variant="outline"
                >
                    Focus Minute
                </Button>
                <Button
                    onClick={() => controller.clear()}
                    size="sm"
                    variant="outline"
                >
                    Clear
                </Button>
            </HStack>
            <TimeInput.Root
                controller={controller}
                defaultValue="14:30"
                hourCycle={12}
            />
        </VStack>
    );
}

export function WithField() {
    return (
        <Field.Root>
            <Field.Label>Appointment time</Field.Label>
            <TimeInput.Root hourCycle={12} />
            <Field.Hint>Type digits or use ArrowUp / ArrowDown to adjust segments</Field.Hint>
        </Field.Root>
    );
}

export function Invalid() {
    return (
        <TimeInput.Root
            hourCycle={12}
            invalid
        />
    );
}

export function Disabled() {
    return (
        <TimeInput.Root
            defaultValue="08:15"
            disabled
            hourCycle={12}
        />
    );
}

export function CustomSegments() {
    return (
        <TimeInput.Root
            defaultValue="16:45:00"
            granularity="second"
            hourCycle={12}
        >
            <TimeInput.Trigger aria-label="Custom time input">
                {(state) => (
                    <>
                        {state.segments.map((segment) =>
                            segment.type === "literal" ? (
                                <TimeInput.Separator
                                    key={segment.key}
                                    segment={segment}
                                />
                            ) : (
                                <TimeInput.Segment
                                    key={segment.key}
                                    segment={segment}
                                />
                            )
                        )}
                        <TimeInput.Indicator />
                    </>
                )}
            </TimeInput.Trigger>
        </TimeInput.Root>
    );
}

export function Locales() {
    return (
        <VStack
            alignItems="flex-start"
            gap={3}
        >
            {(["en-US", "de-DE", "fr-FR", "ja-JP"] as const).map((loc) => (
                <TimeInput.Root
                    defaultValue="14:30"
                    key={loc}
                    locale={loc}
                />
            ))}
        </VStack>
    );
}

export function CustomIcon() {
    return (
        <VStack
            alignItems="flex-start"
            gap={3}
        >
            <TimeInput.Root
                defaultValue="09:30"
                hourCycle={12}
                icon={null}
            />
            <TimeInput.Root
                defaultValue="14:30"
                hourCycle={24}
                icon={<Text fontSize="xs">UTC</Text>}
            />
        </VStack>
    );
}

export function EventsAndCancel() {
    const [blockChanges, setBlockChanges] = useState(false);
    const [lastEvent, setLastEvent] = useState("None");

    return (
        <VStack
            alignItems="flex-start"
            gap={3}
        >
            <Button
                onClick={() => setBlockChanges((prev) => !prev)}
                size="sm"
                variant={blockChanges ? "solid" : "outline"}
            >
                {blockChanges ? "Canceling Changes" : "Allowing Changes"}
            </Button>
            <TimeInput.Root
                defaultValue="14:30"
                hourCycle={24}
                onValueChange={(next, details) => {
                    if (blockChanges) {
                        details.cancel();
                        setLastEvent(`Canceled ${String(next)} (${details.reason})`);
                        return;
                    }
                    setLastEvent(`Changed to ${next ?? "null"} (${details.reason})`);
                }}
            />
            <Text fontSize="sm">Last event: {lastEvent}</Text>
        </VStack>
    );
}

export function Form() {
    const [submitted, setSubmitted] = useState<string | null>(null);

    return (
        <form
            onReset={() => setSubmitted(null)}
            onSubmit={(event) => {
                event.preventDefault();
                setSubmitted(String(new FormData(event.currentTarget).get("meetingTime")));
            }}
        >
            <VStack
                alignItems="flex-start"
                gap={3}
            >
                <Field.Root required>
                    <Field.Label>Meeting time</Field.Label>
                    <TimeInput.Root
                        defaultValue="09:30"
                        hourCycle={12}
                        name="meetingTime"
                    />
                    <Field.Hint>Always submits a 24-hour ISO time string.</Field.Hint>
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
        <TimeInput.AIO
            clearable
            defaultValue="14:30"
            hourCycle={12}
        />
    );
}
