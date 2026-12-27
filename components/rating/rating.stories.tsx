import { Button, Field, Flex, HStack, Rating, Text, VStack } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { useState } from "react";
import { LuHeart, LuStar } from "react-icons/lu";

export default {
    title: "Rating"
} satisfies Meta;

export function Base() {
    return (
        <Rating.Root
            aria-label="Rating"
            defaultValue={3}
        />
    );
}

export function Sizes() {
    return (
        <VStack
            align="start"
            gap={4}
        >
            {(["sm", "md", "lg"] as const).map((size) => (
                <HStack
                    gap={4}
                    key={size}
                >
                    <Text
                        bold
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

export function ColorSchemes() {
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

export function HalfStars() {
    return (
        <Rating.Root
            aria-label="Half star rating"
            defaultValue={3.5}
            step={0.5}
        />
    );
}

export function Deselectable() {
    const [value, setValue] = useState<number | null>(4);

    return (
        <VStack
            align="start"
            gap={2}
        >
            <Rating.Root
                aria-label="Deselectable rating"
                deselectable
                onValueChange={(next) => setValue(next)}
                value={value}
            />
            <Text color="fg.medium">Score: {value ?? "none"}</Text>
        </VStack>
    );
}

export function ReadOnly() {
    return (
        <HStack gap={3}>
            <Rating.Root
                getValueLabel={(val, max) => `Rated ${val} out of ${max}`}
                readOnly
                value={4.2}
            />
            <Text
                bold
                fontSize="sm"
            >
                4.2
            </Text>
        </HStack>
    );
}

export function Disabled() {
    return (
        <Rating.Root
            aria-label="Disabled rating"
            defaultValue={2}
            disabled
        />
    );
}

export function Controlled() {
    const [controller] = useState(() => Rating.createRatingController());
    const [value, setValue] = useState<number | null>(4);

    return (
        <VStack
            align="start"
            gap={3}
        >
            <HStack gap={2}>
                <Button
                    onClick={() => controller.setValue(null)}
                    size="sm"
                    variant="outline"
                >
                    Clear
                </Button>
                <Button
                    onClick={() => controller.setValue(5)}
                    size="sm"
                    variant="outline"
                >
                    Set 5
                </Button>
                <Text color="fg.medium">Value: {value ?? "none"}</Text>
            </HStack>
            <Rating.Root
                aria-label="Controlled rating"
                controller={controller}
                onValueChange={(next) => setValue(next)}
                value={value}
            />
        </VStack>
    );
}

export function CustomIcon() {
    return (
        <Flex
            col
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
        </Flex>
    );
}

export function WithField() {
    const [submitted, setSubmitted] = useState<string>("");

    return (
        <form
            onSubmit={(event) => {
                event.preventDefault();
                const value = new FormData(event.currentTarget).get("stay");
                setSubmitted(String(value ?? "none"));
            }}
        >
            <VStack
                align="start"
                gap={3}
            >
                <Field.Root required>
                    <Field.Label>Rate your stay</Field.Label>
                    <Rating.Root
                        defaultValue={4}
                        name="stay"
                    />
                    <Field.Hint>Select between 1 and 5 stars.</Field.Hint>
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
                {submitted ? <Text fontSize="sm">Submitted: {submitted}</Text> : null}
            </VStack>
        </form>
    );
}

export function MaxLoopAndValueLabel() {
    return (
        <Rating.Root
            aria-label="Difficulty"
            defaultValue={7}
            getValueLabel={(val, max) => `${val} of ${max}`}
            loop
            max={10}
        />
    );
}

export function NoPreviewOnHover() {
    return (
        <Rating.Root
            aria-label="Rating without hover preview"
            defaultValue={3}
            previewOnHover={false}
        />
    );
}

export function ExplicitIconComposition() {
    return (
        <Rating.Root
            aria-label="Composed rating"
            defaultValue={3.5}
            scheme="info"
            step={0.5}
        >
            <Rating.Item>
                <Rating.Icon>
                    <LuHeart aria-hidden="true" />
                </Rating.Icon>
            </Rating.Item>
        </Rating.Root>
    );
}
