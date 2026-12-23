import { Button, Field, HStack, Rating, Text, VStack } from "@/ui";
import { useState } from "react";
import { LuHeart, LuStar } from "react-icons/lu";
import { DemoLog, useDemoLog } from "./demo-log";

export function SizesRating() {
    return (
        <VStack
            align="start"
            gap={3}
        >
            {(["sm", "md", "lg"] as const).map((size) => (
                <HStack
                    gap={4}
                    key={size}
                >
                    <Text
                        bold
                        fontSize="sm"
                        minW="8"
                    >
                        {size}
                    </Text>
                    <Rating.Root
                        aria-label={`${size} rating`}
                        defaultValue={3.5}
                        size={size}
                        step={0.5}
                    />
                </HStack>
            ))}
        </VStack>
    );
}

export function SchemesRating() {
    return (
        <VStack
            align="start"
            gap={3}
        >
            {(["warning", "primary", "secondary", "success", "error", "info", "none"] as const).map(
                (scheme) => (
                    <HStack
                        gap={4}
                        key={scheme}
                    >
                        <Text
                            bold
                            fontSize="sm"
                            minW="24"
                        >
                            {scheme}
                        </Text>
                        <Rating.Root
                            aria-label={`${scheme} rating`}
                            defaultValue={4}
                            scheme={scheme}
                        />
                    </HStack>
                )
            )}
        </VStack>
    );
}

export function CustomIconRating() {
    return (
        <VStack
            align="start"
            gap={4}
        >
            <Rating.Root
                aria-label="Heart rating"
                defaultValue={3.5}
                icon={<LuHeart />}
                scheme="error"
                step={0.5}
            />
            <Rating.Root
                aria-label="Outline star rating"
                defaultValue={3}
                scheme="primary"
            >
                <Rating.Item>
                    {({ fill }) => (
                        <LuStar
                            aria-hidden="true"
                            fill={fill === 1 ? "currentColor" : "none"}
                        />
                    )}
                </Rating.Item>
            </Rating.Root>
        </VStack>
    );
}

export function ControlledRating() {
    const [controller] = useState(() => Rating.createRatingController());
    const [value, setValue] = useState<number | null>(4);
    const { log, entries } = useDemoLog();

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <HStack gap={2}>
                <Button
                    onClick={() => controller.setValue(null)}
                    size="sm"
                    variant="outline"
                >
                    Clear Rating
                </Button>
                <Button
                    onClick={() => controller.setValue(5)}
                    size="sm"
                    variant="outline"
                >
                    Set 5
                </Button>
                <Text
                    color="fg.medium"
                    fontSize="sm"
                >
                    Value: {value ?? "none"}
                </Text>
            </HStack>
            <Rating.Root
                aria-label="Rating"
                controller={controller}
                deselectable
                onValueChange={(next, details) => {
                    setValue(next);
                    log(`value: ${next} (${details.reason})`);
                }}
                value={value}
            />
            <DemoLog entries={entries} />
        </VStack>
    );
}

export function FormRating() {
    const { log, entries } = useDemoLog();

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <form
                onSubmit={(event) => {
                    event.preventDefault();
                    const data = new FormData(event.currentTarget);
                    log(`Submitted stay=${data.get("stay")}`);
                }}
            >
                <VStack
                    align="start"
                    gap={3}
                >
                    <Field.Root required>
                        <Field.Label>Rate your stay</Field.Label>
                        <Rating.Root name="stay" />
                        <Field.Hint>Choose a rating before submitting.</Field.Hint>
                    </Field.Root>
                    <HStack gap={2}>
                        <Button
                            size="sm"
                            type="submit"
                        >
                            Send Review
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
            <DemoLog entries={entries} />
        </VStack>
    );
}
