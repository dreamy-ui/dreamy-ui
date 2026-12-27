import { Button, Flex, HStack, Stepper, Text, VStack } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { useState } from "react";
import { LuCheck, LuCreditCard, LuUser } from "react-icons/lu";

export default {
    title: "Stepper"
} satisfies Meta;

const steps = [
    { title: "Account", description: "Create credentials" },
    { title: "Profile", description: "Add personal info" },
    { title: "Confirm", description: "Review & submit" }
];

export function Base() {
    const [step, setStep] = useState(1);

    return (
        <Stepper.Root
            count={steps.length}
            onStepChange={(next) => setStep(next)}
            step={step}
            w="full"
        >
            <Stepper.List>
                {steps.map((item, index) => (
                    <Stepper.Item index={index} key={item.title}>
                        <Stepper.Trigger index={index}>
                            <Stepper.Indicator index={index} />
                            <div>
                                <Stepper.Title>{item.title}</Stepper.Title>
                                <Stepper.Description>{item.description}</Stepper.Description>
                            </div>
                        </Stepper.Trigger>
                        {index < steps.length - 1 ? <Stepper.Separator index={index} /> : null}
                    </Stepper.Item>
                ))}
            </Stepper.List>

            {steps.map((item, index) => (
                <Stepper.Content index={index} key={item.title}>
                    {item.description}
                </Stepper.Content>
            ))}
            <Stepper.CompletedContent>All steps complete!</Stepper.CompletedContent>

            <Flex gap={2} mt={4}>
                <Stepper.PrevTrigger render={<Button variant="outline" />}>
                    Previous
                </Stepper.PrevTrigger>
                <Stepper.NextTrigger render={<Button variant="primary" />}>
                    Next
                </Stepper.NextTrigger>
            </Flex>
        </Stepper.Root>
    );
}

export function Variants() {
    return (
        <VStack align="stretch" gap={6} w="full">
            {(["solid", "subtle"] as const).map((variant) => (
                <VStack align="start" gap={2} key={variant}>
                    <Text bold>{variant}</Text>
                    <Stepper.Root
                        count={steps.length}
                        defaultStep={1}
                        variant={variant}
                        w="full"
                    >
                        <Stepper.List>
                            {steps.map((item, index) => (
                                <Stepper.Item index={index} key={item.title}>
                                    <Stepper.Trigger index={index}>
                                        <Stepper.Indicator index={index} />
                                        <Stepper.Title>{item.title}</Stepper.Title>
                                    </Stepper.Trigger>
                                    {index < steps.length - 1 ? (
                                        <Stepper.Separator index={index} />
                                    ) : null}
                                </Stepper.Item>
                            ))}
                        </Stepper.List>
                    </Stepper.Root>
                </VStack>
            ))}
        </VStack>
    );
}

export function Sizes() {
    return (
        <VStack align="stretch" gap={6} w="full">
            {(["sm", "md", "lg"] as const).map((size) => (
                <VStack align="start" gap={2} key={size}>
                    <Text bold>{size}</Text>
                    <Stepper.Root
                        count={steps.length}
                        defaultStep={1}
                        size={size}
                        w="full"
                    >
                        <Stepper.List>
                            {steps.map((item, index) => (
                                <Stepper.Item index={index} key={item.title}>
                                    <Stepper.Trigger index={index}>
                                        <Stepper.Indicator index={index} />
                                        <Stepper.Title>{item.title}</Stepper.Title>
                                    </Stepper.Trigger>
                                    {index < steps.length - 1 ? (
                                        <Stepper.Separator index={index} />
                                    ) : null}
                                </Stepper.Item>
                            ))}
                        </Stepper.List>
                    </Stepper.Root>
                </VStack>
            ))}
        </VStack>
    );
}

export function Schemes() {
    const schemes = ["primary", "secondary", "success", "warning", "error", "info"] as const;

    return (
        <VStack align="stretch" gap={6} w="full">
            {schemes.map((scheme) => (
                <Stepper.Root
                    count={steps.length}
                    defaultStep={1}
                    key={scheme}
                    scheme={scheme}
                    w="full"
                >
                    <Stepper.List>
                        {steps.map((item, index) => (
                            <Stepper.Item index={index} key={item.title}>
                                <Stepper.Trigger index={index}>
                                    <Stepper.Indicator index={index} />
                                    <Stepper.Title>{item.title}</Stepper.Title>
                                </Stepper.Trigger>
                                {index < steps.length - 1 ? (
                                    <Stepper.Separator index={index} />
                                ) : null}
                            </Stepper.Item>
                        ))}
                    </Stepper.List>
                </Stepper.Root>
            ))}
        </VStack>
    );
}

export function CustomIconsAndContext() {
    const icons = [<LuUser key="user" />, <LuCreditCard key="card" />, <LuCheck key="check" />];

    return (
        <Stepper.Root count={steps.length} defaultStep={1} w="full">
            <Stepper.Context>
                {({ step, count }) => (
                    <Text color="fg.medium" fontSize="sm">
                        Step {Math.min(step + 1, count)} of {count}
                    </Text>
                )}
            </Stepper.Context>
            <Stepper.List>
                {steps.map((item, index) => (
                    <Stepper.Item index={index} key={item.title}>
                        <Stepper.Trigger index={index}>
                            <Stepper.Indicator icon={icons[index]} index={index} />
                            <Stepper.Title>{item.title}</Stepper.Title>
                        </Stepper.Trigger>
                        {index < steps.length - 1 ? <Stepper.Separator index={index} /> : null}
                    </Stepper.Item>
                ))}
            </Stepper.List>
        </Stepper.Root>
    );
}

export function Controller() {
    const [controller] = useState(() => Stepper.createStepperController());

    return (
        <VStack align="start" gap={4} w="full">
            <HStack gap={2}>
                <Button onClick={() => controller.setStep(0)} size="sm" variant="outline">
                    Go to 1
                </Button>
                <Button onClick={() => controller.setStep(1)} size="sm" variant="outline">
                    Go to 2
                </Button>
                <Button onClick={() => controller.setStep(2)} size="sm" variant="outline">
                    Go to 3
                </Button>
            </HStack>
            <Stepper.Root controller={controller} count={steps.length} w="full">
                <Stepper.List>
                    {steps.map((item, index) => (
                        <Stepper.Item index={index} key={item.title}>
                            <Stepper.Trigger index={index}>
                                <Stepper.Indicator index={index} />
                                <Stepper.Title>{item.title}</Stepper.Title>
                            </Stepper.Trigger>
                            {index < steps.length - 1 ? <Stepper.Separator index={index} /> : null}
                        </Stepper.Item>
                    ))}
                </Stepper.List>
            </Stepper.Root>
        </VStack>
    );
}

export function Vertical() {
    return (
        <Stepper.Root count={steps.length} defaultStep={1} orientation="vertical">
            <Stepper.List>
                {steps.map((item, index) => (
                    <Stepper.Item index={index} key={item.title}>
                        <Stepper.Trigger index={index}>
                            <Stepper.Indicator index={index} />
                            <div>
                                <Stepper.Title>{item.title}</Stepper.Title>
                                <Stepper.Description>{item.description}</Stepper.Description>
                            </div>
                        </Stepper.Trigger>
                        {index < steps.length - 1 ? <Stepper.Separator index={index} /> : null}
                    </Stepper.Item>
                ))}
            </Stepper.List>
        </Stepper.Root>
    );
}
