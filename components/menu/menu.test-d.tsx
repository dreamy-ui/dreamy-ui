import type { ChangeDetails } from "@ui-sdk/core";
import type { MenuOpenChangeReason } from "@ui-sdk/react/menu";
import { assertType } from "vitest";
import {
    type MenuButtonProps,
    type MenuContentProps,
    type MenuContentState,
    type MenuController,
    type MenuData,
    type MenuItemIconComponentProps,
    type MenuItemState,
    type MenuProps,
    type MenuShortcutProps,
    type MenuSubProps,
    type MenuTriggerItemProps,
    type MenuTriggerProps,
    createMenuController
} from "./index";

type ExpectTrue<T extends true> = T;

assertType<boolean | undefined>({} as MenuProps["open"]);
assertType<boolean | undefined>({} as MenuProps["defaultOpen"]);
assertType<((open: boolean, details: ChangeDetails<MenuOpenChangeReason>) => void) | undefined>(
    {} as MenuProps["onOpenChange"]
);
assertType<boolean | undefined>({} as MenuProps["closeOnSelect"]);
assertType<boolean | undefined>({} as MenuProps["reduceMotion"]);
assertType<MenuProps["positioning"]>({} as MenuProps["positioning"]);

assertType<boolean | undefined>({} as MenuButtonProps["disabled"]);
assertType<string | undefined>({} as MenuButtonProps["command"]);
assertType<string | undefined>({} as MenuButtonProps["value"]);
assertType<MenuTriggerItemProps["positioning"]>({} as MenuTriggerItemProps["positioning"]);
assertType<MenuTriggerItemProps["label"]>({} as MenuTriggerItemProps["label"]);

type _HasOpenProps = ExpectTrue<
    "open" extends keyof MenuProps
        ? "onOpenChange" extends keyof MenuProps
            ? "positioning" extends keyof MenuProps
                ? "onAction" extends keyof MenuProps
                    ? true
                    : false
                : false
            : false
        : false
>;

type KnownKeys<T> = keyof {
    [K in keyof T as string extends K ? never : number extends K ? never : K]: K;
};

type _NoLegacyProps = ExpectTrue<
    "closeOnClick" extends KnownKeys<MenuProps>
        ? false
        : "popoverProps" extends KnownKeys<MenuProps>
          ? false
          : "isDisabled" extends KnownKeys<MenuButtonProps>
            ? false
            : true
>;

type _HasPartProps = ExpectTrue<
    MenuContentProps extends object
        ? MenuButtonProps extends object
            ? MenuTriggerProps extends object
                ? MenuTriggerItemProps extends object
                    ? true
                    : false
                : false
            : false
        : false
>;

const _openProps: _HasOpenProps = true;
const _noLegacyProps: _NoLegacyProps = true;
const _partProps: _HasPartProps = true;

void (_openProps && _noLegacyProps && _partProps);

assertType<MenuProps>({
    open: true,
    defaultOpen: false,
    onOpenChange: () => {},
    onAction: () => {},
    closeOnSelect: true,
    reduceMotion: true,
    positioning: { placement: "bottom" }
});

assertType<MenuButtonProps>({
    children: "Item",
    value: "item",
    command: "{actionKey} k",
    disabled: false,
    onSelect: () => {}
});

type FilePayload = { name: string };
const _menuController = createMenuController<FilePayload>();
assertType<MenuController<FilePayload>>(_menuController);

const _menuData: MenuData = [
    { value: "open", label: "Open", shortcut: "mod+o" },
    { type: "separator" },
    "Rename"
];
void _menuData;

assertType<MenuContentProps<FilePayload>>({
    children: (state: MenuContentState<FilePayload>) => state.payload?.name
});

assertType<MenuButtonProps>({
    children: (state: MenuItemState) => (state.pending ? "Running" : "Run")
});

assertType<MenuTriggerProps>({
    controller: _menuController,
    payload: { name: "Roadmap.pdf" },
    children: (state) => (state.open ? "Open" : "Closed")
});

assertType<MenuSubProps>({
    loop: true,
    delay: 150,
    onOpenChangeComplete: () => {}
});

assertType<MenuTriggerItemProps>({
    label: "More",
    loop: true,
    onOpenChangeComplete: () => {},
    debug: false
});

assertType<MenuShortcutProps>({
    children: "⌘K"
});

assertType<MenuItemIconComponentProps>({
    mirror: true
});
