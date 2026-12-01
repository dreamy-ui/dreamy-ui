import {
    Button,
    Checkbox,
    CheckboxCard,
    CheckboxGroup,
    type CheckedState,
    Field,
    Group,
    HStack,
    Text,
    VStack,
    createCheckboxController,
    createCheckboxGroupController
} from "@/ui";
import { useState } from "react";
import { LuCheck, LuPlus } from "react-icons/lu";
import { DemoLog, useDemoLog } from "./demo-log";

export function ControlledCheckbox() {
    const [checked, setChecked] = useState(false);

    return (
        <>
            <Text>Selected: {checked ? "true" : "false"}</Text>
            <Checkbox
                checked={checked}
                onCheckedChange={(next) => setChecked(next === true)}
            >
                Controlled
            </Checkbox>
        </>
    );
}

export function ControlledCheckboxCard() {
    const [checked, setChecked] = useState(false);

    return (
        <>
            <Text>Selected: {checked ? "true" : "false"}</Text>
            <CheckboxCard.Root
                checked={checked}
                full
                onCheckedChange={(next) => setChecked(next === true)}
            >
                <CheckboxCard.Header>
                    <CheckboxCard.Title>Controlled</CheckboxCard.Title>
                    <CheckboxCard.Checkbox />
                </CheckboxCard.Header>
                <CheckboxCard.Description>Description for Controlled</CheckboxCard.Description>
            </CheckboxCard.Root>
        </>
    );
}

export function CheckboxGroupControl() {
    const [value, setValue] = useState<string[]>(["1"]);

    return (
        <>
            <Text>Selected: {value.join(", ")}</Text>
            <CheckboxGroup
                onValueChange={(next) => setValue(next)}
                value={value}
            >
                <Checkbox value="1">Option 1</Checkbox>
                <Checkbox value="2">Option 2</Checkbox>
                <Checkbox value="3">Option 3</Checkbox>
            </CheckboxGroup>
        </>
    );
}

export function CheckboxCardGroupControl() {
    const [value, setValue] = useState<string[]>(["1"]);

    return (
        <>
            <Text mb={2}>Selected: {value.join(", ")}</Text>
            <CheckboxGroup
                onValueChange={(next) => setValue(next)}
                value={value}
            >
                <Group
                    full
                    wrapped
                >
                    <CheckboxCard.Root
                        full
                        value="1"
                    >
                        <CheckboxCard.Header>
                            <CheckboxCard.Title>Option 1</CheckboxCard.Title>
                            <CheckboxCard.Checkbox />
                        </CheckboxCard.Header>
                        <CheckboxCard.Description>Description for Option 1</CheckboxCard.Description>
                    </CheckboxCard.Root>
                    <CheckboxCard.Root
                        full
                        value="2"
                    >
                        <CheckboxCard.Header>
                            <CheckboxCard.Title>Option 2</CheckboxCard.Title>
                            <CheckboxCard.Checkbox />
                        </CheckboxCard.Header>
                        <CheckboxCard.Description>Description for Option 2</CheckboxCard.Description>
                    </CheckboxCard.Root>
                    <CheckboxCard.Root
                        full
                        value="3"
                    >
                        <CheckboxCard.Header>
                            <CheckboxCard.Title>Option 3</CheckboxCard.Title>
                            <CheckboxCard.Checkbox />
                        </CheckboxCard.Header>
                        <CheckboxCard.Description>Description for Option 3</CheckboxCard.Description>
                    </CheckboxCard.Root>
                </Group>
            </CheckboxGroup>
        </>
    );
}

export function DescriptionCheckbox() {
    return (
        <Field.Root maxW="md">
            <HStack
                align="start"
                gap={3}
            >
                <Checkbox />
                <VStack
                    align="start"
                    gap={0.5}
                >
                    <Field.Label>Accept terms and conditions</Field.Label>
                    <Field.Hint>
                        By clicking this checkbox, you agree to the terms and conditions.
                    </Field.Hint>
                </VStack>
            </HStack>
        </Field.Root>
    );
}

export function DisabledAndReadOnlyCheckbox() {
    return (
        <VStack
            align="start"
            gap={3}
        >
            <Checkbox defaultChecked>Product updates</Checkbox>
            <Checkbox
                defaultChecked
                disabled
            >
                Security alerts (disabled)
            </Checkbox>
            <Field.Root>
                <HStack
                    align="start"
                    gap={3}
                >
                    <Checkbox
                        defaultChecked
                        name="two-factor"
                        readOnly
                    />
                    <VStack
                        align="start"
                        gap={0.5}
                    >
                        <Field.Label>Require two-factor authentication</Field.Label>
                        <Field.Hint>Your organization requires this setting.</Field.Hint>
                    </VStack>
                </HStack>
            </Field.Root>
        </VStack>
    );
}

export function IndeterminateCheckbox() {
    const [checked, setChecked] = useState<CheckedState>("indeterminate");

    return (
        <HStack gap={4}>
            <Checkbox
                checked={checked}
                onCheckedChange={setChecked}
            >
                Select all
            </Checkbox>
            <Button
                onClick={() => setChecked("indeterminate")}
                size="xs"
                variant="outline"
            >
                Reset to mixed
            </Button>
        </HStack>
    );
}

export function ControllerCheckbox() {
    const { entries, log, clear } = useDemoLog();
    const [updates] = useState(() => createCheckboxController());
    const [checked, setChecked] = useState<CheckedState>(false);

    return (
        <VStack
            align="start"
            gap={4}
            maxW="sm"
            w="full"
        >
            <Button
                onClick={() => updates.toggle()}
                size="xs"
                variant="outline"
            >
                Toggle
            </Button>
            <Checkbox
                checked={checked}
                controller={updates}
                onCheckedChange={(next, details) => {
                    setChecked(next);
                    log(
                        `${next === "indeterminate" ? "Mixed" : next ? "Checked" : "Unchecked"} (${details.reason})`
                    );
                }}
            >
                Email me about product updates
            </Checkbox>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function FormCheckbox() {
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="stretch"
            gap={4}
            maxW="md"
            w="full"
        >
            <form
                onSubmit={(event) => {
                    event.preventDefault();
                    const list = [...new FormData(event.currentTarget)].map(
                        ([name, value]) => `${name}=${String(value)}`
                    );
                    log(list.length ? `Submitted ${list.join("&")}` : "Submitted nothing");
                }}
            >
                <VStack
                    align="start"
                    gap={3}
                >
                    <Checkbox
                        name="terms"
                        required
                        value="yes"
                    >
                        Accept terms and conditions (required)
                    </Checkbox>
                    <Checkbox
                        defaultChecked
                        name="newsletter"
                        value="weekly"
                    >
                        Send me the weekly newsletter
                    </Checkbox>
                    <HStack gap={2}>
                        <Button
                            size="sm"
                            type="submit"
                        >
                            Create Account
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

const toppings = [
    { value: "cheese", label: "Cheese" },
    { value: "mushrooms", label: "Mushrooms" },
    { value: "olives", label: "Olives" },
    { value: "peppers", label: "Peppers" }
];

export function ParentCheckboxGroup() {
    return (
        <CheckboxGroup
            allValues={toppings.map((t) => t.value)}
            aria-label="Toppings"
            defaultValue={["cheese", "olives"]}
            gap={2}
        >
            <Checkbox parent>Select all</Checkbox>
            <VStack
                align="start"
                gap={1.5}
                ps={6}
            >
                {toppings.map((t) => (
                    <Checkbox
                        key={t.value}
                        value={t.value}
                    >
                        {t.label}
                    </Checkbox>
                ))}
            </VStack>
        </CheckboxGroup>
    );
}

const folders = [
    { value: "desktop", label: "Desktop", disabled: true },
    { value: "projects", label: "Projects", disabled: false },
    { value: "downloads", label: "Downloads", disabled: false }
];

export function DisabledCheckboxGroup() {
    return (
        <HStack
            align="start"
            gap={8}
            wrap="wrap"
        >
            <CheckboxGroup
                aria-label="Backups"
                defaultValue={["photos"]}
                disabled
                gap={1.5}
            >
                <Checkbox value="photos">Photos</Checkbox>
                <Checkbox value="documents">Documents</Checkbox>
                <Checkbox value="messages">Messages</Checkbox>
            </CheckboxGroup>

            <CheckboxGroup
                allValues={folders.map((f) => f.value)}
                aria-label="Sync folders"
                defaultValue={["desktop"]}
                gap={2}
            >
                <Checkbox parent>Select all</Checkbox>
                <VStack
                    align="start"
                    gap={1.5}
                    ps={6}
                >
                    {folders.map((folder) => (
                        <Checkbox
                            disabled={folder.disabled}
                            key={folder.value}
                            value={folder.value}
                        >
                            {folder.label}
                        </Checkbox>
                    ))}
                </VStack>
            </CheckboxGroup>
        </HStack>
    );
}

const days = [
    { value: "mon", label: "Monday" },
    { value: "tue", label: "Tuesday" },
    { value: "wed", label: "Wednesday" },
    { value: "thu", label: "Thursday" },
    { value: "fri", label: "Friday" }
];

export function ControllerCheckboxGroup() {
    const { entries, log, clear } = useDemoLog();
    const [schedule] = useState(() => createCheckboxGroupController<string>());
    const [value, setValue] = useState<string[]>(["mon", "tue"]);

    return (
        <VStack
            align="start"
            gap={4}
            maxW="sm"
            w="full"
        >
            <HStack gap={2}>
                <Button
                    onClick={() => schedule.setValue(["mon", "tue", "wed", "thu", "fri"])}
                    size="xs"
                    variant="outline"
                >
                    Select Weekdays
                </Button>
                <Button
                    onClick={() => schedule.setValue([])}
                    size="xs"
                    variant="outline"
                >
                    Clear
                </Button>
            </HStack>
            <CheckboxGroup
                aria-label="Working days"
                controller={schedule}
                gap={1.5}
                onValueChange={(next, details) => {
                    setValue(next);
                    log(`${next.join(", ") || "No days"} (${details.reason})`);
                }}
                value={value}
            >
                {days.map((day) => (
                    <Checkbox
                        key={day.value}
                        value={day.value}
                    >
                        {day.label}
                    </Checkbox>
                ))}
            </CheckboxGroup>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function FormCheckboxGroup() {
    const { entries, log, clear } = useDemoLog();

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
                    const pairs = [...new FormData(event.currentTarget)].map(
                        ([name, value]) => `${name}=${String(value)}`
                    );
                    log(pairs.length ? `Saved ${pairs.join("&")}` : "Saved nothing");
                }}
            >
                <VStack
                    align="start"
                    gap={3}
                >
                    <Field.Root>
                        <Field.Label>Notifications</Field.Label>
                        <Field.Hint>Choose how we tell you about your orders.</Field.Hint>
                        <CheckboxGroup
                            gap={1.5}
                            name="notifications"
                            required
                        >
                            <Checkbox value="email">Email</Checkbox>
                            <Checkbox value="sms">SMS</Checkbox>
                            <Checkbox value="push">Push notifications</Checkbox>
                        </CheckboxGroup>
                        <Field.Error>Choose at least one way to be notified.</Field.Error>
                    </Field.Root>
                    <Button
                        size="sm"
                        type="submit"
                    >
                        Save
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

const topics = [
    { value: "design", label: "Design", checked: true },
    { value: "engineering", label: "Engineering", checked: false },
    { value: "marketing", label: "Marketing", checked: false },
    { value: "sales", label: "Sales", checked: false }
];

export function CustomRenderCheckbox() {
    return (
        <HStack
            gap={2}
            wrap="wrap"
        >
            {topics.map((topic) => (
                <Checkbox
                    defaultChecked={topic.checked}
                    key={topic.value}
                    name="topics"
                    render={(props, state) => (
                        <Button
                            {...props}
                            size="sm"
                            variant={state.checked ? "solid" : "outline"}
                        >
                            {state.checked ? <LuCheck aria-hidden="true" /> : <LuPlus aria-hidden="true" />}
                            {topic.label}
                        </Button>
                    )}
                    value={topic.value}
                />
            ))}
        </HStack>
    );
}

export function CheckboxCardDisabledAndReadOnly() {
    return (
        <Group
            full
            wrapped
        >
            <CheckboxCard.Root
                defaultChecked
                disabled
                full
            >
                <CheckboxCard.Header>
                    <CheckboxCard.Title>Disabled card</CheckboxCard.Title>
                    <CheckboxCard.Checkbox />
                </CheckboxCard.Header>
                <CheckboxCard.Description>Cannot be focused or toggled.</CheckboxCard.Description>
            </CheckboxCard.Root>
            <CheckboxCard.Root
                defaultChecked
                full
                readOnly
            >
                <CheckboxCard.Header>
                    <CheckboxCard.Title>Read-only card</CheckboxCard.Title>
                    <CheckboxCard.Checkbox />
                </CheckboxCard.Header>
                <CheckboxCard.Description>Focusable and submitted, but locked.</CheckboxCard.Description>
            </CheckboxCard.Root>
        </Group>
    );
}

export function CheckboxCardIndeterminate() {
    const [checked, setChecked] = useState<CheckedState>("indeterminate");

    return (
        <VStack
            align="start"
            gap={3}
            maxW="sm"
            w="full"
        >
            <CheckboxCard.Root
                checked={checked}
                full
                onCheckedChange={setChecked}
            >
                <CheckboxCard.Header>
                    <CheckboxCard.Title>Team Permissions</CheckboxCard.Title>
                    <CheckboxCard.Checkbox />
                </CheckboxCard.Header>
                <CheckboxCard.Description>
                    Mixed state until explicitly toggled.
                </CheckboxCard.Description>
            </CheckboxCard.Root>
            <Button
                onClick={() => setChecked("indeterminate")}
                size="xs"
                variant="outline"
            >
                Set Indeterminate
            </Button>
        </VStack>
    );
}

export function CheckboxCardController() {
    const { entries, log, clear } = useDemoLog();
    const [addons] = useState(() => createCheckboxGroupController<string>());
    const [value, setValue] = useState<string[]>(["analytics"]);

    return (
        <VStack
            align="stretch"
            gap={4}
            w="full"
        >
            <HStack gap={2}>
                <Button
                    onClick={() => addons.setValue(["analytics", "backups"])}
                    size="xs"
                    variant="outline"
                >
                    Select All
                </Button>
                <Button
                    onClick={() => addons.setValue([])}
                    size="xs"
                    variant="outline"
                >
                    Clear
                </Button>
            </HStack>
            <CheckboxGroup
                aria-label="Add-ons"
                controller={addons}
                onValueChange={(next, details) => {
                    setValue(next);
                    log(`${next.join(", ") || "None"} (${details.reason})`);
                }}
                value={value}
            >
                <Group
                    full
                    wrapped
                >
                    <CheckboxCard.Root
                        full
                        value="analytics"
                    >
                        <CheckboxCard.Header>
                            <CheckboxCard.Title>Analytics</CheckboxCard.Title>
                            <CheckboxCard.Checkbox />
                        </CheckboxCard.Header>
                        <CheckboxCard.Description>Real-time traffic insights</CheckboxCard.Description>
                    </CheckboxCard.Root>
                    <CheckboxCard.Root
                        full
                        value="backups"
                    >
                        <CheckboxCard.Header>
                            <CheckboxCard.Title>Backups</CheckboxCard.Title>
                            <CheckboxCard.Checkbox />
                        </CheckboxCard.Header>
                        <CheckboxCard.Description>Automated daily snapshots</CheckboxCard.Description>
                    </CheckboxCard.Root>
                </Group>
            </CheckboxGroup>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}
