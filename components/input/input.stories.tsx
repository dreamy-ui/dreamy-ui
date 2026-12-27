import {
    Button,
    Field,
    HStack,
    Icon,
    IconButton,
    Input,
    Text,
    VStack,
    createInputController
} from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { type KeyboardEvent, useState } from "react";
import { BiSearch } from "react-icons/bi";
import {
    LuChevronDown,
    LuChevronUp,
    LuEye,
    LuEyeOff,
    LuMinus,
    LuPlus,
    LuX
} from "react-icons/lu";

export default {
    title: "Input"
} satisfies Meta;

export function Base() {
    return <Input placeholder="Enter your username" />;
}

export function Sizes() {
    return (
        <VStack w="full">
            <Input
                placeholder="Enter your username"
                size="sm"
            />
            <Input
                placeholder="Enter your username"
                size="md"
            />
            <Input
                placeholder="Enter your username"
                size="lg"
            />
            <Input
                placeholder="Enter your username"
                size="xl"
            />
            <Input
                placeholder="Enter your username"
                size="2xl"
            />
        </VStack>
    );
}

export function Variants() {
    return (
        <VStack w="full">
            <Input
                placeholder="Enter your username"
                variant="outline"
            />
            <Input
                placeholder="Enter your username"
                variant="filled"
            />
            <Input
                placeholder="Enter your username"
                variant="flushed"
            />
            <Input
                placeholder="Enter your username"
                variant="filledOutline"
            />
        </VStack>
    );
}

export function Invalid() {
    return (
        <VStack w="full">
            <Input
                aria-invalid
                placeholder="Enter your username"
                variant="outline"
            />
            <Input
                aria-invalid
                placeholder="Enter your username"
                variant="filled"
            />
            <Input
                aria-invalid
                placeholder="Enter your username"
                variant="flushed"
            />
            <Input
                aria-invalid
                placeholder="Enter your username"
                variant="filledOutline"
            />
        </VStack>
    );
}

export function InputGroup_() {
    return (
        <>
            <Input.Group>
                <Input.StartAddon>
                    <Icon
                        boxSize="5"
                        color="fg.medium"
                        render={<BiSearch />}
                    />
                </Input.StartAddon>
                <Input
                    ps="10"
                    placeholder="Search for..."
                />
            </Input.Group>

            <Input.Group>
                <Input.Prefix>$</Input.Prefix>
                <Input placeholder="Product Price" />
            </Input.Group>

            <Input.Group>
                <Input.Prefix>https://</Input.Prefix>
                <Input placeholder="Domain" />
                <Input.Suffix>.com</Input.Suffix>
            </Input.Group>
        </>
    );
}

export function UsageWithField() {
    return (
        <Field.Root>
            <Field.Label>Username</Field.Label>
            <Input placeholder="Enter your username" />
            <Field.Hint>Username should not contain special characters.</Field.Hint>
        </Field.Root>
    );
}

export function ClearableGroup() {
    return (
        <Input.Group>
            <Input.Prefix>https://</Input.Prefix>
            <Input
                defaultValue="dreamy-ui.com"
                placeholder="example.com"
            />
            <Input.Clear aria-label="Clear website">
                <LuX aria-hidden="true" />
            </Input.Clear>
        </Input.Group>
    );
}

export function DisabledAndReadOnly() {
    return (
        <VStack
            align="start"
            gap={3}
            w="sm"
        >
            <Input
                defaultValue="disabled@example.com"
                disabled
                type="email"
            />
            <Input
                readOnly
                value="example.com/profile"
            />
        </VStack>
    );
}

export function Controlled() {
    const [value, setValue] = useState("Hollis Grant");

    return (
        <VStack
            align="start"
            gap={2}
            w="sm"
        >
            <Text fontSize="sm">Value: {value}</Text>
            <Input
                onValueChange={(next) => setValue(next)}
                value={value}
            />
        </VStack>
    );
}

export function Filtered() {
    return (
        <Input
            inputMode="numeric"
            maxLength={6}
            onValueChange={(value, details) => {
                if (!/^\d*$/.test(value)) details.cancel();
            }}
            placeholder="Digits only (max 6)"
        />
    );
}

export function Controller() {
    const [controller] = useState(() => createInputController());

    return (
        <VStack
            align="start"
            gap={3}
            w="sm"
        >
            <HStack gap={2}>
                <Button
                    onClick={() => controller.setValue("On my way!")}
                    size="xs"
                    variant="outline"
                >
                    Quick Reply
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
            <Input
                aria-label="Message"
                controller={controller}
                placeholder="Type a message..."
            />
        </VStack>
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
        </Field.Root>
    );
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
        </Field.Root>
    );
}
