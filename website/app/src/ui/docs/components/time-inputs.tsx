"use client";

import { Button, Field, HStack, Text, TimeInput, VStack } from "@/ui";
import { useState } from "react";
import { LuClock } from "react-icons/lu";
import { DemoLog, useDemoLog } from "./demo-log";

export function ControlledTimeInput() {
    const [value, setValue] = useState<string | null>("14:30");

    return (
        <VStack alignItems="flex-start">
            <Text fontSize="sm">Value: {value || "(empty)"}</Text>
            <TimeInput.AIO
                hourCycle={12}
                onValueChange={(next) => setValue(next)}
                value={value}
            />
        </VStack>
    );
}

export function TimeInputEventsAndCancel() {
    const [blockChanges, setBlockChanges] = useState(false);
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <Button
                onClick={() => setBlockChanges((prev) => !prev)}
                size="sm"
                variant={blockChanges ? "solid" : "outline"}
            >
                {blockChanges ? "Canceling Changes" : "Allowing Changes"}
            </Button>
            <TimeInput.AIO
                defaultValue="14:30"
                hourCycle={24}
                onValueChange={(next, details) => {
                    if (blockChanges) {
                        details.cancel();
                        log(`Canceled ${String(next)} (${details.reason})`);
                        return;
                    }
                    log(`Changed -> ${next ?? "null"} (${details.reason})`);
                }}
            />
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function TimeInputControllerDemo() {
    const [controller] = useState(() => TimeInput.createTimeInputController());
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
                    onClick={() => controller.setValue("09:00")}
                    size="sm"
                    variant="outline"
                >
                    Set 09:00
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
            <TimeInput.AIO
                controller={controller}
                defaultValue="14:30"
                hourCycle={12}
                onValueChange={(next, details) =>
                    log(`Value -> ${next ?? "null"} (${details.reason})`)
                }
            />
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function TimeInputFormDemo() {
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <form
                onReset={() => log("Form reset to 09:30")}
                onSubmit={(event) => {
                    event.preventDefault();
                    const data = new FormData(event.currentTarget);
                    log(`Submitted meetingTime=${String(data.get("meetingTime"))}`);
                }}
            >
                <VStack
                    align="start"
                    gap={3}
                >
                    <Field.Root required>
                        <Field.Label>Meeting time</Field.Label>
                        <TimeInput.AIO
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
                </VStack>
            </form>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function TimeInputCustomSegments() {
    return (
        <TimeInput.Root
            defaultValue="16:45:00"
            granularity="second"
            hourCycle={12}
        >
            <TimeInput.Trigger aria-label="Custom time input">
                {(state) => (
                    <>
                        {state.segments.map((segment, index) =>
                            segment.type === "literal" ? (
                                <TimeInput.Separator
                                    key={`sep-${index}`}
                                    segment={segment}
                                />
                            ) : (
                                <TimeInput.Segment
                                    key={`${segment.type}-${index}`}
                                    segment={segment}
                                />
                            )
                        )}
                        <TimeInput.Indicator>
                            <LuClock />
                        </TimeInput.Indicator>
                    </>
                )}
            </TimeInput.Trigger>
            <TimeInput.Content>
                <TimeInput.Columns />
            </TimeInput.Content>
        </TimeInput.Root>
    );
}
