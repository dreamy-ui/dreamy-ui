import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import * as Field from "../field";
import { render } from "../test/render";
import * as DateRangePicker from "./index";

describe("DateRangePicker", () => {
    it("shows the formatted range value and is named by Field.Label", () => {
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

        const input = screen.getByPlaceholderText("Select date range");
        expect(input).toHaveValue("Jan 1, 2026 – Jan 7, 2026");
        expect(input).toHaveAccessibleName(/Stay dates/i);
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
        expect(
            await screen.findByRole("button", { name: "Previous month" })
        ).toBeInTheDocument();
        expect(
            await screen.findByRole("button", { name: "Next month" })
        ).toBeInTheDocument();
        expect(
            await screen.findByRole("gridcell", { name: /July 1, 2026/i })
        ).toBeInTheDocument();
        expect(
            await screen.findByRole("gridcell", { name: /July 10, 2026/i })
        ).toBeInTheDocument();
    });

    it("closes on Escape and restores focus to the trigger", async () => {
        const user = userEvent.setup();

        render(
            <DateRangePicker.Root>
                <DateRangePicker.Input />
                <DateRangePicker.PopoverContent>
                    <DateRangePicker.Calendar />
                </DateRangePicker.PopoverContent>
            </DateRangePicker.Root>
        );

        const input = screen.getByPlaceholderText("Select date range");
        await user.click(input);

        await waitFor(function assertOpen() {
            expect(screen.getByRole("dialog")).toBeInTheDocument();
        });

        await user.keyboard("{Escape}");

        await waitFor(function assertClosed() {
            expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        });
        expect(input).toHaveFocus();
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
        expect(await screen.findByRole("button", { name: "Apply" })).toBeInTheDocument();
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

        await user.click(screen.getByPlaceholderText("Select date range"));
        expect(await screen.findByRole("dialog")).toBeInTheDocument();

        await user.click(screen.getByRole("gridcell", { name: /Monday, October 12, 2026/i }));
        await user.click(screen.getByRole("gridcell", { name: /Friday, October 16, 2026/i }));
        await user.click(screen.getByRole("button", { name: "Apply" }));

        expect(onApply).toHaveBeenCalledTimes(1);
        expect(onCancel).not.toHaveBeenCalled();

        await waitFor(() => {
            expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        });

        await user.click(screen.getByPlaceholderText("Select date range"));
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
        expect(onValueChange).toHaveBeenCalledWith({
            start: new Date(2026, 9, 12),
            end: new Date(2026, 9, 16)
        });

        const clearBtn = screen.getByRole("button", { name: "Clear" });
        await user.click(clearBtn);
        expect(onValueChange).toHaveBeenCalledWith(null);
        expect(clearBtn).toHaveAttribute("data-empty");
    });

    it("supports MonthSelect, YearSelect, controller, and dismissible={false}", async () => {
        const user = userEvent.setup();
        const controller = DateRangePicker.createCalendarController();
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
                    <DateRangePicker.Calendar />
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
            expect(screen.getByPlaceholderText("Select date range")).toHaveValue(
                "Dec 20, 2026 – Dec 25, 2026"
            );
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

    it("wires Field attributes and forwards inputGroupProps and endAddonProps", () => {
        const { container } = render(
            <Field.Root
                invalid
                readOnly
                required
            >
                <Field.Label>Stay</Field.Label>
                <DateRangePicker.Root size="lg">
                    <DateRangePicker.Input
                        endAddonProps={{ id: "range-end-addon" }}
                        inputGroupProps={{ w: "full" }}
                    />
                    <DateRangePicker.Content>
                        <DateRangePicker.Calendar />
                    </DateRangePicker.Content>
                </DateRangePicker.Root>
                <Field.Hint>Choose dates</Field.Hint>
                <Field.Error>Required</Field.Error>
            </Field.Root>
        );

        const input = screen.getByPlaceholderText("Select date range");
        expect(input).toHaveAttribute("aria-invalid", "true");
        expect(input).toHaveAttribute("aria-required", "true");
        expect(input).toHaveAttribute("data-readonly");
        expect(input).toHaveAttribute("aria-describedby");
        expect(container.querySelector("[data-input-group]")).toBeInTheDocument();
        expect(container.querySelector("#range-end-addon")).toBeInTheDocument();
    });
});
