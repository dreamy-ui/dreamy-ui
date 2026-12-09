import { Button, Flex, Stepper } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { useState } from "react";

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
