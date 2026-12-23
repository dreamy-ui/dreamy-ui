import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { render } from "../test/render";

vi.mock("styled-system/recipes", async (importOriginal) => {
    const actual = await importOriginal<Record<string, unknown>>();
    const { createSlotRecipe } = await import("styled-system/recipes/runtime");
    return {
        ...actual,
        tree: createSlotRecipe({
            name: "tree",
            slots: ["root", "item", "label", "indicator", "checkbox", "group"],
            defaultVariants: {
                variant: "subtle",
                size: "md",
                scheme: "primary",
                showLines: false
            },
            variantMap: {
                variant: ["subtle", "solid"],
                size: ["sm", "md", "lg"],
                showLines: ["true", "false"],
                scheme: ["primary", "secondary", "success", "warning", "error", "info", "none"]
            }
        })
    };
});

import * as Tree from "./index";

const fileItems: Tree.TreeItemData[] = [
    {
        value: "src",
        label: "src",
        children: [
            { value: "src/index.ts", label: "index.ts" },
            {
                value: "src/utils",
                label: "utils",
                children: [{ value: "src/utils/format.ts", label: "format.ts" }]
            }
        ]
    },
    { value: "package.json", label: "package.json" },
    { value: "README.md", label: "README.md" }
];

function RenderItems({
    items,
    checkable = false
}: {
    items: Tree.TreeItemData[];
    checkable?: boolean;
}) {
    return items.map((item) => (
        <Tree.Item
            disabled={item.disabled}
            key={item.value}
            value={item.value}
        >
            <Tree.ItemLabel>
                {item.children ? <Tree.ItemIndicator /> : null}
                {checkable ? <Tree.ItemCheckbox /> : null}
                <span>{item.label}</span>
            </Tree.ItemLabel>
            {item.children ? (
                <Tree.Group>
                    <RenderItems
                        checkable={checkable}
                        items={item.children}
                    />
                </Tree.Group>
            ) : null}
        </Tree.Item>
    ));
}

describe("Tree", () => {
    it("renders accessible tree hierarchy and collapses branches by default", () => {
        render(
            <Tree.Root
                aria-label="Project files"
                items={fileItems}
            >
                <RenderItems items={fileItems} />
            </Tree.Root>
        );

        const tree = screen.getByRole("tree", { name: "Project files" });
        const topItems = within(tree).getAllByRole("treeitem");
        expect(topItems).toHaveLength(3);
        expect(topItems[0]).toHaveAttribute("aria-expanded", "false");
        expect(topItems[0]).toHaveAttribute("aria-level", "1");
        expect(screen.queryByText("index.ts")).not.toBeInTheDocument();
    });

    it("expands and collapses branches on click and updates selection", async () => {
        const user = userEvent.setup();
        render(
            <Tree.Root
                aria-label="Project files"
                items={fileItems}
            >
                <RenderItems items={fileItems} />
            </Tree.Root>
        );

        const srcLabel = screen.getByText("src");
        await user.click(srcLabel);

        expect(screen.getByText("index.ts")).toBeInTheDocument();
        const srcItem = screen.getByRole("treeitem", { name: /src/ });
        expect(srcItem).toHaveAttribute("aria-expanded", "true");

        const indexItem = screen.getByRole("treeitem", { name: "index.ts" });
        expect(indexItem).toHaveAttribute("aria-level", "2");
        await user.click(screen.getByText("index.ts"));
        expect(indexItem).toHaveAttribute("aria-selected", "true");

        await user.click(srcLabel);
        expect(srcItem).toHaveAttribute("aria-expanded", "false");
    });

    it("supports keyboard navigation with Arrow, Home, and End keys", async () => {
        const user = userEvent.setup();
        render(
            <Tree.Root
                aria-label="Project files"
                defaultExpanded={["src"]}
                items={fileItems}
            >
                <RenderItems items={fileItems} />
            </Tree.Root>
        );

        await user.tab();
        const srcItem = screen.getByRole("treeitem", { name: /src/ });
        expect(srcItem).toHaveFocus();

        await user.keyboard("{ArrowDown}");
        expect(screen.getByRole("treeitem", { name: "index.ts" })).toHaveFocus();

        await user.keyboard("{ArrowLeft}");
        expect(srcItem).toHaveFocus();

        await user.keyboard("{ArrowLeft}");
        expect(srcItem).toHaveAttribute("aria-expanded", "false");

        await user.keyboard("{ArrowRight}");
        expect(srcItem).toHaveAttribute("aria-expanded", "true");

        await user.keyboard("{End}");
        expect(screen.getByRole("treeitem", { name: "README.md" })).toHaveFocus();

        await user.keyboard("{Home}");
        expect(srcItem).toHaveFocus();
    });

    it("supports controlled expanded state and onExpandedChange", async () => {
        const user = userEvent.setup();
        const onExpandedChange = vi.fn();

        function ControlledTree() {
            const [expanded, setExpanded] = useState<string[]>([]);
            return (
                <Tree.Root
                    aria-label="Controlled files"
                    expanded={expanded}
                    items={fileItems}
                    onExpandedChange={(next, details) => {
                        onExpandedChange(next, details);
                        setExpanded(next);
                    }}
                >
                    <RenderItems items={fileItems} />
                </Tree.Root>
            );
        }

        render(<ControlledTree />);
        expect(screen.queryByText("index.ts")).not.toBeInTheDocument();

        await user.click(screen.getByText("src"));
        expect(onExpandedChange).toHaveBeenCalledWith(
            ["src"],
            expect.objectContaining({ reason: expect.any(String) })
        );
        expect(screen.getByText("index.ts")).toBeInTheDocument();
    });

    it("supports multiple selection mode", async () => {
        const user = userEvent.setup();
        const onValueChange = vi.fn();
        render(
            <Tree.Root
                aria-label="Multi files"
                defaultExpanded={["src"]}
                items={fileItems}
                mode="multiple"
                onValueChange={onValueChange}
            >
                <RenderItems items={fileItems} />
            </Tree.Root>
        );

        await user.click(screen.getByText("package.json"));
        await user.keyboard("{Control>}");
        await user.click(screen.getByText("README.md"));
        await user.keyboard("{/Control}");

        expect(onValueChange).toHaveBeenLastCalledWith(
            expect.arrayContaining(["package.json", "README.md"]),
            expect.anything()
        );
    });

    it("supports tri-state checkboxes", async () => {
        const user = userEvent.setup();
        const onCheckedChange = vi.fn();
        render(
            <Tree.Root
                aria-label="Checklist"
                checkable
                defaultChecked={["src/index.ts"]}
                defaultExpanded={["src"]}
                items={fileItems}
                mode="none"
                onCheckedChange={onCheckedChange}
            >
                <RenderItems
                    checkable
                    items={fileItems}
                />
            </Tree.Root>
        );

        const srcItem = screen.getByRole("treeitem", { name: /src/ });
        expect(srcItem).toHaveAttribute("aria-checked", "mixed");

        const indexItem = screen.getByRole("treeitem", { name: "index.ts" });
        expect(indexItem).toHaveAttribute("aria-checked", "true");

        const readmeItem = screen.getByRole("treeitem", { name: "README.md" });
        readmeItem.focus();
        await user.keyboard(" ");
        expect(readmeItem).toHaveAttribute("aria-checked", "true");
        expect(onCheckedChange).toHaveBeenCalledWith(
            expect.arrayContaining(["src/index.ts", "README.md"]),
            expect.anything()
        );
    });

    it("supports imperative expandAll, collapseAll, and reveal via controller", async () => {
        const controller = Tree.createTreeController();
        render(
            <Tree.Root
                aria-label="Controlled tree"
                controller={controller}
                items={fileItems}
            >
                <RenderItems items={fileItems} />
            </Tree.Root>
        );

        act(() => {
            controller.expandAll();
        });
        expect(screen.getByText("format.ts")).toBeInTheDocument();

        act(() => {
            controller.collapseAll();
        });
        expect(screen.queryByText("format.ts")).not.toBeInTheDocument();

        act(() => {
            controller.reveal("src/utils/format.ts");
        });
        expect(screen.getByText("format.ts")).toBeInTheDocument();
        await waitFor(() => {
            expect(screen.getByRole("treeitem", { name: "format.ts" })).toHaveFocus();
        });
    });

    it("applies variant, size, scheme, and showLines recipe classes", () => {
        render(
            <Tree.Root
                aria-label="Styled tree"
                className="custom-tree"
                data-testid="tree-root"
                items={fileItems}
                scheme="secondary"
                showLines
                size="sm"
                variant="solid"
            >
                <RenderItems items={fileItems} />
            </Tree.Root>
        );

        const root = screen.getByTestId("tree-root");
        expect(root).toHaveClass("custom-tree");
        expect(root.className).toContain("tree__root--variant_solid");
        expect(root.className).toContain("tree__root--size_sm");
        expect(root.className).toContain("tree__root--scheme_secondary");
        expect(root.className).toContain("tree__root--showLines_true");
    });
});
