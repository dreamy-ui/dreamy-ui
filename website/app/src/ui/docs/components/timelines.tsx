"use client";

import { Button, Flex, Timeline, VStack } from "@/ui";
import { useState } from "react";

const steps = [
    {
        value: "placed",
        title: "Order placed",
        dateTime: "2026-11-01",
        time: "Nov 1",
        description: "We received your order.",
        status: "complete" as const
    },
    {
        value: "packed",
        title: "Packed",
        dateTime: "2026-11-02",
        time: "Nov 2",
        description: "Items left the warehouse.",
        status: "complete" as const
    },
    {
        value: "shipped",
        title: "Shipped",
        dateTime: "2026-11-03",
        time: "Nov 3",
        description: "On its way with the carrier.",
        status: "current" as const
    },
    {
        value: "delivered",
        title: "Delivered",
        dateTime: "2026-11-05",
        time: "Nov 5",
        description: "Expected by Thursday.",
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

export function TimelineWithController() {
    const [controller] = useState(() => Timeline.createTimelineController());

    return (
        <VStack
            align="start"
            gap={4}
            w="full"
        >
            <Flex gap={2}>
                <Button
                    onClick={() => controller.focus("shipped")}
                    size="sm"
                    variant="outline"
                >
                    Focus current step
                </Button>
                <Button
                    onClick={() => controller.focus("delivered")}
                    size="sm"
                    variant="outline"
                >
                    Focus delivery
                </Button>
            </Flex>
            <Timeline.Root
                aria-label="Order status"
                controller={controller}
            >
                {steps.map((step) => (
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

export function TimelineFeedDemo() {
    const updates = [
        {
            id: "1",
            title: "Ada shipped onboarding v2",
            dateTime: "2026-11-10",
            time: "Nov 10",
            description: "Cut new user setup time in half."
        },
        {
            id: "2",
            title: "Grace fixed flaky upload test",
            dateTime: "2026-11-09",
            time: "Nov 9",
            description: "Resumable chunks now pass reliably."
        },
        {
            id: "3",
            title: "Linus optimized search index",
            dateTime: "2026-11-08",
            time: "Nov 8",
            description: "Reduced median query latency by 45%."
        },
        {
            id: "4",
            title: "Margaret finished launch checklist",
            dateTime: "2026-11-07",
            time: "Nov 7",
            description: "All accessibility audits passed."
        }
    ];
    const [count, setCount] = useState(2);
    const [busy, setBusy] = useState(false);

    function loadMore() {
        setBusy(true);
        setTimeout(() => {
            setCount((prev) => Math.min(prev + 2, updates.length));
            setBusy(false);
        }, 450);
    }

    return (
        <VStack
            align="start"
            gap={4}
            w="full"
        >
            <Timeline.Root
                aria-label="Team updates"
                busy={busy}
                feed
            >
                {updates.slice(0, count).map((item) => (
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
                disabled={busy || count >= updates.length}
                onClick={loadMore}
                size="sm"
                variant="outline"
            >
                {busy ? "Loading..." : count >= updates.length ? "All loaded" : "Load more"}
            </Button>
        </VStack>
    );
}
