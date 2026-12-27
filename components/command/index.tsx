"use client";

import type { StyleContextSlotProps } from "@dreamy-ui/react";
import {
    Command as UiSdkCommand,
    CommandEmpty as UiSdkCommandEmpty,
    CommandGroup as UiSdkCommandGroup,
    CommandGroupLabel as UiSdkCommandGroupLabel,
    CommandInput as UiSdkCommandInput,
    CommandItem as UiSdkCommandItem,
    CommandItemIcon as UiSdkCommandItemIcon,
    CommandItemText as UiSdkCommandItemText,
    CommandItems as UiSdkCommandItems,
    CommandList as UiSdkCommandList,
    CommandPage as UiSdkCommandPage,
    CommandSeparator as UiSdkCommandSeparator,
    CommandShortcut as UiSdkCommandShortcut,
    CommandStatus as UiSdkCommandStatus,
    type CommandActionDetails,
    type CommandApi,
    type CommandChangeOptions,
    type CommandController,
    type CommandData,
    type CommandDataGroup,
    type CommandDataItem,
    type CommandEmptyState,
    type CommandInputState,
    type CommandItemIconProps,
    type CommandItemIconState,
    type CommandItemProps,
    type CommandItemState,
    type CommandItemTextState,
    type CommandListState,
    type CommandOptions,
    type CommandPageProps,
    type CommandPagesChangeReason,
    type CommandPrimitive,
    type CommandQueryChangeReason,
    type CommandState,
    type CommandShortcutProps,
    type CommandShortcutState,
    type CommandStatusState,
    type CommandValueChangeDetails,
    type CommandValueChangeReason,
    type ListAnnouncement,
    type ListFilter,
    type ListSeparator,
    type MatchSegment,
    type SearchFilter,
    createCommandController
} from "@ui-sdk/react/command";
import type React from "react";
import type { CSSProperties, ReactNode } from "react";
import { LuSearch } from "react-icons/lu";
import { css, cx } from "styled-system/css";
import {
    type HTMLDreamyProps,
    createStyleContext,
    dreamy,
    splitCssProps
} from "styled-system/jsx";
import { type CommandVariantProps, command } from "styled-system/recipes";
import { Kbd } from "../kbd";
import * as Modal from "../modal";
import {
    CommandDialog,
    type CommandDialogProps,
    useIsInsideCommandDialog
} from "./command-dialog";

const { withContext, withRootProvider } = createStyleContext(command);

export { createCommandController, CommandDialog as Dialog };
export type {
    CommandActionDetails,
    CommandApi,
    CommandChangeOptions,
    CommandController,
    CommandData,
    CommandDataGroup,
    CommandDataItem,
    CommandDialogProps,
    CommandEmptyState,
    CommandInputState,
    CommandItemIconProps,
    CommandItemIconState,
    CommandItemProps,
    CommandItemState,
    CommandItemTextState,
    CommandListState,
    CommandOptions,
    CommandPageProps,
    CommandPagesChangeReason,
    CommandPrimitive,
    CommandQueryChangeReason,
    CommandState,
    CommandShortcutProps,
    CommandShortcutState,
    CommandStatusState,
    CommandValueChangeDetails,
    CommandValueChangeReason,
    ListAnnouncement,
    ListFilter,
    ListSeparator,
    MatchSegment,
    SearchFilter
};

type UiSdkCommandComponentProps = React.ComponentProps<typeof UiSdkCommand>;

export interface CommandProps
    extends Omit<UiSdkCommandComponentProps, "className" | "style">,
        CommandVariantProps,
        Omit<
            HTMLDreamyProps<"div">,
            keyof UiSdkCommandComponentProps | "children" | "className" | "style"
        >,
        StyleContextSlotProps {
    className?: UiSdkCommandComponentProps["className"];
    style?: UiSdkCommandComponentProps["style"];
}

const CommandRootInner = withContext(
    function CommandRootInner(props: Omit<CommandProps, keyof CommandVariantProps>) {
        const { className, style, children, "data-slot": _dataSlot, ...rest } = props;
        const [cssProps, domProps] = splitCssProps(rest);
        const resolvedClassName =
            typeof className === "function"
                ? (state: CommandState) => cx(className(state), css(cssProps))
                : cx(className as string | undefined, css(cssProps));

        return (
            <UiSdkCommand
                {...(domProps as unknown as UiSdkCommandComponentProps)}
                className={resolvedClassName}
                style={style as CSSProperties | undefined}
            >
                {children}
            </UiSdkCommand>
        );
    },
    "root",
    { forwardProps: ["items", "filter"] }
);

const CommandStyledProvider = withRootProvider(function CommandStyledProvider(
    props: Omit<CommandProps, keyof CommandVariantProps>
) {
    return <CommandRootInner {...props} />;
});

/**
 * Command Root — searchable list of actions powered by UI SDK `Command`.
 * Automatically switches to `variant="plain"` when rendered inside `Command.Dialog`.
 *
 * @see Docs https://dreamy-ui.com/docs/components/command
 */
export function Root(props: CommandProps) {
    const inDialog = useIsInsideCommandDialog();
    const { variant = inDialog ? "plain" : "inline", ...rest } = props;

    return (
        <CommandStyledProvider
            {...(rest as CommandProps)}
            variant={variant}
        />
    );
}

const InputWrapper = withContext(dreamy.div, "inputWrapper");
const InputIcon = withContext(dreamy.span, "inputIcon");
const StyledInput = withContext(function CommandInputSlot(
    props: Omit<React.ComponentProps<typeof UiSdkCommandInput>, "className" | "style"> &
        StyleContextSlotProps & {
            className?: React.ComponentProps<typeof UiSdkCommandInput>["className"];
            style?: React.ComponentProps<typeof UiSdkCommandInput>["style"];
        }
) {
    const { className, style, "data-slot": _dataSlot, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);
    const resolvedClassName =
        typeof className === "function"
            ? (state: CommandInputState) => cx(className(state), css(cssProps))
            : cx(className as string | undefined, css(cssProps));

    return (
        <UiSdkCommandInput
            {...(domProps as unknown as React.ComponentProps<typeof UiSdkCommandInput>)}
            className={resolvedClassName}
            style={style as CSSProperties | undefined}
        />
    );
}, "input");

type UiSdkCommandInputComponentProps = React.ComponentProps<typeof UiSdkCommandInput>;

export interface CommandInputProps
    extends Omit<UiSdkCommandInputComponentProps, "className" | "style">,
        Omit<
            HTMLDreamyProps<"input">,
            keyof UiSdkCommandInputComponentProps | "className" | "style" | "size"
        > {
    /**
     * Leading icon inside the search bar. Defaults to a search magnifier; pass `null` to hide.
     */
    icon?: ReactNode;
    /**
     * Optional trailing slot inside the search bar (e.g. a shortcut `<Kbd>` or clear button).
     */
    endElement?: ReactNode;
    /**
     * Optional className for the outer search header wrapper.
     */
    wrapperClassName?: string;
    className?: UiSdkCommandInputComponentProps["className"];
    style?: UiSdkCommandInputComponentProps["style"];
}

/**
 * Command Input — search field header with leading icon and optional trailing element.
 */
export function Input(props: CommandInputProps) {
    const {
        icon,
        endElement,
        wrapperClassName,
        "aria-label": ariaLabel,
        "aria-labelledby": ariaLabelledBy,
        ...rest
    } = props;

    return (
        <InputWrapper className={wrapperClassName}>
            {icon !== null ? (
                <InputIcon
                    aria-hidden="true"
                    data-part="command-input-icon"
                >
                    {icon ?? <LuSearch />}
                </InputIcon>
            ) : null}
            <StyledInput
                aria-label={ariaLabel ?? (ariaLabelledBy ? undefined : "Search commands")}
                aria-labelledby={ariaLabelledBy}
                {...rest}
            />
            {endElement}
        </InputWrapper>
    );
}

type UiSdkCommandListComponentProps = React.ComponentProps<typeof UiSdkCommandList>;

export interface CommandListProps
    extends Omit<UiSdkCommandListComponentProps, "className" | "style">,
        StyleContextSlotProps {
    className?: UiSdkCommandListComponentProps["className"];
    style?: UiSdkCommandListComponentProps["style"];
}

/**
 * Command List — scrollable listbox container for commands, groups, and pages.
 */
export const List = withContext(function CommandList(props: CommandListProps) {
    const { className, style, children, "data-slot": _dataSlot, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);
    const resolvedClassName =
        typeof className === "function"
            ? (state: CommandListState) => cx(className(state), css(cssProps))
            : cx(className as string | undefined, css(cssProps));

    return (
        <UiSdkCommandList
            {...(domProps as unknown as UiSdkCommandListComponentProps)}
            className={resolvedClassName}
            style={style as CSSProperties | undefined}
        >
            {children}
        </UiSdkCommandList>
    );
}, "list");

type UiSdkCommandEmptyComponentProps = React.ComponentProps<typeof UiSdkCommandEmpty>;

export interface CommandEmptyProps
    extends Omit<UiSdkCommandEmptyComponentProps, "className" | "style">,
        StyleContextSlotProps {
    className?: UiSdkCommandEmptyComponentProps["className"];
    style?: UiSdkCommandEmptyComponentProps["style"];
}

/**
 * Command Empty — shown and announced when no commands match the current query.
 */
export const Empty = withContext(function CommandEmpty(props: CommandEmptyProps) {
    const { className, style, children, "data-slot": _dataSlot, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);
    const resolvedClassName =
        typeof className === "function"
            ? (state: CommandEmptyState) => cx(className(state), css(cssProps))
            : cx(className as string | undefined, css(cssProps));

    return (
        <UiSdkCommandEmpty
            {...(domProps as unknown as UiSdkCommandEmptyComponentProps)}
            className={resolvedClassName}
            style={style as CSSProperties | undefined}
        >
            {children}
        </UiSdkCommandEmpty>
    );
}, "empty");

type UiSdkCommandStatusComponentProps = React.ComponentProps<typeof UiSdkCommandStatus>;

export interface CommandStatusProps
    extends Omit<UiSdkCommandStatusComponentProps, "className" | "style">,
        StyleContextSlotProps {
    className?: UiSdkCommandStatusComponentProps["className"];
    style?: UiSdkCommandStatusComponentProps["style"];
}

/**
 * Command Status — polite live region for async loading and result counts.
 */
export const Status = withContext(function CommandStatus(props: CommandStatusProps) {
    const { className, style, children, "data-slot": _dataSlot, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);
    const resolvedClassName =
        typeof className === "function"
            ? (state: CommandStatusState) => cx(className(state), css(cssProps))
            : cx(className as string | undefined, css(cssProps));

    return (
        <UiSdkCommandStatus
            {...(domProps as unknown as UiSdkCommandStatusComponentProps)}
            className={resolvedClassName}
            style={style as CSSProperties | undefined}
        >
            {children}
        </UiSdkCommandStatus>
    );
}, "status");

export interface CommandLoadingProps extends Omit<CommandStatusProps, "children"> {
    children?: ReactNode;
}

/**
 * Command Loading — convenience status bar that renders only while `status="loading"`.
 */
export function Loading(props: CommandLoadingProps) {
    const { children = "Searching…", ...rest } = props;

    return (
        <Status {...rest}>
            {(state) => (state.loading ? children : null)}
        </Status>
    );
}

/**
 * Command Page — declares a nested page opened by an item's `page` prop.
 */
export const Page = UiSdkCommandPage;

type UiSdkCommandGroupComponentProps = React.ComponentProps<typeof UiSdkCommandGroup>;

export interface CommandGroupProps
    extends Omit<UiSdkCommandGroupComponentProps, "className" | "style">,
        StyleContextSlotProps {
    className?: UiSdkCommandGroupComponentProps["className"];
    style?: UiSdkCommandGroupComponentProps["style"];
}

/**
 * Command Group — groups related commands and hides automatically when filtered empty.
 */
export const Group = withContext(function CommandGroup(props: CommandGroupProps) {
    const { className, style, children, "data-slot": _dataSlot, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkCommandGroup
            {...(domProps as unknown as UiSdkCommandGroupComponentProps)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        >
            {children}
        </UiSdkCommandGroup>
    );
}, "group");

type UiSdkCommandGroupLabelComponentProps = React.ComponentProps<typeof UiSdkCommandGroupLabel>;

export interface CommandGroupLabelProps
    extends Omit<UiSdkCommandGroupLabelComponentProps, "className" | "style">,
        StyleContextSlotProps {
    className?: UiSdkCommandGroupLabelComponentProps["className"];
    style?: UiSdkCommandGroupLabelComponentProps["style"];
}

/**
 * Command GroupLabel — heading that labels its surrounding `Command.Group`.
 */
export const GroupLabel = withContext(function CommandGroupLabel(props: CommandGroupLabelProps) {
    const { className, style, children, "data-slot": _dataSlot, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkCommandGroupLabel
            {...(domProps as unknown as UiSdkCommandGroupLabelComponentProps)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        >
            {children}
        </UiSdkCommandGroupLabel>
    );
}, "groupLabel");

/**
 * Alias for `Command.GroupLabel`.
 */
export const GroupHeading = GroupLabel;

type UiSdkCommandItemComponentProps = React.ComponentProps<typeof UiSdkCommandItem>;

export interface CommandItemComponentProps
    extends Omit<UiSdkCommandItemComponentProps, "className" | "style">,
        StyleContextSlotProps {
    className?: UiSdkCommandItemComponentProps["className"];
    style?: UiSdkCommandItemComponentProps["style"];
}

/**
 * Command Item — interactive action row supporting highlight, disabled, pending, and shortcut states.
 */
export const Item = withContext(function CommandItem(props: CommandItemComponentProps) {
    const { className, style, children, "data-slot": _dataSlot, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);
    const resolvedClassName =
        typeof className === "function"
            ? (state: CommandItemState) => cx(className(state), css(cssProps))
            : cx(className as string | undefined, css(cssProps));

    return (
        <UiSdkCommandItem
            {...(domProps as unknown as UiSdkCommandItemComponentProps)}
            className={resolvedClassName}
            style={style as CSSProperties | undefined}
        >
            {children}
        </UiSdkCommandItem>
    );
}, "item");

type UiSdkCommandItemIconComponentProps = React.ComponentProps<typeof UiSdkCommandItemIcon>;

export interface CommandItemIconComponentProps
    extends Omit<UiSdkCommandItemIconComponentProps, "className" | "style">,
        StyleContextSlotProps {
    className?: UiSdkCommandItemIconComponentProps["className"];
    style?: UiSdkCommandItemIconComponentProps["style"];
}

/**
 * Command ItemIcon — leading icon inside a `Command.Item`. Skipped by filtering and screen readers.
 */
export const ItemIcon = withContext(function CommandItemIcon(
    props: CommandItemIconComponentProps
) {
    const { className, style, children, "data-slot": _dataSlot, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkCommandItemIcon
            {...(domProps as unknown as UiSdkCommandItemIconComponentProps)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        >
            {children}
        </UiSdkCommandItemIcon>
    );
}, "itemIcon");

type UiSdkCommandItemTextComponentProps = React.ComponentProps<typeof UiSdkCommandItemText>;

export interface CommandItemTextProps
    extends Omit<UiSdkCommandItemTextComponentProps, "className" | "style">,
        StyleContextSlotProps {
    className?: UiSdkCommandItemTextComponentProps["className"];
    style?: UiSdkCommandItemTextComponentProps["style"];
}

/**
 * Command ItemText — displays the command label with fuzzy matched segments marked.
 */
export const ItemText = withContext(function CommandItemText(props: CommandItemTextProps) {
    const { className, style, children, "data-slot": _dataSlot, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkCommandItemText
            {...(domProps as unknown as UiSdkCommandItemTextComponentProps)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        >
            {children}
        </UiSdkCommandItemText>
    );
}, "itemText");

type UiSdkCommandShortcutComponentProps = React.ComponentProps<typeof UiSdkCommandShortcut>;

export interface CommandShortcutComponentProps
    extends Omit<UiSdkCommandShortcutComponentProps, "className" | "style">,
        StyleContextSlotProps {
    className?: UiSdkCommandShortcutComponentProps["className"];
    style?: UiSdkCommandShortcutComponentProps["style"];
}

/**
 * Command Shortcut — displays the item's formatted keyboard shortcut using Dreamy `Kbd`.
 */
export const Shortcut = withContext(function CommandShortcut(
    props: CommandShortcutComponentProps
) {
    const { className, style, children, render, "data-slot": _dataSlot, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);
    const resolvedClassName =
        typeof className === "function"
            ? (state: CommandShortcutState) => cx(className(state), css(cssProps))
            : cx(className as string | undefined, css(cssProps));

    return (
        <UiSdkCommandShortcut
            {...(domProps as unknown as UiSdkCommandShortcutComponentProps)}
            className={resolvedClassName}
            render={
                render ?? (
                    <Kbd
                        size="sm"
                        variant="subtle"
                    />
                )
            }
            style={style as CSSProperties | undefined}
        >
            {children}
        </UiSdkCommandShortcut>
    );
}, "shortcut");

type UiSdkCommandSeparatorComponentProps = React.ComponentProps<typeof UiSdkCommandSeparator>;

export interface CommandSeparatorProps
    extends Omit<UiSdkCommandSeparatorComponentProps, "className" | "style">,
        StyleContextSlotProps {
    className?: UiSdkCommandSeparatorComponentProps["className"];
    style?: UiSdkCommandSeparatorComponentProps["style"];
}

/**
 * Command Separator — divider between groups that hides automatically while filtering.
 */
export const Separator = withContext(function CommandSeparator(props: CommandSeparatorProps) {
    const { className, style, "data-slot": _dataSlot, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkCommandSeparator
            {...(domProps as unknown as UiSdkCommandSeparatorComponentProps)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}, "separator");

/**
 * Command Items — renders data-driven `CommandData` items, groups, and separators.
 */
export const Items = UiSdkCommandItems;

export interface CommandHintProps extends HTMLDreamyProps<"span"> {}

/**
 * Command Hint — individual keyboard hint entry for use inside `Command.Footer`.
 */
export const Hint = withContext(dreamy.span, "hint");

export interface CommandFooterProps extends HTMLDreamyProps<"div"> {}

const StyledFooter = withContext(dreamy.div, "footer");

/**
 * Command Footer — bottom bar showing keyboard navigation hints.
 * Renders sensible defaults (`↑↓` Navigate, `↵` Select, `Esc` Close/Clear) when no children are passed.
 */
export function Footer(props: CommandFooterProps) {
    const { children, ...rest } = props;
    const inDialog = useIsInsideCommandDialog();

    return (
        <StyledFooter {...rest}>
            {children ?? (
                <>
                    <Hint>
                        <Kbd
                            size="sm"
                            variant="subtle"
                        >
                            ↑↓
                        </Kbd>
                        <span>Navigate</span>
                    </Hint>
                    <Hint>
                        <Kbd
                            size="sm"
                            variant="subtle"
                        >
                            ↵
                        </Kbd>
                        <span>Select</span>
                    </Hint>
                    <Hint>
                        <Kbd
                            size="sm"
                            variant="subtle"
                        >
                            Esc
                        </Kbd>
                        <span>{inDialog ? "Close" : "Clear"}</span>
                    </Hint>
                </>
            )}
        </StyledFooter>
    );
}

/**
 * Command DialogTrigger — re-exported `Modal.Trigger` for opening a controller-backed command dialog.
 */
export const DialogTrigger = Modal.Trigger;

/**
 * Command DialogShortcut — re-exported `Modal.Shortcut` for displaying a dialog trigger's shortcut.
 */
export const DialogShortcut = Modal.Shortcut;
