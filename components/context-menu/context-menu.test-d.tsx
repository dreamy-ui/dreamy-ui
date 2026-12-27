import type { ChangeDetails } from "@ui-sdk/core";
import { assertType } from "vitest";
import {
    type ContextMenuContentProps,
    type ContextMenuContentState,
    type ContextMenuController,
    type ContextMenuData,
    type ContextMenuItemProps,
    type ContextMenuOpenChangeReason,
    type ContextMenuProps,
    type ContextMenuTriggerProps,
    createContextMenuController
} from "./index";

assertType<boolean | undefined>({} as ContextMenuProps["open"]);
assertType<boolean | undefined>({} as ContextMenuProps["defaultOpen"]);
assertType<
    ((open: boolean, details: ChangeDetails<ContextMenuOpenChangeReason>) => void) | undefined
>({} as ContextMenuProps["onOpenChange"]);
assertType<ContextMenuProps["variant"]>({} as "plain" | "stretched" | undefined);
assertType<ContextMenuProps["size"]>({} as "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | undefined);

type FilePayload = { name: string };
const _controller = createContextMenuController<FilePayload>();
assertType<ContextMenuController<FilePayload>>(_controller);

assertType<ContextMenuTriggerProps>({
    controller: _controller,
    payload: { name: "Notes.md" },
    disabled: false,
    tabIndex: 0
});

assertType<ContextMenuContentProps<FilePayload>>({
    children: (state: ContextMenuContentState<FilePayload>) => state.payload?.name
});

assertType<ContextMenuItemProps>({
    value: "rename",
    destructive: false,
    shortcut: "mod+r",
    children: "Rename"
});

const _data: ContextMenuData = [
    { value: "back", label: "Back" },
    { type: "separator" },
    "Reload"
];
void _data;
