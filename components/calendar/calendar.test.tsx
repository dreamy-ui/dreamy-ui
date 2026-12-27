import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { render } from "../test/render";
import * as Calendar from "./index";

describe("Calendar", () => {
    it("renders default header, navigation, and month grid with zero children", () => {
        render(
            <Calendar.Root
                defaultMonth="2026-10"
                defaultValue={new Date(2026, 9, 16)}
            />
        );

        expect(screen.getByRole("button", { name: "Previous month" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Next month" })).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "October 2026" })).toBeInTheDocument();

        const grid = screen.getByRole("grid", { name: "October 2026" });
        expect(grid).toBeInTheDocument();

        const selected = screen.getByRole("gridcell", { name: /Friday, October 16, 2026/i });
        expect(selected).toHaveAttribute("data-selected");
        expect(selected).toHaveAttribute("aria-selected", "true");
    });

    it("selects a single date and supports deselectable", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <Calendar.Root
                defaultMonth="2026-10"
                deselectable
                onValueChange={onValueChange}
            />
        );

        const day = screen.getByRole("gridcell", { name: /Friday, October 16, 2026/i });
        await user.click(day);

        expect(onValueChange).toHaveBeenCalledWith(
            new Date(2026, 9, 16),
            expect.objectContaining({ reason: "item-press" })
        );
        expect(day).toHaveAttribute("data-selected");

        await user.click(day);
        expect(onValueChange).toHaveBeenCalledWith(
            null,
            expect.objectContaining({ reason: "item-press" })
        );
        expect(day).not.toHaveAttribute("data-selected");
    });

    it("selects a date range in mode='range'", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <Calendar.Root
                defaultMonth="2026-10"
                mode="range"
                onValueChange={onValueChange}
            />
        );

        const start = screen.getByRole("gridcell", { name: /Monday, October 12, 2026/i });
        const middle = screen.getByRole("gridcell", { name: /Wednesday, October 14, 2026/i });
        const end = screen.getByRole("gridcell", { name: /Friday, October 16, 2026/i });

        await user.click(start);
        expect(onValueChange).not.toHaveBeenCalled();

        await user.click(end);
        expect(onValueChange).toHaveBeenCalledWith(
            {
                start: new Date(2026, 9, 12),
                end: new Date(2026, 9, 16)
            },
            expect.objectContaining({ reason: "item-press" })
        );

        expect(start).toHaveAttribute("data-range-start");
        expect(middle).toHaveAttribute("data-range-middle");
        expect(end).toHaveAttribute("data-range-end");
    });

    it("toggles multiple dates in mode='multiple'", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <Calendar.Root
                defaultMonth="2026-10"
                defaultValue={[new Date(2026, 9, 7)]}
                mode="multiple"
                onValueChange={onValueChange}
            />
        );

        const oct16 = screen.getByRole("gridcell", { name: /Friday, October 16, 2026/i });
        const oct7 = screen.getByRole("gridcell", { name: /Wednesday, October 7, 2026/i });

        await user.click(oct16);
        expect(onValueChange).toHaveBeenLastCalledWith(
            [new Date(2026, 9, 7), new Date(2026, 9, 16)],
            expect.objectContaining({ reason: "item-press" })
        );

        await user.click(oct7);
        expect(onValueChange).toHaveBeenLastCalledWith(
            [new Date(2026, 9, 16)],
            expect.objectContaining({ reason: "item-press" })
        );
    });

    it("supports multiple months and pageBy='page'", async () => {
        const user = userEvent.setup();
        const onMonthChange = vi.fn();

        render(
            <Calendar.Root
                defaultMonth="2026-10"
                months={2}
                onMonthChange={onMonthChange}
                pageBy="page"
            />
        );

        const grids = screen.getAllByRole("grid");
        expect(grids).toHaveLength(2);
        expect(grids[0]).toHaveAttribute("aria-label", "October 2026");
        expect(grids[1]).toHaveAttribute("aria-label", "November 2026");

        await user.click(screen.getByRole("button", { name: "Next month" }));

        expect(onMonthChange).toHaveBeenCalledWith(
            "2026-12",
            expect.objectContaining({ reason: "next-press" })
        );
    });

    it("enforces minDate, maxDate, and unavailable matchers", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <Calendar.Root
                defaultMonth="2026-10"
                maxDate={new Date(2026, 9, 20)}
                minDate={new Date(2026, 9, 5)}
                onValueChange={onValueChange}
                unavailable={[{ weekday: [0, 6] }]}
            />
        );

        const tooEarly = screen.getByRole("gridcell", { name: /Sunday, October 4, 2026/i });
        const saturday = screen.getByRole("gridcell", { name: /Saturday, October 17, 2026/i });
        const tooLate = screen.getByRole("gridcell", { name: /Wednesday, October 21, 2026/i });

        expect(tooEarly).toHaveAttribute("aria-disabled", "true");
        expect(saturday).toHaveAttribute("data-unavailable");
        expect(saturday).toHaveAttribute("aria-disabled", "true");
        expect(tooLate).toHaveAttribute("aria-disabled", "true");

        await user.click(saturday);
        expect(onValueChange).not.toHaveBeenCalled();
    });

    it("supports MonthSelect, YearSelect, TodayButton, Clear, and custom renderDay", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <Calendar.Root
                defaultMonth="2026-10"
                defaultValue={new Date(2026, 9, 16)}
                maxDate={new Date(2028, 11, 31)}
                minDate={new Date(2024, 0, 1)}
                onValueChange={onValueChange}
                today="2026-10-22"
            >
                <Calendar.Header>
                    <Calendar.Previous />
                    <Calendar.MonthSelect />
                    <Calendar.YearSelect />
                    <Calendar.Next />
                </Calendar.Header>
                <Calendar.Grid
                    renderDay={(state) => (
                        <span data-testid={`day-${state.date}`}>{state.label}*</span>
                    )}
                />
                <Calendar.Footer>
                    <Calendar.Clear />
                    <Calendar.TodayButton />
                </Calendar.Footer>
            </Calendar.Root>
        );

        expect(screen.getByTestId("day-2026-10-16")).toHaveTextContent("16*");

        await user.selectOptions(screen.getByLabelText("Month"), "12");
        expect(screen.getByRole("grid")).toHaveAttribute("aria-label", "December 2026");

        await user.selectOptions(screen.getByLabelText("Year"), "2027");
        expect(screen.getByRole("grid")).toHaveAttribute("aria-label", "December 2027");

        await user.click(screen.getByRole("button", { name: "Today" }));
        await waitFor(() => {
            expect(screen.getByRole("grid")).toHaveAttribute("aria-label", "October 2026");
            expect(onValueChange).toHaveBeenCalledWith(
                new Date(2026, 9, 22),
                expect.objectContaining({ reason: "imperative" })
            );
        });

        const clearBtn = screen.getByRole("button", { name: "Clear" });
        await user.click(clearBtn);
        expect(onValueChange).toHaveBeenCalledWith(
            null,
            expect.objectContaining({ reason: "imperative" })
        );
        expect(clearBtn).toBeDisabled();
        expect(clearBtn).toHaveAttribute("data-empty");
    });

    it("supports external controller", async () => {
        const controller = Calendar.createCalendarController();
        const onValueChange = vi.fn();

        render(
            <Calendar.Root
                controller={controller}
                defaultMonth="2026-10"
                onValueChange={onValueChange}
            />
        );

        act(() => {
            controller.setValue("2026-12-25");
            controller.setMonth("2026-12");
        });

        await waitFor(() => {
            expect(screen.getByRole("grid")).toHaveAttribute("aria-label", "December 2026");
            expect(onValueChange).toHaveBeenCalledWith(
                new Date(2026, 11, 25),
                expect.objectContaining({ reason: "imperative" })
            );
        });
    });

    it("applies calendar recipe slots and forwards size/variant data attributes", () => {
        render(
            <Calendar.Root
                defaultMonth="2026-10"
                size="lg"
                variant="elevated"
            />
        );

        const root = document.querySelector('[data-slot="calendar"]') as HTMLElement;
        expect(root).toHaveClass("calendar__root");
        expect(root).toHaveAttribute("data-size", "lg");
        expect(root).toHaveAttribute("data-variant", "elevated");
        expect(root).toHaveAttribute("data-mode", "single");
        expect(root.querySelector('[data-slot="header"]')).toHaveClass("calendar__header");
        expect(root.querySelector('[data-slot="grid"]')).toHaveClass("calendar__grid");
    });

    it("respects disabled and readOnly states", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        const { rerender } = render(
            <Calendar.Root
                defaultMonth="2026-10"
                disabled
                onValueChange={onValueChange}
            />
        );

        const nextDisabled = screen.getByRole("button", { name: "Next month" });
        expect(nextDisabled).toHaveAttribute("aria-disabled", "true");
        expect(nextDisabled).toHaveAttribute("data-disabled");

        rerender(
            <Calendar.Root
                defaultMonth="2026-10"
                onValueChange={onValueChange}
                readOnly
            />
        );

        await user.click(screen.getByRole("gridcell", { name: /Friday, October 16, 2026/i }));
        expect(onValueChange).not.toHaveBeenCalled();

        await user.click(screen.getByRole("button", { name: "Next month" }));
        expect(screen.getByRole("grid")).toHaveAttribute("aria-label", "November 2026");
    });

    it("TodayButton honors timeZone when today prop is omitted", async () => {
        vi.useFakeTimers({ now: new Date("2026-10-16T23:30:00Z") });
        try {
            const { getTodayIso } = await import("../date-picker/date-adapters");
            expect(getTodayIso(undefined, "Pacific/Kiritimati")).toBe("2026-10-17");
            expect(getTodayIso(undefined, "Pacific/Honolulu")).toBe("2026-10-16");

            const onValueChange = vi.fn();
            render(
                <Calendar.Root
                    max="2026-10-16"
                    onValueChange={onValueChange}
                    timeZone="Pacific/Kiritimati"
                >
                    <Calendar.Header />
                    <Calendar.Grid />
                    <Calendar.Footer>
                        <Calendar.TodayButton>Today</Calendar.TodayButton>
                    </Calendar.Footer>
                </Calendar.Root>
            );

            expect(screen.getByRole("button", { name: "Today" })).toBeDisabled();
        } finally {
            vi.useRealTimers();
        }
    });
});
