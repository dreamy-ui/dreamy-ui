"use client";

import { Button, Field, HStack, NumberInput, Text, VStack } from "@/ui";
import { useState } from "react";
import { LuMoveHorizontal } from "react-icons/lu";
import { DemoLog, useDemoLog } from "./demo-log";

export function ControlledNumberInput() {
    const [value, setValue] = useState<number | null>(4);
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
                    onClick={() => setValue(4)}
                    size="sm"
                    variant="outline"
                >
                    Reset to 4
                </Button>
                <Button
                    onClick={() => setValue(null)}
                    size="sm"
                    variant="outline"
                >
                    Clear
                </Button>
                <Text fontSize="sm">Value: {value ?? "empty"}</Text>
            </HStack>
            <NumberInput.Root
                max={12}
                min={1}
                onValueChange={(next, details) => {
                    setValue(next);
                    log(`Change -> ${next ?? "empty"} (${details.reason})`);
                }}
                onValueCommit={(next, details) => {
                    log(`Commit -> ${next ?? "empty"} (${details.reason})`);
                }}
                value={value}
            />
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function NumberInputScrubDemo() {
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <NumberInput.Root
                defaultValue={120}
                min={0}
                onValueCommit={(next) => log(`Width committed -> ${next ?? "empty"}`)}
            >
                <NumberInput.ScrubArea pixelsPerStep={4}>
                    <Text fontSize="sm">Width (drag horizontally)</Text>
                    <NumberInput.ScrubAreaCursor>
                        <LuMoveHorizontal aria-hidden="true" />
                    </NumberInput.ScrubAreaCursor>
                </NumberInput.ScrubArea>
                <NumberInput.Group>
                    <NumberInput.Decrement />
                    <NumberInput.Input aria-label="Width" />
                    <NumberInput.Increment />
                </NumberInput.Group>
            </NumberInput.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function NumberInputControllerDemo() {
    const [controller] = useState(() => NumberInput.createNumberInputController());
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
                    onClick={() => controller.decrement({ large: true })}
                    size="sm"
                    variant="outline"
                >
                    Zoom Out
                </Button>
                <Button
                    onClick={() => controller.increment({ large: true })}
                    size="sm"
                    variant="outline"
                >
                    Zoom In
                </Button>
                <Button
                    onClick={() => controller.setValue(100)}
                    size="sm"
                    variant="outline"
                >
                    Actual Size
                </Button>
                <Button
                    onClick={() => log(`Current zoom: ${controller.getValue() ?? "empty"}%`)}
                    size="sm"
                    variant="outline"
                >
                    Read
                </Button>
                <Button
                    onClick={() => controller.focus()}
                    size="sm"
                    variant="outline"
                >
                    Focus
                </Button>
            </HStack>
            <Field.Root>
                <Field.Label>Zoom</Field.Label>
                <NumberInput.Root
                    controller={controller}
                    defaultValue={100}
                    format={{ style: "unit", unit: "percent" }}
                    max={400}
                    min={10}
                    onValueChange={(next, details) =>
                        log(`Zoom -> ${next ?? "empty"}% (${details.reason})`)
                    }
                    step={10}
                />
            </Field.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function NumberInputFormDemo() {
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <form
                onReset={() => log("Form reset to defaults")}
                onSubmit={(event) => {
                    event.preventDefault();
                    const data = [...new FormData(event.currentTarget)].map(
                        ([key, val]) => `${key}=${String(val)}`
                    );
                    log(`Submitted: ${data.join(", ")}`);
                }}
            >
                <VStack
                    align="start"
                    gap={3}
                >
                    <Field.Root required>
                        <Field.Label>Quantity</Field.Label>
                        <NumberInput.Root
                            defaultValue={2}
                            min={1}
                            name="quantity"
                        />
                    </Field.Root>
                    <Field.Root>
                        <Field.Label>Tip</Field.Label>
                        <NumberInput.Root
                            defaultValue={4.5}
                            format={{ style: "currency", currency: "USD" }}
                            locale="en-US"
                            min={0}
                            name="tip"
                            step={0.5}
                        />
                        <Field.Hint>Submits the raw numeric value (e.g. 4.5).</Field.Hint>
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
