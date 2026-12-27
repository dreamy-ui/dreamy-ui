import { Button, Field, FileUpload, HStack, Text, VStack } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { useRef, useState } from "react";

export default {
    title: "File Upload"
} satisfies Meta;

export function Basic() {
    return (
        <FileUpload.Root maxW="sm">
            <FileUpload.Trigger render={<Button variant="outline" />}>
                Upload file
            </FileUpload.Trigger>
            <FileUpload.List
                clearable
                showSize
            />
        </FileUpload.Root>
    );
}

export function Dropzone() {
    return (
        <FileUpload.Root
            alignItems="stretch"
            maxFiles={5}
            maxW="xl"
            multiple
        >
            <FileUpload.Dropzone>
                <FileUpload.DropzoneContent>
                    <Text>Drag and drop files here</Text>
                    <Text
                        color="fg.medium"
                        fontSize="sm"
                    >
                        .png, .jpg up to 5MB
                    </Text>
                </FileUpload.DropzoneContent>
                <FileUpload.Trigger render={<Button variant="outline" />}>
                    Browse files
                </FileUpload.Trigger>
            </FileUpload.Dropzone>
            <FileUpload.List
                clearable
                showSize
            />
        </FileUpload.Root>
    );
}

export function ExternalTriggerAndValidation() {
    const [controller] = useState(() => FileUpload.createFileInputController());
    const [rejectedCount, setRejectedCount] = useState(0);

    return (
        <VStack
            align="start"
            gap={3}
            maxW="md"
        >
            <HStack gap={2}>
                <FileUpload.Trigger
                    controller={controller}
                    render={<Button size="sm" variant="outline" />}
                >
                    External Trigger
                </FileUpload.Trigger>
                <Button
                    onClick={() => controller.clear()}
                    size="sm"
                    variant="ghost"
                >
                    Clear
                </Button>
            </HStack>
            <Field.Root>
                <Field.Label>Documents</Field.Label>
                <FileUpload.Root
                    accept={["image/*", ".pdf"]}
                    controller={controller}
                    maxFiles={3}
                    multiple
                    onReject={(rejected) => setRejectedCount(rejected.length)}
                >
                    <FileUpload.Dropzone>
                        {(state) => (
                            <Text>
                                {state.dragReject
                                    ? "File type not accepted"
                                    : state.dragAccept
                                      ? "Release to upload"
                                      : "Drop images or PDFs here"}
                            </Text>
                        )}
                    </FileUpload.Dropzone>
                    <FileUpload.List
                        clearable
                        showSize
                    />
                </FileUpload.Root>
                {rejectedCount > 0 ? (
                    <Field.Hint>{rejectedCount} file(s) rejected.</Field.Hint>
                ) : null}
            </Field.Root>
        </VStack>
    );
}

export function CustomKeyboardList() {
    const messageRef = useRef<HTMLTextAreaElement>(null);

    return (
        <FileUpload.Root
            maxW="md"
            multiple
        >
            <FileUpload.Dropzone pasteTarget={() => messageRef.current}>
                <FileUpload.DropzoneContent>
                    <Text>Drop or paste files from the textarea below</Text>
                    <textarea
                        aria-label="Message"
                        placeholder="Paste an image here..."
                        ref={messageRef}
                        rows={2}
                        style={{ width: "100%", padding: 8 }}
                    />
                </FileUpload.DropzoneContent>
                <FileUpload.Trigger render={<Button size="sm" variant="outline" />}>
                    Attach files
                </FileUpload.Trigger>
            </FileUpload.Dropzone>
            <FileUpload.List aria-label="Attachments">
                <FileUpload.Item>
                    {({ file, index }) => (
                        <>
                            <Text flex={1}>{`${index + 1}. ${file.name}`}</Text>
                            <FileUpload.ItemDeleteTrigger file={file} />
                        </>
                    )}
                </FileUpload.Item>
            </FileUpload.List>
        </FileUpload.Root>
    );
}

export function States() {
    return (
        <VStack
            align="start"
            gap={4}
            maxW="sm"
        >
            <FileUpload.Root disabled>
                <FileUpload.Trigger render={<Button variant="outline" />}>
                    Disabled
                </FileUpload.Trigger>
            </FileUpload.Root>
            <FileUpload.Root required>
                <FileUpload.Label>Required document</FileUpload.Label>
                <FileUpload.Trigger render={<Button variant="outline" />}>
                    Choose file
                </FileUpload.Trigger>
            </FileUpload.Root>
            <FileUpload.Root invalid>
                <FileUpload.Dropzone>
                    <FileUpload.DropzoneContent>
                        <Text>Invalid file upload</Text>
                    </FileUpload.DropzoneContent>
                    <FileUpload.Trigger render={<Button variant="outline" />}>
                        Replace file
                    </FileUpload.Trigger>
                </FileUpload.Dropzone>
            </FileUpload.Root>
        </VStack>
    );
}

export function DirectoryAndFileText() {
    return (
        <FileUpload.Root
            directory
            maxW="sm"
        >
            <HStack gap={2}>
                <FileUpload.Trigger render={<Button variant="outline" />}>
                    Select folder
                </FileUpload.Trigger>
                <FileUpload.FileText fallback="No folder selected" />
                <FileUpload.ClearTrigger>Clear</FileUpload.ClearTrigger>
            </HStack>
            <FileUpload.List showSize />
        </FileUpload.Root>
    );
}
