import { Field, Fieldset, Input, Stack } from "@/ui";
import type { Meta } from "@storybook/react-vite";

export default {
    title: "Fieldset"
} satisfies Meta;

export function Base() {
    return (
        <Fieldset.Root maxW="md">
            <Fieldset.Legend>Contact details</Fieldset.Legend>
            <Fieldset.HelperText>
                Please provide your contact details for order updates.
            </Fieldset.HelperText>
            <Fieldset.Content>
                <Stack gap={4}>
                    <Field.Root label="Name" name="name">
                        <Input placeholder="Ada Lovelace" />
                    </Field.Root>
                    <Field.Root label="Email" name="email">
                        <Input placeholder="ada@example.com" type="email" />
                    </Field.Root>
                </Stack>
            </Fieldset.Content>
        </Fieldset.Root>
    );
}

export function Disabled() {
    return (
        <Fieldset.Root disabled maxW="md">
            <Fieldset.Legend>Disabled fieldset</Fieldset.Legend>
            <Fieldset.Content>
                <Field.Root label="Username" name="username">
                    <Input defaultValue="ada" />
                </Field.Root>
            </Fieldset.Content>
        </Fieldset.Root>
    );
}

export function Invalid() {
    return (
        <Fieldset.Root invalid maxW="md">
            <Fieldset.Legend>Invalid fieldset</Fieldset.Legend>
            <Fieldset.Content>
                <Field.Root label="Email" name="email">
                    <Input defaultValue="not-an-email" />
                </Field.Root>
            </Fieldset.Content>
            <Fieldset.ErrorText>One or more fields contain invalid values.</Fieldset.ErrorText>
        </Fieldset.Root>
    );
}
