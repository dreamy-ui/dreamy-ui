"use client";

import type { ComponentProps } from "react";
import * as Menu from "../menu";

export type {
    MenuActionDetails as ContextMenuActionDetails,
    MenuApi as ContextMenuApi,
    MenuButtonProps as ContextMenuButtonProps,
    MenuCheckboxItemProps as ContextMenuCheckboxItemProps,
    MenuCheckboxItemState as ContextMenuCheckboxItemState,
    MenuCheckedChangeDetails as ContextMenuCheckedChangeDetails,
    MenuCheckedChangeReason as ContextMenuCheckedChangeReason,
    MenuContentProps as ContextMenuContentProps,
    MenuContentState as ContextMenuContentState,
    MenuController as ContextMenuController,
    MenuData as ContextMenuData,
    MenuDataItem as ContextMenuDataItem,
    MenuDismissReason as ContextMenuDismissReason,
    MenuFinalFocus as ContextMenuFinalFocus,
    MenuItemIconComponentProps as ContextMenuItemIconComponentProps,
    MenuItemIconProps as ContextMenuItemIconProps,
    MenuItemIconState as ContextMenuItemIconState,
    MenuItemIndicatorProps as ContextMenuItemIndicatorProps,
    MenuItemIndicatorState as ContextMenuItemIndicatorState,
    MenuItemProps as ContextMenuItemProps,
    MenuItemState as ContextMenuItemState,
    MenuOpenChangeReason as ContextMenuOpenChangeReason,
    MenuOpenOptions as ContextMenuOpenOptions,
    MenuOptions as ContextMenuOptions,
    MenuPayloadChangeReason as ContextMenuPayloadChangeReason,
    MenuPrimitive as ContextMenuPrimitive,
    MenuRadioGroupProps as ContextMenuRadioGroupProps,
    MenuRadioGroupState as ContextMenuRadioGroupState,
    MenuRadioItemProps as ContextMenuRadioItemProps,
    MenuRadioItemState as ContextMenuRadioItemState,
    MenuShortcutProps as ContextMenuShortcutProps,
    MenuSubProps as ContextMenuSubProps,
    MenuSubTriggerComponentProps as ContextMenuSubTriggerComponentProps,
    MenuSubTriggerProps as ContextMenuSubTriggerProps,
    MenuTriggerItemProps as ContextMenuTriggerItemProps,
    MenuTriggerState as ContextMenuTriggerState,
    MenuValueChangeDetails as ContextMenuValueChangeDetails,
    MenuValueChangeReason as ContextMenuValueChangeReason
} from "../menu";

export type ContextMenuProps = Menu.MenuProps;
export type ContextMenuTriggerProps = ComponentProps<typeof Menu.ContextTrigger>;

/**
 * ContextMenu component — accessible context menu built on `Menu` and UI SDK's `MenuContextTrigger`.
 * Opens at the pointer on right-click or long press, or at the trigger when focused and `Shift+F10` / the context-menu key is pressed.
 *
 * @see Docs https://dreamy-ui.com/docs/components/context-menu
 */
export function Root(props: ContextMenuProps): React.JSX.Element {
    const { positioning, ...rest } = props;

    return (
        <Menu.Root
            {...rest}
            positioning={{ placement: "bottom-start", gutter: 0, ...positioning }}
        />
    );
}

/**
 * ContextMenu Trigger — interactive region that opens the menu on right-click, long press, or `Shift+F10`.
 * Pass `tabIndex={0}` when keyboard users should be able to focus the region directly.
 */
export function Trigger(props: ContextMenuTriggerProps): React.JSX.Element {
    const { onKeyDown, disabled, ...rest } = props;

    return (
        <Menu.ContextTrigger
            {...rest}
            disabled={disabled}
            onKeyDown={(event) => {
                onKeyDown?.(event);
                if (event.defaultPrevented || disabled) return;
                if (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10")) {
                    event.preventDefault();
                    event.currentTarget.dispatchEvent(
                        new MouseEvent("contextmenu", {
                            bubbles: true,
                            cancelable: true
                        })
                    );
                }
            }}
        />
    );
}

/**
 * ContextMenu Content — floating panel containing context menu items.
 */
export function Content<Payload = unknown>(
    props: Menu.MenuContentProps<Payload>
): React.JSX.Element | null {
    return <Menu.Content<Payload> {...props} />;
}

export const Item = Menu.Item;
export const Items = Menu.Items;
export const CheckboxItem = Menu.CheckboxItem;
export const RadioGroup = Menu.RadioGroup;
export const RadioItem = Menu.RadioItem;
export const ItemIndicator = Menu.ItemIndicator;
export const ItemIcon = Menu.ItemIcon;
export const Shortcut = Menu.Shortcut;
export const Group = Menu.Group;
export const GroupLabel = Menu.GroupLabel;
export const Separator = Menu.Separator;
export const Sub = Menu.Sub;
export const SubTrigger = Menu.SubTrigger;
export const SubContent = Menu.SubContent;
export const TriggerItem = Menu.TriggerItem;
export const createContextMenuController = Menu.createMenuController;
