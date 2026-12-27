import { Box, Button, Flex, Timeline, VStack } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { useState } from "react";

export default {
    title: "Timeline"
} satisfies Meta;

const orderSteps = [
    {
        value: "placed",
        title: "Order placed",
        dateTime: "2026-11-01",
        time: "Nov 1, 10:15 AM",
        description: "We received your order and sent a confirmation email.",
        status: "complete" as const
    },
    {
        value: "packed",
        title: "Packed",
        dateTime: "2026-11-02",
        time: "Nov 2, 2:40 PM",
        description: "Items passed quality check and left the warehouse.",
        status: "complete" as const
    },
    {
        value: "shipped",
        title: "In transit",
        dateTime: "2026-11-03",
        time: "Nov 3, 8:05 AM",
        description: "On its way with the carrier.",
        status: "current" as const
    },
    {
        value: "delivered",
        title: "Delivered",
        dateTime: "2026-11-05",
        time: "Expected Nov 5",
        description: "Estimated arrival by end of day.",
        status: "upcoming" as const
    }
];

function CheckIcon() {
    return (
        <svg
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.5"
            viewBox="0 0 24 24"
        >
            <path d="M20 6 9 17l-5-5" />
        </svg>
    );
}

export function Base() {
    return (
        <Box maxW="md">
            <Timeline.Root aria-label="Order status">
                {orderSteps.map((step) => (
                    <Timeline.Item
                        key={step.value}
                        status={step.status}
                        value={step.value}
                    >
                        <Timeline.Indicator>
                            {step.status === "complete" ? <CheckIcon /> : null}
                        </Timeline.Indicator>
                        <Timeline.Connector />
                        <Timeline.Content>
                            <Timeline.Title>{step.title}</Timeline.Title>
                            <Timeline.Time dateTime={step.dateTime}>{step.time}</Timeline.Time>
                            <Timeline.Description>{step.description}</Timeline.Description>
                        </Timeline.Content>
                    </Timeline.Item>
                ))}
            </Timeline.Root>
        </Box>
    );
}

export function Variants() {
    const variants = ["solid", "subtle", "outline"] as const;
    return (
        <Flex
            flexWrap="wrap"
            gap={10}
        >
            {variants.map((variant) => (
                <Box
                    key={variant}
                    w="260px"
                >
                    <Timeline.Root
                        aria-label={`${variant} timeline`}
                        variant={variant}
                    >
                        {orderSteps.slice(0, 3).map((step) => (
                            <Timeline.Item
                                key={step.value}
                                status={step.status}
                                value={step.value}
                            >
                                <Timeline.Indicator>
                                    {step.status === "complete" ? <CheckIcon /> : null}
                                </Timeline.Indicator>
                                <Timeline.Connector />
                                <Timeline.Content>
                                    <Timeline.Title>{step.title}</Timeline.Title>
                                    <Timeline.Time dateTime={step.dateTime}>
                                        {step.time}
                                    </Timeline.Time>
                                </Timeline.Content>
                            </Timeline.Item>
                        ))}
                    </Timeline.Root>
                </Box>
            ))}
        </Flex>
    );
}

export function Sizes() {
    const sizes = ["sm", "md", "lg"] as const;
    return (
        <Flex
            flexWrap="wrap"
            gap={10}
        >
            {sizes.map((size) => (
                <Box
                    key={size}
                    w="260px"
                >
                    <Timeline.Root
                        aria-label={`${size} timeline`}
                        size={size}
                    >
                        {orderSteps.slice(0, 3).map((step) => (
                            <Timeline.Item
                                key={step.value}
                                status={step.status}
                                value={step.value}
                            >
                                <Timeline.Indicator>
                                    {step.status === "complete" ? <CheckIcon /> : null}
                                </Timeline.Indicator>
                                <Timeline.Connector />
                                <Timeline.Content>
                                    <Timeline.Title>{step.title}</Timeline.Title>
                                    <Timeline.Description>{step.description}</Timeline.Description>
                                </Timeline.Content>
                            </Timeline.Item>
                        ))}
                    </Timeline.Root>
                </Box>
            ))}
        </Flex>
    );
}

export function Horizontal() {
    const milestones = [
        { value: "kickoff", title: "Kickoff", dateTime: "2026-01", time: "Jan", status: "complete" as const },
        { value: "design", title: "Design", dateTime: "2026-03", time: "Mar", status: "complete" as const },
        { value: "beta", title: "Beta", dateTime: "2026-06", time: "Jun", status: "current" as const },
        { value: "launch", title: "Launch", dateTime: "2026-09", time: "Sep", status: "upcoming" as const }
    ];

    return (
        <Box maxW="2xl">
            <Timeline.Root
                aria-label="Roadmap"
                loop={false}
                orientation="horizontal"
            >
                {milestones.map((m) => (
                    <Timeline.Item
                        key={m.value}
                        status={m.status}
                        value={m.value}
                    >
                        <Timeline.Indicator>
                            {m.status === "complete" ? <CheckIcon /> : null}
                        </Timeline.Indicator>
                        <Timeline.Connector />
                        <Timeline.Content>
                            <Timeline.Title>{m.title}</Timeline.Title>
                            <Timeline.Time dateTime={m.dateTime}>{m.time}</Timeline.Time>
                        </Timeline.Content>
                    </Timeline.Item>
                ))}
            </Timeline.Root>
        </Box>
    );
}

export function Schemes() {
    const schemes = ["primary", "secondary", "success", "warning", "error", "info"] as const;
    return (
        <Flex
            flexWrap="wrap"
            gap={8}
        >
            {schemes.map((scheme) => (
                <Box
                    key={scheme}
                    w="200px"
                >
                    <Timeline.Root
                        aria-label={`${scheme} timeline`}
                        scheme={scheme}
                    >
                        {orderSteps.slice(1, 3).map((step) => (
                            <Timeline.Item
                                key={step.value}
                                status={step.status}
                                value={step.value}
                            >
                                <Timeline.Indicator />
                                <Timeline.Connector />
                                <Timeline.Content>
                                    <Timeline.Title>{step.title}</Timeline.Title>
                                    <Timeline.Time dateTime={step.dateTime}>
                                        {step.time}
                                    </Timeline.Time>
                                </Timeline.Content>
                            </Timeline.Item>
                        ))}
                    </Timeline.Root>
                </Box>
            ))}
        </Flex>
    );
}

export function Feed() {
    const allUpdates = [
        { id: "1", title: "Ada shipped onboarding v2", dateTime: "2026-11-10", time: "Nov 10", description: "Reduced setup time by 40%." },
        { id: "2", title: "Grace fixed upload retries", dateTime: "2026-11-09", time: "Nov 9", description: "Chunked uploads resume cleanly." },
        { id: "3", title: "Linus tuned search index", dateTime: "2026-11-08", time: "Nov 8", description: "Median latency dropped to 18ms." },
        { id: "4", title: "Margaret wrote launch docs", dateTime: "2026-11-07", time: "Nov 7", description: "Added migration guides and FAQ." }
    ];
    const [count, setCount] = useState(2);
    const [busy, setBusy] = useState(false);

    function loadMore() {
        setBusy(true);
        setTimeout(() => {
            setCount((prev) => Math.min(prev + 2, allUpdates.length));
            setBusy(false);
        }, 400);
    }

    return (
        <VStack
            align="start"
            gap={4}
            maxW="md"
        >
            <Timeline.Root
                aria-label="Team updates"
                busy={busy}
                feed
            >
                {allUpdates.slice(0, count).map((item) => (
                    <Timeline.Item
                        key={item.id}
                        value={item.id}
                    >
                        <Timeline.Indicator />
                        <Timeline.Connector />
                        <Timeline.Content>
                            <Timeline.Title>{item.title}</Timeline.Title>
                            <Timeline.Time dateTime={item.dateTime}>{item.time}</Timeline.Time>
                            <Timeline.Description>{item.description}</Timeline.Description>
                        </Timeline.Content>
                    </Timeline.Item>
                ))}
            </Timeline.Root>
            <Button
                disabled={busy || count >= allUpdates.length}
                onClick={loadMore}
                size="sm"
                variant="outline"
            >
                {busy ? "Loading..." : count >= allUpdates.length ? "All loaded" : "Load more"}
            </Button>
        </VStack>
    );
}

export function Controller() {
    const [controller] = useState(() => Timeline.createTimelineController());

    return (
        <VStack
            align="start"
            gap={4}
            maxW="md"
        >
            <Button
                onClick={() => controller.focus("shipped")}
                size="sm"
                variant="outline"
            >
                Focus current step
            </Button>
            <Timeline.Root
                aria-label="Order status"
                controller={controller}
            >
                {orderSteps.map((step) => (
                    <Timeline.Item
                        key={step.value}
                        status={step.status}
                        value={step.value}
                    >
                        <Timeline.Indicator>
                            {step.status === "complete" ? <CheckIcon /> : null}
                        </Timeline.Indicator>
                        <Timeline.Connector />
                        <Timeline.Content>
                            <Timeline.Title>{step.title}</Timeline.Title>
                            <Timeline.Time dateTime={step.dateTime}>{step.time}</Timeline.Time>
                            <Timeline.Description>{step.description}</Timeline.Description>
                        </Timeline.Content>
                    </Timeline.Item>
                ))}
            </Timeline.Root>
        </VStack>
    );
}
