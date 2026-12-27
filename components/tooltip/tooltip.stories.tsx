import {
    Box,
    Button,
    HStack,
    Text,
    Tooltip,
    TooltipArrow,
    TooltipContent,
    TooltipRoot,
    TooltipShortcut,
    TooltipTrigger,
    VStack,
    createTooltipController
} from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { useState } from "react";

export default {
    title: "Tooltip"
} satisfies Meta;

export function Base() {
    return (
        <Tooltip content="I am visible on hover">
            <Text w="fit-content">Hover me</Text>
        </Tooltip>
    );
}

export function OpenCloseDelay() {
    return (
        <HStack>
            <Tooltip
                content="I am visible on hover after 1000 milliseconds"
                delay={1000}
            >
                <Text w="fit-content">Hover me (1s open)</Text>
            </Tooltip>
            <Tooltip
                closeDelay={1000}
                content="I am closed after 1000 milliseconds"
            >
                <Text w="fit-content">Hover me (1s close)</Text>
            </Tooltip>
        </HStack>
    );
}

export function CloseHandlers() {
    return (
        <HStack>
            <Tooltip
                closeOnPress={false}
                content="I stay open when the trigger is pressed"
            >
                <Button
                    size="sm"
                    variant="outline"
                >
                    Keep open on press
                </Button>
            </Tooltip>
            <Tooltip
                content="Tap or press to toggle on touch and keyboard"
                toggleable
            >
                <Button
                    size="sm"
                    variant="outline"
                >
                    Toggleable
                </Button>
            </Tooltip>
            <Tooltip
                content="Escape dismissal is canceled"
                onOpenChange={(next, details) => {
                    if (!next && details.reason === "escape-key") {
                        details.cancel();
                    }
                }}
            >
                <Button
                    size="sm"
                    variant="outline"
                >
                    Cancel Escape
                </Button>
            </Tooltip>
        </HStack>
    );
}

export function Arrow() {
    return (
        <HStack>
            <Tooltip
                content="I have no arrow"
                hasArrow={false}
            >
                <Text w="fit-content">No arrow</Text>
            </Tooltip>
            <Tooltip
                arrowSize={15}
                content="I have an arrow"
            >
                <Text w="fit-content">Arrow size 15</Text>
            </Tooltip>
        </HStack>
    );
}

export function Controlled() {
    const [open, setOpen] = useState(false);

    return (
        <VStack align="start">
            <Button
                onClick={() => setOpen((prev) => !prev)}
                size="sm"
                variant="outline"
            >
                {open ? "Close" : "Open"} tooltip
            </Button>
            <Tooltip
                content="Controlled tooltip content"
                onOpenChange={(next) => setOpen(next)}
                open={open}
            >
                <Button size="sm">Trigger</Button>
            </Tooltip>
        </VStack>
    );
}

export function States() {
    return (
        <HStack>
            <Tooltip
                content="Disabled tooltip"
                disabled
            >
                <Button
                    size="sm"
                    variant="outline"
                >
                    Disabled
                </Button>
            </Tooltip>
            <Tooltip
                content="Reduced motion tooltip"
                delay={0}
                reduceMotion
            >
                <Button
                    size="sm"
                    variant="outline"
                >
                    Reduced motion
                </Button>
            </Tooltip>
        </HStack>
    );
}

export function CompoundAndShortcut() {
    return (
        <TooltipRoot shortcut="mod+s">
            <TooltipTrigger render={<Button variant="outline" />}>Save</TooltipTrigger>
            <TooltipContent>
                <TooltipArrow />
                Save changes <TooltipShortcut />
            </TooltipContent>
        </TooltipRoot>
    );
}

export function SharedController() {
    const [controller] = useState(() => createTooltipController<string>());
    const formats = ["Bold", "Italic", "Underline"];

    return (
        <HStack>
            {formats.map((format) => (
                <TooltipTrigger
                    controller={controller}
                    key={format}
                    payload={format}
                    render={
                        <Button
                            size="sm"
                            variant="outline"
                        />
                    }
                >
                    {format}
                </TooltipTrigger>
            ))}
            <TooltipRoot
                controller={controller}
                delay={200}
            >
                <TooltipContent<string>>{(state) => state.payload}</TooltipContent>
            </TooltipRoot>
        </HStack>
    );
}

export function Placements() {
    return (
        <HStack gap={4} wrapped>
            {(["top", "bottom", "left", "right"] as const).map((side) => (
                <Tooltip
                    content={`Placed on the ${side}`}
                    delay={0}
                    key={side}
                    side={side}
                >
                    <Button
                        size="sm"
                        variant="outline"
                    >
                        {side}
                    </Button>
                </Tooltip>
            ))}
        </HStack>
    );
}

export function DisabledTriggerAndAnchor() {
    const [anchorEl, setAnchorEl] = useState<HTMLDivElement | null>(null);

    return (
        <HStack gap={6}>
            <Tooltip
                content="Upgrade your plan to export PDFs"
                shouldWrapChildren
            >
                <Button
                    disabled
                    size="sm"
                >
                    Export PDF
                </Button>
            </Tooltip>
            <Tooltip
                anchor={anchorEl}
                content="Anchored to target"
                delay={0}
                side="bottom"
            >
                <Button
                    size="sm"
                    variant="outline"
                >
                    Hover trigger
                </Button>
            </Tooltip>
            <Box
                border="1px solid"
                borderColor="border"
                px={3}
                py={1}
                ref={setAnchorEl}
                rounded="l2"
            >
                <Text fontSize="sm">Anchor target</Text>
            </Box>
        </HStack>
    );
}
