import {
    Button,
    Checkbox,
    CheckboxGroup,
    Field,
    Grid,
    HStack,
    Input,
    Textarea,
    VStack
} from "@/ui";
import { type ComponentProps, useState } from "react";
import { DemoLog, useDemoLog } from "./demo-log";

export function FieldSelectControl() {
    return (
        <Field.Root
            maxW="sm"
            name="department"
        >
            <Field.Label>Department</Field.Label>
            <Field.Control
                bg="bg"
                border="1px solid"
                borderColor="border"
                h={9}
                px={3}
                render={<select />}
                rounded="l2"
            >
                <option value="design">Design</option>
                <option value="engineering">Engineering</option>
                <option value="product">Product</option>
            </Field.Control>
            <Field.Hint>Connected automatically via Field.Control.</Field.Hint>
        </Field.Root>
    );
}

function PhoneInput(props: Omit<ComponentProps<"input">, "size" | "color">) {
    const field = Field.useFieldControl();
    const inputProps = {
        type: "tel",
        autoComplete: "tel",
        name: field?.name,
        ...props,
        "data-slot": "phone-input"
    };

    return (
        <Input
            {...((field ? field.props(inputProps) : inputProps) as Record<string, unknown>)}
            placeholder="+1 (555) 010-9988"
        />
    );
}

export function CustomFieldControl() {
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
                    const data = new FormData(event.currentTarget);
                    log(`Submitted phone=${String(data.get("phone") ?? "")}`);
                }}
            >
                <VStack
                    align="start"
                    gap={3}
                >
                    <Field.Root name="phone">
                        <Field.Label>Phone</Field.Label>
                        <PhoneInput required />
                        <Field.Error match="valueMissing">Enter a phone number.</Field.Error>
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

export function ValidationField() {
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
                    const data = new FormData(event.currentTarget);
                    log(`Subscribed ${String(data.get("email") ?? "")}`);
                }}
            >
                <VStack
                    align="start"
                    gap={4}
                >
                    <Field.Root name="email">
                        <Field.Label>Email</Field.Label>
                        <Input
                            placeholder="hollis@example.com"
                            required
                            type="email"
                        />
                        <Field.Hint
                            render={(props, state) => (
                                <p {...props}>
                                    {state.valid
                                        ? "Looks good."
                                        : "We'll send you a confirmation link."}
                                </p>
                            )}
                        />
                        <Field.Error match="valueMissing">Enter your email address.</Field.Error>
                        <Field.Error match="typeMismatch">
                            Enter an email address like hollis@example.com.
                        </Field.Error>
                    </Field.Root>

                    <Field.Root name="website">
                        <Field.Label>Website</Field.Label>
                        <Input
                            placeholder="https://example.com"
                            required
                            type="url"
                        />
                        <Field.Error />
                    </Field.Root>

                    <HStack gap={2}>
                        <Button
                            size="sm"
                            type="submit"
                        >
                            Subscribe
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

export function ExternalErrorField() {
    const { entries, log, clear } = useDemoLog();
    const [serverError, setServerError] = useState<string | null>(
        "That username is already taken."
    );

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
                    const value = String(data.get("username") ?? "");
                    if (value === "hollis") {
                        setServerError("That username is already taken.");
                        log("Server rejected “hollis”");
                        return;
                    }
                    setServerError(null);
                    log(`Saved username “${value}”`);
                }}
            >
                <VStack
                    align="start"
                    gap={3}
                >
                    <Field.Root
                        invalid={serverError ? true : undefined}
                        name="username"
                    >
                        <Field.Label>Username</Field.Label>
                        <Input
                            defaultValue="hollis"
                            onValueChange={() => setServerError(null)}
                            required
                        />
                        <Field.Error match="valueMissing">Enter a username.</Field.Error>
                        {serverError ? <Field.Error match>{serverError}</Field.Error> : null}
                    </Field.Root>
                    <Button
                        size="sm"
                        type="submit"
                    >
                        Check Availability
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

export function CharacterCountField() {
    const [bio, setBio] = useState("Product designer in Lisbon.");

    return (
        <Field.Root maxW="sm">
            <Field.Label>Bio</Field.Label>
            <Textarea
                maxLength={280}
                onValueChange={setBio}
                value={bio}
                w="full"
            />
            <Field.Hint>{bio.length} / 280</Field.Hint>
        </Field.Root>
    );
}

export function FieldSetBasic() {
    return (
        <Field.Set maxW="md">
            <Field.Legend>Address</Field.Legend>
            <Field.Hint>We need your address to deliver your order.</Field.Hint>
            <Field.Group>
                <Field.Root name="street">
                    <Field.Label>Street address</Field.Label>
                    <Input autoComplete="street-address" />
                </Field.Root>
                <Grid
                    columns={2}
                    gap={3}
                >
                    <Field.Root name="city">
                        <Field.Label>City</Field.Label>
                        <Input autoComplete="address-level2" />
                    </Field.Root>
                    <Field.Root name="postal-code">
                        <Field.Label>Postal code</Field.Label>
                        <Input autoComplete="postal-code" />
                    </Field.Root>
                </Grid>
            </Field.Group>
        </Field.Set>
    );
}

export function DisabledFieldSet() {
    const [sameAsShipping, setSameAsShipping] = useState(true);

    return (
        <VStack
            align="start"
            gap={4}
            maxW="md"
            w="full"
        >
            <Checkbox
                checked={sameAsShipping}
                onCheckedChange={(next) => setSameAsShipping(next === true)}
            >
                Billing address is the same as shipping
            </Checkbox>
            <Field.Set disabled={sameAsShipping}>
                <Field.Legend>Billing address</Field.Legend>
                <Field.Group>
                    <Field.Root name="billing-street">
                        <Field.Label>Street address</Field.Label>
                        <Input
                            autoComplete="billing street-address"
                            placeholder="123 Main St"
                        />
                    </Field.Root>
                </Field.Group>
            </Field.Set>
        </VStack>
    );
}

export function FieldSetCheckboxGroup() {
    return (
        <Field.Set maxW="sm">
            <Field.Legend>Notifications</Field.Legend>
            <CheckboxGroup
                defaultValue={["mentions"]}
                name="notify"
            >
                <Checkbox value="mentions">Mentions</Checkbox>
                <Checkbox value="follows">New followers</Checkbox>
                <Checkbox value="digest">Weekly digest</Checkbox>
            </CheckboxGroup>
        </Field.Set>
    );
}
