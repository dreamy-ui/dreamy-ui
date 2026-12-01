import { Button, Field, FileUpload, Flex, HStack, Text, VStack } from "@/ui";
import { useRef, useState } from "react";
import { LuFile, LuPlus, LuUpload } from "react-icons/lu";
import { DemoLog, useDemoLog } from "./demo-log";

function CustomImageList() {
    return (
        <FileUpload.Context>
            {({ files }) => {
                if (files.length === 0) return null;

                return (
                    <FileUpload.ItemGroup>
                        {files.map((file, index) => (
                            <FileUpload.Item
                                bg="transparent"
                                boxSize="20"
                                file={file}
                                key={`${file.name}-${index}`}
                                overflow="hidden"
                                p="2"
                                position="relative"
                                w="auto"
                            >
                                <FileUpload.ItemPreviewImage file={file} />
                                <Flex
                                    position="absolute"
                                    right="1"
                                    top="1"
                                >
                                    <FileUpload.ItemDeleteTrigger
                                        boxSize="5"
                                        file={file}
                                        rounded="full"
                                    />
                                </Flex>
                            </FileUpload.Item>
                        ))}
                    </FileUpload.ItemGroup>
                );
            }}
        </FileUpload.Context>
    );
}

export function FileUploadCustomList() {
    return (
        <FileUpload.Root
            accept={["image/*"]}
            maxFiles={5}
            maxW="sm"
            multiple
        >
            <FileUpload.Trigger render={<Button variant="outline" />}>
                Upload Images
            </FileUpload.Trigger>
            <CustomImageList />
        </FileUpload.Root>
    );
}

export function FileUploadButton() {
    return (
        <FileUpload.Root
            accept=".pdf"
            maxW="sm"
        >
            {({ value: [file] }) => (
                <HStack gap={3}>
                    <FileUpload.Trigger render={<Button size="sm" variant="outline" />}>
                        <LuUpload aria-hidden="true" />
                        {file ? "Replace PDF" : "Choose a PDF"}
                    </FileUpload.Trigger>
                    <Text
                        color="fg.medium"
                        fontSize="sm"
                    >
                        {file ? `${file.name} (${FileUpload.formatFileSize(file.size)})` : "No file chosen"}
                    </Text>
                </HStack>
            )}
        </FileUpload.Root>
    );
}

export function FileUploadValidation() {
    const { entries, log, clear } = useDemoLog();
    const [controller] = useState(FileUpload.createFileInputController);

    return (
        <VStack
            align="start"
            gap={4}
            maxW="md"
            w="full"
        >
            <FileUpload.Root
                accept={["image/*", ".pdf"]}
                controller={controller}
                maxFiles={3}
                maxSize={5_000_000}
                multiple
                onReject={(rejected) => {
                    for (const entry of rejected) {
                        log(`Rejected ${entry.file.name}: ${entry.reasons.join(", ")}`);
                    }
                }}
                onValueChange={(files, details) => {
                    log(`Accepted (${details.reason}): ${files.map((f) => f.name).join(", ") || "none"}`);
                }}
                validate={(file, { accepted }) =>
                    [...controller.getValue(), ...accepted].some((other) => other.name === file.name)
                        ? "duplicate"
                        : null
                }
            >
                <FileUpload.Dropzone>
                    {(state) => (
                        <FileUpload.DropzoneContent>
                            <LuUpload aria-hidden="true" />
                            <Text>
                                {state.dragReject
                                    ? "Only images and PDFs up to 5MB are allowed"
                                    : state.dragAccept
                                      ? "Release to add files"
                                      : "Drop images or PDFs (max 3 files, 5MB each)"}
                            </Text>
                        </FileUpload.DropzoneContent>
                    )}
                </FileUpload.Dropzone>
                <FileUpload.Trigger render={<Button size="sm" variant="outline" />}>
                    Browse files
                </FileUpload.Trigger>
                <FileUpload.List
                    clearable
                    showSize
                />
            </FileUpload.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function FileUploadAttachments() {
    const messageRef = useRef<HTMLTextAreaElement>(null);

    return (
        <FileUpload.Root
            maxW="md"
            multiple
        >
            <FileUpload.Dropzone
                alignItems="stretch"
                pasteTarget={() => messageRef.current}
            >
                <FileUpload.List aria-label="Attachments">
                    <FileUpload.Item>
                        {({ file }) => (
                            <>
                                <LuFile aria-hidden="true" />
                                <Text
                                    flex={1}
                                    fontSize="sm"
                                >
                                    {file.name}
                                </Text>
                                <Text
                                    color="fg.medium"
                                    fontSize="xs"
                                >
                                    {FileUpload.formatFileSize(file.size)}
                                </Text>
                                <FileUpload.ItemDeleteTrigger file={file} />
                            </>
                        )}
                    </FileUpload.Item>
                </FileUpload.List>
                <textarea
                    aria-label="Message"
                    placeholder="Type a message or paste an image..."
                    ref={messageRef}
                    rows={2}
                    style={{ width: "100%", padding: 8, borderRadius: 6 }}
                />
                <HStack justify="flex-end">
                    <FileUpload.Trigger render={<Button size="xs" variant="outline" />}>
                        <LuPlus aria-hidden="true" />
                        Attach
                    </FileUpload.Trigger>
                </HStack>
            </FileUpload.Dropzone>
        </FileUpload.Root>
    );
}

export function FileUploadExternalController() {
    const { entries, log, clear } = useDemoLog();
    const [controller] = useState(FileUpload.createFileInputController);

    return (
        <VStack
            align="start"
            gap={4}
            maxW="md"
            w="full"
        >
            <HStack gap={2}>
                <FileUpload.Trigger
                    controller={controller}
                    render={<Button size="xs" variant="outline" />}
                >
                    External Trigger
                </FileUpload.Trigger>
                <Button
                    onClick={() => controller.clear()}
                    size="xs"
                    variant="outline"
                >
                    Clear
                </Button>
            </HStack>
            <FileUpload.Root
                controller={controller}
                multiple
                onValueChange={(files, details) =>
                    log(`${files.length} file(s) (${details.reason})`)
                }
            >
                <FileUpload.List
                    clearable
                    showSize
                />
            </FileUpload.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function FileUploadFormField() {
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="start"
            gap={4}
            maxW="md"
            w="full"
        >
            <form
                onReset={() => log("Form reset")}
                onSubmit={(event) => {
                    event.preventDefault();
                    const files = new FormData(event.currentTarget).getAll("proof") as File[];
                    const names = files.filter((f) => f.size > 0 || f.name).map((f) => f.name);
                    log(`Submitted proof=${names.join(", ") || "empty"}`);
                }}
                style={{ width: "100%" }}
            >
                <VStack
                    align="start"
                    gap={3}
                    w="full"
                >
                    <Field.Root required>
                        <Field.Label>Proof of address</Field.Label>
                        <FileUpload.Root
                            accept={["image/*", ".pdf"]}
                            name="proof"
                            required
                        >
                            <FileUpload.Trigger render={<Button size="sm" variant="outline" />}>
                                Choose a File
                            </FileUpload.Trigger>
                            <FileUpload.List
                                clearable
                                showSize
                            />
                        </FileUpload.Root>
                        <Field.Hint>A utility bill or bank statement.</Field.Hint>
                        <Field.Error match="valueMissing">Add a scan to continue.</Field.Error>
                    </Field.Root>
                    <HStack gap={2}>
                        <Button
                            size="sm"
                            type="submit"
                        >
                            Submit
                        </Button>
                        <Button
                            size="sm"
                            type="reset"
                            variant="outline"
                        >
                            Reset
                        </Button>
                    </HStack>
                </VStack>
            </form>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}
