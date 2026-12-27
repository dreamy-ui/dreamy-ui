import { Field, Input } from "@/ui";
import type { Meta } from "@storybook/react-vite";

export default {
    title: "Field"
} satisfies Meta;

export function Base() {
    return (
        <Field.Root>
            <Field.Label>Username</Field.Label>
            <Input placeholder="Enter your username" />
            <Field.Hint>This is the username you will use to login</Field.Hint>
        </Field.Root>
    );
}

export function Required() {
    return (
        <Field.Root required>
            <Field.Label>Username</Field.Label>
            <Input placeholder="Enter your username" />
        </Field.Root>
    );
}

export function Invalid() {
    return (
        <Field.Root invalid>
            <Field.Label>Username</Field.Label>
            <Input placeholder="Enter your username" />
        </Field.Root>
    );
}

export function Disabled() {
    return (
        <Field.Root disabled>
            <Field.Label>Username</Field.Label>
            <Input placeholder="Enter your username" />
        </Field.Root>
    );
}

export function ReadOnly() {
    return (
        <Field.Root readOnly>
            <Field.Label optionalIndicator=" (read-only)">Username</Field.Label>
            <Input defaultValue="ada" />
        </Field.Root>
    );
}

export function FieldError() {
    return (
        <Field.Root invalid>
            <Field.Label>Username</Field.Label>
            <Input
                defaultValue="x"
                placeholder="Enter your username"
            />
            <Field.Error>This username is too short!</Field.Error>
        </Field.Root>
    );
}

export function FieldHint() {
    return (
        <Field.Root>
            <Field.Label>Username</Field.Label>
            <Input placeholder="Enter your username" />
            <Field.Hint>This is the username you will use to login</Field.Hint>
        </Field.Root>
    );
}

export function UsingFieldAsProps() {
    return (
        <Field.Root
            error="This username is too short!"
            hint="This is the username you will use to login"
            label="Username"
        >
            <Input placeholder="Enter your username" />
        </Field.Root>
    );
}

export function Horizontal() {
    return (
        <Field.Root
            maxW="sm"
            orientation="horizontal"
        >
            <Field.Label>Username</Field.Label>
            <Input placeholder="Enter your username" />
        </Field.Root>
    );
}

export function FieldSetStory() {
    return (
        <Field.Set maxW="md">
            <Field.Legend>Address</Field.Legend>
            <Field.Hint>We need your address to deliver your order.</Field.Hint>
            <Field.Group>
                <Field.Root name="street">
                    <Field.Label>Street address</Field.Label>
                    <Input autoComplete="street-address" />
                </Field.Root>
                <Field.Root name="city">
                    <Field.Label>City</Field.Label>
                    <Input autoComplete="address-level2" />
                </Field.Root>
            </Field.Group>
        </Field.Set>
    );
}

export function FieldControlSelect() {
    return (
        <Field.Root
            maxW="sm"
            name="department"
        >
            <Field.Label>Department</Field.Label>
            <Field.Control render={<select />}>
                <option value="design">Design</option>
                <option value="engineering">Engineering</option>
            </Field.Control>
            <Field.Hint>Select your department.</Field.Hint>
        </Field.Root>
    );
}
