"use client";

import type { ReactNode } from "react";
import { createContext, useContext } from "react";
import { cx } from "styled-system/css";
import { command } from "styled-system/recipes";
import * as Modal from "../modal";

const CommandDialogContext = createContext(false);

/**
 * Returns `true` when rendered inside `<Command.Dialog>`.
 */
export function useIsInsideCommandDialog() {
    return useContext(CommandDialogContext);
}

export interface CommandDialogProps
    extends Omit<Modal.ModalProps, "children"> {
    children?: ReactNode;
    /**
     * Accessible dialog title announced to screen readers.
     *
     * @default "Command palette"
     */
    title?: ReactNode;
    /**
     * Optional extra className forwarded to the underlying `Modal.Content`.
     */
    contentClassName?: string;
    /**
     * Element selector or ref to focus when the palette opens.
     *
     * @default '[data-slot="command-input"]'
     */
    initialFocus?: Modal.ModalContentProps["initialFocus"];
    /**
     * Restore focus target when the palette closes.
     */
    finalFocus?: Modal.ModalContentProps["finalFocus"];
    /**
     * Keeps the dialog content mounted while closed.
     */
    keepMounted?: boolean;
    /**
     * Renders the dialog inline within its container instead of the top layer.
     */
    inline?: boolean;
    /**
     * Custom portal container for the dialog content.
     */
    container?: Modal.ModalContentProps["container"];
}

/**
 * Command Dialog — modal shell reusing Dreamy `Modal` (`bg.panel`, blur, overlay scrim,
 * focus trap, and Motion transitions) for Cmd+K command palettes.
 */
export function CommandDialog(props: CommandDialogProps) {
    const {
        children,
        title = "Command palette",
        size = "lg",
        placement = "top",
        contentClassName,
        initialFocus,
        finalFocus,
        keepMounted,
        inline,
        container,
        ...modalProps
    } = props;

    const styles = command({ size: "md", variant: "plain" });

    return (
        <Modal.Root
            placement={placement}
            size={size}
            {...modalProps}
        >
            <Modal.Overlay />
            <Modal.Content
                className={cx(styles.dialogContent, contentClassName)}
                container={container}
                finalFocus={finalFocus}
                initialFocus={initialFocus ?? '[data-slot="command-input"]'}
                inline={inline}
                keepMounted={keepMounted}
            >
                <Modal.Title className={styles.srOnly}>{title}</Modal.Title>
                <CommandDialogContext.Provider value={true}>
                    {children}
                </CommandDialogContext.Provider>
            </Modal.Content>
        </Modal.Root>
    );
}
