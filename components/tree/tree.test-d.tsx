import { assertType } from "vitest";
import type {
    TreeController,
    TreeGroupElementProps,
    TreeItemCheckboxProps,
    TreeItemData,
    TreeItemElementProps,
    TreeItemIndicatorProps,
    TreeItemLabelProps,
    TreeItemState,
    TreeMode,
    TreeRootProps,
    TreeState
} from "./index";

assertType<TreeItemData[] | undefined>({} as TreeRootProps["items"]);
assertType<TreeMode | undefined>({} as TreeRootProps["mode"]);
assertType<string[] | undefined>({} as TreeRootProps["expanded"]);
assertType<string[] | undefined>({} as TreeRootProps["defaultExpanded"]);
assertType<TreeController | undefined>({} as TreeRootProps["controller"]);
assertType<boolean | undefined>({} as TreeRootProps["checkable"]);

assertType<TreeRootProps<"single">>({
    "aria-label": "Files",
    mode: "single",
    value: "src/index.ts",
    defaultValue: null,
    variant: "solid",
    size: "sm",
    showLines: true,
    children: (state: TreeState) => state.mode
});

assertType<TreeRootProps<"multiple">>({
    "aria-label": "Files",
    mode: "multiple",
    value: ["a", "b"],
    defaultValue: ["a"],
    onValueChange: (next) => {
        assertType<string[]>(next);
    }
});

assertType<TreeItemElementProps>({
    value: "src",
    branch: true,
    disabled: false,
    children: (state: TreeItemState) => (state.expanded ? "open" : "closed")
});

assertType<TreeItemLabelProps>({ children: "Label" });
assertType<TreeItemIndicatorProps>({ children: null });
assertType<TreeItemCheckboxProps>({ children: null });
assertType<TreeGroupElementProps>({ keepMounted: true, children: null });

assertType<TreeRootProps<"single">>({
    mode: "single",
    // @ts-expect-error array value not valid in single mode
    value: ["a"]
});
