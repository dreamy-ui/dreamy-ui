import {
    Button,
    Field,
    HStack,
    Textarea,
    VStack,
    createInputController
} from "@/ui";
import { useState } from "react";
import { DemoLog, useDemoLog } from "./demo-log";

export function AutoResizeTextarea() {
    return (
        <Field.Root maxW="sm">
            <Field.Label>Notes</Field.Label>
            <Textarea
                autoResize
                maxRows={6}
                minRows={2}
                placeholder="Add notes for the delivery driver…"
                w="full"
            />
            <Field.Hint>Grows with its text up to 6 rows, then scrolls.</Field.Hint>
        </Field.Root>
    );
}

export function ControlledTextarea() {
    const { entries, log, clear } = useDemoLog();
    const [bio, setBio] = useState(
        "Product designer in Lisbon. I write about type and interfaces."
    );

    return (
        <VStack
            align="stretch"
            gap={4}
            maxW="sm"
            w="full"
        >
            <Field.Root name="bio">
                <Field.Label>Bio</Field.Label>
                <Textarea
                    maxLength={160}
                    onValueChange={(value, details) => {
                        setBio(value);
                        log(`${value.length} chars (${details.reason})`);
                    }}
                    value={bio}
                    w="full"
                />
                <Field.Hint>{bio.length} / 160 characters</Field.Hint>
            </Field.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function FormControllerTextarea() {
    const { entries, log, clear } = useDemoLog();
    const [message] = useState(() => createInputController());

    return (
        <VStack
            align="stretch"
            gap={4}
            maxW="sm"
            w="full"
        >
            <form
                onSubmit={(event) => {
                    event.preventDefault();
                    const data = new FormData(event.currentTarget);
                    log(`Sent “${String(data.get("message") ?? "")}”`);
                    message.clear();
                }}
            >
                <VStack
                    align="start"
                    gap={3}
                >
                    <Field.Root name="message">
                        <Field.Label>Message</Field.Label>
                        <Textarea
                            controller={message}
                            placeholder="Write a reply to Hollis Grant…"
                            required
                            w="full"
                        />
                        <Field.Error match="valueMissing">Enter a message before sending.</Field.Error>
                    </Field.Root>
                    <HStack gap={2}>
                        <Button
                            size="sm"
                            type="submit"
                        >
                            Send Message
                        </Button>
                        <Button
                            onClick={() => message.setValue("Sounds great, see you then!")}
                            size="sm"
                            type="button"
                            variant="outline"
                        >
                            Insert Quick Reply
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

export function DisabledAndInvalidTextarea() {
    return (
        <VStack
            align="stretch"
            gap={4}
            maxW="sm"
            w="full"
        >
            <Field.Root disabled>
                <Field.Label>Reply</Field.Label>
                <Textarea
                    defaultValue="Replies are closed for this thread."
                    w="full"
                />
            </Field.Root>
            <Field.Root invalid>
                <Field.Label>Review</Field.Label>
                <Textarea
                    defaultValue="Great."
                    w="full"
                />
                <Field.Error match>Write at least 20 characters.</Field.Error>
            </Field.Root>
        </VStack>
    );
}

export function SubmitShortcutTextarea() {
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="stretch"
            gap={4}
            maxW="sm"
            w="full"
        >
            <Field.Root>
                <Field.Label>Mod + Enter to submit</Field.Label>
                <Textarea
                    onSubmit={(value, details) => {
                        const key =
                            details.event instanceof KeyboardEvent ? details.event.key : "shortcut";
                        log(`Submitted via ${key}: “${value}”`);
                    }}
                    placeholder="Press Cmd/Ctrl + Enter to submit, Enter for a newline…"
                    submitShortcut="mod+enter"
                    w="full"
                />
                <Field.Hint>
                    Use <code>submitShortcut="enter"</code> to submit on Enter and use Shift+Enter
                    for a new line.
                </Field.Hint>
            </Field.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}
