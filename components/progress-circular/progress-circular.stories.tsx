import { Flex, ProgressCircular } from "@/ui";
import type { Meta } from "@storybook/react-vite";

export default {
    title: "Progress Circular"
} satisfies Meta;

export function Base() {
    return <ProgressCircular value={69} />;
}

export function Sizes() {
    return (
        <Flex
            col
            gap={5}
        >
            <ProgressCircular
                size="xs"
                value={69}
            />
            <ProgressCircular
                size="sm"
                value={69}
            />
            <ProgressCircular
                size="md"
                value={69}
            />
            <ProgressCircular
                size="lg"
                value={69}
            />
            <ProgressCircular
                size="xl"
                value={69}
            />
        </Flex>
    );
}

export function Schemes() {
    return (
        <Flex
            col
            gap={5}
        >
            <ProgressCircular
                scheme="primary"
                value={21}
            />
            <ProgressCircular
                scheme="secondary"
                value={37}
            />
            <ProgressCircular
                scheme="success"
                value={42}
            />
            <ProgressCircular
                scheme="warning"
                value={10}
            />
            <ProgressCircular
                scheme="error"
                value={100}
            />
            <ProgressCircular
                scheme="info"
                value={50}
            />
            <ProgressCircular
                scheme="none"
                value={65}
            />
        </Flex>
    );
}

export function IndeterminateProgress() {
    return (
        <Flex
            align="center"
            gap={6}
            wrap="wrap"
        >
            <ProgressCircular
                aria-label="Default indeterminate progress"
                isIndeterminate
            />
            <ProgressCircular
                aria-label="Fast indeterminate progress"
                isIndeterminate
                speed="0.8s"
            />
        </Flex>
    );
}

export function Disabled() {
    return (
        <ProgressCircular
            aria-label="Disabled progress"
            disabled
            label="Paused"
            showValueLabel
            value={45}
        />
    );
}

export function ShowValueLabel() {
    return (
        <Flex
            col
            gap={5}
        >
            <ProgressCircular
                showValueLabel
                value={69}
            />
            <ProgressCircular
                showValueLabel
                value={69}
                valueLabel="0"
            />
            <ProgressCircular
                format={{ style: "currency", currency: "USD" }}
                showValueLabel
                value={69}
            />
        </Flex>
    );
}

export function Label() {
    return (
        <ProgressCircular
            label="Downloading..."
            value={69}
        />
    );
}

export function MinAndMaxValue() {
    return (
        <ProgressCircular
            max={37}
            min={21}
            value={29}
        />
    );
}

export function ValueLabelAndLocale() {
    return (
        <Flex
            gap={6}
            wrap="wrap"
        >
            <ProgressCircular
                getValueLabel={(value, details) =>
                    `${value} of ${details.max} files, ${details.formatted}`
                }
                label="Copying files"
                max={12}
                showValueLabel
                size="lg"
                value={3}
                valueLabel="3/12"
            />
            <ProgressCircular
                label="Synchronisierung"
                locale="de-DE"
                showValueLabel
                size="lg"
                value={40}
            />
        </Flex>
    );
}
