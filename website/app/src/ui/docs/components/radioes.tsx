import {
    Button,
    Field,
    Fieldset,
    Group,
    HStack,
    Radio,
    RadioCard,
    RadioGroup,
    Text,
    VStack,
    createRadioGroupController
} from "@/ui";
import { useId, useState } from "react";
import { LuCheck } from "react-icons/lu";
import { DemoLog, useDemoLog } from "./demo-log";

export function ControlledRadios() {
    const [value, setValue] = useState<string | null>("rr");

    return (
        <RadioGroup
            onValueChange={(next) => setValue(next)}
            value={value}
        >
            <Radio value="rr">React Router</Radio>
            <Radio value="next">Next.js</Radio>
            <Radio value="vue">Vue.js</Radio>
        </RadioGroup>
    );
}

export function DescriptionRadios() {
    const frequencies = [
        { value: "instant", label: "Instantly", description: "An email right away." },
        { value: "daily", label: "Daily digest", description: "One email each morning." },
        { value: "weekly", label: "Weekly digest", description: "A summary every Monday." }
    ];

    return (
        <Field.Root>
            <Field.Label>Email notifications</Field.Label>
            <RadioGroup
                defaultValue="daily"
                gap={3}
            >
                {frequencies.map((frequency) => (
                    <Field.Root
                        gap={0.5}
                        key={frequency.value}
                    >
                        <Radio value={frequency.value}>{frequency.label}</Radio>
                        <Field.Hint ps={7}>{frequency.description}</Field.Hint>
                    </Field.Root>
                ))}
            </RadioGroup>
        </Field.Root>
    );
}

export function FieldsetLegendRadios() {
    const id = useId();
    const periods = [
        { value: "monthly", label: "Monthly", price: "$12 per month" },
        { value: "yearly", label: "Yearly", price: "$120 per year" }
    ];

    return (
        <Fieldset.Root>
            <Fieldset.Legend id={`${id}-legend`}>Billing period</Fieldset.Legend>
            <Text
                color="fg.medium"
                fontSize="sm"
                id={`${id}-description`}
            >
                Yearly billing gets you two months free.
            </Text>
            <Fieldset.Content>
                <RadioGroup
                    aria-describedby={`${id}-description`}
                    aria-labelledby={`${id}-legend`}
                    defaultValue="monthly"
                >
                    {periods.map((period) => (
                        <Radio
                            key={period.value}
                            value={period.value}
                        >
                            {period.label}{" "}
                            <Text
                                render={<span />}
                                color="fg.medium"
                                fontSize="sm"
                            >
                                ({period.price})
                            </Text>
                        </Radio>
                    ))}
                </RadioGroup>
            </Fieldset.Content>
        </Fieldset.Root>
    );
}

export function DisabledReadOnlyRadios() {
    return (
        <VStack
            align="start"
            gap={5}
        >
            <Field.Root>
                <Field.Label>Backups (single disabled item)</Field.Label>
                <Field.Hint>Hourly backups require the Pro plan.</Field.Hint>
                <RadioGroup defaultValue="daily">
                    <Radio
                        disabled
                        value="hourly"
                    >
                        Hourly
                    </Radio>
                    <Radio value="daily">Daily</Radio>
                    <Radio value="weekly">Weekly</Radio>
                </RadioGroup>
            </Field.Root>
            <Field.Root>
                <Field.Label>Your plan (read-only)</Field.Label>
                <Field.Hint>Ask an admin to change plans.</Field.Hint>
                <RadioGroup
                    defaultValue="pro"
                    readOnly
                >
                    <Radio value="free">Free</Radio>
                    <Radio value="pro">Pro</Radio>
                    <Radio value="team">Team</Radio>
                </RadioGroup>
            </Field.Root>
        </VStack>
    );
}

export function ControllerRadios() {
    const { entries, log, clear } = useDemoLog();
    const [planGroup] = useState(() => createRadioGroupController<string>());
    const [value, setValue] = useState<string | null>("pro");

    const plans = [
        { value: "starter", label: "Starter" },
        { value: "pro", label: "Pro" },
        { value: "team", label: "Team" }
    ];

    return (
        <VStack
            align="start"
            gap={4}
            w="full"
        >
            <HStack gap={2}>
                <Button
                    onClick={() => planGroup.setValue("team")}
                    size="xs"
                    variant="outline"
                >
                    Choose Team
                </Button>
                <Button
                    onClick={() => planGroup.focus()}
                    size="xs"
                    variant="outline"
                >
                    Focus
                </Button>
            </HStack>
            <Field.Root>
                <Field.Label>Plan</Field.Label>
                <RadioGroup
                    controller={planGroup}
                    onValueChange={(next, details) => {
                        setValue(next);
                        const label = plans.find((plan) => plan.value === next)?.label ?? "None";
                        log(`${label} (${details.reason})`);
                    }}
                    value={value}
                >
                    {plans.map((plan) => (
                        <Radio
                            key={plan.value}
                            value={plan.value}
                        >
                            {plan.label}
                        </Radio>
                    ))}
                </RadioGroup>
            </Field.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function FormRadios() {
    const { entries, log, clear } = useDemoLog();
    const id = useId();
    const speeds = [
        { value: "standard", label: "Standard", detail: "Free, 5 to 7 days" },
        { value: "express", label: "Express", detail: "$9, 2 days" },
        { value: "overnight", label: "Overnight", detail: "$24, next day" }
    ];

    return (
        <VStack
            align="start"
            gap={4}
            w="full"
        >
            <Field.Root>
                <Field.Label>Shipping speed</Field.Label>
                <RadioGroup
                    defaultValue="standard"
                    form={`${id}-checkout`}
                    name="shipping"
                    required
                >
                    {speeds.map((speed) => (
                        <Radio
                            key={speed.value}
                            value={speed.value}
                        >
                            {speed.label}{" "}
                            <Text
                                render={<span />}
                                color="fg.medium"
                                fontSize="sm"
                            >
                                ({speed.detail})
                            </Text>
                        </Radio>
                    ))}
                </RadioGroup>
            </Field.Root>
            <form
                id={`${id}-checkout`}
                onReset={() => log("Form reset")}
                onSubmit={(event) => {
                    event.preventDefault();
                    log(`Submitted shipping=${new FormData(event.currentTarget).get("shipping")}`);
                }}
            >
                <HStack gap={2}>
                    <Button
                        size="sm"
                        type="submit"
                    >
                        Continue
                    </Button>
                    <Button
                        size="sm"
                        type="reset"
                        variant="outline"
                    >
                        Reset
                    </Button>
                </HStack>
            </form>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function ValidationRadios() {
    const { entries, log, clear } = useDemoLog();
    const channels = [
        { value: "email", label: "Email only" },
        { value: "sms", label: "SMS only" },
        { value: "both", label: "Email and SMS" }
    ];

    return (
        <VStack
            align="start"
            gap={4}
            w="full"
        >
            <form
                onSubmit={(event) => {
                    event.preventDefault();
                    log(`Saved updates=${new FormData(event.currentTarget).get("updates")}`);
                }}
            >
                <VStack
                    align="start"
                    gap={3}
                >
                    <Field.Root required>
                        <Field.Label>Order updates</Field.Label>
                        <Field.Hint>Choose how we tell you about your orders.</Field.Hint>
                        <RadioGroup
                            name="updates"
                            required
                        >
                            {channels.map((channel) => (
                                <Radio
                                    key={channel.value}
                                    value={channel.value}
                                >
                                    {channel.label}
                                </Radio>
                            ))}
                        </RadioGroup>
                        <Field.Error match="valueMissing">
                            Choose how to get order updates.
                        </Field.Error>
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

export function CustomRenderRadios() {
    const id = useId();
    const options = [
        { value: "all", label: "Everything", description: "Every message and update." },
        { value: "mentions", label: "Mentions", description: "Only when someone mentions you." },
        { value: "none", label: "Nothing", description: "Turn notifications off." }
    ];

    return (
        <Field.Root
            maxW="sm"
            w="full"
        >
            <Field.Label>Notify me about</Field.Label>
            <RadioGroup
                defaultValue="mentions"
                gap={2}
                w="full"
            >
                {options.map((option) => (
                    <Radio
                        aria-describedby={`${id}-${option.value}-desc`}
                        aria-labelledby={`${id}-${option.value}-label`}
                        key={option.value}
                        render={(props, state) => (
                            <Button
                                {...props}
                                h="auto"
                                justifyContent="space-between"
                                p={3}
                                textAlign="left"
                                variant={state.checked ? "solid" : "outline"}
                                w="full"
                            >
                                <VStack
                                    align="start"
                                    gap={0.5}
                                >
                                    <Text
                                        fontWeight="semibold"
                                        id={`${id}-${option.value}-label`}
                                    >
                                        {option.label}
                                    </Text>
                                    <Text
                                        fontSize="xs"
                                        id={`${id}-${option.value}-desc`}
                                        opacity={0.8}
                                    >
                                        {option.description}
                                    </Text>
                                </VStack>
                                {state.checked ? <LuCheck aria-hidden="true" /> : null}
                            </Button>
                        )}
                        value={option.value}
                    />
                ))}
            </RadioGroup>
        </Field.Root>
    );
}

export function ControlledRadioCards() {
    const [value, setValue] = useState<string | null>("rr");

    return (
        <RadioGroup
            full
            onValueChange={(next) => setValue(next)}
            value={value}
        >
            <Group
                full
                wrapped
            >
                <RadioCard.Root
                    full
                    value="rr"
                >
                    <RadioCard.Header>
                        <RadioCard.Title>React Router</RadioCard.Title>
                        <RadioCard.Radio />
                    </RadioCard.Header>
                    <RadioCard.Description>Description for React Router</RadioCard.Description>
                </RadioCard.Root>
                <RadioCard.Root
                    full
                    value="next"
                >
                    <RadioCard.Header>
                        <RadioCard.Title>Next.js</RadioCard.Title>
                        <RadioCard.Radio />
                    </RadioCard.Header>
                    <RadioCard.Description>Description for Next.js</RadioCard.Description>
                </RadioCard.Root>
                <RadioCard.Root
                    full
                    value="vue"
                >
                    <RadioCard.Header>
                        <RadioCard.Title>Vue.js</RadioCard.Title>
                        <RadioCard.Radio />
                    </RadioCard.Header>
                    <RadioCard.Description>Description for Vue.js</RadioCard.Description>
                </RadioCard.Root>
            </Group>
        </RadioGroup>
    );
}

export function DisabledReadOnlyRadioCards() {
    return (
        <VStack
            align="stretch"
            gap={4}
            w="full"
        >
            <Field.Root>
                <Field.Label>Plan (disabled option)</Field.Label>
                <RadioGroup
                    defaultValue="pro"
                    full
                >
                    <Group
                        full
                        wrapped
                    >
                        <RadioCard.Root
                            full
                            value="pro"
                        >
                            <RadioCard.Header>
                                <RadioCard.Title>Pro</RadioCard.Title>
                                <RadioCard.Radio />
                            </RadioCard.Header>
                            <RadioCard.Description>For growing teams</RadioCard.Description>
                        </RadioCard.Root>
                        <RadioCard.Root
                            disabled
                            full
                            value="enterprise"
                        >
                            <RadioCard.Header>
                                <RadioCard.Title>Enterprise</RadioCard.Title>
                                <RadioCard.Radio />
                            </RadioCard.Header>
                            <RadioCard.Description>Contact sales</RadioCard.Description>
                        </RadioCard.Root>
                    </Group>
                </RadioGroup>
            </Field.Root>
            <Field.Root>
                <Field.Label>Billing tier (read-only)</Field.Label>
                <RadioGroup
                    defaultValue="yearly"
                    full
                    readOnly
                >
                    <Group
                        full
                        wrapped
                    >
                        <RadioCard.Root
                            full
                            value="monthly"
                        >
                            <RadioCard.Header>
                                <RadioCard.Title>Monthly</RadioCard.Title>
                                <RadioCard.Radio />
                            </RadioCard.Header>
                        </RadioCard.Root>
                        <RadioCard.Root
                            full
                            value="yearly"
                        >
                            <RadioCard.Header>
                                <RadioCard.Title>Yearly</RadioCard.Title>
                                <RadioCard.Radio />
                            </RadioCard.Header>
                        </RadioCard.Root>
                    </Group>
                </RadioGroup>
            </Field.Root>
        </VStack>
    );
}

export function FormRadioCards() {
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="start"
            gap={4}
            w="full"
        >
            <form
                onReset={() => log("Form reset")}
                onSubmit={(event) => {
                    event.preventDefault();
                    log(`Submitted plan=${new FormData(event.currentTarget).get("plan")}`);
                }}
                style={{ width: "100%" }}
            >
                <VStack
                    align="start"
                    gap={3}
                    w="full"
                >
                    <Field.Root required>
                        <Field.Label>Choose a plan</Field.Label>
                        <RadioGroup
                            defaultValue="pro"
                            full
                            name="plan"
                            required
                        >
                            <Group
                                full
                                wrapped
                            >
                                <RadioCard.Root
                                    full
                                    value="starter"
                                >
                                    <RadioCard.Header>
                                        <RadioCard.Title>Starter</RadioCard.Title>
                                        <RadioCard.Radio />
                                    </RadioCard.Header>
                                    <RadioCard.Description>$0 / month</RadioCard.Description>
                                </RadioCard.Root>
                                <RadioCard.Root
                                    full
                                    value="pro"
                                >
                                    <RadioCard.Header>
                                        <RadioCard.Title>Pro</RadioCard.Title>
                                        <RadioCard.Radio />
                                    </RadioCard.Header>
                                    <RadioCard.Description>$20 / month</RadioCard.Description>
                                </RadioCard.Root>
                            </Group>
                        </RadioGroup>
                        <Field.Error match="valueMissing">Select a plan to continue.</Field.Error>
                    </Field.Root>
                    <HStack gap={2}>
                        <Button
                            size="sm"
                            type="submit"
                        >
                            Continue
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
