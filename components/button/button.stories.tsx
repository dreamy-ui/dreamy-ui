import { Button, Flex, Group, IconButton } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { useEffect, useRef, useState } from "react";
import { HiOutlineMail } from "react-icons/hi";
import { IoCheckmarkDone, IoClose, IoCopyOutline } from "react-icons/io5";

export default {
    title: "Button"
} satisfies Meta;

export function Base() {
    return <Button w="fit-content">Button</Button>;
}

export function Variants() {
    return (
        <Flex
            gap={2}
            wrapped
        >
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="danger">Danger</Button>
            <Button variant="dangerSubtle">Danger Subtle</Button>
            <Button variant="solid">Solid</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="filledOutline">Filled Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="link">Link</Button>
        </Flex>
    );
}

export function Danger() {
    return (
        <Flex
            gap={2}
            wrapped
        >
            <Button variant="danger">Delete account</Button>
            <Button variant="dangerSubtle">Remove item</Button>
            <Button
                disabled
                variant="danger"
            >
                Disabled danger
            </Button>
            <Button
                isLoading
                loadingText="Deleting"
                variant="danger"
            >
                Delete
            </Button>
        </Flex>
    );
}

export function Sizes() {
    return (
        <Flex
            gap={2}
            wrapped
        >
            <Button size="xs">Extra Small</Button>
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large</Button>
            <Button size="xl">Extra Large</Button>
            <Button size="2xl">2XL</Button>
        </Flex>
    );
}

export function Color() {
    return (
        <Flex
            gap={2}
            wrapped
        >
            <Button
                scheme="success"
                variant="solid"
            >
                Solid success
            </Button>
            <Button
                scheme="warning"
                variant="outline"
            >
                Outline warning
            </Button>
            <Button
                scheme="info"
                variant="filledOutline"
            >
                Filled outline info
            </Button>
            <Button
                scheme="error"
                variant="ghost"
            >
                Ghost error
            </Button>
        </Flex>
    );
}

export function LeftIcon() {
    return (
        <Flex
            gap={2}
            wrapped
        >
            <Button leftIcon={<IoClose />}>Cancel</Button>
            <Button
                leftIcon={<HiOutlineMail />}
                variant="primary"
            >
                Home
            </Button>
        </Flex>
    );
}

export function RightIcon() {
    return (
        <Flex
            gap={2}
            wrapped
        >
            <Button rightIcon={<IoClose />}>Cancel</Button>
            <Button
                rightIcon={<HiOutlineMail />}
                variant="primary"
            >
                Home
            </Button>
        </Flex>
    );
}

export function Disabled() {
    return (
        <Button
            disabled
            w="fit"
        >
            Disabled
        </Button>
    );
}

export function Loading() {
    return (
        <Button
            isLoading
            variant="primary"
            w="fit-content"
        >
            Loading
        </Button>
    );
}

export function LoadingWithLabel() {
    return (
        <Button
            isLoading
            loadingText="Loading"
            variant="primary"
            w="fit-content"
        >
            Loading
        </Button>
    );
}

export function LoadingWithLabelEnd() {
    return (
        <Button
            isLoading
            loadingText="Loading"
            spinnerPlacement="end"
            variant="primary"
            w="fit-content"
        >
            Loading
        </Button>
    );
}

export function Success() {
    return (
        <Flex
            gap={2}
            wrapped
        >
            <Button
                isSuccess
                variant="primary"
            >
                Save
            </Button>
            <Button
                isSuccess
                successText="Saved"
                variant="outline"
            >
                Save
            </Button>
            <Button
                isSuccess
                successIcon={<IoCheckmarkDone />}
                successText="Done"
                variant="ghost"
            >
                Mark as done
            </Button>
            <IconButton
                aria-label="Copy"
                icon={<IoCopyOutline />}
                isSuccess
                variant="outline"
            />
        </Flex>
    );
}

export function SuccessVariants() {
    return (
        <Flex
            gap={2}
            wrapped
        >
            <Button
                isSuccess
                successText="Primary"
                variant="primary"
            />
            <Button
                isSuccess
                successText="Secondary"
                variant="secondary"
            />
            <Button
                isSuccess
                successText="Danger"
                variant="danger"
            />
            <Button
                isSuccess
                successText="Danger Subtle"
                variant="dangerSubtle"
            />
            <Button
                isSuccess
                successText="Solid"
                variant="solid"
            />
            <Button
                isSuccess
                successText="Outline"
                variant="outline"
            />
            <Button
                isSuccess
                successText="Filled Outline"
                variant="filledOutline"
            />
            <Button
                isSuccess
                successText="Ghost"
                variant="ghost"
            />
            <Button
                isSuccess
                successText="Link"
                variant="link"
            />
        </Flex>
    );
}

type SaveStatus = "idle" | "loading" | "success";

export function SuccessFlow() {
    const [status, setStatus] = useState<SaveStatus>("idle");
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

export function Error() {
    return (
        <Flex
            gap={2}
            wrapped
        >
            <Button
                isError
                variant="primary"
            >
                Save
            </Button>
            <Button
                errorText="Failed"
                isError
                variant="outline"
            >
                Save
            </Button>
            <Button
                errorIcon={<IoClose />}
                errorText="Dismissed"
                isError
                variant="ghost"
            >
                Mark as done
            </Button>
            <IconButton
                aria-label="Copy"
                icon={<IoCopyOutline />}
                isError
                variant="outline"
            />
        </Flex>
    );
}

export function ErrorVariants() {
    return (
        <Flex
            gap={2}
            wrapped
        >
            <Button
                errorText="Primary"
                isError
                variant="primary"
            />
            <Button
                errorText="Secondary"
                isError
                variant="secondary"
            />
            <Button
                errorText="Danger"
                isError
                variant="danger"
            />
            <Button
                errorText="Danger Subtle"
                isError
                variant="dangerSubtle"
            />
            <Button
                errorText="Solid"
                isError
                variant="solid"
            />
            <Button
                errorText="Outline"
                isError
                variant="outline"
            />
            <Button
                errorText="Filled Outline"
                isError
                variant="filledOutline"
            />
            <Button
                errorText="Ghost"
                isError
                variant="ghost"
            />
            <Button
                errorText="Link"
                isError
                variant="link"
            />
        </Flex>
    );
}

type ErrorFlowStatus = "idle" | "loading" | "error";

export function ErrorFlow() {
    const [status, setStatus] = useState<ErrorFlowStatus>("idle");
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

type WidthDemoStatus = "idle" | "loading" | "success" | "error";

export function StatusWidthPreservation() {
    const [status, setStatus] = useState<WidthDemoStatus>("idle");

    return (
        <Flex
            direction="column"
            gap={3}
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
                <IconButton
                    aria-label="Copy"
                    icon={<IoCopyOutline />}
                    isError={status === "error"}
                    isLoading={status === "loading"}
                    isSuccess={status === "success"}
                    variant="outline"
                />
            </Flex>
        </Flex>
    );
}

export function DisableRipple() {
    return (
        <Button
            disableRipple
            w="fit-content"
        >
            Disabled Ripple
        </Button>
    );
}

export function ButtonGroup() {
    return (
        <Group attached>
            <Button variant="outline">Button 1</Button>
            <Button variant="outline">Button 2</Button>
            <Button variant="outline">Button 3</Button>
        </Group>
    );
}

export function PendingAsync() {
    return (
        <Flex
            gap={3}
            wrapped
        >
            <Button
                onClick={() => new Promise((resolve) => setTimeout(resolve, 1500))}
                pendingAnnouncement="Saving"
                variant="primary"
            >
                {(state) => (state.pending ? "Saving…" : "Async Save")}
            </Button>
            <Button
                disabled
                focusableWhenDisabled
                variant="outline"
            >
                Focusable Disabled
            </Button>
        </Flex>
    );
}

export function AsLink() {
    return (
        <Flex
            gap={2}
            wrapped
        >
            <Button
                render={<a href="#docs" />}
                variant="primary"
            >
                Via render
            </Button>
            <Button
                asChild
                variant="outline"
            >
                <a href="#docs">Via asChild</a>
            </Button>
        </Flex>
    );
}
