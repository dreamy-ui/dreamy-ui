import { fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as Field from "../field";
import { render } from "../test/render";
import * as Rating from "./index";

vi.mock("styled-system/recipes", async (importOriginal) => {
    const actual = await importOriginal<typeof import("styled-system/recipes")>();
    const variantKeys = ["size", "scheme"];
    const slots = ["root", "item", "icon"];
    const ratingRecipe = Object.assign(
        () => Object.fromEntries(slots.map((slot) => [slot, `rating__${slot}`])),
        {
            __recipe__: false,
            __name__: "rating",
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
        rating: ratingRecipe
    };
});

afterEach(() => {
    vi.restoreAllMocks();
});

describe("Rating", () => {
    it("renders a radiogroup with 5 stars and UI SDK slots by default", () => {
        render(<Rating.Root aria-label="Rating" />);

        const group = screen.getByRole("radiogroup", { name: "Rating" });
        expect(group).toHaveAttribute("data-slot", "rating");

        const items = group.querySelectorAll('[data-slot="rating-item"]');
        expect(items).toHaveLength(5);

        const radios = screen.getAllByRole("radio");
        expect(radios).toHaveLength(5);
        expect(radios[0]).toHaveAccessibleName("1 star");
        expect(radios[4]).toHaveAccessibleName("5 stars");

        expect(group.querySelectorAll('[data-part="icon-stack"]')).toHaveLength(5);
        expect(group.querySelectorAll('[data-part="icon-empty"]')).toHaveLength(5);
        expect(group.querySelectorAll('[data-part="icon-filled"]')).toHaveLength(5);
    });

    it("strips variant props from DOM and applies defaultValue fill states", () => {
        render(
            <Rating.Root
                aria-label="Rating"
                defaultValue={3}
                scheme="primary"
                size="lg"
            />
        );

        const group = screen.getByRole("radiogroup", { name: "Rating" });
        expect(group).not.toHaveAttribute("size");
        expect(group).not.toHaveAttribute("scheme");

        const items = Array.from(group.querySelectorAll<HTMLElement>('[data-slot="rating-item"]'));
        expect(items[0]).toHaveAttribute("data-filled");
        expect(items[1]).toHaveAttribute("data-filled");
        expect(items[2]).toHaveAttribute("data-filled");
        expect(items[2]).toHaveAttribute("data-checked");
        expect(items[3]).not.toHaveAttribute("data-filled");
        expect(items[4]).not.toHaveAttribute("data-filled");
        expect(items[0].style.getPropertyValue("--rating-fill")).toBe("1");
        expect(items[3].style.getPropertyValue("--rating-fill")).toBe("0");

        const radios = screen.getAllByRole("radio");
        expect(radios[2]).toHaveAttribute("aria-checked", "true");
    });

    it("selects a star on click and reports item-press reason", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <Rating.Root
                aria-label="Rating"
                onValueChange={onValueChange}
            />
        );

        await user.click(screen.getByRole("radio", { name: "4 stars" }));

        expect(onValueChange).toHaveBeenCalledTimes(1);
        expect(onValueChange).toHaveBeenCalledWith(
            4,
            expect.objectContaining({ reason: "item-press" })
        );
        expect(screen.getByRole("radio", { name: "4 stars" })).toHaveAttribute(
            "aria-checked",
            "true"
        );
    });

    it("supports half stars with step={0.5} and partial fill state", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <Rating.Root
                aria-label="Rating"
                defaultValue={2.5}
                max={5}
                onValueChange={onValueChange}
                step={0.5}
            />
        );

        const radios = screen.getAllByRole("radio");
        expect(radios).toHaveLength(10);

        const items = Array.from(
            screen.getByRole("radiogroup").querySelectorAll<HTMLElement>('[data-slot="rating-item"]')
        );
        expect(items[1]).toHaveAttribute("data-filled");
        expect(items[2]).toHaveAttribute("data-partial");
        expect(items[2]).toHaveAttribute("data-checked");
        expect(items[2].style.getPropertyValue("--rating-fill")).toBe("0.5");

        await user.click(screen.getByRole("radio", { name: "3.5 stars" }));
        expect(onValueChange).toHaveBeenCalledWith(
            3.5,
            expect.objectContaining({ reason: "item-press" })
        );
        expect(items[3]).toHaveAttribute("data-partial");
        expect(items[3].style.getPropertyValue("--rating-fill")).toBe("0.5");
    });

    it("previews score on pointer hover and restores on leave", () => {
        render(
            <Rating.Root
                aria-label="Rating"
                defaultValue={2}
            />
        );

        const group = screen.getByRole("radiogroup", { name: "Rating" });
        const fourthRadio = screen.getByRole("radio", { name: "4 stars" });
        const items = Array.from(group.querySelectorAll<HTMLElement>('[data-slot="rating-item"]'));

        fireEvent.pointerMove(fourthRadio, { pointerType: "mouse" });
        expect(items[0]).toHaveAttribute("data-highlighted");
        expect(items[3]).toHaveAttribute("data-highlighted");
        expect(items[3]).toHaveAttribute("data-filled");
        expect(items[4]).not.toHaveAttribute("data-highlighted");

        fireEvent.pointerLeave(group);
        expect(items[3]).not.toHaveAttribute("data-highlighted");
        expect(items[3]).not.toHaveAttribute("data-filled");
        expect(items[1]).toHaveAttribute("data-filled");
    });

    it("suppresses hover preview when previewOnHover={false}", () => {
        render(
            <Rating.Root
                aria-label="Rating"
                defaultValue={2}
                previewOnHover={false}
            />
        );

        const fourthRadio = screen.getByRole("radio", { name: "4 stars" });
        const items = Array.from(
            screen.getByRole("radiogroup").querySelectorAll<HTMLElement>('[data-slot="rating-item"]')
        );

        fireEvent.pointerMove(fourthRadio, { pointerType: "mouse" });
        expect(items[3]).not.toHaveAttribute("data-highlighted");
        expect(items[3]).not.toHaveAttribute("data-filled");
    });

    it("falls back to step=1 when step<=0 and forwards invalid", () => {
        render(
            <Rating.Root
                aria-label="Score"
                invalid
                step={0}
            />
        );

        const group = screen.getByRole("radiogroup", { name: "Score" });
        expect(group).toHaveAttribute("aria-invalid", "true");
        expect(group).toHaveAttribute("data-invalid", "");
        expect(screen.getAllByRole("radio")).toHaveLength(5);
    });

    it("clears checked star on click and Space when deselectable", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <Rating.Root
                aria-label="Rating"
                defaultValue={3}
                deselectable
                onValueChange={onValueChange}
            />
        );

        const third = screen.getByRole("radio", { name: "3 stars" });
        await user.click(third);
        expect(onValueChange).toHaveBeenCalledWith(
            null,
            expect.objectContaining({ reason: "item-press" })
        );
        expect(third).toHaveAttribute("aria-checked", "false");

        await user.click(third);
        expect(third).toHaveAttribute("aria-checked", "true");

        third.focus();
        await user.keyboard(" ");
        expect(onValueChange).toHaveBeenLastCalledWith(
            null,
            expect.objectContaining({ reason: "item-press" })
        );
        expect(third).toHaveAttribute("aria-checked", "false");
    });

    it("navigates with arrow keys, stopping at ends unless loop is set", async () => {
        const user = userEvent.setup();

        const { unmount } = render(
            <Rating.Root
                aria-label="Rating"
                defaultValue={3}
                max={3}
            />
        );

        let radios = screen.getAllByRole("radio");
        radios[2].focus();
        expect(radios[2]).toHaveFocus();

        await user.keyboard("{ArrowRight}");
        expect(radios[2]).toHaveAttribute("aria-checked", "true");

        await user.keyboard("{ArrowLeft}");
        await waitFor(() => {
            expect(radios[1]).toHaveFocus();
            expect(radios[1]).toHaveAttribute("aria-checked", "true");
        });

        unmount();

        render(
            <Rating.Root
                aria-label="Rating"
                defaultValue={3}
                loop
                max={3}
            />
        );
        radios = screen.getAllByRole("radio");
        radios[2].focus();
        await user.keyboard("{ArrowRight}");
        await waitFor(() => {
            expect(radios[0]).toHaveFocus();
            expect(radios[0]).toHaveAttribute("aria-checked", "true");
        });
    });

    it("supports controlled mode, cancellation, and controller API", async () => {
        const user = userEvent.setup();
        const controller = Rating.createRatingController();
        const events: Array<{ value: number | null; reason: string }> = [];

        function Controlled() {
            const [value, setValue] = useState<number | null>(2);
            return (
                <Rating.Root
                    aria-label="Rating"
                    controller={controller}
                    onValueChange={(next, details) => {
                        events.push({ value: next, reason: details.reason });
                        if (next === 5) {
                            details.cancel();
                            return;
                        }
                        setValue(next);
                    }}
                    value={value}
                />
            );
        }

        render(<Controlled />);

        await user.click(screen.getByRole("radio", { name: "5 stars" }));
        expect(controller.getValue()).toBe(2);
        expect(events[0]).toEqual({ value: 5, reason: "item-press" });

        await user.click(screen.getByRole("radio", { name: "4 stars" }));
        await waitFor(() => {
            expect(controller.getValue()).toBe(4);
        });
        expect(events[1]).toEqual({ value: 4, reason: "item-press" });
    });

    it("renders readOnly as an image named by getValueLabel with nothing focusable", () => {
        render(
            <Rating.Root
                getValueLabel={(val, max) => `Rated ${val} out of ${max}`}
                readOnly
                value={4.2}
            />
        );

        const img = screen.getByRole("img", { name: "Rated 4.2 out of 5" });
        expect(img).toHaveAttribute("data-readonly");

        const items = Array.from(img.querySelectorAll<HTMLElement>('[data-slot="rating-item"]'));
        expect(items[4]).toHaveAttribute("data-partial");
        expect(items[4].style.getPropertyValue("--rating-fill")).toBe("0.2");
        expect(items[0]).toHaveAttribute("inert");
        expect(screen.queryAllByRole("radio")).toHaveLength(0);
    });

    it("disables interaction and form submission when disabled", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        render(
            <form data-testid="form">
                <Rating.Root
                    aria-label="Rating"
                    defaultValue={3}
                    disabled
                    name="score"
                    onValueChange={onValueChange}
                />
            </form>
        );

        const group = screen.getByRole("radiogroup", { name: "Rating" });
        expect(group).toHaveAttribute("data-disabled");

        const radios = screen.getAllByRole("radio");
        expect(radios[0]).toHaveAttribute("aria-disabled", "true");
        expect(radios[0]).toHaveAttribute("data-disabled");
        expect(radios[0]).toHaveAttribute("tabindex", "-1");
        await user.click(radios[3]);
        expect(onValueChange).not.toHaveBeenCalled();

        const formData = new FormData(screen.getByTestId("form") as HTMLFormElement);
        expect(formData.get("score")).toBeNull();
    });

    it("submits score in forms and resets back to defaultValue", async () => {
        const user = userEvent.setup();

        render(
            <form data-testid="form">
                <Rating.Root
                    aria-label="Stay rating"
                    defaultValue={2}
                    name="stay"
                    required
                />
                <button type="reset">Reset</button>
            </form>
        );

        const group = screen.getByRole("radiogroup", { name: "Stay rating" });
        expect(group).toHaveAttribute("aria-required", "true");
        expect(group).toHaveAttribute("data-required");

        await user.click(screen.getByRole("radio", { name: "4 stars" }));
        const form = screen.getByTestId("form") as HTMLFormElement;
        expect(new FormData(form).get("stay")).toBe("4");

        await user.click(screen.getByRole("button", { name: "Reset" }));
        await waitFor(() => {
            expect(new FormData(form).get("stay")).toBe("2");
        });
    });

    it("integrates with Field.Root for labelling and disabled state", () => {
        render(
            <Field.Root disabled>
                <Field.Label>Service quality</Field.Label>
                <Rating.Root defaultValue={4} />
            </Field.Root>
        );

        const group = screen.getByRole("radiogroup", { name: "Service quality" });
        expect(group).toHaveAttribute("data-disabled");
    });

    it("supports custom icon prop and custom Rating.Item render function", () => {
        const { unmount } = render(
            <Rating.Root
                aria-label="Heart rating"
                defaultValue={2}
                icon={<svg data-testid="heart-icon" />}
                max={3}
            />
        );

        // Dual layer renders empty + filled inside aria-hidden stacks
        expect(screen.getAllByTestId("heart-icon")).toHaveLength(6);
        unmount();

        render(
            <Rating.Root
                aria-label="Custom item"
                defaultValue={2}
                max={3}
            >
                <Rating.Item>
                    {({ fill, index }) => (
                        <span data-testid={`star-${index}`}>{fill === 1 ? "FULL" : "EMPTY"}</span>
                    )}
                </Rating.Item>
            </Rating.Root>
        );

        expect(screen.getByTestId("star-1")).toHaveTextContent("FULL");
        expect(screen.getByTestId("star-2")).toHaveTextContent("FULL");
        expect(screen.getByTestId("star-3")).toHaveTextContent("EMPTY");
    });
});
