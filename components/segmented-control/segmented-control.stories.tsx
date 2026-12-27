import { Button, Field, Flex, HStack, SegmentedControl, Text, VStack } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { useState } from "react";
import { LuColumns3, LuLayoutGrid, LuList, LuMonitor, LuMoon, LuSun } from "react-icons/lu";

export default {
    title: "SegmentedControl"
} satisfies Meta;

export function Base() {
    return (
        <SegmentedControl.Root
            aria-label="View"
            defaultValue="list"
        >
            <SegmentedControl.Indicator />
            <SegmentedControl.Item value="list">List</SegmentedControl.Item>
            <SegmentedControl.Item value="grid">Grid</SegmentedControl.Item>
            <SegmentedControl.Item value="board">Board</SegmentedControl.Item>
        </SegmentedControl.Root>
    );
}

export function Variants() {
    return (
        <VStack
            align="start"
            gap={5}
        >
            {(["filled", "surface", "outline"] as const).map((variant) => (
                <VStack
                    align="start"
                    gap={2}
                    key={variant}
                >
                    <Text bold>{variant}</Text>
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

export function Sizes() {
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
                    <Text bold>{size}</Text>
                    <SegmentedControl.Root
                        aria-label={`${size} view`}
                        defaultValue="day"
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

export function Fitted() {
    return (
        <Flex
            maxW="md"
            w="full"
        >
            <SegmentedControl.Root
                aria-label="Billing"
                defaultValue="monthly"
                fitted
            >
                <SegmentedControl.Indicator />
                <SegmentedControl.Item value="monthly">Monthly</SegmentedControl.Item>
                <SegmentedControl.Item value="yearly">Yearly</SegmentedControl.Item>
                <SegmentedControl.Item value="enterprise">Enterprise</SegmentedControl.Item>
            </SegmentedControl.Root>
        </Flex>
    );
}

export function Vertical() {
    return (
        <SegmentedControl.Root
            aria-label="Vertical alignment"
            defaultValue="middle"
            orientation="vertical"
        >
            <SegmentedControl.Indicator />
            <SegmentedControl.Item value="top">Top</SegmentedControl.Item>
            <SegmentedControl.Item value="middle">Middle</SegmentedControl.Item>
            <SegmentedControl.Item value="bottom">Bottom</SegmentedControl.Item>
        </SegmentedControl.Root>
    );
}

export function WithIcons() {
    return (
        <VStack
            align="start"
            gap={4}
        >
            <SegmentedControl.Root
                aria-label="Layout"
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
                aria-label="Theme"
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

export function FollowHover() {
    return (
        <SegmentedControl.Root
            aria-label="View"
            defaultValue="list"
        >
            <SegmentedControl.Indicator followHover />
            <SegmentedControl.Item value="list">List</SegmentedControl.Item>
            <SegmentedControl.Item value="grid">Grid</SegmentedControl.Item>
            <SegmentedControl.Item value="board">Board</SegmentedControl.Item>
        </SegmentedControl.Root>
    );
}

export function Disabled() {
    return (
        <VStack
            align="start"
            gap={4}
        >
            <SegmentedControl.Root
                aria-label="Theme"
                defaultValue="system"
                disabled
            >
                <SegmentedControl.Indicator />
                <SegmentedControl.Item value="light">Light</SegmentedControl.Item>
                <SegmentedControl.Item value="dark">Dark</SegmentedControl.Item>
                <SegmentedControl.Item value="system">System</SegmentedControl.Item>
            </SegmentedControl.Root>
            <SegmentedControl.Root
                aria-label="Billing period"
                defaultValue="monthly"
            >
                <SegmentedControl.Indicator />
                <SegmentedControl.Item value="monthly">Monthly</SegmentedControl.Item>
                <SegmentedControl.Item value="yearly">Yearly</SegmentedControl.Item>
                <SegmentedControl.Item
                    disabled
                    value="lifetime"
                >
                    Lifetime
                </SegmentedControl.Item>
            </SegmentedControl.Root>
        </VStack>
    );
}

export function ReadOnly() {
    return (
        <SegmentedControl.Root
            aria-label="Mode"
            defaultValue="auto"
            readOnly
        >
            <SegmentedControl.Indicator />
            <SegmentedControl.Item value="auto">Auto</SegmentedControl.Item>
            <SegmentedControl.Item value="manual">Manual</SegmentedControl.Item>
        </SegmentedControl.Root>
    );
}

export function Controlled() {
    const [controller] = useState(() =>
        SegmentedControl.createSegmentedControlController<"day" | "week" | "month">()
    );
    const [value, setValue] = useState<"day" | "week" | "month" | null>("week");

    return (
        <VStack
            align="start"
            gap={3}
        >
            <HStack gap={2}>
                <Button
                    onClick={() => controller.setValue("month")}
                    size="sm"
                    variant="outline"
                >
                    Show Month
                </Button>
                <Text color="fg.medium">Value: {value ?? "none"}</Text>
            </HStack>
            <SegmentedControl.Root<"day" | "week" | "month">
                aria-label="Range"
                controller={controller}
                onValueChange={(next) => setValue(next)}
                value={value}
            >
                <SegmentedControl.Indicator />
                <SegmentedControl.Item value="day">Day</SegmentedControl.Item>
                <SegmentedControl.Item value="week">Week</SegmentedControl.Item>
                <SegmentedControl.Item value="month">Month</SegmentedControl.Item>
            </SegmentedControl.Root>
        </VStack>
    );
}

export function WithField() {
    return (
        <Field.Root>
            <Field.Label>Density</Field.Label>
            <SegmentedControl.Root
                defaultValue="comfortable"
                name="density"
            >
                <SegmentedControl.Indicator />
                <SegmentedControl.Item value="compact">Compact</SegmentedControl.Item>
                <SegmentedControl.Item value="comfortable">Comfortable</SegmentedControl.Item>
            </SegmentedControl.Root>
            <Field.Hint>Adjusts spacing across dense tables and lists.</Field.Hint>
        </Field.Root>
    );
}

export function LoopDisabled() {
    return (
        <SegmentedControl.Root
            aria-label="View (no loop)"
            defaultValue="list"
            loop={false}
        >
            <SegmentedControl.Indicator />
            <SegmentedControl.Item value="list">List</SegmentedControl.Item>
            <SegmentedControl.Item value="grid">Grid</SegmentedControl.Item>
            <SegmentedControl.Item value="board">Board</SegmentedControl.Item>
        </SegmentedControl.Root>
    );
}

export function CustomRendering() {
    return (
        <SegmentedControl.Root
            aria-label="Plan"
            defaultValue="pro"
        >
            <SegmentedControl.Indicator />
            <SegmentedControl.Item value="free">
                {(state) => (state.checked ? "Free (Selected)" : "Free")}
            </SegmentedControl.Item>
            <SegmentedControl.Item value="pro">
                {(state) => (state.checked ? "Pro (Selected)" : "Pro")}
            </SegmentedControl.Item>
            <SegmentedControl.Item value="team">
                {(state) => (state.checked ? "Team (Selected)" : "Team")}
            </SegmentedControl.Item>
        </SegmentedControl.Root>
    );
}

export function FormIntegration() {
    const [submitted, setSubmitted] = useState("");

    return (
        <form
            onSubmit={(event) => {
                event.preventDefault();
                const data = new FormData(event.currentTarget);
                setSubmitted(`theme=${data.get("theme")}`);
            }}
        >
            <VStack
                align="start"
                gap={3}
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
                {submitted ? <Text fontSize="sm">Submitted: {submitted}</Text> : null}
            </VStack>
        </form>
    );
}
