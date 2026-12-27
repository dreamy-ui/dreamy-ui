import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import * as Field from "../field";
import { render } from "../test/render";
import * as DateRangePicker from "./index";

describe("DateRangePicker", () => {
    it("renders segmented start/end inputs with Field.Label accessible name", () => {
        render(
            <Field.Root>
                <Field.Label>Stay dates</Field.Label>
                <DateRangePicker.Root
                    defaultValue={{
                        start: new Date(2026, 0, 1),
                        end: new Date(2026, 0, 7)
                    }}
                >
                    <DateRangePicker.Input />
                    <DateRangePicker.PopoverContent>
                        <DateRangePicker.Calendar />
                    </DateRangePicker.PopoverContent>
                </DateRangePicker.Root>
                <Field.Hint>Select check-in and check-out.</Field.Hint>
            </Field.Root>
        );

        const startGroup = screen.getByRole("group", { name: /Stay dates/i });
        const endGroup = screen.getByRole("group", { name: "End date" });

        const months = screen.getAllByRole("spinbutton", { name: /month/i });
        const days = screen.getAllByRole("spinbutton", { name: /day/i });
        const years = screen.getAllByRole("spinbutton", { name: /year/i });

        expect(months[0]).toHaveValue("01");
        expect(days[0]).toHaveValue("01");
        expect(years[0]).toHaveValue("2026");
        expect(months[1]).toHaveValue("01");
        expect(days[1]).toHaveValue("07");
        expect(years[1]).toHaveValue("2026");
        expect(startGroup).toContainElement(months[0]);
        expect(endGroup).toContainElement(months[1]);
    });

    it("edits start and end segments individually and flags end before start as invalid", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <DateRangePicker.Root onValueChange={onValueChange}>
                <DateRangePicker.Input />
                <DateRangePicker.Content />
            </DateRangePicker.Root>
        );

        const months = screen.getAllByRole("spinbutton", { name: /month/i });
        const days = screen.getAllByRole("spinbutton", { name: /day/i });

        await user.click(months[0]);
        await user.keyboard("10162026");

        await user.click(months[1]);
        await user.keyboard("10102026");

        await waitFor(() => {
            expect(months[1]).toHaveAttribute("aria-invalid", "true");
        });
        expect(onValueChange).not.toHaveBeenCalled();

        // Directly edit only the end day segment to 20 without retyping month or year
        await user.click(days[1]);
        await user.keyboard("20");

        await waitFor(() => {
            expect(months[1]).not.toHaveAttribute("aria-invalid", "true");
            expect(onValueChange).toHaveBeenCalledWith(
                {
                    start: new Date(2026, 9, 16),
                    end: new Date(2026, 9, 20)
                },
                expect.objectContaining({ reason: "input-change", event: expect.anything() })
            );
        });
    });

    it("exposes a calendar grid with labelled nav and full-date day names when open", async () => {
        render(
            <DateRangePicker.Root
                defaultValue={{
                    start: new Date(2026, 6, 1),
                    end: new Date(2026, 6, 10)
                }}
                open
            >
                <DateRangePicker.Input />
                <DateRangePicker.PopoverContent>
                    <DateRangePicker.Calendar />
                </DateRangePicker.PopoverContent>
            </DateRangePicker.Root>
        );

        expect(await screen.findByRole("dialog")).toBeInTheDocument();
        expect(await screen.findByRole("grid")).toBeInTheDocument();
        expect(await screen.findByRole("button", { name: "Previous month" })).toBeInTheDocument();
        expect(await screen.findByRole("button", { name: "Next month" })).toBeInTheDocument();
        expect(await screen.findByRole("gridcell", { name: /July 1, 2026/i })).toBeInTheDocument();
        expect(await screen.findByRole("gridcell", { name: /July 10, 2026/i })).toBeInTheDocument();
    });

    it("closes on Escape and restores focus to the trigger button", async () => {
        const user = userEvent.setup();

        render(
            <DateRangePicker.Root>
                <DateRangePicker.Input />
                <DateRangePicker.PopoverContent>
                    <DateRangePicker.Calendar />
                </DateRangePicker.PopoverContent>
            </DateRangePicker.Root>
        );

        const trigger = screen.getByRole("button", { name: /Choose dates/i });
        await user.click(trigger);

        await waitFor(function assertOpen() {
            expect(screen.getByRole("dialog")).toBeInTheDocument();
        });

        await user.keyboard("{Escape}");

        await waitFor(function assertClosed() {
            expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        });
        expect(trigger).toHaveFocus();
    });

    it("names preset and footer buttons when provided", async () => {
        render(
            <DateRangePicker.Root
                open
                presets={{
                    week: {
                        label: "This week",
                        value: {
                            start: new Date(2026, 0, 1),
                            end: new Date(2026, 0, 7)
                        }
                    }
                }}
                showFooter
            >
                <DateRangePicker.Input />
                <DateRangePicker.PopoverContent>
                    <DateRangePicker.RangePreset />
                    <DateRangePicker.Calendar />
                    <DateRangePicker.Footer />
                </DateRangePicker.PopoverContent>
            </DateRangePicker.Root>
        );

        expect(await screen.findByRole("button", { name: "This week" })).toBeInTheDocument();
        expect(await screen.findByRole("button", { name: "Cancel" })).toBeInTheDocument();
        const applyBtn = await screen.findByRole("button", { name: "Apply" });
        expect(applyBtn).toBeInTheDocument();
        expect(applyBtn.className).toContain("button--variant_primary");
    });

    it("renders two months side by side with Content alias and pageBy='page'", async () => {
        const user = userEvent.setup();
        const onMonthChange = vi.fn();

        render(
            <DateRangePicker.Root
                defaultMonth="2026-10"
                months={2}
                onMonthChange={onMonthChange}
                open
                pageBy="page"
            >
                <DateRangePicker.Input />
                <DateRangePicker.Content>
                    <DateRangePicker.Calendar />
                </DateRangePicker.Content>
            </DateRangePicker.Root>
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

    it("does not call onCancel when applying or completing selection, only on cancel/escape", async () => {
        const user = userEvent.setup();
        const onApply = vi.fn();
        const onCancel = vi.fn();
        const onValueChange = vi.fn();

        render(
            <DateRangePicker.Root
                defaultMonth="2026-10"
                onApply={onApply}
                onCancel={onCancel}
                onValueChange={onValueChange}
                showFooter
            >
                <DateRangePicker.Input />
                <DateRangePicker.Content>
                    <DateRangePicker.Calendar />
                    <DateRangePicker.Footer />
                </DateRangePicker.Content>
            </DateRangePicker.Root>
        );

        await user.click(screen.getByRole("button", { name: /Choose dates/i }));
        expect(await screen.findByRole("dialog")).toBeInTheDocument();

        await user.click(screen.getByRole("gridcell", { name: /Monday, October 12, 2026/i }));
        await user.click(screen.getByRole("gridcell", { name: /Friday, October 16, 2026/i }));
        await user.click(screen.getByRole("button", { name: "Apply" }));

        expect(onApply).toHaveBeenCalledTimes(1);
        expect(onCancel).not.toHaveBeenCalled();

        await waitFor(() => {
            expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        });

        await user.click(screen.getByRole("button", { name: /Choose dates/i }));
        expect(await screen.findByRole("dialog")).toBeInTheDocument();
        await user.keyboard("{Escape}");

        await waitFor(() => {
            expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        });
        expect(onCancel).toHaveBeenCalledTimes(1);
    });

    it("supports RangePreset selection state, disables out-of-range presets, and supports Clear", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <DateRangePicker.Root
                closeOnSelect={false}
                defaultValue={{
                    start: new Date(2026, 9, 10),
                    end: new Date(2026, 9, 16)
                }}
                maxDays={7}
                minDays={3}
                onValueChange={onValueChange}
                open
                presets={{
                    seven: {
                        label: "7 days",
                        value: {
                            start: new Date(2026, 9, 10),
                            end: new Date(2026, 9, 16)
                        }
                    },
                    tooLong: {
                        label: "14 days",
                        value: {
                            start: new Date(2026, 9, 1),
                            end: new Date(2026, 9, 14)
                        }
                    },
                    valid: {
                        label: "5 days",
                        value: {
                            start: new Date(2026, 9, 12),
                            end: new Date(2026, 9, 16)
                        }
                    }
                }}
            >
                <DateRangePicker.Input />
                <DateRangePicker.Clear />
                <DateRangePicker.Content>
                    <DateRangePicker.RangePreset />
                    <DateRangePicker.Calendar />
                </DateRangePicker.Content>
            </DateRangePicker.Root>
        );

        const activePreset = await screen.findByRole("button", { name: "7 days" });
        expect(activePreset).toHaveAttribute("aria-pressed", "true");
        expect(activePreset).toHaveAttribute("data-selected");

        expect(screen.getByRole("button", { name: "14 days" })).toBeDisabled();

        await user.click(screen.getByRole("button", { name: "5 days" }));
        expect(onValueChange).toHaveBeenCalledWith(
            {
                start: new Date(2026, 9, 12),
                end: new Date(2026, 9, 16)
            },
            expect.anything()
        );

        const clearBtn = screen.getByRole("button", { name: "Clear" });
        await user.click(clearBtn);
        expect(onValueChange).toHaveBeenCalledWith(null, expect.anything());
        expect(clearBtn).toHaveAttribute("data-empty");
    });

    it("supports inline clearable button inside Input", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <DateRangePicker.Root
                clearable
                defaultValue={{
                    start: new Date(2026, 9, 10),
                    end: new Date(2026, 9, 16)
                }}
                onValueChange={onValueChange}
            >
                <DateRangePicker.Input />
                <DateRangePicker.Content />
            </DateRangePicker.Root>
        );

        const clearBtn = screen.getByRole("button", { name: "Clear range" });
        expect(clearBtn).not.toHaveAttribute("data-empty");

        await user.click(clearBtn);

        await waitFor(() => {
            expect(onValueChange).toHaveBeenCalledWith(null, expect.anything());
            for (const segment of screen.getAllByRole("spinbutton")) {
                expect(segment).toHaveValue("");
            }
            expect(clearBtn).toHaveAttribute("data-empty");
        });
    });

    it("supports MonthSelect, YearSelect, controller, and dismissible={false}", async () => {
        const user = userEvent.setup();
        const controller = DateRangePicker.createDatePickerController();
        const onDismissAttempt = vi.fn();

        render(
            <DateRangePicker.Root
                controller={controller}
                defaultMonth="2026-10"
                dismissible={false}
                maxDate={new Date(2028, 11, 31)}
                minDate={new Date(2024, 0, 1)}
                onDismissAttempt={onDismissAttempt}
                open
            >
                <DateRangePicker.Input />
                <DateRangePicker.Content>
                    <DateRangePicker.Header>
                        <DateRangePicker.Previous />
                        <DateRangePicker.MonthSelect />
                        <DateRangePicker.YearSelect />
                        <DateRangePicker.Next />
                    </DateRangePicker.Header>
                    <DateRangePicker.Calendar showHeader={false} />
                </DateRangePicker.Content>
            </DateRangePicker.Root>
        );

        const monthSelect = await screen.findByLabelText("Month");
        await user.selectOptions(monthSelect, "11");
        expect(await screen.findByRole("grid")).toHaveAttribute("aria-label", "November 2026");

        act(() => {
            controller.setValue(["2026-12-20", "2026-12-25"]);
            controller.setMonth("2026-12");
        });

        await waitFor(() => {
            const months = screen.getAllByRole("spinbutton", { name: /month/i });
            const days = screen.getAllByRole("spinbutton", { name: /day/i });
            const years = screen.getAllByRole("spinbutton", { name: /year/i });
            expect(months[0]).toHaveValue("12");
            expect(days[0]).toHaveValue("20");
            expect(years[0]).toHaveValue("2026");
            expect(months[1]).toHaveValue("12");
            expect(days[1]).toHaveValue("25");
            expect(years[1]).toHaveValue("2026");
        });

        await user.keyboard("{Escape}");
        expect(onDismissAttempt).toHaveBeenCalled();
        expect(screen.getByRole("dialog")).toBeInTheDocument();
    });

    it("submits hidden startName/endName ISO inputs and restores defaultValue on form reset", async () => {
        const user = userEvent.setup();

        render(
            <form data-testid="range-form">
                <DateRangePicker.Root
                    defaultValue={{
                        start: new Date(2026, 9, 10),
                        end: new Date(2026, 9, 16)
                    }}
                    endName="checkOut"
                    required
                    startName="checkIn"
                >
                    <DateRangePicker.Input />
                    <DateRangePicker.Clear />
                    <DateRangePicker.Content>
                        <DateRangePicker.Calendar />
                    </DateRangePicker.Content>
                </DateRangePicker.Root>
            </form>
        );

        const form = screen.getByTestId("range-form") as HTMLFormElement;
        expect(new FormData(form).get("checkIn")).toBe("2026-10-10");
        expect(new FormData(form).get("checkOut")).toBe("2026-10-16");

        await user.click(screen.getByRole("button", { name: "Clear" }));
        expect(new FormData(form).get("checkIn")).toBe("");
        expect(new FormData(form).get("checkOut")).toBe("");
        expect(form.checkValidity()).toBe(false);

        act(() => {
            form.reset();
        });

        await waitFor(() => {
            expect(new FormData(form).get("checkIn")).toBe("2026-10-10");
            expect(new FormData(form).get("checkOut")).toBe("2026-10-16");
        });
    });

    it("wires Field attributes to the range inputs", () => {
        render(
            <Field.Root
                invalid
                readOnly
                required
            >
                <Field.Label>Stay</Field.Label>
                <DateRangePicker.Root size="lg">
                    <DateRangePicker.Input />
                    <DateRangePicker.Content>
                        <DateRangePicker.Calendar />
                    </DateRangePicker.Content>
                </DateRangePicker.Root>
                <Field.Hint>Choose dates</Field.Hint>
                <Field.Error>Required</Field.Error>
            </Field.Root>
        );

        const startGroup = screen.getByRole("group", { name: /Stay/i });
        const endGroup = screen.getByRole("group", { name: "End date" });
        expect(startGroup).toHaveAttribute("aria-invalid", "true");
        expect(startGroup).toHaveAttribute("data-readonly");
        expect(startGroup).toHaveAttribute("data-required");
        expect(startGroup).toHaveAttribute("aria-describedby");
        expect(endGroup).toHaveAttribute("aria-invalid", "true");
        expect(endGroup).toHaveAttribute("data-required");

        const months = screen.getAllByRole("spinbutton", { name: /month/i });
        expect(months[0]).toHaveAttribute("aria-invalid", "true");
        expect(months[1]).toHaveAttribute("aria-invalid", "true");
    });

    it("uses compact input sizes, forwards variant, and sets calendar header/no-footer attributes", async () => {
        render(
            <DateRangePicker.Root
                defaultMonth="2026-10"
                open
                size="lg"
                variant="filledOutline"
            >
                <DateRangePicker.Input />
                <DateRangePicker.Content>
                    <DateRangePicker.Calendar />
                </DateRangePicker.Content>
            </DateRangePicker.Root>
        );

        const root = document.querySelector('[data-slot="date-picker"]') as HTMLElement;
        expect(root).toHaveClass("date-range-picker__root");
        expect(root).toHaveAttribute("data-size", "lg");
        expect(root).toHaveAttribute("data-variant", "filledOutline");

        const control = root.querySelector('[data-part="control"]') as HTMLElement;
        expect(control).toHaveAttribute("data-variant", "filledOutline");

        const days = screen.getAllByRole("spinbutton", { name: /day/i });
        const years = screen.getAllByRole("spinbutton", { name: /year/i });
        expect(days[0]).toHaveAttribute("size", "2");
        expect(years[0]).toHaveAttribute("size", "4");
        expect(days[1]).toHaveAttribute("size", "2");
        expect(years[1]).toHaveAttribute("size", "4");

        const dialog = await screen.findByRole("dialog");
        expect(dialog).toHaveClass("date-range-picker__popover");
        const calendar = dialog.querySelector('[data-slot="calendar"]') as HTMLElement;
        expect(calendar).toHaveClass("date-range-picker__calendar");
        expect(calendar).toHaveAttribute("data-no-footer", "");
        expect(calendar.querySelector('[data-slot="calendarHeader"]')).toHaveClass(
            "date-range-picker__calendarHeader"
        );
    });

    it("applies range preview and range boundary attributes while hovering an unfinished range", async () => {
        const user = userEvent.setup();

        render(
            <DateRangePicker.Root
                defaultMonth="2026-10"
                open
            >
                <DateRangePicker.Input />
                <DateRangePicker.Content>
                    <DateRangePicker.Calendar />
                </DateRangePicker.Content>
            </DateRangePicker.Root>
        );

        const day12 = await screen.findByRole("gridcell", { name: /Monday, October 12, 2026/i });
        const day14 = screen.getByRole("gridcell", { name: /Wednesday, October 14, 2026/i });
        const day16 = screen.getByRole("gridcell", { name: /Friday, October 16, 2026/i });

        await user.click(day12);
        await user.hover(day16);

        await waitFor(() => {
            expect(day12).toHaveAttribute("data-range-start");
            expect(day12).not.toHaveAttribute("data-range-end");
            expect(day14).toHaveAttribute("data-preview");
            expect(day14).toHaveAttribute("data-range-middle");
            expect(day16).toHaveAttribute("data-range-end");
            expect(day16).toHaveAttribute("data-preview");
            expect(day16).not.toHaveAttribute("data-range-start");
        });
    });

    it("preserves end input and invalid state when editing start past end or backspacing start", async () => {
        const user = userEvent.setup();

        render(
            <DateRangePicker.Root
                defaultValue={{
                    start: new Date(2026, 9, 10),
                    end: new Date(2026, 9, 20)
                }}
            >
                <DateRangePicker.Input />
                <DateRangePicker.Content />
            </DateRangePicker.Root>
        );

        const months = screen.getAllByRole("spinbutton", { name: /month/i });
        const days = screen.getAllByRole("spinbutton", { name: /day/i });
        const years = screen.getAllByRole("spinbutton", { name: /year/i });

        // Backspacing start day leaves the end date completely intact
        await user.click(days[0]);
        await user.keyboard("{Backspace}");
        await waitFor(() => {
            expect(days[0]).toHaveValue("");
            expect(months[1]).toHaveValue("10");
            expect(days[1]).toHaveValue("20");
            expect(years[1]).toHaveValue("2026");
        });

        // Typing start day 25 (> end 20) keeps BOTH inputs and marks invalid
        await user.keyboard("25");
        await waitFor(() => {
            expect(days[0]).toHaveValue("25");
            expect(days[1]).toHaveValue("20");
            expect(months[0]).toHaveAttribute("aria-invalid", "true");
            expect(months[1]).toHaveAttribute("aria-invalid", "true");
        });
    });

    it("chains Footer cancel/apply and RangePresetButton onClick handlers and skips empty Footer effect", async () => {
        const user = userEvent.setup();
        const onApply = vi.fn();
        const onCancel = vi.fn();
        const onApplyClick = vi.fn();
        const onCancelClick = vi.fn();
        const onPresetClick = vi.fn();
        const onValueChange = vi.fn();

        const { unmount } = render(
            <DateRangePicker.Root
                defaultMonth="2026-10"
                onApply={onApply}
                onCancel={onCancel}
                onValueChange={onValueChange}
                open
                presets={{
                    a: { label: "Same", value: { start: new Date(2026, 9, 10), end: new Date(2026, 9, 12) } },
                    b: { label: "Same", value: { start: new Date(2026, 9, 14), end: new Date(2026, 9, 16) } }
                }}
                showFooter
            >
                <DateRangePicker.Input />
                <DateRangePicker.Content>
                    <DateRangePicker.RangePreset />
                    <DateRangePicker.RangePresetButton
                        onClick={onPresetClick}
                        value={{ start: new Date(2026, 9, 18), end: new Date(2026, 9, 20) }}
                    >
                        Custom preset
                    </DateRangePicker.RangePresetButton>
                    <DateRangePicker.Calendar />
                    <DateRangePicker.Footer
                        cancelButtonProps={{ onClick: onCancelClick }}
                        submitButtonProps={{ onClick: onApplyClick }}
                    />
                </DateRangePicker.Content>
            </DateRangePicker.Root>
        );

        await user.click(await screen.findByRole("button", { name: "Custom preset" }));
        expect(onPresetClick).toHaveBeenCalledTimes(1);
        await waitFor(() => {
            expect(onValueChange).toHaveBeenCalledWith(
                { start: new Date(2026, 9, 18), end: new Date(2026, 9, 20) },
                expect.anything()
            );
        });

        await user.click(screen.getByRole("button", { name: "Apply" }));
        expect(onApplyClick).toHaveBeenCalledTimes(1);
        expect(onApply).toHaveBeenCalledTimes(1);

        await user.click(screen.getByRole("button", { name: /Choose dates/i }));
        await user.click(await screen.findByRole("button", { name: "Cancel" }));
        expect(onCancelClick).toHaveBeenCalledTimes(1);
        expect(onCancel).toHaveBeenCalledTimes(1);
        unmount();

        // Empty Footer with showFooter={false} must not mark calendar as having a footer
        render(
            <DateRangePicker.Root
                defaultMonth="2026-10"
                open
                showFooter={false}
            >
                <DateRangePicker.Input />
                <DateRangePicker.Content>
                    <DateRangePicker.Calendar />
                    <DateRangePicker.Footer />
                </DateRangePicker.Content>
            </DateRangePicker.Root>
        );
        const dialog = await screen.findByRole("dialog");
        expect(dialog.querySelector('[data-slot="calendar"]')).toHaveAttribute("data-no-footer");
    });
});
