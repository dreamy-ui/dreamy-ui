import type { DialogOpenChangeDetails } from "@ui-sdk/react/dialog";
import type {
    DrawerContentState,
    DrawerController,
    DrawerOpenChangeReason,
    SnapPoint
} from "@ui-sdk/react/drawer";
import { assertType } from "vitest";
import {
    type DrawerBodyProps,
    type DrawerCloseButtonProps,
    type DrawerCloseProps,
    type DrawerContentProps,
    type DrawerDescriptionProps,
    type DrawerFooterProps,
    type DrawerGrabberProps,
    type DrawerHeaderProps,
    type DrawerOutletProps,
    type DrawerOverlayProps,
    type DrawerProps,
    type DrawerShortcutProps,
    type DrawerTitleProps,
    type DrawerTriggerProps,
    createDrawerController
} from "./index";

type ExpectTrue<T extends true> = T;
type KnownKeys<T> = keyof {
    [K in keyof T as string extends K ? never : number extends K ? never : K]: K;
};

assertType<boolean | undefined>({} as DrawerProps["open"]);
assertType<boolean | undefined>({} as DrawerProps["defaultOpen"]);
assertType<
    ((open: boolean, details: DialogOpenChangeDetails<DrawerOpenChangeReason>) => void) | undefined
>({} as DrawerProps["onOpenChange"]);
assertType<boolean | undefined>({} as DrawerProps["dismissible"]);
assertType<boolean | "trap-focus" | undefined>({} as DrawerProps["modal"]);
assertType<SnapPoint[] | undefined>({} as DrawerProps["snapPoints"]);
assertType<"inside" | "outside" | undefined>({} as DrawerProps["scrollBehavior"]);
assertType<((open: boolean) => void) | undefined>({} as DrawerProps["onOpenChangeComplete"]);

type _HasUiSdkProps = ExpectTrue<
    "dismissible" extends KnownKeys<DrawerProps>
        ? "snapPoints" extends KnownKeys<DrawerProps>
            ? "side" extends KnownKeys<DrawerProps>
                ? "onOpenChange" extends KnownKeys<DrawerProps>
                    ? true
                    : false
                : false
            : false
        : false
>;

type _NoLegacyProps = ExpectTrue<
    "closeOnEscape" extends KnownKeys<DrawerProps>
        ? false
        : "closeOnInteractOutside" extends KnownKeys<DrawerProps>
          ? false
          : "trapFocus" extends KnownKeys<DrawerProps>
            ? false
            : "initialFocusRef" extends KnownKeys<DrawerProps>
              ? false
              : "finalFocusRef" extends KnownKeys<DrawerProps>
                ? false
                : "portalProps" extends KnownKeys<DrawerProps>
                  ? false
                  : true
>;

type _HasPartProps = ExpectTrue<
    DrawerOverlayProps extends object
        ? DrawerContentProps extends object
            ? DrawerHeaderProps extends object
                ? DrawerBodyProps extends object
                    ? DrawerFooterProps extends object
                        ? DrawerCloseButtonProps extends object
                            ? true
                            : false
                        : false
                    : false
                : false
            : false
        : false
>;

const _uiSdkProps: _HasUiSdkProps = true;
const _noLegacyProps: _NoLegacyProps = true;
const _partProps: _HasPartProps = true;

void (_uiSdkProps && _noLegacyProps && _partProps);

assertType<DrawerProps>({
    open: true,
    onOpenChange: () => {},
    dismissible: true,
    modal: true,
    placement: "right",
    snapPoints: [0.25, 0.5, 1],
    scrollBehavior: "inside",
    onOpenChangeComplete: () => {},
    children: null
});

assertType<DrawerProps>({
    open: false,
    children: null,
    // @ts-expect-error scrollBehavior must be inside or outside
    scrollBehavior: "center"
});

type SharedFile = { name: string };
const _drawerController = createDrawerController<SharedFile, "copy">();
assertType<DrawerController<SharedFile, "copy">>(_drawerController);

assertType<DrawerContentProps<SharedFile>>({
    children: (state: DrawerContentState<SharedFile>) => state.payload?.name
});

assertType<DrawerTriggerProps>({
    shortcut: "mod+k",
    children: (state) => (state.open ? "Open" : "Closed")
});

assertType<DrawerCloseProps>({
    value: "copy",
    children: (state) => (state.pending ? "Copying" : "Copy")
});

assertType<DrawerGrabberProps>({
    children: (state) => (state.canExpand ? "Expand" : "Collapse")
});

assertType<DrawerOverlayProps>({
    children: (state) => (state.interactive ? null : null)
});

assertType<DrawerOutletProps>({
    keyframes: { scale: [1, 0.94] },
    children: (state) => (state.open ? "Open" : "Closed")
});

assertType<DrawerShortcutProps>({
    shortcut: "mod+k",
    children: (state) => state.text
});

assertType<DrawerTitleProps>({
    render: <h3 />
});

assertType<DrawerDescriptionProps>({
    render: <span />
});
