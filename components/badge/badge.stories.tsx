import { Badge, HStack, Wrap } from "@/ui";
import type { Meta } from "@storybook/react-vite";

export default {
    title: "Badge"
} satisfies Meta;

export function Base() {
    return <Badge>Prime</Badge>;
}

export function Variants() {
    return (
        <HStack>
            <Badge variant="pill">Pill</Badge>
            <Badge variant="pillOutline">Pill Outline</Badge>
            <Badge variant="outline">Outline</Badge>
            <Badge variant="subtle">Subtle</Badge>
            <Badge variant="plain">Plain</Badge>
        </HStack>
    );
}

export function Schemes() {
    return (
        <Wrap>
            <Badge scheme="primary">Primary</Badge>
            <Badge scheme="secondary">Secondary</Badge>
            <Badge scheme="success">Success</Badge>
            <Badge scheme="warning">Warning</Badge>
            <Badge scheme="error">Error</Badge>
            <Badge scheme="info">Info</Badge>
            <Badge scheme="none">None</Badge>
        </Wrap>
    );
}

export function SchemesWithVariants() {
    return (
        <Wrap>
            <Badge
                scheme="primary"
                variant="outline"
            >
                Primary
            </Badge>
            <Badge
                scheme="secondary"
                variant="outline"
            >
                Secondary
            </Badge>
            <Badge
                scheme="success"
                variant="outline"
            >
                Success
            </Badge>
            <Badge
                scheme="warning"
                variant="outline"
            >
                Warning
            </Badge>
            <Badge
                scheme="error"
                variant="outline"
            >
                Error
            </Badge>
            <Badge
                scheme="info"
                variant="outline"
            >
                Info
            </Badge>
            <Badge
                scheme="none"
                variant="outline"
            >
                None
            </Badge>
        </Wrap>
    );
}

export function PillSchemes() {
    return (
        <Wrap>
            <Badge
                scheme="primary"
                variant="pill"
            >
                Primary
            </Badge>
            <Badge
                scheme="secondary"
                variant="pill"
            >
                Secondary
            </Badge>
            <Badge
                scheme="success"
                variant="pill"
            >
                Success
            </Badge>
            <Badge
                scheme="warning"
                variant="pill"
            >
                Warning
            </Badge>
            <Badge
                scheme="error"
                variant="pill"
            >
                Error
            </Badge>
            <Badge
                scheme="info"
                variant="pill"
            >
                Info
            </Badge>
            <Badge
                scheme="none"
                variant="pill"
            >
                None
            </Badge>
        </Wrap>
    );
}

export function PillOutlineSchemes() {
    return (
        <Wrap>
            <Badge
                scheme="primary"
                variant="pillOutline"
            >
                Primary
            </Badge>
            <Badge
                scheme="secondary"
                variant="pillOutline"
            >
                Secondary
            </Badge>
            <Badge
                scheme="success"
                variant="pillOutline"
            >
                Success
            </Badge>
            <Badge
                scheme="warning"
                variant="pillOutline"
            >
                Warning
            </Badge>
            <Badge
                scheme="error"
                variant="pillOutline"
            >
                Error
            </Badge>
            <Badge
                scheme="info"
                variant="pillOutline"
            >
                Info
            </Badge>
            <Badge
                scheme="none"
                variant="pillOutline"
            >
                None
            </Badge>
        </Wrap>
    );
}

export function DotWithVariants() {
    return (
        <Wrap>
            <Badge
                dot
                variant="pill"
            >
                Pill
            </Badge>
            <Badge
                dot
                variant="pillOutline"
            >
                Pill Outline
            </Badge>
            <Badge
                dot
                variant="outline"
            >
                Outline
            </Badge>
            <Badge
                dot
                variant="subtle"
            >
                Subtle
            </Badge>
            <Badge
                dot
                variant="plain"
            >
                Plain
            </Badge>
        </Wrap>
    );
}

export function DotWithSchemes() {
    return (
        <Wrap>
            <Badge
                dot
                scheme="primary"
                variant="pillOutline"
            >
                Primary
            </Badge>
            <Badge
                dot
                scheme="success"
                variant="pillOutline"
            >
                Online
            </Badge>
            <Badge
                dot
                scheme="warning"
                variant="pillOutline"
            >
                Degraded
            </Badge>
            <Badge
                dot
                scheme="error"
                variant="pillOutline"
            >
                Offline
            </Badge>
            <Badge
                dot
                dotScheme="primary"
                scheme="none"
                variant="pillOutline"
            >
                Neutral + Primary Dot
            </Badge>
            <Badge
                dot
                dotScheme="success"
                scheme="none"
                variant="pillOutline"
            >
                Neutral + Success Dot
            </Badge>
            <Badge
                dot
                dotScheme="error"
                scheme="none"
                variant="pillOutline"
            >
                Neutral + Error Dot
            </Badge>
        </Wrap>
    );
}
