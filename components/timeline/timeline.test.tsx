import { act, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { render } from "../test/render";

vi.mock("styled-system/recipes", async (importOriginal) => {
    const actual = await importOriginal<Record<string, unknown>>();
    const { createSlotRecipe } = await import("styled-system/recipes/runtime");
    return {
        ...actual,
        timeline: createSlotRecipe({
            name: "timeline",
            slots: [
                "root",
                "item",
                "indicator",
                "connector",
                "content",
                "title",
                "time",
                "description"
            ],
            defaultVariants: { variant: "solid", size: "md", scheme: "primary" },
            variantMap: {
                variant: ["solid", "subtle", "outline"],
                size: ["sm", "md", "lg"],
                scheme: ["primary", "secondary", "success", "warning", "error", "info", "none"]
            }
        })
    };
});

import * as Timeline from "./index";

const sampleEvents = [
    {
        value: "placed",
        title: "Order placed",
        dateTime: "2026-11-01",
        time: "Nov 1",
        description: "We received your order.",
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

function StatusTimeline(props: Partial<Timeline.TimelineRootProps> = {}) {
    return (
        <Timeline.Root
            aria-label="Order status"
            {...props}
        >
            {sampleEvents.map((event) => (
                <Timeline.Item
                    key={event.value}
                    status={event.status}
                    value={event.value}
                >
                    <Timeline.Indicator />
                    <Timeline.Connector />
                    <Timeline.Content>
                        <Timeline.Title>{event.title}</Timeline.Title>
                        <Timeline.Time dateTime={event.dateTime}>{event.time}</Timeline.Time>
                        <Timeline.Description>{event.description}</Timeline.Description>
                    </Timeline.Content>
                </Timeline.Item>
            ))}
        </Timeline.Root>
    );
}

describe("Timeline", () => {
    it("renders a named list of timeline items with accessible labels, descriptions, and semantic time", () => {
        render(<StatusTimeline />);

        const list = screen.getByRole("list", { name: "Order status" });
        const items = within(list).getAllByRole("listitem");
        expect(items).toHaveLength(3);

        expect(items[0]).toHaveAttribute("data-complete");
        expect(items[1]).toHaveAttribute("data-current");
        expect(items[1]).toHaveAttribute("aria-current", "step");
        expect(items[2]).toHaveAttribute("data-upcoming");

        const timeEl = screen.getByText("Nov 3");
        expect(timeEl.tagName).toBe("TIME");
        expect(timeEl).toHaveAttribute("datetime", "2026-11-03");

        // Indicators and connectors are hidden from assistive technology.
        const markers = document.querySelectorAll('[data-slot="timeline-marker"]');
        const connectors = document.querySelectorAll('[data-slot="timeline-connector"]');
        expect(markers).toHaveLength(3);
        expect(connectors).toHaveLength(3);
        markers.forEach((el) => expect(el).toHaveAttribute("aria-hidden", "true"));
        connectors.forEach((el) => expect(el).toHaveAttribute("aria-hidden", "true"));
    });

    it("supports direct composition without Timeline.Content", () => {
        render(
            <Timeline.Root aria-label="Changelog">
                <Timeline.Item>
                    <Timeline.Indicator />
                    <Timeline.Connector />
                    <Timeline.Title>Release 1.0</Timeline.Title>
                    <Timeline.Time dateTime="2026-01-01">Jan 1</Timeline.Time>
                    <Timeline.Description>Initial release.</Timeline.Description>
                </Timeline.Item>
            </Timeline.Root>
        );

        const list = screen.getByRole("list", { name: "Changelog" });
        expect(within(list).getAllByRole("listitem")).toHaveLength(1);
        expect(screen.getByText("Release 1.0")).toBeInTheDocument();
        expect(screen.getByText("Initial release.")).toBeInTheDocument();
    });

    it("moves focus with vertical arrow keys, Home, and End starting on the current step", async () => {
        const user = userEvent.setup();
        render(<StatusTimeline />);

        const items = screen.getAllByRole("listitem");

        await user.tab();
        expect(items[1]).toHaveFocus();

        await user.keyboard("{ArrowDown}");
        expect(items[2]).toHaveFocus();

        // Loops to first item by default
        await user.keyboard("{ArrowDown}");
        expect(items[0]).toHaveFocus();

        await user.keyboard("{End}");
        expect(items[2]).toHaveFocus();

        await user.keyboard("{Home}");
        expect(items[0]).toHaveFocus();

        await user.keyboard("{ArrowUp}");
        expect(items[2]).toHaveFocus();
    });

    it("uses Left/Right arrow keys when orientation is horizontal and respects loop={false}", async () => {
        const user = userEvent.setup();
        render(
            <StatusTimeline
                loop={false}
                orientation="horizontal"
            />
        );

        const list = screen.getByRole("list", { name: "Order status" });
        expect(list).toHaveAttribute("data-orientation", "horizontal");
        const items = within(list).getAllByRole("listitem");

        await user.tab();
        expect(items[1]).toHaveFocus();

        await user.keyboard("{ArrowRight}");
        expect(items[2]).toHaveFocus();

        // Does not wrap when loop is false
        await user.keyboard("{ArrowRight}");
        expect(items[2]).toHaveFocus();

        await user.keyboard("{ArrowLeft}");
        expect(items[1]).toHaveFocus();
    });

    it("supports feed mode with article roles and aria-busy", async () => {
        const user = userEvent.setup();
        render(
            <StatusTimeline
                aria-label="Activity feed"
                busy
                feed
            />
        );

        const feed = screen.getByRole("feed", { name: "Activity feed" });
        expect(feed).toHaveAttribute("aria-busy", "true");
        const articles = within(feed).getAllByRole("article");
        expect(articles).toHaveLength(3);
        expect(articles[0]).toHaveAttribute("aria-posinset", "1");
        expect(articles[0]).toHaveAttribute("aria-setsize", "3");

        articles[0].focus();
        await user.keyboard("{PageDown}");
        expect(articles[1]).toHaveFocus();
    });

    it("supports imperative focus via createTimelineController", () => {
        const controller = Timeline.createTimelineController();
        render(<StatusTimeline controller={controller} />);

        const items = screen.getAllByRole("listitem");

        act(() => {
            controller.focus("delivered");
        });
        expect(items[2]).toHaveFocus();

        act(() => {
            controller.focus("placed");
        });
        expect(items[0]).toHaveFocus();
    });

    it("forwards custom className, variant, size, and scheme", () => {
        render(
            <StatusTimeline
                className="custom-timeline"
                data-testid="tl-root"
                scheme="success"
                size="lg"
                variant="outline"
            />
        );

        const root = screen.getByTestId("tl-root");
        expect(root).toHaveClass("custom-timeline");
        expect(root.className).toContain("timeline__root--variant_outline");
        expect(root.className).toContain("timeline__root--size_lg");
        expect(root.className).toContain("timeline__root--scheme_success");
    });
});
