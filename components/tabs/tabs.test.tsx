import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { render } from "../test/render";
import * as Tabs from "./index";

describe("Tabs", () => {
    it("exposes tablist / tab / tabpanel roles, associations, and UI SDK slots", () => {
        render(
            <Tabs.Root>
                <Tabs.List>
                    <Tabs.Tab>Tab 1</Tabs.Tab>
                    <Tabs.Tab>Tab 2</Tabs.Tab>
                    <Tabs.Tab>Tab 3</Tabs.Tab>
                </Tabs.List>
                <Tabs.Panels>
                    <Tabs.Panel>Panel 1</Tabs.Panel>
                    <Tabs.Panel>Panel 2</Tabs.Panel>
                    <Tabs.Panel>Panel 3</Tabs.Panel>
                </Tabs.Panels>
            </Tabs.Root>
        );

        expect(document.querySelector('[data-slot="tabs"]')).toBeInTheDocument();

        const tablist = screen.getByRole("tablist");
        expect(tablist).toHaveAttribute("data-orientation", "horizontal");
        expect(tablist).toHaveAttribute("data-slot", "tabs-list");

        const tabs = screen.getAllByRole("tab");
        expect(tabs).toHaveLength(3);
        expect(tabs[0]).toHaveAttribute("aria-selected", "true");
        expect(tabs[1]).toHaveAttribute("aria-selected", "false");
        expect(tabs[0]).toHaveAttribute("tabIndex", "0");
        expect(tabs[1]).toHaveAttribute("tabIndex", "-1");

        const controls = tabs[0].getAttribute("aria-controls");
        expect(controls).toBeTruthy();
        const panel = document.getElementById(controls!);
        expect(panel).toHaveAttribute("role", "tabpanel");
        expect(panel).toHaveAttribute("aria-labelledby", tabs[0].id);
        expect(panel).toHaveTextContent("Panel 1");
    });

    it("moves selection with ArrowRight / ArrowLeft (roving tabindex)", async () => {
        const user = userEvent.setup();

        render(
            <Tabs.Root>
                <Tabs.List>
                    <Tabs.Tab>One</Tabs.Tab>
                    <Tabs.Tab>Two</Tabs.Tab>
                    <Tabs.Tab>Three</Tabs.Tab>
                </Tabs.List>
                <Tabs.Panels>
                    <Tabs.Panel>P1</Tabs.Panel>
                    <Tabs.Panel>P2</Tabs.Panel>
                    <Tabs.Panel>P3</Tabs.Panel>
                </Tabs.Panels>
            </Tabs.Root>
        );

        const tabs = screen.getAllByRole("tab");
        tabs[0].focus();
        expect(tabs[0]).toHaveFocus();

        await user.keyboard("{ArrowRight}");
        await waitFor(() => {
            const nextTabs = screen.getAllByRole("tab");
            expect(nextTabs[1]).toHaveFocus();
            expect(nextTabs[1]).toHaveAttribute("aria-selected", "true");
            expect(nextTabs[1]).toHaveAttribute("tabIndex", "0");
            expect(nextTabs[0]).toHaveAttribute("tabIndex", "-1");
        });

        await user.keyboard("{ArrowLeft}");
        await waitFor(() => {
            const nextTabs = screen.getAllByRole("tab");
            expect(nextTabs[0]).toHaveFocus();
            expect(nextTabs[0]).toHaveAttribute("aria-selected", "true");
        });
    });

    it("supports vertical orientation arrow keys", async () => {
        const user = userEvent.setup();

        render(
            <Tabs.Root orientation="vertical">
                <Tabs.List>
                    <Tabs.Tab>A</Tabs.Tab>
                    <Tabs.Tab>B</Tabs.Tab>
                </Tabs.List>
                <Tabs.Panels>
                    <Tabs.Panel>PA</Tabs.Panel>
                    <Tabs.Panel>PB</Tabs.Panel>
                </Tabs.Panels>
            </Tabs.Root>
        );

        const tablist = screen.getByRole("tablist");
        expect(tablist).toHaveAttribute("aria-orientation", "vertical");

        const tabs = screen.getAllByRole("tab");
        tabs[0].focus();
        await user.keyboard("{ArrowDown}");

        await waitFor(() => {
            const nextTabs = screen.getAllByRole("tab");
            expect(nextTabs[1]).toHaveFocus();
            expect(nextTabs[1]).toHaveAttribute("aria-selected", "true");
        });
    });

    it("hides inactive panels from interaction", async () => {
        const user = userEvent.setup();

        render(
            <Tabs.Root>
                <Tabs.List>
                    <Tabs.Tab>First</Tabs.Tab>
                    <Tabs.Tab>Second</Tabs.Tab>
                </Tabs.List>
                <Tabs.Panels>
                    <Tabs.Panel>
                        <button type="button">In first</button>
                    </Tabs.Panel>
                    <Tabs.Panel>
                        <button type="button">In second</button>
                    </Tabs.Panel>
                </Tabs.Panels>
            </Tabs.Root>
        );

        expect(screen.getByRole("button", { name: "In first" })).toBeVisible();
        expect(screen.queryByRole("button", { name: "In second" })).not.toBeInTheDocument();

        await user.click(screen.getByRole("tab", { name: "Second" }));

        await waitFor(() => {
            expect(screen.getByRole("button", { name: "In second" })).toBeVisible();
        });
        expect(screen.queryByRole("button", { name: "In first" })).not.toBeInTheDocument();
    });

    it("supports controlled value and onValueChange", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();

        function Fixture() {
            const [value, setValue] = useState<string | null>("0");

            return (
                <Tabs.Root
                    onValueChange={(next, details) => {
                        onValueChange(next, details);
                        setValue(next);
                    }}
                    value={value}
                >
                    <Tabs.List>
                        <Tabs.Tab>Alpha</Tabs.Tab>
                        <Tabs.Tab>Beta</Tabs.Tab>
                    </Tabs.List>
                    <Tabs.Panels>
                        <Tabs.Panel>A</Tabs.Panel>
                        <Tabs.Panel>B</Tabs.Panel>
                    </Tabs.Panels>
                </Tabs.Root>
            );
        }

        render(<Fixture />);

        await user.click(screen.getByRole("tab", { name: "Beta" }));
        expect(onValueChange).toHaveBeenCalledWith("1", expect.anything());
        expect(screen.getByRole("tab", { name: "Beta" })).toHaveAttribute("aria-selected", "true");
    });

    it("keeps selection manual until activation when activation='manual'", async () => {
        const user = userEvent.setup();

        render(
            <Tabs.Root activation="manual">
                <Tabs.List>
                    <Tabs.Tab>Manual 1</Tabs.Tab>
                    <Tabs.Tab>Manual 2</Tabs.Tab>
                </Tabs.List>
                <Tabs.Panels>
                    <Tabs.Panel>M1</Tabs.Panel>
                    <Tabs.Panel>M2</Tabs.Panel>
                </Tabs.Panels>
            </Tabs.Root>
        );

        const tabs = screen.getAllByRole("tab");
        tabs[0].focus();
        await user.keyboard("{ArrowRight}");

        await waitFor(() => {
            expect(tabs[1]).toHaveFocus();
        });
        expect(tabs[0]).toHaveAttribute("aria-selected", "true");
        expect(tabs[1]).toHaveAttribute("aria-selected", "false");

        await user.keyboard("{Enter}");
        await waitFor(() => {
            expect(tabs[1]).toHaveAttribute("aria-selected", "true");
        });
    });

    it("skips disabled tabs", async () => {
        const user = userEvent.setup();

        render(
            <Tabs.Root>
                <Tabs.List>
                    <Tabs.Tab>Enabled</Tabs.Tab>
                    <Tabs.Tab disabled>Disabled</Tabs.Tab>
                    <Tabs.Tab>Also enabled</Tabs.Tab>
                </Tabs.List>
                <Tabs.Panels>
                    <Tabs.Panel>1</Tabs.Panel>
                    <Tabs.Panel>2</Tabs.Panel>
                    <Tabs.Panel>3</Tabs.Panel>
                </Tabs.Panels>
            </Tabs.Root>
        );

        const tabs = screen.getAllByRole("tab");
        expect(tabs[1]).toHaveAttribute("aria-disabled", "true");

        tabs[0].focus();
        await user.keyboard("{ArrowRight}");

        await waitFor(() => {
            const nextTabs = screen.getAllByRole("tab");
            expect(nextTabs[1]).toHaveFocus();
            expect(nextTabs[0]).toHaveAttribute("aria-selected", "true");
            expect(nextTabs[1]).toHaveAttribute("aria-selected", "false");
        });

        await user.keyboard("{Enter}");
        expect(screen.getAllByRole("tab")[0]).toHaveAttribute("aria-selected", "true");

        await user.keyboard("{ArrowRight}");
        await waitFor(() => {
            const nextTabs = screen.getAllByRole("tab");
            expect(nextTabs[2]).toHaveFocus();
            expect(nextTabs[2]).toHaveAttribute("aria-selected", "true");
        });
    });

    it("auto-selects the first enabled tab when defaultValue is omitted", () => {
        render(
            <Tabs.Root>
                <Tabs.List>
                    <Tabs.Tab disabled>Disabled First</Tabs.Tab>
                    <Tabs.Tab>Enabled Second</Tabs.Tab>
                </Tabs.List>
                <Tabs.Panels>
                    <Tabs.Panel>First panel</Tabs.Panel>
                    <Tabs.Panel>Second panel</Tabs.Panel>
                </Tabs.Panels>
            </Tabs.Root>
        );

        const tabs = screen.getAllByRole("tab");
        expect(tabs[0]).toHaveAttribute("aria-selected", "false");
        expect(tabs[1]).toHaveAttribute("aria-selected", "true");
        expect(screen.getByText("Second panel")).toBeInTheDocument();
    });

    it("supports TabIcon with mirror, state-function children, render, and controller", async () => {
        const user = userEvent.setup();
        const controller = Tabs.createTabsController();

        render(
            <Tabs.Root
                controller={controller}
                defaultValue="one"
                loop={false}
            >
                <Tabs.List aria-label="Views">
                    <Tabs.Tab
                        render={(props, state) => (
                            <button
                                {...props}
                                data-custom-tab={String(state.selected)}
                            />
                        )}
                        value="one"
                    >
                        {(state) => (
                            <>
                                <Tabs.TabIcon mirror>
                                    <span aria-hidden="true">→</span>
                                </Tabs.TabIcon>
                                {state.selected ? "One *" : "One"}
                            </>
                        )}
                    </Tabs.Tab>
                    <Tabs.Tab value="two">Two</Tabs.Tab>
                </Tabs.List>
                <Tabs.Panels>
                    <Tabs.Panel value="one">
                        {(state) => `Panel 1 selected=${String(state.selected)}`}
                    </Tabs.Panel>
                    <Tabs.Panel value="two">Panel 2</Tabs.Panel>
                </Tabs.Panels>
            </Tabs.Root>
        );

        const iconSlot = document.querySelector('[data-slot="tabs-tab-icon"]');
        expect(iconSlot).toHaveAttribute("data-mirror");
        expect(screen.getByRole("tab", { name: "One *" })).toHaveAttribute(
            "data-custom-tab",
            "true"
        );
        expect(screen.getByText("Panel 1 selected=true")).toBeInTheDocument();

        act(() => {
            controller.select("two");
        });

        await waitFor(() => {
            expect(screen.getByRole("tab", { name: "Two" })).toHaveAttribute(
                "aria-selected",
                "true"
            );
        });

        screen.getByRole("tab", { name: "Two" }).focus();
        await user.keyboard("{ArrowRight}");
        expect(screen.getByRole("tab", { name: "Two" })).toHaveFocus();
    });

    it("renders the folder variant and moves the active indicator between tabs", async () => {
        const user = userEvent.setup();

        render(
            <Tabs.Root
                defaultValue="first"
                variant="folder"
            >
                <Tabs.List aria-label="Folder tabs">
                    <Tabs.Tab value="first">First</Tabs.Tab>
                    <Tabs.Tab value="second">Second Tab</Tabs.Tab>
                </Tabs.List>
                <Tabs.Panels>
                    <Tabs.Panel value="first">First panel</Tabs.Panel>
                    <Tabs.Panel value="second">Second panel</Tabs.Panel>
                </Tabs.Panels>
            </Tabs.Root>
        );

        const firstTab = screen.getByRole("tab", { name: "First" });
        const secondTab = screen.getByRole("tab", { name: "Second Tab" });
        expect(firstTab.querySelector('[data-slot="tabs-indicator"]')).toBeInTheDocument();
        expect(secondTab.querySelector('[data-slot="tabs-indicator"]')).not.toBeInTheDocument();

        await user.click(secondTab);

        await waitFor(() => {
            expect(secondTab).toHaveAttribute("aria-selected", "true");
            expect(secondTab.querySelector('[data-slot="tabs-indicator"]')).toBeInTheDocument();
            expect(firstTab.querySelector('[data-slot="tabs-indicator"]')).not.toBeInTheDocument();
        });
    });
});
