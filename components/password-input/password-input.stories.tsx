import { Button, Field, HStack, PasswordInput, Text, VStack } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { useState } from "react";

export default {
    title: "Password Input"
} satisfies Meta;

export function Base() {
    return (
        <PasswordInput.Root name="password">
            <PasswordInput.Input placeholder="Enter password" />
            <PasswordInput.Toggle />
        </PasswordInput.Root>
    );
}

export function Variants() {
    return (
        <VStack
            alignItems="flex-start"
            maxW="sm"
            w="full"
        >
            {(["outline", "filled", "flushed", "filledOutline"] as const).map((variant) => (
                <PasswordInput.Root
                    defaultValue="maple-orbit-42"
                    key={variant}
                    variant={variant}
                />
            ))}
        </VStack>
    );
}

export function Sizes() {
    return (
        <VStack
            alignItems="flex-start"
            maxW="sm"
            w="full"
        >
            {(["sm", "md", "lg", "xl", "2xl"] as const).map((size) => (
                <PasswordInput.Root
                    defaultValue="maple-orbit-42"
                    key={size}
                    size={size}
                />
            ))}
        </VStack>
    );
}

export function Controlled() {
    const [value, setValue] = useState("secret-pass");
    const [visible, setVisible] = useState(false);

    return (
        <VStack
            alignItems="flex-start"
            maxW="sm"
            w="full"
        >
            <Text fontSize="sm">
                Length: {value.length} — {visible ? "Visible" : "Hidden"}
            </Text>
            <HStack gap={2}>
                <Button
                    onClick={() => setVisible((prev) => !prev)}
                    size="sm"
                    variant="outline"
                >
                    {visible ? "Hide" : "Show"}
                </Button>
                <Button
                    onClick={() => setValue("")}
                    size="sm"
                    variant="outline"
                >
                    Clear
                </Button>
            </HStack>
            <PasswordInput.Root
                onValueChange={(next) => setValue(next)}
                onVisibleChange={(next) => setVisible(next)}
                value={value}
                visible={visible}
            />
        </VStack>
    );
}

export function DefaultVisible() {
    return (
        <PasswordInput.Root
            autoComplete="new-password"
            defaultValue="maple-orbit-42"
            defaultVisible
            maxW="sm"
        />
    );
}

export function WithField() {
    return (
        <Field.Root
            maxW="sm"
            required
        >
            <Field.Label>Password</Field.Label>
            <PasswordInput.Root
                autoComplete="new-password"
                name="password"
            >
                <PasswordInput.Input placeholder="Create a password" />
                <PasswordInput.Toggle />
            </PasswordInput.Root>
            <Field.Hint>Use at least 8 characters.</Field.Hint>
        </Field.Root>
    );
}

export function Disabled() {
    return (
        <PasswordInput.Root
            defaultValue="hunter22"
            disabled
            maxW="sm"
        />
    );
}

export function ReadOnly() {
    return (
        <PasswordInput.Root
            autoComplete="off"
            defaultValue="7Hq2-vX9p-Lm4c"
            maxW="sm"
            readOnly
        />
    );
}

export function Invalid() {
    return (
        <PasswordInput.Root
            invalid
            maxW="sm"
        >
            <PasswordInput.Input placeholder="Enter password" />
            <PasswordInput.Toggle />
        </PasswordInput.Root>
    );
}

export function Controller() {
    const [controller] = useState(() => PasswordInput.createPasswordInputController());

    return (
        <VStack
            alignItems="flex-start"
            gap={3}
            maxW="sm"
            w="full"
        >
            <HStack gap={2}>
                <Button
                    onClick={() => controller.toggleVisible()}
                    size="xs"
                    variant="outline"
                >
                    Toggle Visibility
                </Button>
                <Button
                    onClick={() => controller.clear()}
                    size="xs"
                    variant="outline"
                >
                    Clear
                </Button>
                <Button
                    onClick={() => controller.focus()}
                    size="xs"
                    variant="outline"
                >
                    Focus
                </Button>
            </HStack>
            <PasswordInput.Root
                autoComplete="new-password"
                controller={controller}
                defaultValue="maple-orbit-42"
            />
        </VStack>
    );
}

export function CapsLock() {
    return (
        <PasswordInput.Root maxW="sm">
            {(state) => (
                <>
                    <PasswordInput.Input placeholder="Try pressing Caps Lock" />
                    {state.capsLock ? (
                        <Text
                            color="warning"
                            fontSize="xs"
                            pe={2}
                        >
                            CAPS
                        </Text>
                    ) : null}
                    <PasswordInput.Toggle />
                </>
            )}
        </PasswordInput.Root>
    );
}
