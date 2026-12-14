import {
    Button,
    Field,
    HStack,
    IconButton,
    Input,
    PinInput,
    Text,
    VStack,
    createInputController
} from "@/ui";
import { type KeyboardEvent, useState } from "react";
import {
    LuChevronDown,
    LuChevronUp,
    LuEye,
    LuEyeOff,
    LuMinus,
    LuPlus,
    LuX
} from "react-icons/lu";
import { DemoLog, useDemoLog } from "./demo-log";

export function ClearableInput() {
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="stretch"
            gap={4}
            maxW="sm"
            w="full"
        >
            <Field.Root name="website">
                <Field.Label>Website</Field.Label>
                <Input.Group w="full">
                    <Input.Prefix>https://</Input.Prefix>
                    <Input
                        defaultValue="hollisgrant.com"
                        onValueChange={(value, details) =>
                            log(`${value ? `“${value}”` : "Empty"} (${details.reason})`)
                        }
                        placeholder="example.com"
                    />
                    <Input.Clear aria-label="Clear website">
                        <LuX aria-hidden="true" />
                    </Input.Clear>
                </Input.Group>
                <Field.Hint>Shown on your public profile.</Field.Hint>
            </Field.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function PasswordInput() {
    const [visible, setVisible] = useState(false);

    return (
        <Field.Root
            maxW="sm"
            name="password"
        >
            <Field.Label>Password</Field.Label>
            <Input.Group w="full">
                <Input
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    type={visible ? "text" : "password"}
                />
                <Input.EndAddon>
                    <IconButton
                        aria-label={visible ? "Hide password" : "Show password"}
                        aria-pressed={visible}
                        icon={
                            visible ? (
                                <LuEyeOff aria-hidden="true" />
                            ) : (
                                <LuEye aria-hidden="true" />
                            )
                        }
                        onClick={() => setVisible((prev) => !prev)}
                        size="xs"
                        type="button"
                        variant="ghost"
                    />
                </Input.EndAddon>
            </Input.Group>
            <Field.Hint>Use at least 8 characters.</Field.Hint>
        </Field.Root>
    );
}

function useNumberInputState({
    defaultValue = 1,
    min = 0,
    max = 10,
    step = 1
}: {
    defaultValue?: number;
    min?: number;
    max?: number;
    step?: number;
}) {
    const [value, setValue] = useState(defaultValue);
    const [text, setText] = useState(String(defaultValue));

    function clamp(next: number) {
        return Math.min(max, Math.max(min, next));
    }

    function stepBy(delta: number) {
        const next = clamp(value + delta);
        setValue(next);
        setText(String(next));
    }

    function commit(raw: string) {
        const parsed = Number(raw);
        if (raw.trim() === "" || Number.isNaN(parsed)) {
            setText(String(value));
            return;
        }
        const next = clamp(parsed);
        setValue(next);
        setText(String(next));
    }

    function handleValueChange(nextText: string) {
        setText(nextText);
        const parsed = Number(nextText);
        if (nextText.trim() !== "" && !Number.isNaN(parsed) && parsed >= min && parsed <= max) {
            setValue(parsed);
        }
    }

    function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
        if (event.key === "ArrowUp") {
            event.preventDefault();
            stepBy(step);
        } else if (event.key === "ArrowDown") {
            event.preventDefault();
            stepBy(-step);
        } else if (event.key === "Enter") {
            commit(text);
        }
    }

    return {
        value,
        text,
        min,
        max,
        step,
        stepBy,
        commit,
        handleValueChange,
        handleKeyDown
    };
}

export function NumberInput() {
    const { value, text, min, max, step, stepBy, commit, handleValueChange, handleKeyDown } =
        useNumberInputState({ defaultValue: 1, min: 0, max: 10, step: 1 });

    return (
        <Field.Root maxW="48">
            <Field.Label>Quantity</Field.Label>
            <Input.Group w="full">
                <Input.Prefix
                    overflow="hidden"
                    p={0}
                    px={0}
                >
                    <IconButton
                        aria-label="Decrease quantity"
                        borderRadius="none"
                        disabled={value <= min}
                        h="full"
                        icon={<LuMinus aria-hidden="true" />}
                        onClick={() => stepBy(-step)}
                        size="sm"
                        type="button"
                        variant="ghost"
                        w={8}
                    />
                </Input.Prefix>
                <Input
                    inputMode="numeric"
                    onBlur={() => commit(text)}
                    onKeyDown={handleKeyDown}
                    onValueChange={handleValueChange}
                    textAlign="center"
                    value={text}
                />
                <Input.Suffix
                    overflow="hidden"
                    p={0}
                    px={0}
                >
                    <IconButton
                        aria-label="Increase quantity"
                        borderRadius="none"
                        disabled={value >= max}
                        h="full"
                        icon={<LuPlus aria-hidden="true" />}
                        onClick={() => stepBy(step)}
                        size="sm"
                        type="button"
                        variant="ghost"
                        w={8}
                    />
                </Input.Suffix>
            </Input.Group>
            <Field.Hint>Choose a quantity between 0 and 10.</Field.Hint>
        </Field.Root>
    );
}

export function NumberInputChevrons() {
    const { value, text, min, max, step, stepBy, commit, handleValueChange, handleKeyDown } =
        useNumberInputState({ defaultValue: 25, min: 0, max: 100, step: 5 });

    return (
        <Field.Root maxW="48">
            <Field.Label>Amount</Field.Label>
            <Input.Group w="full">
                <Input
                    inputMode="numeric"
                    onBlur={() => commit(text)}
                    onKeyDown={handleKeyDown}
                    onValueChange={handleValueChange}
                    value={text}
                />
                <Input.Suffix
                    alignItems="stretch"
                    flexDirection="column"
                    overflow="hidden"
                    p={0}
                    px={0}
                >
                    <Button
                        aria-label="Increase amount"
                        borderBottom="1px solid"
                        borderColor="border"
                        borderRadius="none"
                        disabled={value >= max}
                        flex={1}
                        h="auto"
                        minH={0}
                        minW={0}
                        onClick={() => stepBy(step)}
                        px={2}
                        py={0}
                        size="xs"
                        type="button"
                        variant="ghost"
                    >
                        <LuChevronUp
                            aria-hidden="true"
                            size={12}
                        />
                    </Button>
                    <Button
                        aria-label="Decrease amount"
                        borderRadius="none"
                        disabled={value <= min}
                        flex={1}
                        h="auto"
                        minH={0}
                        minW={0}
                        onClick={() => stepBy(-step)}
                        px={2}
                        py={0}
                        size="xs"
                        type="button"
                        variant="ghost"
                    >
                        <LuChevronDown
                            aria-hidden="true"
                            size={12}
                        />
                    </Button>
                </Input.Suffix>
            </Input.Group>
            <Field.Hint>Steps by 5 between 0 and 100.</Field.Hint>
        </Field.Root>
    );
}

export function DisabledAndReadOnlyInputs() {
    return (
        <VStack
            align="stretch"
            gap={4}
            maxW="sm"
            w="full"
        >
            <Field.Root disabled>
                <Field.Label>Email</Field.Label>
                <Input
                    defaultValue="hollis@example.com"
                    type="email"
                />
            </Field.Root>
            <Field.Root>
                <Field.Label>Profile URL</Field.Label>
                <Input
                    readOnly
                    value="example.com/hollis"
                />
            </Field.Root>
        </VStack>
    );
}

export function ValidationInput() {
    const { entries, log, clear } = useDemoLog();
    const [emailTaken, setEmailTaken] = useState(false);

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
                    const email = String(data.get("email") ?? "");
                    if (email === "taken@example.com") {
                        setEmailTaken(true);
                        log("Rejected taken@example.com");
                        return;
                    }
                    log(`Submitted email=${email}`);
                }}
            >
                <VStack
                    align="start"
                    gap={3}
                >
                    <Field.Root
                        invalid={emailTaken ? true : undefined}
                        name="email"
                    >
                        <Field.Label>Email</Field.Label>
                        <Input
                            onValueChange={() => setEmailTaken(false)}
                            placeholder="hollis@example.com"
                            required
                            type="email"
                        />
                        <Field.Error match="valueMissing">Enter your email address.</Field.Error>
                        <Field.Error match="typeMismatch">
                            Enter a valid email address.
                        </Field.Error>
                        {emailTaken ? (
                            <Field.Error match>That email is already in use.</Field.Error>
                        ) : null}
                    </Field.Root>
                    <Button
                        size="sm"
                        type="submit"
                    >
                        Submit
                    </Button>
                </VStack>
            </form>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function ControlledInput() {
    const { entries, log, clear } = useDemoLog();
    const [name, setName] = useState("Hollis Grant");

    return (
        <VStack
            align="stretch"
            gap={4}
            maxW="sm"
            w="full"
        >
            <Field.Root>
                <Field.Label>Name</Field.Label>
                <Input
                    onValueChange={(value, details) => {
                        setName(value);
                        log(`${value ? `“${value}”` : "Empty"} (${details.reason})`);
                    }}
                    value={name}
                />
            </Field.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function FilteredInput() {
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="stretch"
            gap={4}
            maxW="sm"
            w="full"
        >
            <Field.Root>
                <Field.Label>6-digit numeric code</Field.Label>
                <Input
                    inputMode="numeric"
                    maxLength={6}
                    onValueChange={(value, details) => {
                        if (!/^\d*$/.test(value)) {
                            details.cancel();
                            log(`Canceled non-digit input (${details.reason})`);
                            return;
                        }
                        log(`${value || "Empty"} (${details.reason})`);
                    }}
                    placeholder="Only digits allowed"
                />
                <Field.Hint>Letters and symbols are rejected with details.cancel().</Field.Hint>
            </Field.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function ControllerInput() {
    const { entries, log, clear } = useDemoLog();
    const [message] = useState(() => createInputController());

    return (
        <VStack
            align="stretch"
            gap={4}
            maxW="sm"
            w="full"
        >
            <HStack gap={2}>
                <Button
                    onClick={() => message.setValue("On my way!")}
                    size="xs"
                    variant="outline"
                >
                    Quick Reply
                </Button>
                <Button
                    onClick={() => message.clear()}
                    size="xs"
                    variant="outline"
                >
                    Clear
                </Button>
                <Button
                    onClick={() => message.focus()}
                    size="xs"
                    variant="outline"
                >
                    Focus
                </Button>
            </HStack>
            <Input
                aria-label="Message"
                controller={message}
                onValueChange={(value, details) =>
                    log(`${value ? `“${value}”` : "Empty"} (${details.reason})`)
                }
                placeholder="Type a message..."
            />
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function ControlledPinInput() {
    const [pin, setPin] = useState("2137");

    return (
        <PinInput.Root
            aria-label="PIN code"
            onValueChange={setPin}
            value={pin}
        >
            <PinInput.Field />
            <PinInput.Field />
            <PinInput.Field />
            <PinInput.Field />
        </PinInput.Root>
    );
}

export function PinInputPattern() {
    return (
        <VStack
            align="start"
            gap={4}
            w="full"
        >
            <Field.Root>
                <Field.Label>Recovery code (alphanumeric)</Field.Label>
                <PinInput.Root
                    maxLength={8}
                    pattern="alphanumeric"
                >
                    <PinInput.Group>
                        <PinInput.Field />
                        <PinInput.Field />
                        <PinInput.Field />
                        <PinInput.Field />
                    </PinInput.Group>
                    <PinInput.Separator />
                    <PinInput.Group>
                        <PinInput.Field />
                        <PinInput.Field />
                        <PinInput.Field />
                        <PinInput.Field />
                    </PinInput.Group>
                </PinInput.Root>
            </Field.Root>

            <Field.Root>
                <Field.Label>Device code (hexadecimal)</Field.Label>
                <PinInput.Root
                    inputMode="text"
                    maxLength={6}
                    pattern={/[0-9A-F]/i}
                >
                    <PinInput.Field />
                    <PinInput.Field />
                    <PinInput.Field />
                    <PinInput.Field />
                    <PinInput.Field />
                    <PinInput.Field />
                </PinInput.Root>
                <Field.Hint>Accepts 0–9 and A–F only.</Field.Hint>
            </Field.Root>
        </VStack>
    );
}

export function PinInputValidation() {
    const [invalid, setInvalid] = useState(true);

    return (
        <Field.Root invalid={invalid}>
            <Field.Label>Verification code</Field.Label>
            <PinInput.Root
                defaultValue="482913"
                onValueChange={() => setInvalid(false)}
            >
                <PinInput.Field />
                <PinInput.Field />
                <PinInput.Field />
                <PinInput.Field />
                <PinInput.Field />
                <PinInput.Field />
            </PinInput.Root>
            <Field.Error>That code has expired. Request a new one.</Field.Error>
        </Field.Root>
    );
}

export function PinInputCommit() {
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="start"
            gap={4}
            maxW="sm"
            w="full"
        >
            <Field.Root>
                <Field.Label>Verification code</Field.Label>
                <PinInput.Root
                    onValueChange={(value, details) =>
                        log(`Change: ${value || "Empty"} (${details.reason})`)
                    }
                    onValueCommit={(value, details) =>
                        log(`Commit: ${value} (${details.reason})`)
                    }
                >
                    <PinInput.Field />
                    <PinInput.Field />
                    <PinInput.Field />
                    <PinInput.Field />
                    <PinInput.Field />
                    <PinInput.Field />
                </PinInput.Root>
            </Field.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function PinInputForm() {
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="start"
            gap={4}
            maxW="md"
            w="full"
        >
            <form
                id="verify-sign-in"
                onSubmit={(event) => {
                    event.preventDefault();
                    const pairs = [...new FormData(event.currentTarget)].map(
                        ([name, value]) => `${name}=${String(value)}`
                    );
                    log(`Submitted ${pairs.join(", ")}`);
                }}
            >
                <Field.Root>
                    <Field.Label>Verification code</Field.Label>
                    <PinInput.Root
                        name="code"
                        required
                    >
                        <PinInput.Field />
                        <PinInput.Field />
                        <PinInput.Field />
                        <PinInput.Field />
                        <PinInput.Field />
                        <PinInput.Field />
                    </PinInput.Root>
                    <Field.Hint>Enter the six-digit code we sent to your email.</Field.Hint>
                    <Field.Error />
                </Field.Root>
            </form>
            <HStack gap={2}>
                <Button
                    form="verify-sign-in"
                    size="sm"
                    type="reset"
                    variant="outline"
                >
                    Reset
                </Button>
                <Button
                    form="verify-sign-in"
                    size="sm"
                    type="submit"
                >
                    Verify
                </Button>
            </HStack>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function PinInputController() {
    const { entries, log, clear } = useDemoLog();
    const [code] = useState(() => PinInput.createOTPInputController());

    return (
        <VStack
            align="start"
            gap={4}
            maxW="sm"
            w="full"
        >
            <HStack gap={2}>
                <Button
                    onClick={() => code.setValue("123456")}
                    size="xs"
                    variant="outline"
                >
                    Fill
                </Button>
                <Button
                    onClick={() => code.clear()}
                    size="xs"
                    variant="outline"
                >
                    Clear
                </Button>
                <Button
                    onClick={() => log(`Read: ${code.getValue() || "Empty"}`)}
                    size="xs"
                    variant="outline"
                >
                    Read
                </Button>
                <Button
                    onClick={() => code.focus()}
                    size="xs"
                    variant="outline"
                >
                    Focus
                </Button>
            </HStack>
            <PinInput.Root
                aria-label="Verification code"
                controller={code}
                onValueChange={(value, details) =>
                    log(`${value || "Empty"} (${details.reason})`)
                }
            >
                <PinInput.Field />
                <PinInput.Field />
                <PinInput.Field />
                <PinInput.Field />
                <PinInput.Field />
                <PinInput.Field />
            </PinInput.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function PinInputCustomSlot() {
    return (
        <Field.Root>
            <Field.Label>Custom slot rendering</Field.Label>
            <PinInput.Root defaultValue="42">
                {[0, 1, 2, 3].map((index) => (
                    <PinInput.Field key={index}>
                        {(state) => (
                            <Text
                                fontWeight={state.char ? "bold" : "normal"}
                                opacity={state.char ? 1 : 0.4}
                            >
                                {state.char ?? "•"}
                            </Text>
                        )}
                    </PinInput.Field>
                ))}
            </PinInput.Root>
        </Field.Root>
    );
}
