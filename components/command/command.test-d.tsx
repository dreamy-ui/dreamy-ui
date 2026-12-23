import type {
    CommandActionDetails,
    CommandController,
    CommandData,
    CommandValueChangeDetails
} from "@ui-sdk/react/command";
import { assertType } from "vitest";
import {
    type CommandDialogProps,
    type CommandEmptyProps,
    type CommandFooterProps,
    type CommandGroupLabelProps,
    type CommandGroupProps,
    type CommandHintProps,
    type CommandInputProps,
    type CommandItemComponentProps,
    type CommandItemIconComponentProps,
    type CommandItemTextProps,
    type CommandListProps,
    type CommandLoadingProps,
    type CommandProps,
    type CommandSeparatorProps,
    type CommandShortcutComponentProps,
    type CommandStatusProps,
    createCommandController
} from "./index";

type ExpectTrue<T extends true> = T;
type KnownKeys<T> = keyof {
    [K in keyof T as string extends K ? never : number extends K ? never : K]: K;
};

assertType<string | null | undefined>({} as CommandProps["value"]);
assertType<string | null | undefined>({} as CommandProps["defaultValue"]);
assertType<((value: string | null, details: CommandValueChangeDetails) => void) | undefined>(
    {} as CommandProps["onValueChange"]
);
assertType<((value: string, details: CommandActionDetails) => unknown) | undefined>(
    {} as CommandProps["onAction"]
);
assertType<CommandData | undefined>({} as CommandProps["items"]);

type _NoLegacyProps = ExpectTrue<
    "isOpen" extends KnownKeys<CommandDialogProps>
        ? false
        : "isDisabled" extends KnownKeys<CommandItemComponentProps>
          ? false
          : true
>;

type _HasPartProps = ExpectTrue<
    CommandInputProps extends object
        ? CommandListProps extends object
            ? CommandEmptyProps extends object
                ? CommandStatusProps extends object
                    ? CommandLoadingProps extends object
                        ? CommandGroupProps extends object
                            ? CommandGroupLabelProps extends object
                                ? CommandItemComponentProps extends object
                                    ? CommandItemIconComponentProps extends object
                                        ? CommandItemTextProps extends object
                                            ? CommandShortcutComponentProps extends object
                                                ? CommandSeparatorProps extends object
                                                    ? CommandFooterProps extends object
                                                        ? CommandHintProps extends object
                                                            ? CommandDialogProps extends object
                                                                ? true
                                                                : false
                                                            : false
                                                        : false
                                                    : false
                                                : false
                                            : false
                                        : false
                                    : false
                                : false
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

const _controller = createCommandController();
assertType<CommandController>(_controller);

assertType<CommandProps>({
    loop: true,
    autoHighlight: true,
    filter: "fuzzy",
    onAction: (value) => value
});

assertType<CommandDialogProps>({
    open: true,
    onOpenChange: () => {},
    title: "Quick search",
    size: "lg",
    placement: "top"
});
