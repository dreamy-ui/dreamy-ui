import { Button, Field, Flex, HStack, Input, Spinner, Text, VStack } from "@/ui";
import { useEffect, useId, useRef, useState } from "react";
import { LuArrowDownToLine } from "react-icons/lu";
import { DemoLog, useDemoLog } from "./demo-log";

type SaveStatus = "idle" | "loading" | "success";

export function SuccessFlowButton() {
    const [status, setStatus] = useState<"idle" | "loading" | "success">("idle");
    const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);

    useEffect(() => () => clearTimeout(timeoutRef.current), []);

    function handleClick() {
        clearTimeout(timeoutRef.current);
        setStatus("loading");
        timeoutRef.current = setTimeout(() => {
            setStatus("success");
            timeoutRef.current = setTimeout(() => setStatus("idle"), 2000);
        }, 1200);
    }

    return (
        <Button
            isLoading={status === "loading"}
            isSuccess={status === "success"}
            loadingText="Saving"
            onClick={handleClick}
            successText="Saved"
            variant="primary"
            w="fit-content"
        >
            Save changes
        </Button>
    );
}

export function ErrorFlowButton() {
    const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
    const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);

    useEffect(() => () => clearTimeout(timeoutRef.current), []);

    function handleClick() {
        clearTimeout(timeoutRef.current);
        setStatus("loading");
        timeoutRef.current = setTimeout(() => {
            setStatus("error");
            timeoutRef.current = setTimeout(() => setStatus("idle"), 2000);
        }, 1200);
    }

    return (
        <Button
            errorText="Failed"
            isError={status === "error"}
            isLoading={status === "loading"}
            loadingText="Saving"
            onClick={handleClick}
            variant="primary"
            w="fit-content"
        >
            Save changes
        </Button>
    );
}

export function BasicLoggedButton() {
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <Button onClick={(_event, details) => log(`Pressed (${details.source})`)}>
                Press me
            </Button>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function PendingButton() {
    return (
        <HStack
            gap={3}
            wrap="wrap"
        >
            <Button
                onClick={() => new Promise((resolve) => setTimeout(resolve, 1500))}
                pendingAnnouncement="Saving"
                variant="primary"
            >
                Save
            </Button>
            <Button
                onClick={() => new Promise((resolve) => setTimeout(resolve, 1500))}
                pendingAnnouncement="Downloading"
                variant="outline"
            >
                <LuArrowDownToLine
                    aria-hidden="true"
                    data-show="idle"
                />
                <Spinner
                    aria-hidden="true"
                    data-show="pending"
                    size="sm"
                />
                Download
            </Button>
        </HStack>
    );
}

export function ErrorHandlingButton() {
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <Button
                onClick={async () => {
                    await new Promise((resolve) => setTimeout(resolve, 900));
                    log("Couldn't save. Check your connection and try again.");
                    throw new Error("Couldn't save");
                }}
                variant="primary"
            >
                {(state) =>
                    state.pending ? "Saving…" : state.error ? "Try Again" : "Save Changes"
                }
            </Button>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function FocusableDisabledButton() {
    const { entries, log, clear } = useDemoLog();
    const [title, setTitle] = useState("");
    const hintId = useId();
    const ready = title.trim() !== "";

    return (
        <VStack
            align="stretch"
            gap={3}
            maxW="md"
            w="full"
        >
            <Field.Root>
                <Field.Label>Title</Field.Label>
                <Input
                    onChange={(event) => setTitle(event.target.value)}
                    placeholder="Enter a title to enable Publish"
                    value={title}
                />
            </Field.Root>
            <HStack gap={3}>
                <Button
                    aria-describedby={hintId}
                    disabled={!ready}
                    focusableWhenDisabled
                    onClick={() => log(`Published “${title}”`)}
                    variant="primary"
                >
                    Publish
                </Button>
                <Text
                    color="fg.medium"
                    fontSize="sm"
                    id={hintId}
                >
                    {ready ? "Ready to publish." : "Add a title to publish."}
                </Text>
            </HStack>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function FormButtons() {
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="stretch"
            gap={3}
            maxW="md"
            w="full"
        >
            <form
                onReset={() => log("Form reset")}
                onSubmit={(event) => {
                    event.preventDefault();
                    const email = String(new FormData(event.currentTarget).get("email") ?? "");
                    log(`Subscribed ${email}`);
                }}
            >
                <VStack
                    align="stretch"
                    gap={3}
                >
                    <Field.Root>
                        <Field.Label>Email</Field.Label>
                        <Input
                            defaultValue="ada@example.com"
                            name="email"
                            type="email"
                        />
                    </Field.Root>
                    <HStack gap={2}>
                        <Button
                            type="submit"
                            variant="primary"
                        >
                            Subscribe
                        </Button>
                        <Button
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

export function DisabledFieldsetButton() {
    return (
        <fieldset disabled>
            <HStack gap={2}>
                <Button variant="primary">Inside Disabled Fieldset</Button>
                <Button variant="outline">Also Disabled</Button>
            </HStack>
        </fieldset>
    );
}

export function StatusWidthButton() {
    const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <Flex
                gap={2}
                wrapped
            >
                <Button
                    onClick={() => setStatus("idle")}
                    size="sm"
                    variant={status === "idle" ? "primary" : "outline"}
                >
                    Idle
                </Button>
                <Button
                    onClick={() => setStatus("loading")}
                    size="sm"
                    variant={status === "loading" ? "primary" : "outline"}
                >
                    Loading
                </Button>
                <Button
                    onClick={() => setStatus("success")}
                    size="sm"
                    variant={status === "success" ? "primary" : "outline"}
                >
                    Success
                </Button>
                <Button
                    onClick={() => setStatus("error")}
                    size="sm"
                    variant={status === "error" ? "primary" : "outline"}
                >
                    Error
                </Button>
            </Flex>
            <Flex
                gap={3}
                wrapped
            >
                <Button
                    errorText="Failed"
                    isError={status === "error"}
                    isLoading={status === "loading"}
                    isSuccess={status === "success"}
                    loadingText="Saving"
                    successText="Saved"
                    variant="primary"
                    w="fit-content"
                >
                    Save all changes
                </Button>
                <Button
                    errorText="Could not upload files"
                    isError={status === "error"}
                    isLoading={status === "loading"}
                    isSuccess={status === "success"}
                    loadingText="Uploading files to server..."
                    successText="Uploaded all files!"
                    variant="outline"
                    w="fit-content"
                >
                    Save
                </Button>
            </Flex>
        </VStack>
    );
}
