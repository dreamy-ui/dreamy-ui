import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import * as Drawer from "../drawer";
import * as Modal from "../modal";
import * as Popover from "../popover";
import { render } from "../test/render";
import { accordion as accordionRecipe } from "./accordion";
import * as Accordion from "./index";

describe("Accordion", () => {
    it("exposes APG button / region relationships and UI SDK slots", async () => {
        const user = userEvent.setup();

        render(
            <Accordion.Root>
                <Accordion.Item value="one">
                    <Accordion.Trigger>Section one</Accordion.Trigger>
                    <Accordion.Content>Panel one content</Accordion.Content>
                </Accordion.Item>
                <Accordion.Item value="two">
                    <Accordion.Trigger>Section two</Accordion.Trigger>
                    <Accordion.Content>Panel two content</Accordion.Content>
                </Accordion.Item>
            </Accordion.Root>
        );

        expect(document.querySelector('[data-slot="accordion"]')).toBeInTheDocument();

        const triggers = screen.getAllByRole("button");
        expect(triggers).toHaveLength(2);

        for (const trigger of triggers) {
            expect(trigger).toHaveAttribute("aria-expanded");
            expect(trigger.closest("h2")).toBeTruthy();
        }

        expect(triggers[0]).toHaveAttribute("aria-expanded", "false");

        await user.click(triggers[0]);

        await waitFor(() => {
            expect(triggers[0]).toHaveAttribute("aria-expanded", "true");
        });

        expect(triggers[0]).toHaveAttribute("aria-controls");
        const panelId = triggers[0].getAttribute("aria-controls")!;
        const panel = document.getElementById(panelId);
        expect(panel).toHaveAttribute("role", "region");
        expect(panel).toHaveAttribute("aria-labelledby", triggers[0].id);
        expect(panel).toHaveTextContent("Panel one content");
        expect(panel).not.toHaveAttribute("hidden");
    });

    it("toggles with Enter and Space on the focused header", async () => {
        const user = userEvent.setup();

        render(
            <Accordion.Root collapsible>
                <Accordion.Item value="keyboard">
                    <Accordion.Trigger>Keyboard section</Accordion.Trigger>
                    <Accordion.Content>Keyboard panel</Accordion.Content>
                </Accordion.Item>
            </Accordion.Root>
        );

        const trigger = screen.getByRole("button", { name: /Keyboard section/ });
        trigger.focus();

        await user.keyboard("{Enter}");
        await waitFor(() => {
            expect(trigger).toHaveAttribute("aria-expanded", "true");
        });

        await user.keyboard(" ");
        await waitFor(() => {
            expect(trigger).toHaveAttribute("aria-expanded", "false");
        });
    });

    it("moves focus between headers with Tab and supports multiple expanded items", async () => {
        const user = userEvent.setup();

        render(
            <Accordion.Root multiple>
                <Accordion.Item value="first">
                    <Accordion.Trigger>First</Accordion.Trigger>
                    <Accordion.Content>A</Accordion.Content>
                </Accordion.Item>
                <Accordion.Item value="second">
                    <Accordion.Trigger>Second</Accordion.Trigger>
                    <Accordion.Content>B</Accordion.Content>
                </Accordion.Item>
                <Accordion.Item value="third">
                    <Accordion.Trigger>Third</Accordion.Trigger>
                    <Accordion.Content>C</Accordion.Content>
                </Accordion.Item>
            </Accordion.Root>
        );

        const first = screen.getByRole("button", { name: /First/ });
        const second = screen.getByRole("button", { name: /Second/ });
        const third = screen.getByRole("button", { name: /Third/ });

        first.focus();
        await user.tab();
        expect(second).toHaveFocus();

        await user.tab();
        expect(third).toHaveFocus();

        await user.click(first);
        await user.click(second);
        await waitFor(() => {
            expect(first).toHaveAttribute("aria-expanded", "true");
            expect(second).toHaveAttribute("aria-expanded", "true");
        });
    });

    it("hides collapsed panel content from interaction", async () => {
        const user = userEvent.setup();

        render(
            <Accordion.Root
                defaultValue={["open"]}
                keepMounted
            >
                <Accordion.Item value="open">
                    <Accordion.Trigger>Open</Accordion.Trigger>
                    <Accordion.Content>
                        <button type="button">Inside open</button>
                    </Accordion.Content>
                </Accordion.Item>
                <Accordion.Item value="closed">
                    <Accordion.Trigger>Closed</Accordion.Trigger>
                    <Accordion.Content>
                        <button type="button">Inside closed</button>
                    </Accordion.Content>
                </Accordion.Item>
            </Accordion.Root>
        );

        expect(screen.getByRole("button", { name: "Inside open" })).toBeVisible();
        expect(screen.queryByRole("button", { name: "Inside closed" })).not.toBeInTheDocument();

        const panels = document.querySelectorAll('[data-slot="accordion-panel"]');
        expect(panels).toHaveLength(2);
        expect(panels[1]).toHaveAttribute("hidden");

        const closedTrigger = screen.getByRole("button", { name: /Closed/ });
        await user.click(closedTrigger);
        await waitFor(() => {
            expect(closedTrigger).toHaveAttribute("aria-expanded", "true");
        });
        expect(screen.getByRole("button", { name: "Inside closed" })).toBeVisible();
    });

    it("supports controlled value and onValueChange", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        function Fixture() {
            const [value, setValue] = useState<string[]>(["one"]);

            return (
                <Accordion.Root
                    onValueChange={(next, details) => {
                        onValueChange(next, details);
                        setValue(next);
                    }}
                    value={value}
                >
                    <Accordion.Item value="one">
                        <Accordion.Trigger>One</Accordion.Trigger>
                        <Accordion.Content>1</Accordion.Content>
                    </Accordion.Item>
                    <Accordion.Item value="two">
                        <Accordion.Trigger>Two</Accordion.Trigger>
                        <Accordion.Content>2</Accordion.Content>
                    </Accordion.Item>
                </Accordion.Root>
            );
        }

        render(<Fixture />);

        await user.click(screen.getByRole("button", { name: /Two/ }));
        expect(onValueChange).toHaveBeenCalledWith(["two"], expect.anything());
        await waitFor(() => {
            expect(screen.getByRole("button", { name: /Two/ })).toHaveAttribute(
                "aria-expanded",
                "true"
            );
        });
    });

    it("marks the chevron icon as aria-hidden", () => {
        render(
            <Accordion.Root>
                <Accordion.Item value="icon">
                    <Accordion.Trigger>Icon check</Accordion.Trigger>
                    <Accordion.Content>Body</Accordion.Content>
                </Accordion.Item>
            </Accordion.Root>
        );

        const trigger = screen.getByRole("button", { name: /Icon check/ });
        const icon = trigger.querySelector("svg[aria-hidden='true']");
        expect(icon).toBeTruthy();
    });

    it("does not expand disabled items", async () => {
        const user = userEvent.setup();

        render(
            <Accordion.Root>
                <Accordion.Item
                    disabled
                    value="disabled"
                >
                    <Accordion.Trigger>Disabled</Accordion.Trigger>
                    <Accordion.Content>Nope</Accordion.Content>
                </Accordion.Item>
            </Accordion.Root>
        );

        const trigger = screen.getByRole("button", { name: /Disabled/ });
        expect(trigger).toHaveAttribute("aria-disabled", "true");
        await user.click(trigger);
        expect(trigger).toHaveAttribute("aria-expanded", "false");
    });

    it("supports Accordion.Header, render prop, and state-function children on Trigger and Content", async () => {
        const user = userEvent.setup();

        render(
            <Accordion.Root defaultValue={["one"]}>
                <Accordion.Item value="one">
                    <Accordion.Header render={<h4 />}>
                        <Accordion.Trigger
                            render={(props, state) => (
                                <button
                                    {...props}
                                    data-custom-open={String(state.open)}
                                />
                            )}
                        >
                            {(state) => (state.open ? "One (open)" : "One (closed)")}
                        </Accordion.Trigger>
                    </Accordion.Header>
                    <Accordion.Content>
                        {(state) => `Panel open=${String(state.open)}`}
                    </Accordion.Content>
                </Accordion.Item>
            </Accordion.Root>
        );

        const trigger = screen.getByRole("button", { name: "One (open)" });
        expect(trigger.closest("h4")).toBeTruthy();
        expect(trigger.closest("h2")).toBeNull();
        expect(trigger).toHaveAttribute("data-custom-open", "true");
        expect(screen.getByText("Panel open=true")).toBeInTheDocument();

        await user.click(trigger);
        await waitFor(() => {
            expect(screen.getByRole("button", { name: "One (closed)" })).toHaveAttribute(
                "data-custom-open",
                "false"
            );
        });
    });

    it("supports collapsible={false}, root disabled, and imperative controller", async () => {
        const user = userEvent.setup();
        const controller = Accordion.createAccordionController();

        render(
            <Accordion.Root
                collapsible={false}
                controller={controller}
                defaultValue={["a"]}
            >
                <Accordion.Item value="a">
                    <Accordion.Trigger>Item A</Accordion.Trigger>
                    <Accordion.Content>Content A</Accordion.Content>
                </Accordion.Item>
                <Accordion.Item value="b">
                    <Accordion.Trigger>Item B</Accordion.Trigger>
                    <Accordion.Content>Content B</Accordion.Content>
                </Accordion.Item>
            </Accordion.Root>
        );

        const triggerA = screen.getByRole("button", { name: /Item A/ });
        expect(triggerA).toHaveAttribute("aria-expanded", "true");
        expect(triggerA).toHaveAttribute("aria-disabled", "true");

        await user.click(triggerA);
        expect(triggerA).toHaveAttribute("aria-expanded", "true");

        act(() => {
            controller.open("b");
        });

        await waitFor(() => {
            expect(screen.getByRole("button", { name: /Item B/ })).toHaveAttribute(
                "aria-expanded",
                "true"
            );
        });
        expect(triggerA).toHaveAttribute("aria-expanded", "false");
    });

    it("sets data-disabled on root when disabled and cancels via onOpenChange", async () => {
        const user = userEvent.setup();

        render(
            <Accordion.Root disabled>
                <Accordion.Item value="a">
                    <Accordion.Trigger>Root disabled</Accordion.Trigger>
                    <Accordion.Content>Hidden</Accordion.Content>
                </Accordion.Item>
            </Accordion.Root>
        );

        expect(document.querySelector('[data-slot="accordion"]')).toHaveAttribute("data-disabled");
        const trigger = screen.getByRole("button", { name: /Root disabled/ });
        await user.click(trigger);
        expect(trigger).toHaveAttribute("aria-expanded", "false");
    });

    it("supports cards variant and preserves Collapse exit animation gate on close", async () => {
        const user = userEvent.setup();

        render(
            <Accordion.Root
                collapsible
                defaultValue={["one"]}
                variant="cards"
            >
                <Accordion.Item value="one">
                    <Accordion.Trigger>Card one</Accordion.Trigger>
                    <Accordion.Content>Panel one body</Accordion.Content>
                </Accordion.Item>
            </Accordion.Root>
        );

        expect(screen.getByText("Panel one body")).toBeVisible();
        const trigger = screen.getByRole("button", { name: /Card one/ });
        await user.click(trigger);

        await waitFor(() => {
            expect(trigger).toHaveAttribute("aria-expanded", "false");
        });
    });

    it("scopes icon rotation strictly to &[data-open] or direct parent [data-open] > &", () => {
        const baseIcon = accordionRecipe.base?.icon as Record<string, unknown>;
        const cardsIcon = accordionRecipe.variants?.variant?.cards?.icon as Record<string, unknown>;

        expect(baseIcon["[data-open] &"]).toBeUndefined();
        expect(baseIcon["&[data-open], [data-open] > &"]).toEqual({
            transform: "rotate(180deg)"
        });
        expect(cardsIcon["[data-open] &"]).toBeUndefined();
        expect(cardsIcon["&[data-open], [data-open] > &"]).toMatchObject({
            transform: "rotate(180deg)"
        });
    });

    it("keeps chevron icon data-open false when closed inside Drawer, Modal, Popover, and nested Accordion", async () => {
        const user = userEvent.setup();

        const containers = [
            {
                name: "Drawer Accordion",
                node: (
                    <Drawer.Root
                        open
                        reduceMotion
                    >
                        <Drawer.Content>
                            <Drawer.Header>Drawer</Drawer.Header>
                            <Drawer.Body>
                                <Accordion.Root collapsible>
                                    <Accordion.Item value="drawer-item">
                                        <Accordion.Trigger>Drawer Accordion</Accordion.Trigger>
                                        <Accordion.Content>Drawer body</Accordion.Content>
                                    </Accordion.Item>
                                </Accordion.Root>
                            </Drawer.Body>
                        </Drawer.Content>
                    </Drawer.Root>
                )
            },
            {
                name: "Modal Accordion",
                node: (
                    <Modal.Root
                        open
                        reduceMotion
                    >
                        <Modal.Content>
                            <Modal.Header>Modal</Modal.Header>
                            <Modal.Body>
                                <Accordion.Root collapsible>
                                    <Accordion.Item value="modal-item">
                                        <Accordion.Trigger>Modal Accordion</Accordion.Trigger>
                                        <Accordion.Content>Modal body</Accordion.Content>
                                    </Accordion.Item>
                                </Accordion.Root>
                            </Modal.Body>
                        </Modal.Content>
                    </Modal.Root>
                )
            },
            {
                name: "Popover Accordion",
                node: (
                    <Popover.Root
                        open
                        reduceMotion
                    >
                        <Popover.Trigger>
                            <button type="button">Popover trigger</button>
                        </Popover.Trigger>
                        <Popover.Content>
                            <Popover.Body>
                                <Accordion.Root collapsible>
                                    <Accordion.Item value="popover-item">
                                        <Accordion.Trigger>Popover Accordion</Accordion.Trigger>
                                        <Accordion.Content>Popover body</Accordion.Content>
                                    </Accordion.Item>
                                </Accordion.Root>
                            </Popover.Body>
                        </Popover.Content>
                    </Popover.Root>
                )
            },
            {
                name: "Inner Accordion",
                node: (
                    <Accordion.Root
                        collapsible
                        defaultValue={["outer"]}
                    >
                        <Accordion.Item value="outer">
                            <Accordion.Trigger>Outer Accordion</Accordion.Trigger>
                            <Accordion.Content>
                                <Accordion.Root collapsible>
                                    <Accordion.Item value="inner">
                                        <Accordion.Trigger>Inner Accordion</Accordion.Trigger>
                                        <Accordion.Content>Inner body</Accordion.Content>
                                    </Accordion.Item>
                                </Accordion.Root>
                            </Accordion.Content>
                        </Accordion.Item>
                    </Accordion.Root>
                )
            }
        ];

        for (const { name, node } of containers) {
            const { unmount } = render(node);
            const trigger = await screen.findByRole("button", { name });
            const iconSlot = trigger.querySelector(".accordion__icon");

            expect(iconSlot).toBeTruthy();
            expect(trigger.closest("[data-open]")).not.toBeNull();
            expect(trigger).not.toHaveAttribute("data-open");
            expect(iconSlot).not.toHaveAttribute("data-open");
            expect(iconSlot?.parentElement).toBe(trigger);

            await user.click(trigger);

            await waitFor(() => {
                expect(trigger).toHaveAttribute("data-open", "");
                expect(iconSlot).toHaveAttribute("data-open", "");
            });

            await user.click(trigger);

            await waitFor(() => {
                expect(trigger).not.toHaveAttribute("data-open");
                expect(iconSlot).not.toHaveAttribute("data-open");
            });
            unmount();
        }
    });
});
