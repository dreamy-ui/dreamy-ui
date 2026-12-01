import { assertType } from "vitest";
import {
    type FileInputController,
    type FileInputDropzoneState,
    type FileInputItemState,
    type FileInputState,
    type FileInputValueChangeDetails,
    type FileRejection,
    type FileUploadDropzoneProps,
    type FileUploadItemProps,
    type FileUploadListProps,
    type FileUploadRootProps,
    type FileUploadTriggerProps,
    createFileInputController,
    formatFileSize,
    relativePath
} from "./index";

type ExpectTrue<T extends true> = T;
type KnownKeys<T> = keyof {
    [K in keyof T as string extends K ? never : number extends K ? never : K]: K;
};

assertType<FileUploadRootProps["accept"]>({} as FileUploadRootProps["accept"]);
assertType<number | undefined>({} as FileUploadRootProps["maxFiles"]);
assertType<number | undefined>({} as FileUploadRootProps["maxSize"]);
assertType<number | undefined>({} as FileUploadRootProps["minSize"]);
assertType<boolean | undefined>({} as FileUploadRootProps["multiple"]);
assertType<boolean | undefined>({} as FileUploadRootProps["disabled"]);
assertType<boolean | undefined>({} as FileUploadRootProps["required"]);
assertType<boolean | undefined>({} as FileUploadRootProps["invalid"]);
assertType<string | undefined>({} as FileUploadRootProps["name"]);
assertType<((value: File[], details: FileInputValueChangeDetails) => void) | undefined>(
    {} as FileUploadRootProps["onValueChange"]
);

type _HasControlProps = ExpectTrue<
    "accept" extends KnownKeys<FileUploadRootProps>
        ? "disabled" extends KnownKeys<FileUploadRootProps>
            ? "required" extends KnownKeys<FileUploadRootProps>
                ? "invalid" extends KnownKeys<FileUploadRootProps>
                    ? "onValueChange" extends KnownKeys<FileUploadRootProps>
                        ? "onReject" extends KnownKeys<FileUploadRootProps>
                            ? true
                            : false
                        : false
                    : false
                : false
            : false
        : false
>;

type _NoLegacyProps = ExpectTrue<
    "onFileChange" extends KnownKeys<FileUploadRootProps>
        ? false
        : "onFileReject" extends KnownKeys<FileUploadRootProps>
          ? false
          : "maxFileSize" extends KnownKeys<FileUploadRootProps>
            ? false
            : "asChild" extends KnownKeys<FileUploadTriggerProps>
              ? false
              : true
>;

const _controlProps: _HasControlProps = true;
const _noLegacyProps: _NoLegacyProps = true;

void (_controlProps && _noLegacyProps);

assertType<FileUploadRootProps>({
    accept: ".pdf",
    maxFiles: 3,
    maxSize: 5_000_000,
    multiple: true,
    disabled: false,
    required: true,
    invalid: false,
    name: "resume",
    onValueChange: () => {},
    onReject: () => {},
    className: "custom-upload",
    bg: "transparent",
    color: "fg",
    p: 2,
    m: 1,
    w: "full",
    h: "auto"
});

assertType<FileUploadRootProps>({
    // @ts-expect-error disabled must be boolean
    disabled: "yes"
});

assertType<FileUploadRootProps>({
    // @ts-expect-error maxFiles must be a number
    maxFiles: "many"
});

const _fileController = createFileInputController();
assertType<FileInputController>(_fileController);
assertType<(file: File) => string>(relativePath);
assertType<(bytes: number) => string>(formatFileSize);
assertType<FileRejection>({ file: {} as File, reasons: ["file-type"] });
assertType<FileInputState>({
    value: [],
    disabled: false,
    required: false,
    dragging: false
});
assertType<FileInputDropzoneState>({
    dragging: false,
    dragAccept: false,
    dragReject: false,
    disabled: false
});
assertType<FileInputItemState>({
    file: {} as File,
    index: 0,
    disabled: false
});
assertType<FileUploadDropzoneProps>({
    children: (state) => (state.dragAccept ? "Drop" : "Drag")
});
assertType<FileUploadItemProps>({
    children: (state) => state.file.name
});
assertType<FileUploadListProps>({
    children: null
});
