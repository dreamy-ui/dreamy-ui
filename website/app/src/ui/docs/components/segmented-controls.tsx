import {
    Button,
    Field,
    HStack,
    SegmentedControl,
    Text,
    VStack
} from "@/ui";
import { useState } from "react";
import { LuColumns3, LuLayoutGrid, LuList, LuMonitor, LuMoon, LuSun } from "react-icons/lu";
import { DemoLog, useDemoLog } from "./demo-log";

export function VariantsSegmentedControl() {
    return (
        <VStack
            align="start"
            gap={4}
        >
            {(["filled", "surface", "outline"] as const).map((variant) => (
                <VStack
                    align="start"
                    gap={1.5}
                    key={variant}
                >
                    <Text
                        bold
                        fontSize="sm"
                    >
                        {variant}
                    </Text>
                    <SegmentedControl.Root
                        aria-label={`${variant} view`}
                        defaultValue="list"
                        variant={variant}
                    >
                        <SegmentedControl.Indicator />
                        <SegmentedControl.Item value="list">List</SegmentedControl.Item>
                        <SegmentedControl.Item value="grid">Grid</SegmentedControl.Item>
                        <SegmentedControl.Item value="board">Board</SegmentedControl.Item>
                    </SegmentedControl.Root>
                </VStack>
            ))}
        </VStack>
    );
}

export function SizesSegmentedControl() {
    return (
        <VStack
            align="start"
            gap={4}
        >
            {(["sm", "md", "lg"] as const).map((size) => (
                <VStack
                    align="start"
                    gap={1.5}
                    key={size}
                >
                    <Text
                        bold
                        fontSize="sm"
                    >
                        {size}
                    </Text>
                    <SegmentedControl.Root
                        aria-label={`${size} range`}
                        defaultValue="week"
                        size={size}
                    >
                        <SegmentedControl.Indicator />
                        <SegmentedControl.Item value="day">Day</SegmentedControl.Item>
                        <SegmentedControl.Item value="week">Week</SegmentedControl.Item>
                        <SegmentedControl.Item value="month">Month</SegmentedControl.Item>
                    </SegmentedControl.Root>
                </VStack>
            ))}
        </VStack>
    );
}

export function IconsSegmentedControl() {
    return (
        <VStack
            align="start"
            gap={4}
        >
            <SegmentedControl.Root
                aria-label="View layout"
                defaultValue="list"
            >
                <SegmentedControl.Indicator />
                <SegmentedControl.Item value="list">
                    <LuList aria-hidden="true" />
                    List
                </SegmentedControl.Item>
                <SegmentedControl.Item value="grid">
                    <LuLayoutGrid aria-hidden="true" />
                    Grid
                </SegmentedControl.Item>
                <SegmentedControl.Item value="board">
                    <LuColumns3 aria-hidden="true" />
                    Board
                </SegmentedControl.Item>
            </SegmentedControl.Root>
            <SegmentedControl.Root
                aria-label="Appearance"
                defaultValue="system"
            >
                <SegmentedControl.Indicator />
                <SegmentedControl.Item
                    aria-label="Light"
                    value="light"
                >
                    <LuSun aria-hidden="true" />
                </SegmentedControl.Item>
                <SegmentedControl.Item
                    aria-label="Dark"
                    value="dark"
                >
                    <LuMoon aria-hidden="true" />
                </SegmentedControl.Item>
                <SegmentedControl.Item
                    aria-label="System"
                    value="system"
                >
                    <LuMonitor aria-hidden="true" />
                </SegmentedControl.Item>
            </SegmentedControl.Root>
        </VStack>
    );
}

export function ControlledSegmentedControl() {
    const [controller] = useState(() =>
        SegmentedControl.createSegmentedControlController<"day" | "week" | "month">()
    );
    const [value, setValue] = useState<"day" | "week" | "month" | null>("week");
    const { log, entries } = useDemoLog();

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <HStack gap={2}>
                <Button
                    onClick={() => controller.setValue("month")}
                    size="sm"
                    variant="outline"
                >
                    Show Month
                </Button>
                <Text
                    color="fg.medium"
                    fontSize="sm"
                >
                    Value: {value ?? "none"}
                </Text>
            </HStack>
            <SegmentedControl.Root<"day" | "week" | "month">
                aria-label="Range"
                controller={controller}
                onValueChange={(next, details) => {
                    setValue(next);
                    log(`value: ${next} (${details.reason})`);
                }}
                value={value}
            >
                <SegmentedControl.Indicator />
                <SegmentedControl.Item value="day">Day</SegmentedControl.Item>
                <SegmentedControl.Item value="week">Week</SegmentedControl.Item>
                <SegmentedControl.Item value="month">Month</SegmentedControl.Item>
            </SegmentedControl.Root>
            <DemoLog entries={entries} />
        </VStack>
    );
}

export function FormSegmentedControl() {
    const { log, entries } = useDemoLog();

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <form
                onSubmit={(event) => {
                    event.preventDefault();
                    const data = new FormData(event.currentTarget);
                    log(`Saved theme=${data.get("theme")}, density=${data.get("density")}`);
                }}
            >
                <VStack
                    align="start"
                    gap={4}
                >
                    <Field.Root required>
                        <Field.Label>Theme</Field.Label>
                        <SegmentedControl.Root
                            defaultValue="system"
                            name="theme"
                        >
                            <SegmentedControl.Indicator />
                            <SegmentedControl.Item value="light">Light</SegmentedControl.Item>
                            <SegmentedControl.Item value="dark">Dark</SegmentedControl.Item>
                            <SegmentedControl.Item value="system">System</SegmentedControl.Item>
                        </SegmentedControl.Root>
                        <Field.Hint>System follows your device setting.</Field.Hint>
                    </Field.Root>
                    <Field.Root>
                        <Field.Label>Density</Field.Label>
                        <SegmentedControl.Root
                            defaultValue="comfortable"
                            name="density"
                        >
                            <SegmentedControl.Indicator />
                            <SegmentedControl.Item value="compact">Compact</SegmentedControl.Item>
                            <SegmentedControl.Item value="comfortable">
                                Comfortable
                            </SegmentedControl.Item>
                        </SegmentedControl.Root>
                    </Field.Root>
                    <HStack gap={2}>
                        <Button
                            size="sm"
                            type="submit"
                        >
                            Save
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
            <DemoLog entries={entries} />
        </VStack>
    );
}
