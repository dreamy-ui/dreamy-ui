import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import * as Field from "../field";
import { render } from "../test/render";
import * as DatePicker from "./index";

describe("DatePicker", () => {
    it("renders an enterable input with a calendar trigger button on the right", async () => {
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

        const input = screen.getByRole("textbox", { name: "Due date" });
        expect(input).not.toHaveAttribute("readonly");
        expect(input).toHaveValue("01/15/2026");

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

    it("commits typed dates on Enter and marks invalid text with aria-invalid", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <DatePicker.Root onValueChange={onValueChange}>
                <DatePicker.Input aria-label="Due date" />
                <DatePicker.Hint />
                <DatePicker.Content />
            </DatePicker.Root>
        );

        const input = screen.getByRole("textbox", { name: "Due date" });
        await user.click(input);
        await user.type(input, "not a date{Enter}");

        await waitFor(() => {
            expect(input).toHaveAttribute("aria-invalid", "true");
            expect(input).toHaveAttribute("data-invalid");
        });
        expect(onValueChange).not.toHaveBeenCalled();

        await user.clear(input);
        await user.type(input, "10/18/2026{Enter}");

        await waitFor(() => {
            expect(input).not.toHaveAttribute("aria-invalid", "true");
            expect(input).toHaveValue("10/18/2026");
            expect(onValueChange).toHaveBeenCalledWith(new Date(2026, 9, 18), expect.anything());
        });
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

        expect(screen.getByRole("textbox")).toHaveAccessibleName(/Start date/i);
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
            expect(screen.getByRole("textbox", { name: "Due date" })).toHaveValue("07/17/2026");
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
            expect(screen.getByRole("textbox", { name: "Due date" })).toHaveValue("");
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
            expect(screen.getByRole("textbox", { name: "Due date" })).toHaveValue("12/25/2026");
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
            expect(screen.getByRole("textbox", { name: "Due date" })).toHaveValue("10/16/2026");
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

        const input = screen.getByRole("textbox", { name: /Due date/i });
        expect(input).toHaveAttribute("aria-invalid", "true");
        expect(input).toHaveAttribute("aria-required", "true");
        expect(input).toHaveAttribute("data-readonly");
        expect(input).toHaveAttribute("aria-describedby");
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

        const input = screen.getByRole("textbox", { name: "Styled date" });
        expect(input).toHaveAttribute("data-slot", "date-picker-input");
        expect(input).not.toHaveClass("date-picker__control");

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
});
