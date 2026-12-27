import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as Field from "../field";
import { render } from "../test/render";
import * as SegmentedControl from "./index";

vi.mock("styled-system/recipes", async (importOriginal) => {
    const actual = await importOriginal<typeof import("styled-system/recipes")>();
    const variantKeys = ["variant", "size", "fitted"];
    const slots = ["root", "indicator", "item"];
    const segmentedControlRecipe = Object.assign(
        () => Object.fromEntries(slots.map((slot) => [slot, `segmented-control__${slot}`])),
        {
            __recipe__: false,
            __name__: "segmentedControl",
            variantKeys,
            splitVariantProps(props: Record<string, unknown>) {
                const variants: Record<string, unknown> = {};
                const rest: Record<string, unknown> = {};
                for (const [key, val] of Object.entries(props)) {
                    if (variantKeys.includes(key)) {
                        variants[key] = val;
                    } else {
                        rest[key] = val;
                    }
                }
                return [variants, rest];
            }
        }
    );
    return {
        ...actual,
        segmentedControl: segmentedControlRecipe
    };
});

afterEach(() => {
    vi.restoreAllMocks();
});

describe("SegmentedControl", () => {
    it("renders radiogroup, indicator, and items with UI SDK slots and default checked state", () => {
        render(
            <SegmentedControl.Root
                aria-label="View"
                defaultValue="grid"
                fitted
                size="lg"
                variant="surface"
            >
                <SegmentedControl.Indicator />
                <SegmentedControl.Item value="list">List</SegmentedControl.Item>
                <SegmentedControl.Item value="grid">Grid</SegmentedControl.Item>
                <SegmentedControl.Item value="board">Board</SegmentedControl.Item>
            </SegmentedControl.Root>
        );

        const group = screen.getByRole("radiogroup", { name: "View" });
        expect(group).toHaveAttribute("data-slot", "segmented-control");
        expect(group).toHaveAttribute("data-orientation", "horizontal");
        expect(group).toHaveAttribute("aria-orientation", "horizontal");
        expect(group).not.toHaveAttribute("variant");
        expect(group).not.toHaveAttribute("size");
        expect(group).not.toHaveAttribute("fitted");

        const indicator = group.querySelector('[data-slot="segmented-control-indicator"]');
        expect(indicator).toBeInTheDocument();
        expect(indicator).toHaveAttribute("aria-hidden", "true");
        expect(indicator).toHaveAttribute("data-activation-direction", "none");

        const radios = screen.getAllByRole("radio");
        expect(radios).toHaveLength(3);
        expect(radios[0]).toHaveAttribute("aria-checked", "false");
        expect(radios[0]).toHaveAttribute("data-unchecked");
        expect(radios[1]).toHaveAttribute("aria-checked", "true");
        expect(radios[1]).toHaveAttribute("data-checked");
        expect(radios[2]).toHaveAttribute("aria-checked", "false");
    });

    it("selects an item on click and reports item-press reason", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <SegmentedControl.Root
                aria-label="View"
                defaultValue="list"
                onValueChange={onValueChange}
            >
                <SegmentedControl.Indicator />
                <SegmentedControl.Item value="list">List</SegmentedControl.Item>
                <SegmentedControl.Item value="grid">Grid</SegmentedControl.Item>
            </SegmentedControl.Root>
        );

        await user.click(screen.getByRole("radio", { name: "Grid" }));

        expect(onValueChange).toHaveBeenCalledTimes(1);
        expect(onValueChange).toHaveBeenCalledWith(
            "grid",
            expect.objectContaining({ reason: "item-press" })
        );
        expect(screen.getByRole("radio", { name: "Grid" })).toHaveAttribute("aria-checked", "true");
        expect(screen.getByRole("radio", { name: "List" })).toHaveAttribute(
            "aria-checked",
            "false"
        );
    });

    it("moves selection with arrow keys, skips disabled items, and respects loop", async () => {
        const user = userEvent.setup();

        const { unmount } = render(
            <SegmentedControl.Root
                aria-label="Plan"
                defaultValue="monthly"
            >
                <SegmentedControl.Indicator />
                <SegmentedControl.Item value="monthly">Monthly</SegmentedControl.Item>
                <SegmentedControl.Item
                    disabled
                    value="lifetime"
                >
                    Lifetime
                </SegmentedControl.Item>
                <SegmentedControl.Item value="yearly">Yearly</SegmentedControl.Item>
            </SegmentedControl.Root>
        );

        let radios = screen.getAllByRole("radio");
        expect(radios[1]).toBeDisabled();

        await user.tab();
        expect(radios[0]).toHaveFocus();

        // Skips disabled "Lifetime"
        await user.keyboard("{ArrowRight}");
        await waitFor(() => {
            expect(radios[2]).toHaveFocus();
            expect(radios[2]).toHaveAttribute("aria-checked", "true");
        });

        // Wraps around by default
        await user.keyboard("{ArrowRight}");
        await waitFor(() => {
            expect(radios[0]).toHaveFocus();
            expect(radios[0]).toHaveAttribute("aria-checked", "true");
        });

        unmount();

        render(
            <SegmentedControl.Root
                aria-label="Plan"
                defaultValue="yearly"
                loop={false}
            >
                <SegmentedControl.Indicator />
                <SegmentedControl.Item value="monthly">Monthly</SegmentedControl.Item>
                <SegmentedControl.Item value="yearly">Yearly</SegmentedControl.Item>
            </SegmentedControl.Root>
        );

        radios = screen.getAllByRole("radio");
        radios[1].focus();
        await user.keyboard("{ArrowRight}");
        expect(radios[1]).toHaveFocus();
        expect(radios[1]).toHaveAttribute("aria-checked", "true");
    });

    it("reports vertical orientation on root and indicator", async () => {
        const user = userEvent.setup();

        render(
            <SegmentedControl.Root
                aria-label="Alignment"
                defaultValue="top"
                orientation="vertical"
            >
                <SegmentedControl.Indicator />
                <SegmentedControl.Item value="top">Top</SegmentedControl.Item>
                <SegmentedControl.Item value="middle">Middle</SegmentedControl.Item>
                <SegmentedControl.Item value="bottom">Bottom</SegmentedControl.Item>
            </SegmentedControl.Root>
        );

        const group = screen.getByRole("radiogroup", { name: "Alignment" });
        expect(group).toHaveAttribute("aria-orientation", "vertical");
        expect(group).toHaveAttribute("data-orientation", "vertical");
        expect(group.querySelector('[data-slot="segmented-control-indicator"]')).toHaveAttribute(
            "data-orientation",
            "vertical"
        );

        const radios = screen.getAllByRole("radio");
        radios[0].focus();
        await user.keyboard("{ArrowDown}");
        await waitFor(() => {
            expect(radios[1]).toHaveFocus();
            expect(radios[1]).toHaveAttribute("aria-checked", "true");
        });
    });

    it("supports controlled mode, cancellation, and controller API", async () => {
        const user = userEvent.setup();
        const controller = SegmentedControl.createSegmentedControlController<"day" | "week" | "month">();
        const calls: Array<{ value: string | null; reason: string }> = [];

        function Controlled() {
            const [value, setValue] = useState<"day" | "week" | "month" | null>("week");
            return (
                <>
                    <button
                        onClick={() => controller.setValue("month")}
                        type="button"
                    >
                        Show Month
                    </button>
                    <SegmentedControl.Root<"day" | "week" | "month">
                        aria-label="Range"
                        controller={controller}
                        onValueChange={(next, details) => {
                            calls.push({ value: next, reason: details.reason });
                            if (next === "day") {
                                details.cancel();
                                return;
                            }
                            setValue(next);
                        }}
                        value={value}
                    >
                        <SegmentedControl.Indicator />
                        <SegmentedControl.Item value="day">Day</SegmentedControl.Item>
                        <SegmentedControl.Item value="week">Week</SegmentedControl.Item>
                        <SegmentedControl.Item value="month">Month</SegmentedControl.Item>
                    </SegmentedControl.Root>
                </>
            );
        }

        render(<Controlled />);

        await user.click(screen.getByRole("radio", { name: "Day" }));
        expect(controller.getValue()).toBe("week");
        expect(calls[0]).toEqual({ value: "day", reason: "item-press" });

        await user.click(screen.getByRole("button", { name: "Show Month" }));
        await waitFor(() => {
            expect(controller.getValue()).toBe("month");
        });
        expect(calls[1]).toEqual({ value: "month", reason: "imperative" });
    });

    it("keeps items focusable but prevents changes when readOnly", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <SegmentedControl.Root
                aria-label="Mode"
                defaultValue="auto"
                onValueChange={onValueChange}
                readOnly
            >
                <SegmentedControl.Indicator />
                <SegmentedControl.Item value="auto">Auto</SegmentedControl.Item>
                <SegmentedControl.Item value="manual">Manual</SegmentedControl.Item>
            </SegmentedControl.Root>
        );

        const group = screen.getByRole("radiogroup", { name: "Mode" });
        expect(group).toHaveAttribute("data-readonly");

        const radios = screen.getAllByRole("radio");
        radios[0].focus();
        await user.keyboard("{ArrowRight}");
        await user.click(radios[1]);

        expect(onValueChange).not.toHaveBeenCalled();
        expect(radios[0]).toHaveAttribute("aria-checked", "true");
    });

    it("participates in forms, resets to defaultValue, and omits disabled values", async () => {
        const user = userEvent.setup();

        render(
            <form data-testid="form">
                <SegmentedControl.Root
                    aria-label="Theme"
                    defaultValue="system"
                    name="theme"
                    required
                >
                    <SegmentedControl.Indicator />
                    <SegmentedControl.Item value="light">Light</SegmentedControl.Item>
                    <SegmentedControl.Item value="dark">Dark</SegmentedControl.Item>
                    <SegmentedControl.Item value="system">System</SegmentedControl.Item>
                </SegmentedControl.Root>
                <SegmentedControl.Root
                    aria-label="Locked"
                    defaultValue="on"
                    disabled
                    name="locked"
                >
                    <SegmentedControl.Indicator />
                    <SegmentedControl.Item value="on">On</SegmentedControl.Item>
                    <SegmentedControl.Item value="off">Off</SegmentedControl.Item>
                </SegmentedControl.Root>
                <button type="reset">Reset</button>
            </form>
        );

        const form = screen.getByTestId("form") as HTMLFormElement;
        const themeGroup = screen.getByRole("radiogroup", { name: "Theme" });
        expect(themeGroup).toHaveAttribute("aria-required", "true");
        expect(themeGroup).toHaveAttribute("data-required");
        expect(new FormData(form).get("locked")).toBeNull();

        await user.click(screen.getByRole("radio", { name: "Dark" }));
        expect(new FormData(form).get("theme")).toBe("dark");

        await user.click(screen.getByRole("button", { name: "Reset" }));
        await waitFor(() => {
            expect(new FormData(form).get("theme")).toBe("system");
        });
    });

    it("integrates with Field.Root for label association and disabled state", () => {
        render(
            <Field.Root disabled>
                <Field.Label>Density</Field.Label>
                <SegmentedControl.Root defaultValue="compact">
                    <SegmentedControl.Indicator />
                    <SegmentedControl.Item value="compact">Compact</SegmentedControl.Item>
                    <SegmentedControl.Item value="comfortable">Comfortable</SegmentedControl.Item>
                </SegmentedControl.Root>
            </Field.Root>
        );

        const group = screen.getByRole("radiogroup", { name: "Density" });
        expect(group).toHaveAttribute("data-disabled");
    });

    it("supports followHover on indicator and render function children on items", () => {
        render(
            <SegmentedControl.Root
                aria-label="Filter"
                defaultValue="all"
            >
                <SegmentedControl.Indicator followHover />
                <SegmentedControl.Item value="all">
                    {({ checked }) => (checked ? "All (active)" : "All")}
                </SegmentedControl.Item>
                <SegmentedControl.Item value="open">
                    {({ checked }) => (checked ? "Open (active)" : "Open")}
                </SegmentedControl.Item>
            </SegmentedControl.Root>
        );

        expect(screen.getByRole("radio", { name: "All (active)" })).toBeInTheDocument();
        expect(screen.getByRole("radio", { name: "Open" })).toBeInTheDocument();
    });
});
