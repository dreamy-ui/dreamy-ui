import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { render } from "../test/render";

vi.mock("styled-system/recipes", async (importOriginal) => {
    const actual = await importOriginal<Record<string, unknown>>();
    const { createSlotRecipe } = await import("styled-system/recipes/runtime");
    return {
        ...actual,
        jsonTreeView: createSlotRecipe({
            name: "json-tree-view",
            slots: [
                "root",
                "tree",
                "item",
                "row",
                "indicator",
                "spacer",
                "group",
                "key",
                "punctuation",
                "value",
                "preview",
                "typeTag",
                "copyButton",
                "empty"
            ],
            defaultVariants: {
                variant: "surface",
                size: "md",
                showLines: true
            },
            variantMap: {
                variant: ["surface", "subtle", "plain"],
                size: ["sm", "md", "lg"],
                showLines: ["true", "false"]
            }
        })
    };
});

import * as JsonTreeView from "./index";

const sampleData = {
    name: "Dreamy UI",
    version: 3,
    active: true,
    deprecated: null,
    tags: ["react", "panda", "accessible"],
    author: {
        handle: "dreamy",
        verified: true
    }
};

describe("JsonTreeView", () => {
    it("renders root with preview counts according to defaultExpandedDepth", async () => {
        const user = userEvent.setup();
        render(
            <JsonTreeView.Root
                aria-label="Config JSON"
                data={sampleData}
                defaultExpandedDepth={1}
            />
        );

        const tree = screen.getByRole("tree", { name: "Config JSON" });
        expect(tree).toBeInTheDocument();

        // Root is expanded at depth 0, showing immediate children (collapsed)
        expect(screen.getByText("name")).toBeInTheDocument();
        expect(screen.getByText("Dreamy UI")).toBeInTheDocument();
        expect(screen.getByText("3")).toBeInTheDocument();
        expect(screen.getByText("true")).toBeInTheDocument();
        expect(screen.getByText("null")).toBeInTheDocument();

        // Collapsed branch preview counts
        expect(screen.getByText("[ 3 items ]")).toBeInTheDocument();
        expect(screen.getByText("{ 2 keys }")).toBeInTheDocument();
        expect(screen.queryByText("panda")).not.toBeInTheDocument();

        // Expanding tags reveals array entries
        await user.click(screen.getByRole("treeitem", { name: /tags/ }));
        expect(screen.getByText("react")).toBeInTheDocument();
        expect(screen.getByText("panda")).toBeInTheDocument();
    });

    it("supports showRoot={false} and quotesOnKeys", () => {
        render(
            <JsonTreeView.Root
                aria-label="Flat JSON"
                data={{ foo: "bar", nested: { a: 1 } }}
                defaultExpandedDepth={0}
                quotesOnKeys
                showRoot={false}
            />
        );

        expect(screen.queryByText("root")).not.toBeInTheDocument();
        expect(screen.getByText('"foo"')).toBeInTheDocument();
        expect(screen.getByText('"nested"')).toBeInTheDocument();
        expect(screen.getByText("{ 1 key }")).toBeInTheDocument();
    });

    it("supports keyboard navigation and branch toggling", async () => {
        const user = userEvent.setup();
        render(
            <JsonTreeView.Root
                aria-label="Keyboard JSON"
                data={{ a: { inner: "found" }, b: 42 }}
                defaultExpandedDepth={1}
            />
        );

        await user.tab();
        const rootItem = screen.getByRole("treeitem", { name: /root/ });
        expect(rootItem).toHaveFocus();

        await user.keyboard("{ArrowDown}");
        const aItem = screen.getByRole("treeitem", { name: /a/ });
        expect(aItem).toHaveFocus();
        expect(aItem).toHaveAttribute("aria-expanded", "false");

        await user.keyboard("{ArrowRight}");
        expect(aItem).toHaveAttribute("aria-expanded", "true");
        expect(screen.getByText("found")).toBeInTheDocument();

        await user.keyboard("{ArrowLeft}");
        expect(aItem).toHaveAttribute("aria-expanded", "false");
    });

    it("supports controlled expanded state and onExpandedChange", async () => {
        const user = userEvent.setup();
        const onExpandedChange = vi.fn();

        function Controlled() {
            const [expanded, setExpanded] = useState<string[]>(["$"]);
            return (
                <JsonTreeView.Root
                    aria-label="Controlled JSON"
                    data={{ user: { role: "admin" } }}
                    expanded={expanded}
                    onExpandedChange={(next, details) => {
                        onExpandedChange(next, details);
                        setExpanded(next);
                    }}
                />
            );
        }

        render(<Controlled />);
        expect(screen.queryByText("admin")).not.toBeInTheDocument();

        await user.click(screen.getByRole("treeitem", { name: /user/ }));
        expect(onExpandedChange).toHaveBeenCalledWith(
            expect.arrayContaining(["$", "$.user"]),
            expect.anything()
        );
        expect(screen.getByText("admin")).toBeInTheDocument();
    });

    it("handles null, undefined, Date, RegExp, Map, Set, BigInt, and circular references safely", () => {
        const circular: Record<string, unknown> = { label: "node" };
        circular.self = circular;

        const map = new Map<string, unknown>([["env", "prod"]]);
        const set = new Set<string>(["alpha", "beta"]);
        const date = new Date("2026-05-01T12:00:00.000Z");

        const payload = {
            missing: undefined,
            empty: null,
            big: BigInt("9007199254740993"),
            createdAt: date,
            pattern: /dreamy-\d+/i,
            meta: map,
            flags: set,
            circular
        };

        render(
            <JsonTreeView.Root
                aria-label="Rich types JSON"
                data={payload}
                defaultExpandedDepth={3}
                showTypes
            />
        );

        expect(screen.getByText("undefined")).toBeInTheDocument();
        expect(screen.getByText("null")).toBeInTheDocument();
        expect(screen.getByText("9007199254740993n")).toBeInTheDocument();
        expect(screen.getByText("2026-05-01T12:00:00.000Z")).toBeInTheDocument();
        expect(screen.getByText("/dreamy-\\d+/i")).toBeInTheDocument();
        expect(screen.getByText("prod")).toBeInTheDocument();
        expect(screen.getByText("alpha")).toBeInTheDocument();
        expect(screen.getByText("[Circular]")).toBeInTheDocument();

        // Type badges
        expect(screen.getByText("Date")).toBeInTheDocument();
        expect(screen.getByText("RegExp")).toBeInTheDocument();
        expect(screen.getByText("BigInt")).toBeInTheDocument();
        expect(screen.getByText("Map")).toBeInTheDocument();
        expect(screen.getByText("Set")).toBeInTheDocument();
    });

    it("truncates long strings visually while copying the full value", async () => {
        const user = userEvent.setup();
        const onCopy = vi.fn();
        const longText = "a".repeat(50);

        render(
            <JsonTreeView.Root
                aria-label="Copy JSON"
                data={{ token: longText }}
                defaultExpandedDepth={2}
                maxStringLength={10}
                onCopy={onCopy}
                showCopy
            />
        );

        expect(screen.getByText(`${"a".repeat(10)}…`)).toBeInTheDocument();

        const copyBtn = screen.getByRole("button", { name: "Copy value for token" });
        await user.click(copyBtn);

        expect(onCopy).toHaveBeenCalledWith({
            path: "$.token",
            value: longText,
            text: longText
        });
    });

    it("supports copyTarget='path' and disables copy buttons when showCopy={false}", async () => {
        const user = userEvent.setup();
        const onCopy = vi.fn();

        const { rerender } = render(
            <JsonTreeView.Root
                aria-label="Path copy JSON"
                copyTarget="path"
                data={{ user: { email: "ada@example.com" } }}
                defaultExpandedDepth={3}
                onCopy={onCopy}
                showCopy
            />
        );

        const copyPathBtn = screen.getByRole("button", { name: "Copy path $.user.email" });
        await user.click(copyPathBtn);
        expect(onCopy).toHaveBeenCalledWith(
            expect.objectContaining({
                path: "$.user.email",
                text: "$.user.email"
            })
        );

        rerender(
            <JsonTreeView.Root
                aria-label="Path copy JSON"
                data={{ user: { email: "ada@example.com" } }}
                defaultExpandedDepth={3}
                showCopy={false}
            />
        );

        const tree = screen.getByRole("tree", { name: "Path copy JSON" });
        expect(within(tree).queryAllByRole("button")).toHaveLength(0);
    });

    it("renders empty state when root object is empty with showRoot={false}", () => {
        render(
            <JsonTreeView.Root
                data={{}}
                emptyText="No properties"
                showRoot={false}
            />
        );
        expect(screen.getByText("No properties")).toBeInTheDocument();
    });

    it("applies variant, size, showLines, and custom indent CSS variable", () => {
        render(
            <JsonTreeView.Root
                className="custom-json"
                data={{ a: 1 }}
                data-testid="json-root"
                indent={28}
                showLines={false}
                size="sm"
                variant="subtle"
            />
        );

        const root = screen.getByTestId("json-root");
        expect(root).toHaveClass("custom-json");
        expect(root.className).toContain("json-tree-view__root--variant_subtle");
        expect(root.className).toContain("json-tree-view__root--size_sm");
        expect(root.className).toContain("json-tree-view__root--showLines_false");
        expect(root).toHaveStyle({ "--json-tree-indent": "28px" });
    });

    it("formatValueForCopy handles shared DAG references without marking them circular", () => {
        const shared = { ok: true };
        const dag = { first: shared, second: shared };
        const result = JsonTreeView.formatValueForCopy(dag);
        expect(result).not.toContain("[Circular]");
        expect(JSON.parse(result)).toEqual({ first: { ok: true }, second: { ok: true } });
    });

    it("formatValueForCopy handles circular Map and Set references without overflowing", () => {
        const map = new Map<string, unknown>();
        map.set("self", map);
        expect(JSON.parse(JsonTreeView.formatValueForCopy(map))).toEqual({
            self: "[Circular]"
        });

        const set = new Set<unknown>();
        set.add(set);
        expect(JSON.parse(JsonTreeView.formatValueForCopy(set))).toEqual(["[Circular]"]);

        const root: Record<string, unknown> = { name: "ok" };
        root.m = new Map([["back", root]]);
        expect(JSON.parse(JsonTreeView.formatValueForCopy(root))).toEqual({
            name: "ok",
            m: { back: "[Circular]" }
        });

        const root2: Record<string, unknown> = { name: "ok" };
        root2.s = new Set([root2]);
        expect(JSON.parse(JsonTreeView.formatValueForCopy(root2))).toEqual({
            name: "ok",
            s: ["[Circular]"]
        });
    });

    it("keeps CopyButton keyboard-focusable and does not mark copied when clipboard rejects", async () => {
        const user = userEvent.setup();
        const onCopy = vi.fn();
        const writeSpy = vi
            .spyOn(navigator.clipboard, "writeText")
            .mockRejectedValueOnce(new Error("denied"));

        render(
            <JsonTreeView.Root
                aria-label="Clipboard error JSON"
                data={{ key: "val" }}
                defaultExpandedDepth={2}
                onCopy={onCopy}
            />
        );

        const copyBtn = screen.getByRole("button", { name: "Copy value for key" });
        expect(copyBtn).not.toHaveAttribute("tabindex", "-1");

        await user.click(copyBtn);
        expect(writeSpy).toHaveBeenCalledWith("val");
        expect(onCopy).not.toHaveBeenCalled();
        expect(copyBtn).not.toHaveAttribute("data-copied");

        writeSpy.mockRestore();
    });
});
