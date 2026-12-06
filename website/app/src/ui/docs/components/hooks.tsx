import { Button } from "@/ui";
import { Flex } from "@/ui";
import { Modal } from "@/ui";
import { HStack } from "@/ui";
import { Text } from "@/ui";
import {
    useActionKey,
    useCanUseDOM,
    useClipboard,
    useColorMode,
    useControllable,
    useControllableState,
    useEventListener,
    useFocusRing,
    useReducedMotion,
    useSteps,
    useToast,
    useUpdateEffect
} from "@dreamy-ui/react";
import { useCallback, useRef, useState } from "react";

export function UseColorMode() {
    const { colorMode, setColorMode, toggleColorMode } = useColorMode();

    return (
        <Flex
            col
            gap={2}
        >
            <Text>Current color mode: {colorMode}</Text>
            <Flex
                gap={2}
                wrapped
            >
                <Button onClick={() => setColorMode("light")}>Light</Button>
                <Button onClick={() => setColorMode("dark")}>Dark</Button>
                <Button onClick={toggleColorMode}>Toggle</Button>
            </Flex>
        </Flex>
    );
}

export function UseReducedMotion() {
    const isReducedMotion = useReducedMotion();

    return <Text>Is reduced motion: {isReducedMotion ? "Yes" : "No"}</Text>;
}

export function UseCanUseDOM() {
    const canUseDOM = useCanUseDOM();

    return <Text>Can use DOM: {canUseDOM ? "Yes" : "No"}</Text>;
}

export function UseActionKey() {
    const actionKey = useActionKey();

    return <Text>Action key: {actionKey}</Text>;
}

export function UseEventListener() {
    const [count, setCount] = useState(0);
    const targetRef = useRef<HTMLButtonElement>(null);

    useEventListener(
        "click",
        () => {
            setCount((prev) => prev + 1);
        },
        () => targetRef.current
    );

    return (
        <HStack gap={3}>
            <Button
                ref={targetRef}
                size={"sm"}
                variant={"outline"}
            >
                Click target
            </Button>
            <Text size={"sm"}>Target clicks: {count}</Text>
        </HStack>
    );
}

export function UseControllable() {
    const { toast } = useToast();
    const { isOpen, onOpen, onClose, onToggle, isControlled } = useControllable({
        defaultIsOpen: false,
        onClose: () =>
            toast({
                title: "Close",
                status: "error"
            }),
        onOpen: () =>
            toast({
                title: "Open",
                status: "success"
            })
    });

    return (
        <Flex
            col
            gap={2}
        >
            <Flex
                gap={2}
                wrapped
            >
                <Button onClick={onOpen}>Open</Button>
                <Button onClick={onClose}>Close</Button>
                <Button onClick={onToggle}>Toggle</Button>
            </Flex>
            <Text>Is open: {isOpen ? "Yes" : "No"}</Text>
            <Text>Is controlled: {isControlled ? "Yes" : "No"}</Text>
        </Flex>
    );
}

export function UseControllableModal() {
    const { isOpen, onOpen, onClose } = useControllable();

    return (
        <>
            <Text>Is open: {isOpen ? "Yes" : "No"}</Text>
            <Button onClick={onOpen}>Open</Button>
            <Modal.Root
                onOpenChange={(open) => {
                    if (!open) onClose();
                }}
                open={isOpen}
            >
                <Modal.Overlay />
                <Modal.Content>
                    <Modal.CloseButton />
                    <Modal.Header>Hey!</Modal.Header>
                    <Modal.Body>
                        <Text>This is a modal body</Text>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button onClick={onClose}>Close</Button>
                    </Modal.Footer>
                </Modal.Content>
            </Modal.Root>
        </>
    );
}

export function UseUpdateEffect() {
    const { toast } = useToast();
    const [count, setCount] = useState(0);

    useUpdateEffect(() => {
        toast({
            title: `Count updated to ${count}`,
            status: "info"
        });
    }, [count]);

    return (
        <HStack gap={3}>
            <Button
                onClick={() => setCount((prev) => prev + 1)}
                size={"sm"}
            >
                Increment
            </Button>
            <Text size={"sm"}>Count: {count}</Text>
        </HStack>
    );
}

export function UseControllableState() {
    const [value, setValue] = useControllableState({
        defaultValue: 1
    });

    return (
        <HStack gap={3}>
            <Button
                onClick={() => setValue((prev) => Math.max(0, prev - 1))}
                size={"sm"}
                variant={"outline"}
            >
                -
            </Button>
            <Text
                fontFamily={"mono"}
                size={"sm"}
            >
                Value: {value}
            </Text>
            <Button
                onClick={() => setValue((prev) => prev + 1)}
                size={"sm"}
                variant={"outline"}
            >
                +
            </Button>
        </HStack>
    );
}

export function UseSteps() {
    const { step, goToNext, goToPrev, goTo, isFirst, isLast } = useSteps({
        count: 3,
        defaultStep: 0
    });

    return (
        <Flex
            col
            gap={3}
        >
            <Text size={"sm"}>
                Active step: {step + 1} of 3
            </Text>
            <HStack
                gap={2}
                wrapped
            >
                <Button
                    disabled={isFirst}
                    onClick={goToPrev}
                    size={"sm"}
                    variant={"outline"}
                >
                    Previous
                </Button>
                <Button
                    disabled={isLast}
                    onClick={goToNext}
                    size={"sm"}
                    variant={"primary"}
                >
                    Next
                </Button>
                <Button
                    onClick={() => goTo(0)}
                    size={"sm"}
                    variant={"ghost"}
                >
                    Reset
                </Button>
            </HStack>
        </Flex>
    );
}

export function UseFocusRing() {
    const { isFocusVisible, focusProps } = useFocusRing();

    return (
        <HStack gap={3}>
            <Button
                {...(focusProps as any)}
                outline={isFocusVisible ? "2px solid {colors.primary}" : undefined}
                outlineOffset={isFocusVisible ? "2px" : undefined}
                size={"sm"}
                variant={"outline"}
            >
                Tab to focus me
            </Button>
            <Text
                color={"fg.medium"}
                size={"sm"}
            >
                Focus visible: {isFocusVisible ? "Yes" : "No"}
            </Text>
        </HStack>
    );
}

export function UseClipboard() {
    const { toast } = useToast();
    const { copy, copied, error, reset } = useClipboard({
        timeout: 2000
    });

    const handleCopy = useCallback(() => {
        const value = "Hello, world!";
        copy(value);
        toast({
            title: "Copied",
            description: value,
            status: "success"
        });
    }, [copy, toast]);

    return (
        <Flex
            align={"flex-start"}
            col
            gap={2}
        >
            <Text>Copied: {copied ? "Yes" : "No"}</Text>
            <Text>Error: {error ? "Yes" : "No"}</Text>
            <HStack>
                <Button onClick={handleCopy}>Copy</Button>
                <Button onClick={reset}>Reset</Button>
            </HStack>
        </Flex>
    );
}
