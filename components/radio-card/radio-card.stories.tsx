import { Flex, Grid, Group, Icon, RadioCard, RadioGroup, Text } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { useState } from "react";
import { FaPaypal, FaVuejs } from "react-icons/fa";
import { FiCreditCard } from "react-icons/fi";
import { RiNextjsLine } from "react-icons/ri";
import { SiApple, SiReactrouter } from "react-icons/si";
export default {
    title: "Radio Card"
} satisfies Meta;

interface RadioCardOptionProps extends Omit<React.ComponentProps<typeof RadioCard.Root>, "title"> {
    title: React.ReactNode;
    description?: React.ReactNode;
    hideRadio?: boolean;
}

function RadioCardOption(props: RadioCardOptionProps) {
    const { title, description, hideRadio, children, ...rest } = props;

    return (
        <RadioCard.Root {...rest}>
            <RadioCard.Header>
                <RadioCard.Title>{title}</RadioCard.Title>
                {!hideRadio && <RadioCard.Radio />}
            </RadioCard.Header>
            {description ? <RadioCard.Description>{description}</RadioCard.Description> : null}
            {children}
        </RadioCard.Root>
    );
}

export function Base() {
    return (
        <RadioGroup
            defaultValue="rr"
            full
        >
            <Group
                full
                wrapped
            >
                <RadioCardOption
                    full
                    title="React Router"
                    value="rr"
                />
                <RadioCardOption
                    full
                    title="Next.js"
                    value="next"
                />
                <RadioCardOption
                    full
                    title="Vue.js"
                    value="vue"
                />
            </Group>
        </RadioGroup>
    );
}

export function Composition() {
    return (
        <RadioGroup
            defaultValue="rr"
            full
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
                </RadioCard.Root>
            </Group>
        </RadioGroup>
    );
}

export function WithDescription() {
    return (
        <RadioGroup
            defaultValue="rr"
            full
        >
            <Group
                full
                wrapped
            >
                <RadioCardOption
                    description="Description for React Router"
                    full
                    title="React Router"
                    value="rr"
                />
                <RadioCardOption
                    description="Description for Next.js"
                    full
                    title="Next.js"
                    value="next"
                />
                <RadioCardOption
                    description="Description for Vue.js"
                    full
                    title="Vue.js"
                    value="vue"
                />
            </Group>
        </RadioGroup>
    );
}

export function RadioVariant() {
    return (
        <RadioGroup
            defaultValue="outline"
            full
        >
            <Group full>
                <RadioCardOption
                    description="Description for Outline"
                    full
                    title="Outline"
                    value="outline"
                    variant="outline"
                />
                <RadioCardOption
                    description="Description for Subtle"
                    full
                    title="Subtle"
                    value="subtle"
                    variant="subtle"
                />
            </Group>
        </RadioGroup>
    );
}

export function Scheme() {
    return (
        <RadioGroup
            defaultValue="primary"
            full
        >
            <Grid
                columns={2}
                full
            >
                <RadioCardOption
                    description="Description for Primary"
                    full
                    scheme="primary"
                    title="Primary"
                    value="primary"
                />
                <RadioCardOption
                    description="Description for Secondary"
                    full
                    scheme="secondary"
                    title="Secondary"
                    value="secondary"
                />
                <RadioCardOption
                    description="Description for Success"
                    full
                    scheme="success"
                    title="Success"
                    value="success"
                />
                <RadioCardOption
                    description="Description for Warning"
                    full
                    scheme="warning"
                    title="Warning"
                    value="warning"
                />
                <RadioCardOption
                    description="Description for Error"
                    full
                    scheme="error"
                    title="Error"
                    value="error"
                />
                <RadioCardOption
                    description="Description for Info"
                    full
                    scheme="info"
                    title="Info"
                    value="info"
                />
                <RadioCardOption
                    description="Description for None"
                    full
                    scheme="none"
                    title="None"
                    value="none"
                />
            </Grid>
        </RadioGroup>
    );
}

export function Size() {
    return (
        <RadioGroup
            defaultValue="sm"
            full
        >
            <Group
                alignItems="start"
                full
                wrapped
            >
                <RadioCardOption
                    description="Description for Small"
                    full
                    size="sm"
                    title="Small"
                    value="sm"
                />
                <RadioCardOption
                    description="Description for Medium"
                    full
                    size="md"
                    title="Medium"
                    value="md"
                />
                <RadioCardOption
                    description="Description for Large"
                    full
                    size="lg"
                    title="Large"
                    value="lg"
                />
            </Group>
        </RadioGroup>
    );
}

export function Controlled() {
    const [value, setValue] = useState<string | null>("rr");

    return (
        <>
            <Text>Selected: {value}</Text>
            <RadioGroup
                onValueChange={(next) => setValue(next)}
                value={value}
            >
                <Group
                    full
                    wrapped
                >
                    <RadioCardOption
                        description="Description for React Router"
                        full
                        title="React Router"
                        value="rr"
                    />
                    <RadioCardOption
                        description="Description for Next.js"
                        full
                        title="Next.js"
                        value="next"
                    />
                    <RadioCardOption
                        description="Description for Vue.js"
                        full
                        title="Vue.js"
                        value="vue"
                    />
                </Group>
            </RadioGroup>
        </>
    );
}

export function WithIcon() {
    return (
        <RadioGroup
            defaultValue="rr"
            full
        >
            <Group
                full
                wrapped
            >
                <RadioCardOption
                    description="Description for React Router"
                    full
                    title={
                        <Flex
                            col
                            gap={2}
                        >
                            <Icon
                                boxSize="5"
                                color="fg.medium"
                                render={<SiReactrouter />}
                            />
                            <Text>React Router</Text>
                        </Flex>
                    }
                    value="rr"
                />
                <RadioCardOption
                    description="Description for Next.js"
                    full
                    title={
                        <Flex
                            col
                            gap={2}
                        >
                            <Icon
                                boxSize="5"
                                color="fg.medium"
                                render={<RiNextjsLine />}
                            />
                            <Text>Next.js</Text>
                        </Flex>
                    }
                    value="next"
                />
                <RadioCardOption
                    description="Description for Vue.js"
                    full
                    title={
                        <Flex
                            col
                            gap={2}
                        >
                            <Icon
                                boxSize="5"
                                color="fg.medium"
                                render={<FaVuejs />}
                            />
                            <Text>Vue.js</Text>
                        </Flex>
                    }
                    value="vue"
                />
            </Group>
        </RadioGroup>
    );
}

export function HideRadio() {
    return (
        <RadioGroup
            defaultValue="paypal"
            full
        >
            <Group
                full
                wrapped
            >
                <RadioCardOption
                    full
                    hideRadio
                    title={
                        <Flex
                            center
                            full
                            gap={2}
                            row
                        >
                            <Icon
                                boxSize="5"
                                color="fg.medium"
                                render={<FaPaypal />}
                            />
                            <Text>Paypal</Text>
                        </Flex>
                    }
                    value="paypal"
                />
                <RadioCardOption
                    full
                    hideRadio
                    title={
                        <Flex
                            center
                            full
                            gap={2}
                            row
                        >
                            <Icon
                                boxSize="5"
                                color="fg.medium"
                                render={<FiCreditCard />}
                            />
                            <Text>Credit Card</Text>
                        </Flex>
                    }
                    value="cc"
                />
                <RadioCardOption
                    full
                    hideRadio
                    title={
                        <Flex
                            center
                            full
                            gap={2}
                            row
                        >
                            <Icon
                                boxSize="5"
                                color="fg.medium"
                                render={<SiApple />}
                            />
                            <Text>Apple</Text>
                        </Flex>
                    }
                    value="apple"
                />
            </Group>
        </RadioGroup>
    );
}

export function DisabledAndReadOnly() {
    return (
        <RadioGroup
            defaultValue="pro"
            full
            readOnly
        >
            <Group
                full
                wrapped
            >
                <RadioCardOption
                    description="Read-only selected option"
                    full
                    title="Pro"
                    value="pro"
                />
                <RadioCardOption
                    description="Cannot change while read-only"
                    full
                    title="Team"
                    value="team"
                />
                <RadioCardOption
                    description="Disabled option"
                    disabled
                    full
                    title="Enterprise"
                    value="enterprise"
                />
            </Group>
        </RadioGroup>
    );
}

export function Invalid() {
    return (
        <RadioGroup
            defaultValue="starter"
            full
            invalid
        >
            <Group
                full
                wrapped
            >
                <RadioCardOption
                    description="Invalid outline card"
                    full
                    title="Outline"
                    value="starter"
                    variant="outline"
                />
                <RadioCardOption
                    description="Invalid subtle card"
                    full
                    title="Subtle"
                    value="pro"
                    variant="subtle"
                />
            </Group>
        </RadioGroup>
    );
}
