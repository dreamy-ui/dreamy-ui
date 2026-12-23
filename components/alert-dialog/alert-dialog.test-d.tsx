import type {
    AlertDialogContentState,
    AlertDialogController,
    AlertDialogOpenChangeReason
} from "@ui-sdk/react/alert-dialog";
import type { DialogOpenChangeDetails } from "@ui-sdk/react/dialog";
import { assertType } from "vitest";
import {
    type AlertDialogBodyProps,
    type AlertDialogCloseButtonProps,
    type AlertDialogContentProps,
    type AlertDialogDescriptionProps,
    type AlertDialogFooterProps,
    type AlertDialogHeaderProps,
    type AlertDialogOverlayProps,
    type AlertDialogProps,
    type AlertDialogShortcutProps,
    type AlertDialogStyledCloseProps,
    type AlertDialogTitleProps,
    type AlertDialogTriggerProps,
    createAlertDialogController,
    createConfirm
} from "./index";

type ExpectTrue<T extends true> = T;
type KnownKeys<T> = keyof {
    [K in keyof T as string extends K ? never : number extends K ? never : K]: K;
};

assertType<boolean | undefined>({} as AlertDialogProps["open"]);
assertType<boolean | undefined>({} as AlertDialogProps["defaultOpen"]);
assertType<
    | ((open: boolean, details: DialogOpenChangeDetails<AlertDialogOpenChangeReason>) => void)
    | undefined
>({} as AlertDialogProps["onOpenChange"]);
assertType<boolean | undefined>({} as AlertDialogProps["dismissible"]);
assertType<"inside" | "outside" | undefined>({} as AlertDialogProps["scrollBehavior"]);
assertType<((open: boolean) => void) | undefined>({} as AlertDialogProps["onOpenChangeComplete"]);

type _NoLegacyProps = ExpectTrue<
    "isOpen" extends KnownKeys<AlertDialogProps>
        ? false
        : "closeOnOutsidePress" extends KnownKeys<AlertDialogProps>
          ? false
          : "modal" extends KnownKeys<AlertDialogProps>
            ? false
            : "presentation" extends KnownKeys<AlertDialogProps>
              ? false
              : true
>;

type _HasPartProps = ExpectTrue<
    AlertDialogOverlayProps extends object
        ? AlertDialogContentProps extends object
            ? AlertDialogHeaderProps extends object
                ? AlertDialogBodyProps extends object
                    ? AlertDialogFooterProps extends object
                        ? AlertDialogCloseButtonProps extends object
                            ? true
                            : false
                        : false
                    : false
                : false
            : false
        : false
>;

const _noLegacyProps: _NoLegacyProps = true;
const _partProps: _HasPartProps = true;
void (_noLegacyProps && _partProps);

assertType<AlertDialogProps>({
    open: true,
    onOpenChange: () => {},
    dismissible: true,
    scrollBehavior: "inside",
    size: "md",
    placement: "center",
    children: null
});

assertType<AlertDialogProps>({
    open: false,
    children: null,
    // @ts-expect-error scrollBehavior must be inside or outside
    scrollBehavior: "center"
});

type Payload = { name: string };
const _controller = createAlertDialogController<Payload, "confirm">();
assertType<AlertDialogController<Payload, "confirm">>(_controller);

const _confirm = createConfirm<Payload>();
assertType<AlertDialogController<Payload, "confirm">>(_confirm.controller);

assertType<AlertDialogContentProps<Payload>>({
    children: (state: AlertDialogContentState<Payload>) => state.payload?.name
});

assertType<AlertDialogTriggerProps>({
    shortcut: "mod+shift+d",
    children: (state) => (state.open ? "Open" : "Delete")
});

assertType<AlertDialogStyledCloseProps>({
    value: "confirm",
    variant: "danger",
    size: "md",
    children: (state) => (state.pending ? "Deleting" : "Delete")
});

assertType<AlertDialogShortcutProps>({
    shortcut: "mod+shift+d",
    children: (state) => state.text
});

assertType<AlertDialogTitleProps>({
    render: <h3 />
});

assertType<AlertDialogDescriptionProps>({
    render: <span />
});
