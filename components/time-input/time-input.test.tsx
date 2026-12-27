import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import * as Field from "../field";
import { render } from "../test/render";
import * as TimeInput from "./index";

describe("TimeInput", () => {
    it("renders hour and minute spinbuttons by default with UI SDK slot", () => {
        render(
            <TimeInput.Root
                defaultValue="14:30"
                hourCycle={24}
            >
                <TimeInput.Trigger aria-label="Meeting time" />
            </TimeInput.Root>
        );

        const group = screen.getByRole("group", { name: "Meeting time" });
        expect(group).toHaveAttribute("data-slot", "time-input");

        expect(screen.getByRole("spinbutton", { name: /hour/i })).toHaveValue("14");
        expect(screen.getByRole("spinbutton", { name: /minute/i })).toHaveValue("30");
        expect(screen.queryByRole("spinbutton", { name: /second/i })).not.toBeInTheDocument();
    });

    it("renders directly via Root without explicit Trigger", () => {
        render(
            <TimeInput.Root
                defaultValue="09:45"
                hourCycle={24}
            />
        );

        expect(screen.getByRole("spinbutton", { name: /hour/i })).toHaveValue("09");
        expect(screen.getByRole("spinbutton", { name: /minute/i })).toHaveValue("45");
    });

    it("renders second segment when granularity is second", () => {
        render(
            <TimeInput.Root
                defaultValue="14:30:45"
                granularity="second"
                hourCycle={24}
            >
                <TimeInput.Trigger aria-label="Precise time" />
            </TimeInput.Root>
        );

        expect(screen.getByRole("spinbutton", { name: /second/i })).toHaveValue("45");
    });

    it("shows an AM/PM segment in 12-hour mode", () => {
        render(
            <TimeInput.Root
                defaultValue="14:30"
                hourCycle={12}
            >
                <TimeInput.Trigger aria-label="12h time" />
            </TimeInput.Root>
        );

        expect(
            (screen.getByRole("spinbutton", { name: /hour/i }) as HTMLInputElement).value
        ).toMatch(/0?2/);
        expect(
            (screen.getByRole("spinbutton", { name: /am\/pm|day period/i }) as HTMLInputElement)
                .value
        ).toMatch(/PM/i);
    });

    it("increments the focused segment with ArrowUp and calls onValueChange", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <TimeInput.Root
                defaultValue="14:30"
                hourCycle={24}
                onValueChange={onValueChange}
            >
                <TimeInput.Trigger aria-label="Time" />
            </TimeInput.Root>
        );

        const hour = screen.getByRole("spinbutton", { name: /hour/i });
        await user.click(hour);
        await user.keyboard("{ArrowUp}");

        await waitFor(() => {
            expect(onValueChange).toHaveBeenCalledWith("15:30", expect.anything());
        });
    });

    it("moves between segments with ArrowRight and ArrowLeft", async () => {
        const user = userEvent.setup();

        render(
            <TimeInput.Root
                defaultValue="14:30"
                hourCycle={24}
            >
                <TimeInput.Trigger aria-label="Time" />
            </TimeInput.Root>
        );

        const hour = screen.getByRole("spinbutton", { name: /hour/i });
        const minute = screen.getByRole("spinbutton", { name: /minute/i });

        await user.click(hour);
        await user.keyboard("{ArrowRight}");
        expect(minute).toHaveFocus();

        await user.keyboard("{ArrowLeft}");
        expect(hour).toHaveFocus();
    });

    it("submits the value through a hidden input and restores defaultValue on form reset", async () => {
        const user = userEvent.setup();

        render(
            <form data-testid="time-form">
                <TimeInput.Root
                    defaultValue="08:15"
                    hourCycle={24}
                    name="appointmentTime"
                >
                    <TimeInput.Trigger aria-label="Appointment" />
                </TimeInput.Root>
            </form>
        );

        const form = screen.getByTestId("time-form") as HTMLFormElement;
        const input = document.querySelector('input[name="appointmentTime"]');
        expect(input).toBeInTheDocument();
        expect(input).toHaveValue("08:15");
        expect(new FormData(form).get("appointmentTime")).toBe("08:15");

        const hour = screen.getByRole("spinbutton", { name: /hour/i });
        await user.click(hour);
        await user.keyboard("{ArrowUp}");

        await waitFor(() => {
            expect(input).toHaveValue("09:15");
        });

        act(() => {
            form.reset();
        });

        await waitFor(() => {
            expect(input).toHaveValue("08:15");
            expect(screen.getByRole("spinbutton", { name: /hour/i })).toHaveValue("08");
        });
    });

    it("respects disabled state", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <TimeInput.Root
                defaultValue="08:15"
                disabled
                hourCycle={24}
                onValueChange={onValueChange}
            >
                <TimeInput.Trigger aria-label="Time" />
            </TimeInput.Root>
        );

        const hour = screen.getByRole("spinbutton", { name: /hour/i });
        expect(hour).toBeDisabled();

        await user.click(hour);
        expect(onValueChange).not.toHaveBeenCalled();
    });

    it("works as an all-in-one composed control inside Field", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <Field.Root>
                <Field.Label>Start time</Field.Label>
                <TimeInput.AIO
                    defaultValue="10:00"
                    hourCycle={24}
                    name="startTime"
                    onValueChange={onValueChange}
                />
                <Field.Hint>Pick a time</Field.Hint>
            </Field.Root>
        );

        expect(screen.getByText("Start time")).toBeInTheDocument();
        expect(document.querySelector('input[name="startTime"]')).toBeInTheDocument();

        await user.click(screen.getByRole("spinbutton", { name: /minute/i }));
        await user.keyboard("{ArrowUp}");

        await waitFor(() => {
            expect(onValueChange).toHaveBeenCalledWith("10:01", expect.anything());
        });
    });

    it("supports inline clearable button", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <TimeInput.Root
                clearable
                defaultValue="14:30"
                hourCycle={24}
                onValueChange={onValueChange}
            />
        );

        const clearBtn = screen.getByRole("button", { name: "Clear time" });
        expect(clearBtn).not.toHaveAttribute("data-empty");

        await user.click(clearBtn);

        await waitFor(() => {
            expect(onValueChange).toHaveBeenCalledWith(null, expect.anything());
            expect(clearBtn).toHaveAttribute("data-empty");
        });
    });

    it("cancels value changes when details.cancel() is called", async () => {
        const user = userEvent.setup();

        render(
            <TimeInput.Root
                defaultValue="14:30"
                hourCycle={24}
                name="canceledTime"
                onValueChange={(_next, details) => {
                    details.cancel();
                }}
            >
                <TimeInput.Trigger aria-label="Time" />
            </TimeInput.Root>
        );

        const hour = screen.getByRole("spinbutton", { name: /hour/i });
        await user.click(hour);
        await user.keyboard("{ArrowUp}");

        expect(hour).toHaveValue("14");
        expect(document.querySelector('input[name="canceledTime"]')).toHaveValue("14:30");
    });

    it("supports createTimeInputController", async () => {
        const controller = TimeInput.createTimeInputController();
        const onValueChange = vi.fn();

        render(
            <TimeInput.Root
                controller={controller}
                defaultValue="09:00"
                hourCycle={24}
                onValueChange={onValueChange}
            >
                <TimeInput.Trigger aria-label="Time" />
            </TimeInput.Root>
        );

        expect(controller.getValue()).toBe("09:00");

        act(() => {
            controller.setValue("16:45");
        });

        await waitFor(() => {
            expect(controller.getValue()).toBe("16:45");
            expect(screen.getByRole("spinbutton", { name: /hour/i })).toHaveValue("16");
            expect(onValueChange).toHaveBeenCalledWith(
                "16:45",
                expect.objectContaining({ reason: "imperative" })
            );
        });

        act(() => {
            controller.clear();
        });

        await waitFor(() => {
            expect(controller.getValue()).toBeNull();
        });
    });

    it("marks out-of-range time with data-invalid and respects readOnly", async () => {
        const user = userEvent.setup();

        render(
            <>
                <TimeInput.Root
                    defaultValue="08:00"
                    hourCycle={24}
                    max="17:00"
                    min="09:00"
                >
                    <TimeInput.Trigger aria-label="Bounded time" />
                </TimeInput.Root>
                <TimeInput.Root
                    defaultValue="10:30"
                    hourCycle={24}
                    readOnly
                >
                    <TimeInput.Trigger aria-label="ReadOnly time" />
                </TimeInput.Root>
            </>
        );

        const boundedGroup = screen.getByRole("group", { name: "Bounded time" });
        expect(boundedGroup).toHaveAttribute("data-invalid");

        const readOnlyGroup = screen.getByRole("group", { name: "ReadOnly time" });
        expect(readOnlyGroup).toHaveAttribute("data-readonly");

        const roHour = readOnlyGroup.querySelector('[role="spinbutton"]') as HTMLElement;
        await user.click(roHour);
        await user.keyboard("{ArrowUp}");
        expect(roHour).toHaveValue("10");
    });

    it("supports custom Trigger children render function with Segment, Separator, and Indicator", () => {
        render(
            <TimeInput.Root
                defaultValue="11:20"
                hourCycle={24}
            >
                <TimeInput.Trigger aria-label="Custom trigger">
                    {(state) => (
                        <>
                            {state.segments.map((segment, index) =>
                                segment.type === "literal" ? (
                                    <TimeInput.Separator
                                        data-testid="custom-sep"
                                        key={`s-${index}`}
                                        segment={segment}
                                    />
                                ) : (
                                    <TimeInput.Segment
                                        data-testid={`custom-seg-${segment.type}`}
                                        key={`seg-${index}`}
                                        segment={segment}
                                    />
                                )
                            )}
                            <TimeInput.Indicator data-testid="custom-indicator">
                                T
                            </TimeInput.Indicator>
                        </>
                    )}
                </TimeInput.Trigger>
            </TimeInput.Root>
        );

        expect(screen.getByTestId("custom-seg-hour")).toHaveValue("11");
        expect(screen.getByTestId("custom-seg-minute")).toHaveValue("20");
        expect(screen.getByTestId("custom-sep")).toHaveTextContent(":");
        expect(screen.getByTestId("custom-indicator")).toHaveTextContent("T");
    });

    it("applies compact intrinsic segment sizes and recipe classes", () => {
        render(
            <TimeInput.Root
                defaultValue="14:30:45"
                granularity="second"
                hourCycle={12}
            >
                <TimeInput.Trigger aria-label="Compact time" />
            </TimeInput.Root>
        );

        const hour = screen.getByRole("spinbutton", { name: /hour/i });
        const minute = screen.getByRole("spinbutton", { name: /minute/i });
        const second = screen.getByRole("spinbutton", { name: /second/i });
        const dayPeriod = screen.getByRole("spinbutton", { name: /am\/pm|day period/i });

        expect(hour).toHaveAttribute("size", "2");
        expect(minute).toHaveAttribute("size", "2");
        expect(second).toHaveAttribute("size", "2");
        expect(dayPeriod).toHaveAttribute("size", "2");
        expect(hour).toHaveClass("time-input__segment");
        expect(dayPeriod).toHaveAttribute("data-type", "dayPeriod");
    });

    it("wires Field explicit id, aria-labelledby, and aria-describedby and keeps Clear visible on partial input", async () => {
        const user = userEvent.setup();

        render(
            <Field.Root id="meeting-time">
                <Field.Label>Meeting time</Field.Label>
                <TimeInput.Root
                    clearable
                    hourCycle={24}
                />
                <Field.Hint>Enter 24h time</Field.Hint>
            </Field.Root>
        );

        const group = screen.getByRole("group", { name: /Meeting time/i });
        expect(group).toHaveAttribute("id", "meeting-time");
        expect(group).toHaveAttribute("aria-describedby");

        const clearBtn = screen.getByRole("button", { name: "Clear time" });
        expect(clearBtn).toHaveAttribute("data-empty");

        await user.click(screen.getByRole("spinbutton", { name: /hour/i }));
        await user.keyboard("09");

        await waitFor(() => {
            expect(clearBtn).not.toHaveAttribute("data-empty");
        });
    });
});
