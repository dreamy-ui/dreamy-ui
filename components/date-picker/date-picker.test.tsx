import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import * as Field from "../field";
import { render } from "../test/render";
import * as DatePicker from "./index";

describe("DatePicker", () => {
    it("renders segmented month/day/year spinbuttons with a calendar trigger button on the right", async () => {
        const user = userEvent.setup();

        render(
            <DatePicker.Root defaultValue={new Date(2026, 0, 15)}>
                <DatePicker.Input aria-label="Due date" />
                <DatePicker.Content>
                    <DatePicker.Header>
                        <DatePicker.Previous aria-label="Previous month" />
                        <DatePicker.Heading />
                        <DatePicker.Next aria-label="Next month" />
                    </DatePicker.Header>
                    <DatePicker.Calendar />
                </DatePicker.Content>
            </DatePicker.Root>
        );

        const group = screen.getByRole("group", { name: "Due date" });
        expect(group).toHaveAttribute("data-slot", "date-input");

        const month = screen.getByRole("spinbutton", { name: /month/i });
        const day = screen.getByRole("spinbutton", { name: /day/i });
        const year = screen.getByRole("spinbutton", { name: /year/i });
        expect(month).toHaveValue("01");
        expect(day).toHaveValue("15");
        expect(year).toHaveValue("2026");

        const trigger = screen.getByRole("button", { name: /Choose date/i });
        await user.click(trigger);

        await waitFor(function assertGrid() {
            expect(screen.getByRole("grid")).toBeInTheDocument();
        });

        expect(screen.getByRole("button", { name: "Previous month" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Next month" })).toBeInTheDocument();
        expect(
            screen.getByRole("gridcell", { name: /Thursday, January 15, 2026/i })
        ).toBeInTheDocument();
    });

    it("edits individual date segments without breaking formatting and marks out-of-range dates invalid", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <DatePicker.Root
                minDate={new Date(2026, 0, 1)}
                onValueChange={onValueChange}
            >
                <DatePicker.Input aria-label="Due date" />
                <DatePicker.Hint />
                <DatePicker.Content />
            </DatePicker.Root>
        );

        const month = screen.getByRole("spinbutton", { name: /month/i });
        const day = screen.getByRole("spinbutton", { name: /day/i });
        const year = screen.getByRole("spinbutton", { name: /year/i });

        await user.click(month);
        await user.keyboard("11");
        expect(day).toHaveFocus();
        await user.keyboard("04");
        expect(year).toHaveFocus();
        await user.keyboard("2026");

        await waitFor(() => {
            expect(month).toHaveValue("11");
            expect(day).toHaveValue("04");
            expect(year).toHaveValue("2026");
            expect(onValueChange).toHaveBeenCalledWith(
                new Date(2026, 10, 4),
                expect.objectContaining({ reason: "input-change", event: expect.anything() })
            );
        });

        onValueChange.mockClear();

        // Jump straight to month and overwrite with 05 without disturbing day/year
        await user.click(month);
        await user.keyboard("05");
        await waitFor(() => {
            expect(month).toHaveValue("05");
            expect(day).toHaveValue("04");
            expect(year).toHaveValue("2026");
            expect(onValueChange).toHaveBeenCalledWith(
                new Date(2026, 4, 4),
                expect.objectContaining({ reason: "input-change", event: expect.anything() })
            );
        });

        onValueChange.mockClear();

        // Backspacing day clears only day, leaving month/year intact
        await user.click(day);
        await user.keyboard("{Backspace}");
        await waitFor(() => {
            expect(day).toHaveValue("");
            expect(month).toHaveValue("05");
            expect(year).toHaveValue("2026");
            expect(onValueChange).toHaveBeenCalledWith(
                null,
                expect.objectContaining({ reason: "input-change", event: expect.anything() })
            );
        });

        onValueChange.mockClear();

        // Completing day restores a valid 2026-05-04 date, then typing 2025 into year marks segments invalid and does not commit
        await user.click(day);
        await user.keyboard("04");
        await waitFor(() => {
            expect(onValueChange).toHaveBeenCalledWith(new Date(2026, 4, 4), expect.anything());
        });

        onValueChange.mockClear();

        await user.click(year);
        await user.keyboard("2025");
        await waitFor(() => {
            expect(year).toHaveAttribute("aria-invalid", "true");
            expect(year).toHaveAttribute("data-invalid");
        });
        expect(onValueChange).not.toHaveBeenCalled();
    });

    it("gets its accessible name from Field.Label", () => {
        render(
            <Field.Root>
                <Field.Label>Start date</Field.Label>
                <DatePicker.Root>
                    <DatePicker.Input />
                    <DatePicker.Content>
                        <DatePicker.Header />
                        <DatePicker.Calendar />
                    </DatePicker.Content>
                </DatePicker.Root>
            </Field.Root>
        );

        expect(screen.getByRole("group")).toHaveAccessibleName(/Start date/i);
    });

    it("closes on Escape and restores focus to the trigger button", async () => {
        const user = userEvent.setup();

        render(
            <DatePicker.Root>
                <DatePicker.Input aria-label="Due date" />
                <DatePicker.Content>
                    <DatePicker.Header />
                    <DatePicker.Calendar />
                </DatePicker.Content>
            </DatePicker.Root>
        );

        const trigger = screen.getByRole("button", { name: /Choose date/i });
        await user.click(trigger);

        await waitFor(function assertOpen() {
            expect(screen.getByRole("grid")).toBeInTheDocument();
        });

        await user.keyboard("{Escape}");

        await waitFor(function assertClosed() {
            expect(screen.queryByRole("grid")).not.toBeInTheDocument();
        });
        expect(trigger).toHaveFocus();
    });

    it("selects a day with pointer activation and calls onValueChange", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <DatePicker.Root
                defaultValue={new Date(2026, 6, 16)}
                onValueChange={onValueChange}
            >
                <DatePicker.Input aria-label="Due date" />
                <DatePicker.Content>
                    <DatePicker.Header />
                    <DatePicker.Calendar />
                </DatePicker.Content>
            </DatePicker.Root>
        );

        await user.click(screen.getByRole("button", { name: /Choose date/i }));

        await waitFor(function assertOpen() {
            expect(screen.getByRole("grid")).toBeInTheDocument();
        });

        await user.click(screen.getByRole("gridcell", { name: /Friday, July 17, 2026/i }));

        await waitFor(function assertValue() {
            expect(screen.getByRole("spinbutton", { name: /month/i })).toHaveValue("07");
            expect(screen.getByRole("spinbutton", { name: /day/i })).toHaveValue("17");
            expect(screen.getByRole("spinbutton", { name: /year/i })).toHaveValue("2026");
        });
        expect(onValueChange).toHaveBeenCalledWith(new Date(2026, 6, 17), expect.anything());
    });

    it("disables out-of-range days via minDate/maxDate", async () => {
        const user = userEvent.setup();

        render(
            <DatePicker.Root
                defaultValue={new Date(2026, 0, 15)}
                maxDate={new Date(2026, 0, 20)}
                minDate={new Date(2026, 0, 10)}
            >
                <DatePicker.Input aria-label="Due date" />
                <DatePicker.Content>
                    <DatePicker.Header />
                    <DatePicker.Calendar />
                </DatePicker.Content>
            </DatePicker.Root>
        );

        await user.click(screen.getByRole("button", { name: /Choose date/i }));

        await waitFor(function assertOpen() {
            expect(screen.getByRole("grid")).toBeInTheDocument();
        });

        expect(screen.getByRole("gridcell", { name: /Friday, January 9, 2026/i })).toHaveAttribute(
            "aria-disabled",
            "true"
        );
        expect(
            screen.getByRole("gridcell", { name: /Wednesday, January 21, 2026/i })
        ).toHaveAttribute("aria-disabled", "true");
        expect(
            screen.getByRole("gridcell", { name: /Thursday, January 15, 2026/i })
        ).not.toHaveAttribute("aria-disabled", "true");
    });

    it("supports inline clearable button inside Input", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <DatePicker.Root
                clearable
                defaultValue={new Date(2026, 9, 16)}
                onValueChange={onValueChange}
            >
                <DatePicker.Input aria-label="Due date" />
                <DatePicker.Content />
            </DatePicker.Root>
        );

        const clearBtn = screen.getByRole("button", { name: "Clear date" });
        expect(clearBtn).not.toHaveAttribute("data-empty");

        await user.click(clearBtn);

        await waitFor(() => {
            expect(onValueChange).toHaveBeenCalledWith(null, expect.anything());
            expect(screen.getByRole("spinbutton", { name: /month/i })).toHaveValue("");
            expect(screen.getByRole("spinbutton", { name: /day/i })).toHaveValue("");
            expect(screen.getByRole("spinbutton", { name: /year/i })).toHaveValue("");
            expect(clearBtn).toHaveAttribute("data-empty");
        });
    });

    it("marks unavailable dates and prevents selecting them", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <DatePicker.Root
                defaultMonth="2026-10"
                onValueChange={onValueChange}
                open
                unavailable={[{ weekday: [0, 6] }]}
            >
                <DatePicker.Input aria-label="Due date" />
                <DatePicker.Content>
                    <DatePicker.Header />
                    <DatePicker.Calendar />
                </DatePicker.Content>
            </DatePicker.Root>
        );

        const saturday = await screen.findByRole("gridcell", {
            name: /Saturday, October 17, 2026/i
        });
        expect(saturday).toHaveAttribute("data-unavailable");
        expect(saturday).toHaveAttribute("aria-disabled", "true");

        await user.click(saturday);
        expect(onValueChange).not.toHaveBeenCalled();
    });

    it("renders multiple months side by side and pages by page", async () => {
        const user = userEvent.setup();
        const onMonthChange = vi.fn();

        render(
            <DatePicker.Root
                defaultMonth="2026-10"
                months={2}
                onMonthChange={onMonthChange}
                open
                pageBy="page"
            >
                <DatePicker.Input aria-label="Due date" />
                <DatePicker.Content>
                    <DatePicker.Header>
                        <DatePicker.Previous aria-label="Previous month" />
                        <DatePicker.Heading />
                        <DatePicker.Next aria-label="Next month" />
                    </DatePicker.Header>
                    <DatePicker.Calendar />
                </DatePicker.Content>
            </DatePicker.Root>
        );

        const grids = await screen.findAllByRole("grid");
        expect(grids).toHaveLength(2);
        expect(grids[0]).toHaveAttribute("aria-label", "October 2026");
        expect(grids[1]).toHaveAttribute("aria-label", "November 2026");

        await user.click(screen.getByRole("button", { name: "Next month" }));

        expect(onMonthChange).toHaveBeenCalledWith(
            "2026-12",
            expect.objectContaining({ reason: "next-press" })
        );
    });

    it("supports MonthSelect, YearSelect, Clear, Preset, and custom renderDay", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <DatePicker.Root
                closeOnSelect={false}
                defaultValue={new Date(2026, 9, 16)}
                maxDate={new Date(2028, 11, 31)}
                minDate={new Date(2024, 0, 1)}
                onValueChange={onValueChange}
                open
                unavailable={["2026-10-20"]}
            >
                <DatePicker.Input aria-label="Due date" />
                <DatePicker.Clear />
                <DatePicker.Content>
                    <DatePicker.Header>
                        <DatePicker.Previous />
                        <DatePicker.MonthSelect />
                        <DatePicker.YearSelect />
                        <DatePicker.Next />
                    </DatePicker.Header>
                    <DatePicker.Calendar
                        renderDay={(state) => (
                            <span data-testid={`day-${state.date}`}>{state.label}*</span>
                        )}
                    />
                    <DatePicker.Preset value={new Date(2026, 9, 16)}>Oct 16</DatePicker.Preset>
                    <DatePicker.Preset value={new Date(2026, 9, 20)}>Blocked</DatePicker.Preset>
                    <DatePicker.Preset value={new Date(2026, 9, 25)}>Oct 25</DatePicker.Preset>
                </DatePicker.Content>
            </DatePicker.Root>
        );

        expect(await screen.findByTestId("day-2026-10-16")).toHaveTextContent("16*");

        const activePreset = screen.getByRole("button", { name: "Oct 16" });
        expect(activePreset).toHaveAttribute("aria-pressed", "true");
        expect(activePreset).toHaveAttribute("data-selected");

        expect(screen.getByRole("button", { name: "Blocked" })).toBeDisabled();

        await user.click(screen.getByRole("button", { name: "Oct 25" }));
        expect(onValueChange).toHaveBeenCalledWith(new Date(2026, 9, 25), expect.anything());

        const monthSelect = screen.getByLabelText("Month");
        await user.selectOptions(monthSelect, "12");
        expect(await screen.findByRole("grid")).toHaveAttribute("aria-label", "December 2026");

        const yearSelect = screen.getByLabelText("Year");
        await user.selectOptions(yearSelect, "2027");
        expect(await screen.findByRole("grid")).toHaveAttribute("aria-label", "December 2027");

        const clearBtn = screen.getByRole("button", { name: "Clear" });
        await user.click(clearBtn);
        expect(onValueChange).toHaveBeenCalledWith(null, expect.anything());
        expect(clearBtn).toHaveAttribute("data-empty");
    });

    it("supports controller and dismissible={false} with onDismissAttempt", async () => {
        const user = userEvent.setup();
        const controller = DatePicker.createDatePickerController();
        const onDismissAttempt = vi.fn();

        render(
            <DatePicker.Root
                controller={controller}
                defaultMonth="2026-10"
                dismissible={false}
                onDismissAttempt={onDismissAttempt}
                open
            >
                <DatePicker.Input aria-label="Due date" />
                <DatePicker.Content>
                    <DatePicker.Header />
                    <DatePicker.Calendar />
                </DatePicker.Content>
            </DatePicker.Root>
        );

        await waitFor(() => {
            expect(screen.getByRole("grid")).toBeInTheDocument();
        });

        act(() => {
            controller.setValue("2026-12-25");
            controller.setMonth("2026-12");
        });

        await waitFor(() => {
            expect(screen.getByRole("spinbutton", { name: /month/i })).toHaveValue("12");
            expect(screen.getByRole("spinbutton", { name: /day/i })).toHaveValue("25");
            expect(screen.getByRole("spinbutton", { name: /year/i })).toHaveValue("2026");
            expect(screen.getByRole("grid")).toHaveAttribute("aria-label", "December 2026");
        });

        await user.keyboard("{Escape}");
        expect(onDismissAttempt).toHaveBeenCalled();
        expect(screen.getByRole("grid")).toBeInTheDocument();
    });

    it("submits hidden ISO input and restores defaultValue on form reset", async () => {
        const user = userEvent.setup();

        render(
            <form data-testid="date-form">
                <DatePicker.Root
                    defaultValue={new Date(2026, 9, 16)}
                    name="dueDate"
                    required
                >
                    <DatePicker.Input aria-label="Due date" />
                    <DatePicker.Clear />
                    <DatePicker.Content>
                        <DatePicker.Header />
                        <DatePicker.Calendar />
                    </DatePicker.Content>
                </DatePicker.Root>
            </form>
        );

        const form = screen.getByTestId("date-form") as HTMLFormElement;
        expect(new FormData(form).get("dueDate")).toBe("2026-10-16");

        await user.click(screen.getByRole("button", { name: "Clear" }));
        expect(new FormData(form).get("dueDate")).toBe("");
        expect(form.checkValidity()).toBe(false);

        act(() => {
            form.reset();
        });

        await waitFor(() => {
            expect(new FormData(form).get("dueDate")).toBe("2026-10-16");
            expect(screen.getByRole("spinbutton", { name: /month/i })).toHaveValue("10");
            expect(screen.getByRole("spinbutton", { name: /day/i })).toHaveValue("16");
            expect(screen.getByRole("spinbutton", { name: /year/i })).toHaveValue("2026");
        });
    });

    it("wires Field hint, error, invalid, required, and readOnly attributes", () => {
        render(
            <Field.Root
                invalid
                readOnly
                required
            >
                <Field.Label>Due date</Field.Label>
                <DatePicker.Root>
                    <DatePicker.Input />
                    <DatePicker.Content>
                        <DatePicker.Header />
                        <DatePicker.Calendar />
                    </DatePicker.Content>
                </DatePicker.Root>
                <Field.Hint>Select a due date</Field.Hint>
                <Field.Error>Date is required</Field.Error>
            </Field.Root>
        );

        const group = screen.getByRole("group", { name: /Due date/i });
        expect(group).toHaveAttribute("aria-invalid", "true");
        expect(group).toHaveAttribute("data-readonly");
        expect(group).toHaveAttribute("data-required");
        expect(group).toHaveAttribute("aria-describedby");

        const month = screen.getByRole("spinbutton", { name: /month/i });
        expect(month).toHaveAttribute("aria-invalid", "true");
        expect(month).toHaveAttribute("required");
        expect(month).toHaveAttribute("data-readonly");
    });

    it("supports TodayButton and Footer (CancelButton, ApplyButton)", async () => {
        const user = userEvent.setup();
        const onApply = vi.fn();
        const onCancel = vi.fn();
        const onValueChange = vi.fn();

        render(
            <DatePicker.Root
                onApply={onApply}
                onCancel={onCancel}
                onValueChange={onValueChange}
                open
            >
                <DatePicker.Input aria-label="Due date" />
                <DatePicker.Content>
                    <DatePicker.Header>
                        <DatePicker.Previous aria-label="Poprzedni miesiąc" />
                        <DatePicker.Heading />
                        <DatePicker.Next aria-label="Następny miesiąc" />
                    </DatePicker.Header>
                    <DatePicker.Control>
                        <DatePicker.TodayButton>Dzisiaj</DatePicker.TodayButton>
                    </DatePicker.Control>
                    <DatePicker.Calendar />
                    <DatePicker.Footer>
                        <DatePicker.CancelButton>Anuluj</DatePicker.CancelButton>
                        <DatePicker.ApplyButton>Zastosuj</DatePicker.ApplyButton>
                    </DatePicker.Footer>
                </DatePicker.Content>
            </DatePicker.Root>
        );

        await waitFor(() => {
            expect(screen.getByRole("grid")).toBeInTheDocument();
        });

        expect(screen.getByRole("button", { name: "Poprzedni miesiąc" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Następny miesiąc" })).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Dzisiaj" }));
        expect(onValueChange).toHaveBeenCalled();

        await user.click(screen.getByRole("button", { name: "Zastosuj" }));
        expect(onApply).toHaveBeenCalledTimes(1);
    });

    it("applies datePicker recipe slot classes to root, control wrapper, popover, header, and calendar and forwards variant", async () => {
        const user = userEvent.setup();

        render(
            <DatePicker.Root
                defaultMonth="2026-10"
                size="lg"
                variant="solid"
            >
                <DatePicker.Input aria-label="Styled date" />
                <DatePicker.Content>
                    <DatePicker.Header />
                    <DatePicker.Calendar />
                </DatePicker.Content>
            </DatePicker.Root>
        );

        const root = document.querySelector('[data-slot="date-picker"]') as HTMLElement;
        expect(root).toHaveClass("date-picker__root");
        expect(root).toHaveAttribute("data-size", "lg");
        expect(root).toHaveAttribute("data-variant", "solid");

        const control = root.querySelector('[data-part="control"]') as HTMLElement;
        expect(control).toHaveClass("date-picker__control");
        expect(control).toHaveAttribute("data-variant", "solid");
        expect(control).toHaveAttribute("data-size", "lg");

        const group = screen.getByRole("group", { name: "Styled date" });
        expect(group).toHaveAttribute("data-slot", "date-input");
        expect(group).not.toHaveClass("date-picker__control");
        expect(group.querySelectorAll('[data-slot="date-input-segment"]').length).toBeGreaterThanOrEqual(
            5
        );

        await user.click(screen.getByRole("button", { name: /Choose date/i }));

        const dialog = await screen.findByRole("dialog");
        expect(dialog).toHaveClass("date-picker__popover");
        expect(dialog.querySelector('[data-slot="calendarHeader"]')).toHaveClass(
            "date-picker__calendarHeader"
        );
        expect(dialog.querySelector('[data-slot="calendar"]')).toHaveClass("date-picker__calendar");
    });

    it("does not reuse day button DOM nodes across month switches", async () => {
        const user = userEvent.setup();

        render(
            <DatePicker.Root
                defaultMonth="2026-10"
                defaultValue={new Date(2026, 9, 15)}
                open
            >
                <DatePicker.Input aria-label="Due date" />
                <DatePicker.Content>
                    <DatePicker.Header />
                    <DatePicker.Calendar />
                </DatePicker.Content>
            </DatePicker.Root>
        );

        const oct15 = await screen.findByRole("gridcell", { name: /Thursday, October 15, 2026/i });
        expect(oct15).toHaveAttribute("data-value", "2026-10-15");

        await user.click(screen.getByRole("button", { name: "Next month" }));

        const nov15 = await screen.findByRole("gridcell", {
            name: /Sunday, November 15, 2026/i
        });
        expect(nov15).toHaveAttribute("data-value", "2026-11-15");
        expect(nov15).not.toBe(oct15);
    });

    it("date-adapters validates overflowing dates, preserves years 0001-0099, pads years, and avoids wide range hangs", async () => {
        const {
            isoDateToJsDate,
            jsDateToIsoDate,
            isPresetRangeAllowed
        } = await import("./date-adapters");

        expect(isoDateToJsDate("0050-01-01")?.getFullYear()).toBe(50);
        expect(isoDateToJsDate("2025-02-31")).toBeNull();
        expect(isoDateToJsDate("2026-02-29")).toBeNull();
        expect(isoDateToJsDate("2024-02-29")?.getDate()).toBe(29);

        const year500 = new Date(0);
        year500.setFullYear(500, 0, 1);
        expect(jsDateToIsoDate(year500)).toBe("0500-01-01");

        expect(
            isPresetRangeAllowed(
                { start: new Date(1900, 0, 1), end: new Date(2100, 11, 31) },
                { unavailable: { weekday: [0, 6] } }
            )
        ).toBe(false);
        expect(
            isPresetRangeAllowed(
                { start: new Date(2026, 0, 5), end: new Date(2026, 0, 9) },
                { unavailable: { weekday: [0, 6] } }
            )
        ).toBe(true);
    });

    it("keeps controlled value on form reset instead of reverting to mount-time value", async () => {
        const { rerender } = render(
            <form data-testid="controlled-reset-form">
                <DatePicker.Root
                    name="due"
                    value={new Date(2026, 0, 10)}
                >
                    <DatePicker.Input aria-label="Due date" />
                    <DatePicker.Content />
                </DatePicker.Root>
            </form>
        );

        rerender(
            <form data-testid="controlled-reset-form">
                <DatePicker.Root
                    name="due"
                    value={new Date(2026, 4, 20)}
                >
                    <DatePicker.Input aria-label="Due date" />
                    <DatePicker.Content />
                </DatePicker.Root>
            </form>
        );

        const form = screen.getByTestId("controlled-reset-form") as HTMLFormElement;
        act(() => {
            form.reset();
        });

        await waitFor(() => {
            expect(screen.getByRole("spinbutton", { name: /month/i })).toHaveValue("05");
            expect(screen.getByRole("spinbutton", { name: /day/i })).toHaveValue("20");
            expect(screen.getByRole("spinbutton", { name: /year/i })).toHaveValue("2026");
        });
    });

    it("enforces string min/max bounds on DateInput and TodayButton and chains Preset onClick", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();
        const onPresetClick = vi.fn();

        render(
            <DatePicker.Root
                defaultMonth="2026-10"
                max="2026-10-20"
                min="2026-10-10"
                onValueChange={onValueChange}
                open
                today="2026-10-25"
            >
                <DatePicker.DateInput aria-label="Native date" />
                <DatePicker.TodayButton>Today</DatePicker.TodayButton>
                <DatePicker.Content>
                    <DatePicker.Preset
                        onClick={onPresetClick}
                        value={new Date(2026, 9, 15)}
                    >
                        Mid Oct
                    </DatePicker.Preset>
                    <DatePicker.Calendar />
                </DatePicker.Content>
            </DatePicker.Root>
        );

        expect(screen.getByRole("button", { name: "Today" })).toBeDisabled();

        const nativeInput = screen.getByLabelText("Native date") as HTMLInputElement;
        await user.type(nativeInput, "2026-10-05");
        await user.keyboard("{Enter}");
        expect(onValueChange).not.toHaveBeenCalled();

        await user.click(await screen.findByRole("button", { name: "Mid Oct" }));
        expect(onPresetClick).toHaveBeenCalledTimes(1);
        await waitFor(() => {
            expect(onValueChange).toHaveBeenCalledWith(new Date(2026, 9, 15), expect.anything());
        });
    });
});
