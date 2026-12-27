import {
    Button,
    Checkbox,
    CheckboxGroup,
    HStack,
    Text,
    VStack,
    createCheckboxController,
    createCheckboxGroupController
} from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { useState } from "react";
import { LuCheck, LuPlus } from "react-icons/lu";

export default {
    title: "Checkbox"
} satisfies Meta;

export function Base() {
    return <Checkbox>Default</Checkbox>;
}

export function Scheme() {
    return (
        <VStack>
            <Checkbox
                defaultChecked
                scheme="primary"
            >
                Primary
            </Checkbox>
            <Checkbox
                defaultChecked
                scheme="secondary"
            >
                Secondary
            </Checkbox>
            <Checkbox
                defaultChecked
                scheme="success"
            >
                Success
            </Checkbox>
            <Checkbox
                defaultChecked
                scheme="warning"
            >
                Warning
            </Checkbox>
            <Checkbox
                defaultChecked
                scheme="error"
            >
                Error
            </Checkbox>
            <Checkbox
                defaultChecked
                scheme="info"
            >
                Info
            </Checkbox>
            <Checkbox
                defaultChecked
                scheme="none"
            >
                None
            </Checkbox>
        </VStack>
    );
}

export function Variant() {
    return (
        <VStack align="start">
            <HStack gap={4}>
                <Checkbox variant="outline">Outline</Checkbox>
                <Checkbox
                    defaultChecked
                    variant="outline"
                >
                    Outline (checked)
                </Checkbox>
            </HStack>
            <HStack gap={4}>
                <Checkbox variant="solid">Solid</Checkbox>
                <Checkbox
                    defaultChecked
                    variant="solid"
                >
                    Solid (checked)
                </Checkbox>
            </HStack>
        </VStack>
    );
}

export function States() {
    return (
        <VStack align="start">
            <Checkbox defaultChecked="indeterminate">Indeterminate</Checkbox>
            <Checkbox disabled>Disabled</Checkbox>
            <Checkbox
                defaultChecked
                disabled
            >
                Disabled checked
            </Checkbox>
            <Checkbox
                defaultChecked
                readOnly
            >
                Read only
            </Checkbox>
            <Checkbox required>Required</Checkbox>
            <Checkbox invalid>Invalid</Checkbox>
        </VStack>
    );
}

export function Size() {
    return (
        <VStack>
            <Checkbox size="sm">Small</Checkbox>
            <Checkbox size="md">Medium</Checkbox>
            <Checkbox size="lg">Large</Checkbox>
        </VStack>
    );
}

export function Controlled() {
    const [isChecked, setIsChecked] = useState(false);

    return (
        <>
            <Text>Selected: {isChecked ? "true" : "false"}</Text>
            <Checkbox
                checked={isChecked}
                onCheckedChange={(checked) => setIsChecked(checked === true)}
            >
                Controlled
            </Checkbox>
        </>
    );
}

export function CheckboxGroupControl() {
    const [value, setValue] = useState<string[]>(["1"]);

    return (
        <>
            <Text>Selected: {value.join(", ")}</Text>
            <CheckboxGroup
                onValueChange={(nextValue) => setValue(nextValue)}
                value={value}
            >
                <Checkbox value="1">Option 1</Checkbox>
                <Checkbox value="2">Option 2</Checkbox>
                <Checkbox value="3">Option 3</Checkbox>
            </CheckboxGroup>
        </>
    );
}

export function ParentCheckbox() {
    const items = ["cheese", "mushrooms", "olives"];

    return (
        <CheckboxGroup
            allValues={items}
            aria-label="Toppings"
            defaultValue={["cheese"]}
            gap={2}
        >
            <Checkbox parent>Select all</Checkbox>
            <VStack
                align="start"
                gap={1.5}
                ps={6}
            >
                {items.map((item) => (
                    <Checkbox
                        key={item}
                        value={item}
                    >
                        {item}
                    </Checkbox>
                ))}
            </VStack>
        </CheckboxGroup>
    );
}

export function Controllers() {
    const [cbCtrl] = useState(() => createCheckboxController());
    const [grpCtrl] = useState(() => createCheckboxGroupController<string>());

    return (
        <VStack
            align="start"
            gap={4}
        >
            <HStack gap={2}>
                <Button
                    onClick={() => cbCtrl.toggle()}
                    size="xs"
                    variant="outline"
                >
                    Toggle Single
                </Button>
                <Button
                    onClick={() => grpCtrl.setValue(["a", "b"])}
                    size="xs"
                    variant="outline"
                >
                    Select Group
                </Button>
            </HStack>
            <Checkbox controller={cbCtrl}>Single Checkbox</Checkbox>
            <CheckboxGroup
                aria-label="Group"
                controller={grpCtrl}
            >
                <Checkbox value="a">A</Checkbox>
                <Checkbox value="b">B</Checkbox>
            </CheckboxGroup>
        </VStack>
    );
}

export function CustomRender() {
    return (
        <HStack gap={2}>
            {["Design", "Engineering"].map((topic) => (
                <Checkbox
                    key={topic}
                    render={(props, state) => (
                        <Button
                            {...props}
                            size="sm"
                            variant={state.checked ? "solid" : "outline"}
                        >
                            {state.checked ? <LuCheck /> : <LuPlus />}
                            {topic}
                        </Button>
                    )}
                />
            ))}
        </HStack>
    );
}
