import { Alert, VStack } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { LuSparkles } from "react-icons/lu";

export default {
    title: "Alert"
} satisfies Meta;

export function Base() {
    return (
        <Alert
            description="Dream may boost Developer efficiency."
            status="warning"
            title="Warning"
        />
    );
}

export function Status() {
    return (
        <VStack
            gap={3}
            w="100%"
        >
            <Alert
                description="There has been an error!"
                status="error"
                title="Error"
            />
            <Alert
                description="Your visit has been created!"
                status="success"
                title="Success"
            />
            <Alert
                description="We may have some issues."
                status="warning"
                title="Warning"
            />
            <Alert
                description="Your credit card information will expire soon. Please update."
                status="info"
                title="Info"
            />
        </VStack>
    );
}

export function Variants() {
    return (
        <VStack
            gap={3}
            w="100%"
        >
            <Alert
                description="Tinted background with a soft border."
                status="info"
                title="Subtle Info"
                variant="subtle"
            />
            <Alert
                description="Transparent background with a colored border."
                status="success"
                title="Outline Success"
                variant="outline"
            />
            <Alert
                description="Please double-check your billing details."
                status="warning"
                title="Outline Warning"
                variant="outline"
            />
            <Alert
                description="Unable to save changes."
                status="error"
                title="Outline Error"
                variant="outline"
            />
        </VStack>
    );
}

export function CustomIcon() {
    return (
        <VStack
            gap={3}
            w="100%"
        >
            <Alert
                description="A custom icon replaces the default status icon."
                icon={<LuSparkles aria-hidden="true" data-part="icon" />}
                status="info"
                title="Custom icon"
            />
            <Alert
                description="Pass icon={null} to omit the icon completely."
                icon={null}
                status="success"
                title="No icon"
            />
        </VStack>
    );
}

export function TitleOnly() {
    return (
        <Alert
            status="info"
            title="Scheduled maintenance starts tonight at 02:00 UTC."
        />
    );
}
