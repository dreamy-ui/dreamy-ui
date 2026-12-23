import { assertType } from "vitest";
import type {
    JsonNodeKind,
    JsonTreeController,
    JsonTreeCopyDetails,
    JsonTreeNode,
    JsonTreeViewRootProps
} from "./index";

assertType<unknown>({} as JsonTreeViewRootProps["data"]);
assertType<string | undefined>({} as JsonTreeViewRootProps["rootName"]);
assertType<boolean | undefined>({} as JsonTreeViewRootProps["showRoot"]);
assertType<number | undefined>({} as JsonTreeViewRootProps["defaultExpandedDepth"]);
assertType<string[] | undefined>({} as JsonTreeViewRootProps["expanded"]);
assertType<string[] | undefined>({} as JsonTreeViewRootProps["defaultExpanded"]);
assertType<"value" | "path" | undefined>({} as JsonTreeViewRootProps["copyTarget"]);
assertType<JsonTreeController | undefined>({} as JsonTreeViewRootProps["controller"]);

assertType<JsonTreeViewRootProps>({
    data: { ok: true, count: 3 },
    rootName: "payload",
    showRoot: true,
    defaultExpandedDepth: 2,
    quotesOnKeys: true,
    showTypes: true,
    showCopy: true,
    showLines: true,
    copyTarget: "path",
    maxStringLength: 80,
    indent: 20,
    variant: "subtle",
    size: "sm",
    onCopy: (details: JsonTreeCopyDetails) => {
        assertType<string>(details.path);
        assertType<string>(details.text);
    }
});

type _Kind = JsonNodeKind;
type _Node = JsonTreeNode;
void (undefined as unknown as _Kind | _Node);

assertType<JsonTreeViewRootProps>({
    data: {},
    // @ts-expect-error invalid copyTarget
    copyTarget: "json"
});

assertType<JsonTreeViewRootProps>({
    data: {},
    // @ts-expect-error invalid variant (bg.panel is never used)
    variant: "panel"
});
