"use client";

import { Button, Field, HStack, PasswordInput, Text, VStack } from "@/ui";
import { useState } from "react";
import { LuCheck, LuLock, LuX } from "react-icons/lu";
import { DemoLog, useDemoLog } from "./demo-log";

const rules = [
    {
        label: "At least 8 characters",
        test: (password: string) => password.length >= 8
    },
    {
        label: "Contains a number",
        test: (password: string) => /\d/.test(password)
    },
    {
        label: "Uppercase and lowercase letters",
        test: (password: string) => /[a-z]/.test(password) && /[A-Z]/.test(password)
    }
];

export function ControlledPasswordInput() {
    const [visible, setVisible] = useState(false);
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="start"
            gap={3}
            maxW="sm"
            w="full"
        >
            <HStack gap={2}>
                <Button
                    onClick={() => setVisible((prev) => !prev)}
                    size="sm"
                    variant="outline"
                >
                    {visible ? "Hide" : "Show"}
                </Button>
                <Text fontSize="sm">State: {visible ? "Shown" : "Hidden"}</Text>
            </HStack>
            <PasswordInput.Root
                defaultValue="maple-orbit-42"
                onVisibleChange={(next, details) => {
                    setVisible(next);
                    log(`${next ? "Shown" : "Hidden"} (${details.reason})`);
                }}
                visible={visible}
            />
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function PasswordChecklistDemo() {
    const [password, setPassword] = useState("");

    return (
        <VStack
            align="start"
            gap={3}
            maxW="sm"
            w="full"
        >
            <Field.Root name="new-password">
                <Field.Label>Create a password</Field.Label>
                <PasswordInput.Root
                    autoComplete="new-password"
                    onValueChange={(next) => setPassword(next)}
                    value={password}
                >
                    <PasswordInput.Input placeholder="Enter a strong password" />
                    <PasswordInput.Toggle />
                </PasswordInput.Root>
            </Field.Root>
            <VStack
                align="start"
                gap={1}
            >
                {rules.map((rule) => {
                    const passed = rule.test(password);
                    return (
                        <HStack
                            gap={2}
                            key={rule.label}
                        >
                            {passed ? (
                                <LuCheck
                                    aria-hidden="true"
                                    color="var(--colors-success)"
                                />
                            ) : (
                                <LuX
                                    aria-hidden="true"
                                    color="var(--colors-fg-medium)"
                                />
                            )}
                            <Text
                                color={passed ? "fg" : "fg.medium"}
                                fontSize="sm"
                            >
                                {rule.label}
                            </Text>
                        </HStack>
                    );
                })}
            </VStack>
        </VStack>
    );
}

export function PasswordCapsLockDemo() {
    return (
        <Field.Root
            maxW="sm"
            name="password"
        >
            <Field.Label>Password</Field.Label>
            <PasswordInput.Root>
                {(state) => (
                    <>
                        <PasswordInput.Input placeholder="Try pressing Caps Lock" />
                        {state.capsLock ? (
                            <LuLock
                                aria-label="Caps Lock is on"
                                color="var(--colors-warning)"
                            />
                        ) : null}
                        <PasswordInput.Toggle />
                    </>
                )}
            </PasswordInput.Root>
            <Field.Hint>A lock icon appears while Caps Lock is active.</Field.Hint>
        </Field.Root>
    );
}

export function PasswordControllerDemo() {
    const [controller] = useState(() => PasswordInput.createPasswordInputController());
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="start"
            gap={3}
            maxW="sm"
            w="full"
        >
            <HStack
                gap={2}
                wrapped
            >
                <Button
                    onClick={() => {
                        controller.setValue("plum-kettle-orbit-42");
                        controller.setVisible(true);
                    }}
                    size="sm"
                    variant="outline"
                >
                    Suggest
                </Button>
                <Button
                    onClick={() => controller.toggleVisible()}
                    size="sm"
                    variant="outline"
                >
                    Toggle
                </Button>
                <Button
                    onClick={() => controller.clear()}
                    size="sm"
                    variant="outline"
                >
                    Clear
                </Button>
                <Button
                    onClick={() =>
                        log(
                            `${controller.getValue().length} chars, ${controller.isVisible() ? "shown" : "hidden"}`
                        )
                    }
                    size="sm"
                    variant="outline"
                >
                    Read
                </Button>
                <Button
                    onClick={() => controller.focus()}
                    size="sm"
                    variant="outline"
                >
                    Focus
                </Button>
            </HStack>
            <PasswordInput.Root
                autoComplete="new-password"
                controller={controller}
            />
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function PasswordFormDemo() {
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="start"
            gap={3}
            maxW="sm"
            w="full"
        >
            <form
                onReset={() => log("Form reset")}
                onSubmit={(event) => {
                    event.preventDefault();
                    const data = new FormData(event.currentTarget);
                    const length = String(data.get("password") ?? "").length;
                    log(`Submitted password (${length} characters)`);
                }}
                style={{ width: "100%" }}
            >
                <VStack
                    align="start"
                    gap={3}
                    w="full"
                >
                    <Field.Root required>
                        <Field.Label>Password</Field.Label>
                        <PasswordInput.Root
                            name="password"
                            required
                        >
                            <PasswordInput.Input placeholder="Enter password" />
                            <PasswordInput.Toggle />
                        </PasswordInput.Root>
                        <Field.Hint>Submitting hides a revealed password automatically.</Field.Hint>
                    </Field.Root>
                    <HStack gap={2}>
                        <Button
                            size="sm"
                            type="submit"
                            variant="primary"
                        >
                            Sign In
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
