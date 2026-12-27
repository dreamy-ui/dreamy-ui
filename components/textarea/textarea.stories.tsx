import {
    Button,
    Field,
    HStack,
    Textarea,
    TextareaNoAutoSize,
    VStack,
    createInputController
} from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { useState } from "react";

export default {
    title: "Textarea"
} satisfies Meta;

export function Base() {
    return <Textarea placeholder="Enter your bio" />;
}

export function MinMaxRows() {
    return (
        <Textarea
            maxRows={4}
            minRows={2}
            placeholder="Enter your bio"
        />
    );
}

export function Resize() {
    return (
        <VStack w="full">
            <Textarea
                placeholder="Enter your bio"
                resize="none"
            />
            <Textarea
                placeholder="Enter your bio"
                resize="vertical"
            />
            <Textarea
                placeholder="Enter your bio"
                resize="horizontal"
            />
            <Textarea
                placeholder="Enter your bio"
                resize="both"
            />
        </VStack>
    );
}

export function Sizes() {
    return (
        <VStack w="full">
            <Textarea
                placeholder="Enter your bio"
                size="sm"
            />
            <Textarea
                placeholder="Enter your bio"
                size="md"
            />
            <Textarea
                placeholder="Enter your bio"
                size="lg"
            />
            <Textarea
                placeholder="Enter your bio"
                size="xl"
            />
            <Textarea
                placeholder="Enter your bio"
                size="2xl"
            />
        </VStack>
    );
}

export function Variants() {
    return (
        <VStack w="full">
            <Textarea
                placeholder="Enter your bio"
                variant="outline"
            />
            <Textarea
                placeholder="Enter your bio"
                variant="filled"
            />
            <Textarea
                placeholder="Enter your bio"
                variant="flushed"
            />
            <Textarea
                placeholder="Enter your bio"
                variant="filledOutline"
            />
        </VStack>
    );
}

export function Invalid() {
    return (
        <VStack w="full">
            <Textarea
                aria-invalid
                placeholder="Enter your bio"
                variant="outline"
            />
            <Textarea
                aria-invalid
                placeholder="Enter your bio"
                variant="filled"
            />
            <Textarea
                aria-invalid
                placeholder="Enter your bio"
                variant="flushed"
            />
            <Textarea
                aria-invalid
                placeholder="Enter your bio"
                variant="filledOutline"
            />
        </VStack>
    );
}

export function WithField() {
    return (
        <Field.Root>
            <Field.Label>Biography</Field.Label>
            <Textarea placeholder="Enter your bio" />
            <Field.Hint>Biography should not contain any bad words.</Field.Hint>
        </Field.Root>
    );
}

export function ControlledWithCounter() {
    const [bio, setBio] = useState("Product designer in Lisbon.");

    return (
        <Field.Root maxW="sm">
            <Field.Label>Bio</Field.Label>
            <Textarea
                maxLength={160}
                onValueChange={setBio}
                value={bio}
                w="full"
            />
            <Field.Hint>{bio.length} / 160 characters</Field.Hint>
        </Field.Root>
    );
}

export function ControllerAndSubmitShortcut() {
    const [controller] = useState(() => createInputController());

    return (
        <VStack
            align="start"
            gap={3}
            maxW="sm"
            w="full"
        >
            <HStack gap={2}>
                <Button
                    onClick={() => controller.setValue("On my way!")}
                    size="xs"
                    variant="outline"
                >
                    Insert Reply
                </Button>
                <Button
                    onClick={() => controller.clear()}
                    size="xs"
                    variant="outline"
                >
                    Clear
                </Button>
            </HStack>
            <Textarea
                aria-label="Reply"
                controller={controller}
                onSubmit={(val) => controller.setValue(`Submitted: ${val}`)}
                placeholder="Cmd/Ctrl+Enter to submit"
                submitShortcut="mod+enter"
                w="full"
            />
        </VStack>
    );
}

export function DisabledAndReadOnly() {
    return (
        <VStack
            maxW="sm"
            w="full"
        >
            <Field.Root disabled>
                <Field.Label>Disabled</Field.Label>
                <Textarea
                    defaultValue="Replies are closed for this thread."
                    w="full"
                />
            </Field.Root>
            <Field.Root>
                <Field.Label>Read only</Field.Label>
                <Textarea
                    defaultValue="Read-only content."
                    readOnly
                    w="full"
                />
            </Field.Root>
        </VStack>
    );
}

export function NoAutoSize() {
    return (
        <TextareaNoAutoSize
            maxW="sm"
            placeholder="Fixed-height textarea"
            rows={4}
            w="full"
        />
    );
}
