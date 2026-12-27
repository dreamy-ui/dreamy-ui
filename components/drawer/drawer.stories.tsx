import { Button, Drawer, Flex, HStack, Text, VStack } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { useState } from "react";

export default {
    title: "Drawer"
} satisfies Meta;

export function Base() {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button
                onClick={() => setOpen(true)}
                variant="primary"
            >
                Open Drawer
            </Button>

            <Drawer.Root
                open={open}
                onOpenChange={(nextOpen) => setOpen(nextOpen)}
            >
                <Drawer.Overlay />
                <Drawer.Content>
                    <Drawer.Header>Drawer Header</Drawer.Header>
                    <Drawer.CloseButton />
                    <Drawer.Body>Drawer Body</Drawer.Body>
                    <Drawer.Footer>
                        <Button onClick={() => setOpen(false)}>Close</Button>
                    </Drawer.Footer>
                </Drawer.Content>
            </Drawer.Root>
        </>
    );
}

export function Variants() {
    const variants = ["inset", "simple"] as const;

    function DrawerVariant({ variant }: { variant: (typeof variants)[number] }) {
        const [open, setOpen] = useState(false);

        return (
            <>
                <Button
                    onClick={() => setOpen(true)}
                    variant="primary"
                >
                    Open {variant} Drawer
                </Button>

                <Drawer.Root
                    open={open}
                    onOpenChange={(nextOpen) => setOpen(nextOpen)}
                    variant={variant}
                >
                    <Drawer.Overlay />
                    <Drawer.Content>
                        <Drawer.Header>{variant} Drawer</Drawer.Header>
                        <Drawer.CloseButton />
                        <Drawer.Body>
                            This is the {variant} variant. Inset floats with spacing and rounding;
                            simple is flush to the viewport edge.
                        </Drawer.Body>
                        <Drawer.Footer>
                            <Button onClick={() => setOpen(false)}>Close</Button>
                        </Drawer.Footer>
                    </Drawer.Content>
                </Drawer.Root>
            </>
        );
    }

    return (
        <Flex gap={2}>
            {variants.map((variant) => (
                <DrawerVariant
                    key={variant}
                    variant={variant}
                />
            ))}
        </Flex>
    );
}

export function Placements() {
    const placements = ["right", "left", "top", "bottom"] as const;

    function DrawerPlacement({ placement }: { placement: (typeof placements)[number] }) {
        const [open, setOpen] = useState(false);

        return (
            <>
                <Button
                    onClick={() => setOpen(true)}
                    variant="primary"
                >
                    Open {placement} Drawer
                </Button>

                <Drawer.Root
                    open={open}
                    onOpenChange={(nextOpen) => setOpen(nextOpen)}
                    placement={placement}
                >
                    <Drawer.Overlay />
                    <Drawer.Content>
                        <Drawer.Header>{placement} Drawer</Drawer.Header>
                        <Drawer.CloseButton />
                        <Drawer.Body>Slides in from the {placement}.</Drawer.Body>
                        <Drawer.Footer>
                            <Button onClick={() => setOpen(false)}>Close</Button>
                        </Drawer.Footer>
                    </Drawer.Content>
                </Drawer.Root>
            </>
        );
    }

    return (
        <Flex
            gap={2}
            wrapped
        >
            {placements.map((placement) => (
                <DrawerPlacement
                    key={placement}
                    placement={placement}
                />
            ))}
        </Flex>
    );
}

export function Sizes() {
    const sizes = [
        "xs",
        "sm",
        "md",
        "lg",
        "xl",
        "2xl",
        "3xl",
        "4xl",
        "5xl",
        "6xl",
        "7xl",
        "8xl",
        "full"
    ] as const;

    function DrawerSize({ size }: { size: (typeof sizes)[number] }) {
        const [open, setOpen] = useState(false);

        return (
            <>
                <Button
                    onClick={() => setOpen(true)}
                    variant="primary"
                >
                    Open {size} Drawer
                </Button>

                <Drawer.Root
                    open={open}
                    onOpenChange={(nextOpen) => setOpen(nextOpen)}
                    size={size}
                >
                    <Drawer.Overlay />
                    <Drawer.Content>
                        <Drawer.Header>{size} Drawer</Drawer.Header>
                        <Drawer.CloseButton />
                        <Drawer.Body>This is a {size} drawer.</Drawer.Body>
                        <Drawer.Footer>
                            <Button onClick={() => setOpen(false)}>Close</Button>
                        </Drawer.Footer>
                    </Drawer.Content>
                </Drawer.Root>
            </>
        );
    }

    return (
        <Flex
            gap={2}
            wrapped
        >
            {sizes.map((size) => (
                <DrawerSize
                    key={size}
                    size={size}
                />
            ))}
        </Flex>
    );
}

export function SnapPointsBottomSheet() {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button
                onClick={() => setOpen(true)}
                variant="primary"
            >
                Open bottom sheet
            </Button>

            <Drawer.Root
                defaultSnapPoint={0.5}
                open={open}
                onOpenChange={(nextOpen) => setOpen(nextOpen)}
                placement="bottom"
                snapPoints={[0.25, 0.5, 1]}
                size="full"
            >
                <Drawer.Overlay />
                <Drawer.Content>
                    <Drawer.Grabber>
                        <Drawer.GrabberIndicator />
                    </Drawer.Grabber>
                    <Drawer.Header>Snap points</Drawer.Header>
                    <Drawer.CloseButton />
                    <Drawer.Body>
                        Drag the grabber or swipe to move between 25%, 50%, and full height. Swipe
                        down to dismiss.
                    </Drawer.Body>
                </Drawer.Content>
            </Drawer.Root>
        </>
    );
}

export function ScrollBehaviorInside() {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button
                onClick={() => setOpen(true)}
                variant="primary"
            >
                Open Drawer
            </Button>

            <Drawer.Root
                open={open}
                onOpenChange={(nextOpen) => setOpen(nextOpen)}
                scrollBehavior="inside"
                size="lg"
            >
                <Drawer.Overlay />
                <Drawer.Content>
                    <Drawer.Header>Scroll Inside</Drawer.Header>
                    <Drawer.CloseButton />
                    <Drawer.Body>
                        {[...Array(20)].map((_, i) => (
                            <p key={i}>
                                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Curabitur
                                nec odio vel dui euismod fermentum.
                            </p>
                        ))}
                    </Drawer.Body>
                    <Drawer.Footer>
                        <Button onClick={() => setOpen(false)}>Close</Button>
                    </Drawer.Footer>
                </Drawer.Content>
            </Drawer.Root>
        </>
    );
}

export function ActionSheetController() {
    type PhotoAction = "share" | "duplicate" | "delete" | "cancel";
    const [controller] = useState(() => Drawer.createDrawerController<undefined, PhotoAction>());
    const [lastAction, setLastAction] = useState<string>("none");

    return (
        <VStack align="start">
            <Button
                onClick={async () => {
                    const { returnValue = "cancel" } = await controller.open();
                    setLastAction(returnValue);
                }}
                variant="outline"
            >
                Photo Options (last: {lastAction})
            </Button>
            <Drawer.Root
                controller={controller}
                side="bottom"
                size="full"
            >
                <Drawer.Overlay />
                <Drawer.Content>
                    <Drawer.Header>Beach.jpg</Drawer.Header>
                    <Drawer.Body>
                        <VStack align="stretch">
                            <Drawer.Close
                                render={<Button variant="outline" />}
                                value="share"
                            >
                                Share
                            </Drawer.Close>
                            <Drawer.Close
                                render={<Button variant="outline" />}
                                value="duplicate"
                            >
                                Duplicate
                            </Drawer.Close>
                            <Drawer.Close
                                render={<Button variant="ghost" />}
                                value="cancel"
                            >
                                Cancel
                            </Drawer.Close>
                        </VStack>
                    </Drawer.Body>
                </Drawer.Content>
            </Drawer.Root>
        </VStack>
    );
}

export function OutletProgress() {
    return (
        <Drawer.Root
            side="bottom"
            size="lg"
        >
            <Drawer.Outlet keyframes={{ scale: [1, 0.94], borderRadius: ["0px", "24px"] }}>
                <HStack justify="space-between">
                    <Text>Inbox</Text>
                    <Drawer.Trigger render={<Button variant="primary" />}>Compose</Drawer.Trigger>
                </HStack>
            </Drawer.Outlet>
            <Drawer.Overlay />
            <Drawer.Content>
                <Drawer.Header>New message</Drawer.Header>
                <Drawer.CloseButton />
                <Drawer.Body>
                    <Text>The inbox scales and rounds smoothly behind the drawer.</Text>
                </Drawer.Body>
                <Drawer.Footer>
                    <Drawer.Close render={<Button variant="primary" />}>Send</Drawer.Close>
                </Drawer.Footer>
            </Drawer.Content>
        </Drawer.Root>
    );
}

export function ControlledSnapPoint() {
    const [open, setOpen] = useState(false);
    const [snapPoint, setSnapPoint] = useState<Drawer.SnapPoint>(0.5);

    return (
        <VStack align="start">
            <HStack>
                <Button
                    onClick={() => setOpen(true)}
                    variant="primary"
                >
                    Open Controlled Sheet
                </Button>
                <Text fontSize="sm">Current snap point: {String(snapPoint)}</Text>
            </HStack>
            <Drawer.Root
                onOpenChange={(next) => setOpen(next)}
                onSnapPointChange={(next) => setSnapPoint(next)}
                open={open}
                placement="bottom"
                size="full"
                snapPoint={snapPoint}
                snapPoints={[0.25, 0.5, 1]}
            >
                <Drawer.Overlay />
                <Drawer.Content>
                    <Drawer.Grabber>
                        <Drawer.GrabberIndicator />
                    </Drawer.Grabber>
                    <Drawer.Header>Controlled Snap Point</Drawer.Header>
                    <Drawer.CloseButton />
                    <Drawer.Body>
                        <HStack gap={2}>
                            {([0.25, 0.5, 1] as const).map((point) => (
                                <Button
                                    key={point}
                                    onClick={() => setSnapPoint(point)}
                                    size="sm"
                                    variant={snapPoint === point ? "primary" : "outline"}
                                >
                                    {point * 100}%
                                </Button>
                            ))}
                        </HStack>
                    </Drawer.Body>
                </Drawer.Content>
            </Drawer.Root>
        </VStack>
    );
}

export function NonDismissible() {
    const [open, setOpen] = useState(false);
    const [attempt, setAttempt] = useState<string | null>(null);

    return (
        <Drawer.Root
            dismissible={false}
            onDismissAttempt={(details) => setAttempt(details.reason)}
            onOpenChange={(next) => {
                setOpen(next);
                if (!next) setAttempt(null);
            }}
            open={open}
        >
            <Drawer.Trigger render={<Button variant="outline" />}>Write Draft</Drawer.Trigger>
            <Drawer.Overlay />
            <Drawer.Content>
                <Drawer.Header>Unsaved Draft</Drawer.Header>
                <Drawer.Body>
                    <Text>Escape, outside presses, and swipes are blocked.</Text>
                    {attempt ? <Text fontSize="sm">Blocked attempt: {attempt}</Text> : null}
                </Drawer.Body>
                <Drawer.Footer>
                    <Drawer.Close render={<Button variant="outline" />}>Discard</Drawer.Close>
                </Drawer.Footer>
            </Drawer.Content>
        </Drawer.Root>
    );
}

export function ModalAbove() {
    return (
        <Drawer.Root
            modalAbove={0.25}
            placement="bottom"
            size="full"
            snapPoints={[0.25, 0.7]}
        >
            <Drawer.Trigger render={<Button variant="outline" />}>Open Map Sheet</Drawer.Trigger>
            <Drawer.Overlay />
            <Drawer.Content>
                {(state) => (
                    <>
                        <Drawer.Grabber>
                            <Drawer.GrabberIndicator />
                        </Drawer.Grabber>
                        <Drawer.Header>
                            {state.interactive ? "Interactive sheet" : "Modal sheet"}
                        </Drawer.Header>
                        <Drawer.CloseButton />
                        <Drawer.Body>
                            <Text>
                                {state.interactive
                                    ? "The page behind stays clickable at or below 25%."
                                    : "Above 25% the drawer becomes modal."}
                            </Text>
                        </Drawer.Body>
                    </>
                )}
            </Drawer.Content>
        </Drawer.Root>
    );
}

export function NestedDrawers() {
    return (
        <Drawer.Root>
            <Drawer.Trigger render={<Button variant="primary" />}>Account</Drawer.Trigger>
            <Drawer.Overlay />
            <Drawer.Content>
                <Drawer.Header>Account</Drawer.Header>
                <Drawer.CloseButton />
                <Drawer.Body>
                    <Drawer.Root>
                        <Drawer.Trigger render={<Button variant="outline" />}>
                            Change Password
                        </Drawer.Trigger>
                        <Drawer.Overlay />
                        <Drawer.Content>
                            <Drawer.Header>Change Password</Drawer.Header>
                            <Drawer.CloseButton />
                            <Drawer.Body>
                                <Text>Escape closes only the topmost drawer.</Text>
                            </Drawer.Body>
                            <Drawer.Footer>
                                <Drawer.Close render={<Button variant="primary" />}>
                                    Update
                                </Drawer.Close>
                            </Drawer.Footer>
                        </Drawer.Content>
                    </Drawer.Root>
                </Drawer.Body>
                <Drawer.Footer>
                    <Drawer.Close render={<Button variant="ghost" />}>Done</Drawer.Close>
                </Drawer.Footer>
            </Drawer.Content>
        </Drawer.Root>
    );
}
