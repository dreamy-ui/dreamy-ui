import { fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { render } from "../test/render";

vi.mock("styled-system/recipes", async (importOriginal) => {
    const actual = await importOriginal<typeof import("styled-system/recipes")>();
    const { colorPicker } = await import("./color-picker");
    return {
        ...actual,
        colorPicker
    };
});

import * as ColorPicker from "./index";

describe("ColorPicker", () => {
    it("renders standalone inline mode without a trigger or popup", () => {
        const { container } = render(
            <ColorPicker.Inline
                aria-label="Accent color"
                defaultValue="#6885DA"
            />
        );

        expect(screen.getByRole("group", { name: "Accent color" })).toBeInTheDocument();
        expect(container.querySelector('[data-slot="panel"]')).toBeInTheDocument();
        expect(container.querySelector('[data-slot="popover-trigger"]')).toBeNull();
        expect(container.querySelector('[data-slot="popover-content"]')).toBeNull();
        expect(screen.getByText("HEX")).toBeInTheDocument();
        expect(screen.getByText("#6885DA")).toBeInTheDocument();
        expect(container.querySelector('[data-slot="color-picker-area"]')).toBeInTheDocument();
        expect(
            container.querySelector('[data-slot="color-picker-slider"][data-channel="hue"]')
        ).toBeInTheDocument();
    });

    it("computes auto-contrasting checkmark tone for light and dark colors", () => {
        const { container, rerender } = render(
            <ColorPicker.Inline
                aria-label="Theme color"
                value="#111827"
            />
        );

        expect(container.querySelector('[data-slot="color-picker-swatch-button"]')).toHaveAttribute(
            "data-contrast",
            "light"
        );

        rerender(
            <ColorPicker.Inline
                aria-label="Theme color"
                value="#fef08a"
            />
        );

        expect(container.querySelector('[data-slot="color-picker-swatch-button"]')).toHaveAttribute(
            "data-contrast",
            "dark"
        );
    });

    it("invokes onSwatchClick when clicking the circular swatch button", async () => {
        const user = userEvent.setup();
        const onSwatchClick = vi.fn();

        render(
            <ColorPicker.Inline
                aria-label="Brand color"
                defaultValue="#6885DA"
                onSwatchClick={onSwatchClick}
            />
        );

        await user.click(screen.getByRole("button", { name: /copy color #6885DA/i }));
        expect(onSwatchClick).toHaveBeenCalledWith("#6885DA");
    });

    it("toggles between default 2D area + hue slider and big interactive color wheel", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        const { container } = render(
            <ColorPicker.Inline
                aria-label="Brand color"
                defaultValue="#6885DA"
                onValueChange={onValueChange}
            />
        );

        const toggle = screen.getByRole("button", { name: /switch to color wheel/i });
        expect(toggle).toHaveAttribute("aria-pressed", "false");
        expect(container.querySelector('[data-slot="color-picker-area"]')).toBeInTheDocument();
        expect(container.querySelector('[data-slot="color-picker-wheel"]')).toBeNull();

        await user.click(toggle);

        expect(toggle).toHaveAttribute("aria-pressed", "true");
        expect(toggle).toHaveAttribute("aria-label", "Switch to area picker");
        expect(container.querySelector('[data-slot="color-picker-area"]')).toBeNull();

        const wheel = screen.getByRole("slider", { name: "Color wheel" });
        expect(wheel).toBeInTheDocument();
        expect(wheel).toHaveAttribute("aria-roledescription", "color wheel");

        wheel.focus();
        await user.keyboard("{ArrowRight}");
        expect(onValueChange).toHaveBeenCalled();

        await user.click(toggle);
        expect(toggle).toHaveAttribute("aria-pressed", "false");
        expect(container.querySelector('[data-slot="color-picker-area"]')).toBeInTheDocument();
        expect(container.querySelector('[data-slot="color-picker-wheel"]')).toBeNull();
    });

    it("opens and closes popup mode via trigger and Escape", async () => {
        const user = userEvent.setup();
        const onOpenChange = vi.fn();

        render(
            <ColorPicker.Root
                aria-label="Accent color"
                defaultValue="#6885DA"
                onOpenChange={onOpenChange}
                reduceMotion
            >
                <ColorPicker.Trigger />
                <ColorPicker.Content />
            </ColorPicker.Root>
        );

        const trigger = screen.getByRole("button", { name: /#6885DA/i });
        expect(trigger).toHaveAttribute("aria-expanded", "false");

        await user.click(trigger);

        expect(trigger).toHaveAttribute("aria-expanded", "true");
        const dialog = await screen.findByRole("dialog");
        expect(dialog).toHaveAttribute("data-slot", "popover-content");
        expect(dialog.querySelector('[data-slot="color-picker-area"]')).toBeInTheDocument();

        await user.keyboard("{Escape}");

        await waitFor(() => {
            expect(trigger).toHaveAttribute("aria-expanded", "false");
        });
        expect(onOpenChange).toHaveBeenCalledWith(true, expect.anything());
        expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything());
    });

    it("updates value in controlled mode via area keyboard and format select", async () => {
        const user = userEvent.setup();

        function Controlled() {
            const [value, setValue] = useState("#6885da");
            return (
                <>
                    <output data-testid="out">{value}</output>
                    <ColorPicker.Inline
                        aria-label="Controlled color"
                        onValueChange={(next) => setValue(next)}
                        value={value}
                    >
                        <ColorPicker.Header />
                        <ColorPicker.Body />
                        <ColorPicker.Controls>
                            <ColorPicker.FormatSelect />
                            <ColorPicker.Input aria-label="Color input" />
                        </ColorPicker.Controls>
                    </ColorPicker.Inline>
                </>
            );
        }

        render(<Controlled />);

        const areaThumb = screen.getByRole("slider", { name: /saturation and brightness/i });
        areaThumb.focus();
        await user.keyboard("{Shift>}{ArrowRight}{/Shift}");

        await waitFor(() => {
            expect(screen.getByTestId("out").textContent?.toLowerCase()).not.toBe("#6885da");
        });

        const input = screen.getByRole("textbox", { name: "Color input" });
        fireEvent.change(input, { target: { value: "#ff0000" } });
        fireEvent.keyDown(input, { key: "Enter" });

        await waitFor(() => {
            expect(screen.getByTestId("out").textContent?.toLowerCase()).toBe("#ff0000");
        });

        const select = screen.getByRole("combobox", { name: "Color format" });
        await user.selectOptions(select, "srgb");
        expect(
            screen.getByText("RGB", { selector: '[data-slot="formatLabel"]' })
        ).toBeInTheDocument();
    });

    it("updates hue with keyboard arrows on the vertical hue slider", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <ColorPicker.Inline
                aria-label="Hue picker"
                defaultValue="#6885DA"
                onValueChange={onValueChange}
            />
        );

        const hueThumb = screen.getByRole("slider", { name: "Hue" });
        expect(hueThumb).toHaveAttribute("aria-orientation", "vertical");

        hueThumb.focus();
        await user.keyboard("{ArrowUp}");

        expect(onValueChange).toHaveBeenCalled();
    });

    it("supports disabled state preventing focus and interaction", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        const { container } = render(
            <ColorPicker.Inline
                aria-label="Disabled color"
                defaultValue="#6885DA"
                disabled
                onValueChange={onValueChange}
            />
        );

        const root = screen.getByRole("group", { name: "Disabled color" });
        expect(root).toHaveAttribute("data-disabled");

        const toggle = container.querySelector(
            '[data-slot="color-picker-view-toggle"]'
        ) as HTMLButtonElement;
        expect(toggle).toBeDisabled();

        const swatchBtn = container.querySelector(
            '[data-slot="color-picker-swatch-button"]'
        ) as HTMLButtonElement;
        expect(swatchBtn).toBeDisabled();

        const hueThumb = screen.getByRole("slider", { name: "Hue" });
        expect(hueThumb).toHaveAttribute("aria-disabled", "true");
        expect(hueThumb).toHaveAttribute("tabindex", "-1");

        await user.click(toggle);
        expect(toggle).toHaveAttribute("aria-pressed", "false");
        expect(onValueChange).not.toHaveBeenCalled();
    });

    it("disables popup Trigger and sets --color-picker-color on portaled Content (FRM-07, FRM-08)", async () => {
        const user = userEvent.setup();
        const { unmount } = render(
            <ColorPicker.Root
                aria-label="Disabled popup"
                defaultValue="#6885DA"
                disabled
                reduceMotion
            >
                <ColorPicker.Trigger />
                <ColorPicker.Content />
            </ColorPicker.Root>
        );

        const disabledTrigger = screen.getByRole("button", { name: /#6885DA/i });
        expect(disabledTrigger).toBeDisabled();
        expect(disabledTrigger).toHaveAttribute("data-disabled");
        unmount();

        render(
            <ColorPicker.Root
                aria-label="Popup color"
                defaultValue="#123456"
                reduceMotion
            >
                <ColorPicker.Trigger />
                <ColorPicker.Content />
            </ColorPicker.Root>
        );

        await user.click(screen.getByRole("button", { name: /#123456/i }));
        const dialog = await screen.findByRole("dialog");
        expect(dialog.style.getPropertyValue("--color-picker-color")).toBe("#123456");
    });

    it("respects readOnly on FormatSelect (FRM-29)", () => {
        render(
            <ColorPicker.Inline
                aria-label="ReadOnly color"
                defaultValue="#6885DA"
                readOnly
            >
                <ColorPicker.Controls>
                    <ColorPicker.FormatSelect />
                </ColorPicker.Controls>
            </ColorPicker.Inline>
        );

        const select = screen.getByRole("combobox", { name: "Color format" });
        expect(select).toHaveAttribute("aria-readonly", "true");
        expect(select).toHaveAttribute("data-readonly");
        expect(select).toBeDisabled();
    });
});
