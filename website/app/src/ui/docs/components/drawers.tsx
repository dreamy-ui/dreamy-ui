import {
    Box,
    Button,
    Drawer,
    Field,
    Flex,
    HStack,
    Input,
    Spinner,
    Text,
    Textarea,
    VStack
} from "@/ui";
import { useState } from "react";
import { DemoLog, useDemoLog } from "./demo-log";

function LoremIpsum({ p = 1 }: { p?: number }) {
    const lorem =
        "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.";

    return <Text>{lorem.repeat(p)}</Text>;
}

export function BasicDrawer() {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button
                onClick={() => setOpen(true)}
                variant={"primary"}
                w="fit-content"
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

export function VariantDrawers() {
    const variants = ["inset", "simple"] as const;

    function DrawerVariant({ variant }: { variant: (typeof variants)[number] }) {
        const [open, setOpen] = useState(false);

        return (
            <>
                <Button
                    onClick={() => setOpen(true)}
                    variant={"primary"}
                    w="fit-content"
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
                            {variant === "inset"
                                ? "Inset floats with spacing from the viewport and rounded corners."
                                : "Simple sits flush against the viewport edge with no rounding."}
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
        <Flex
            gap={2}
            wrapped
        >
            {variants.map((variant) => (
                <DrawerVariant
                    key={"drawer-variant-" + variant}
                    variant={variant}
                />
            ))}
        </Flex>
    );
}

export function PlacementDrawers() {
    const placements = ["right", "left", "top", "bottom"] as const;

    function DrawerPlacement({ placement }: { placement: (typeof placements)[number] }) {
        const [open, setOpen] = useState(false);

        return (
            <>
                <Button
                    onClick={() => setOpen(true)}
                    variant={"primary"}
                    w="fit-content"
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
                    key={"drawer-placement-" + placement}
                    placement={placement}
                />
            ))}
        </Flex>
    );
}

export function SizeDrawers() {
    const sizes = ["xs", "sm", "md", "lg", "xl", "2xl", "full"] as const;

    function DrawerSize({ size }: { size: (typeof sizes)[number] }) {
        const [open, setOpen] = useState(false);

        return (
            <>
                <Button
                    onClick={() => setOpen(true)}
                    variant={"primary"}
                    w="fit-content"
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
                        <Drawer.Body>This is a {size} drawer!</Drawer.Body>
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
                    key={"drawer-size-" + size}
                    size={size}
                />
            ))}
        </Flex>
    );
}

export function ScrollableInsideDrawer() {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button
                onClick={() => setOpen(true)}
                variant={"primary"}
                w="fit-content"
            >
                Open Drawer
            </Button>

            <Drawer.Root
                open={open}
                onOpenChange={(nextOpen) => setOpen(nextOpen)}
                scrollBehavior="inside"
                size={"lg"}
            >
                <Drawer.Overlay />
                <Drawer.Content>
                    <Drawer.Header>Drawer Header</Drawer.Header>
                    <Drawer.CloseButton />
                    <Drawer.Body>
                        {[...Array(12)].map((_, i) => (
                            <LoremIpsum
                                key={`ipsum-inside-${i}`}
                                p={1}
                            />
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

const nearbyPlaces = [
    { name: "Blue Bottle Coffee", detail: "Coffee · 0.2 mi" },
    { name: "Tartine Bakery", detail: "Bakery · 0.4 mi" },
    { name: "Dolores Park", detail: "Park · 0.5 mi" },
    { name: "Mission Dolores", detail: "Landmark · 0.6 mi" },
    { name: "Ritual Coffee Roasters", detail: "Coffee · 0.7 mi" },
    { name: "Bi-Rite Creamery", detail: "Ice cream · 0.7 mi" },
    { name: "Alamo Square", detail: "Park · 1.1 mi" },
    { name: "Ferry Building", detail: "Market · 2.3 mi" }
];

export function SnapPointsDrawer() {
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <Drawer.Root
                defaultSnapPoint={0.5}
                expandOnScroll
                onSnapPointChange={(point, details) =>
                    log(`Snap: ${String(point)} (${details.reason})`)
                }
                side="bottom"
                size="full"
                snapPoints={[0.25, 0.5, 1]}
            >
                <Drawer.Trigger render={<Button variant="primary" />}>Find a Place</Drawer.Trigger>
                <Drawer.Overlay />
                <Drawer.Content>
                    <Drawer.Grabber aria-label="Resize">
                        <Drawer.GrabberIndicator />
                    </Drawer.Grabber>
                    <Drawer.Header>Places nearby</Drawer.Header>
                    <Drawer.CloseButton />
                    <Drawer.Body>
                        <Drawer.Description>
                            Drag the drawer, or press the handle, to see more.
                        </Drawer.Description>
                        <VStack
                            align="stretch"
                            gap={2}
                        >
                            {nearbyPlaces.map((place) => (
                                <Box
                                    borderBottom="1px solid"
                                    borderColor="border"
                                    key={place.name}
                                    pb={2}
                                >
                                    <Text fontWeight="medium">{place.name}</Text>
                                    <Text
                                        color="fg.medium"
                                        fontSize="xs"
                                    >
                                        {place.detail}
                                    </Text>
                                </Box>
                            ))}
                        </VStack>
                    </Drawer.Body>
                </Drawer.Content>
            </Drawer.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function ControlledSnapDrawer() {
    const { entries, log, clear } = useDemoLog();
    const [open, setOpen] = useState(false);
    const [snapPoint, setSnapPoint] = useState<Drawer.SnapPoint>(0.5);

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <HStack
                gap={2}
                wrapped
            >
                <Button
                    onClick={() => setOpen((prev) => !prev)}
                    size="sm"
                    variant="primary"
                >
                    {open ? "Close" : "Open"} Drawer
                </Button>
                {([0.25, 0.5, 1] as const).map((point) => (
                    <Button
                        key={point}
                        onClick={() => {
                            setSnapPoint(point);
                            if (!open) setOpen(true);
                        }}
                        size="sm"
                        variant={snapPoint === point ? "solid" : "outline"}
                    >
                        Snap {point}
                    </Button>
                ))}
            </HStack>
            <Drawer.Root
                onOpenChange={(next, details) => {
                    setOpen(next);
                    log(`${next ? "Opened" : "Closed"} (${details.reason})`);
                }}
                onOpenChangeComplete={(next) => log(next ? "Settled open" : "Settled closed")}
                onSnapPointChange={(next, details) => {
                    setSnapPoint(next);
                    log(`Snap -> ${String(next)} (${details.reason})`);
                }}
                open={open}
                side="bottom"
                size="full"
                snapPoint={snapPoint}
                snapPoints={[0.25, 0.5, 1]}
            >
                <Drawer.Overlay />
                <Drawer.Content>
                    <Drawer.Grabber>
                        <Drawer.GrabberIndicator />
                    </Drawer.Grabber>
                    <Drawer.Header>Controlled Sheet</Drawer.Header>
                    <Drawer.CloseButton />
                    <Drawer.Body>
                        <Drawer.Description>
                            Current snap point: {String(snapPoint)}
                        </Drawer.Description>
                    </Drawer.Body>
                    <Drawer.Footer>
                        <Drawer.Close render={<Button variant="primary" />}>Done</Drawer.Close>
                    </Drawer.Footer>
                </Drawer.Content>
            </Drawer.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function NonDismissibleDrawer() {
    const { entries, log, clear } = useDemoLog();
    const [attempt, setAttempt] = useState<string | null>(null);

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <Drawer.Root
                dismissible={false}
                onDismissAttempt={(details) => {
                    setAttempt(details.reason);
                    log(`Dismiss refused (${details.reason})`);
                }}
                onOpenChange={(open) => {
                    if (!open) setAttempt(null);
                }}
            >
                <Drawer.Trigger render={<Button variant="primary" />}>Write a Post</Drawer.Trigger>
                <Drawer.Overlay />
                <Drawer.Content>
                    <Drawer.Header>New post</Drawer.Header>
                    <Drawer.CloseButton />
                    <Drawer.Body>
                        <Drawer.Description>
                            Escape, backdrop presses, and swipes refuse to dismiss while unsaved.
                        </Drawer.Description>
                        <Field.Root>
                            <Field.Label>Draft</Field.Label>
                            <Textarea defaultValue="Quarterly product update..." />
                        </Field.Root>
                    </Drawer.Body>
                    <Drawer.Footer>
                        {attempt ? (
                            <Drawer.Close
                                render={<Button variant="outline" />}
                                value="discard"
                            >
                                Discard ({attempt})
                            </Drawer.Close>
                        ) : null}
                        <Drawer.Close
                            render={<Button variant="primary" />}
                            value="post"
                        >
                            Post
                        </Drawer.Close>
                    </Drawer.Footer>
                </Drawer.Content>
            </Drawer.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function NonModalMapDrawer() {
    const [destination, setDestination] = useState(nearbyPlaces[0].name);

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <HStack
                gap={2}
                wrapped
            >
                {nearbyPlaces.slice(0, 4).map((place) => (
                    <Button
                        aria-pressed={destination === place.name}
                        key={place.name}
                        onClick={() => setDestination(place.name)}
                        size="xs"
                        variant={destination === place.name ? "primary" : "outline"}
                    >
                        {place.name}
                    </Button>
                ))}
            </HStack>
            <Drawer.Root
                modalAbove={0.2}
                side="bottom"
                size="full"
                snapPoints={[0.2, 0.6]}
            >
                <Drawer.Trigger render={<Button variant="outline" />}>Get Directions</Drawer.Trigger>
                <Drawer.Overlay />
                <Drawer.Content>
                    {(state) => (
                        <>
                            <Drawer.Grabber aria-label="Resize">
                                <Drawer.GrabberIndicator />
                            </Drawer.Grabber>
                            <Drawer.Header>To {destination}</Drawer.Header>
                            <Drawer.CloseButton />
                            <Drawer.Body>
                                <Drawer.Description>
                                    {state.interactive
                                        ? "12 min walk. Pick another place behind the sheet."
                                        : "12 min walk. Drag down to interact with the page behind."}
                                </Drawer.Description>
                                <Text fontSize="sm">
                                    Head north on Valencia St, turn left onto 18th St, arrive at{" "}
                                    {destination}.
                                </Text>
                            </Drawer.Body>
                            <Drawer.Footer>
                                <Drawer.Close render={<Button variant="primary" />}>Done</Drawer.Close>
                            </Drawer.Footer>
                        </>
                    )}
                </Drawer.Content>
            </Drawer.Root>
        </VStack>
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
                    <Drawer.Description>Manage how you sign in.</Drawer.Description>
                    <Drawer.Root>
                        <Drawer.Trigger render={<Button variant="outline" />}>
                            Change Password
                        </Drawer.Trigger>
                        <Drawer.Overlay />
                        <Drawer.Content>
                            <Drawer.Header>Change password</Drawer.Header>
                            <Drawer.CloseButton />
                            <Drawer.Body>
                                <Field.Root>
                                    <Field.Label>New password</Field.Label>
                                    <Input type="password" />
                                </Field.Root>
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
                    <Drawer.Close render={<Button variant="primary" />}>Done</Drawer.Close>
                </Drawer.Footer>
            </Drawer.Content>
        </Drawer.Root>
    );
}

export function OutletDrawer() {
    return (
        <Drawer.Root
            side="bottom"
            size="lg"
        >
            <Drawer.Outlet keyframes={{ scale: [1, 0.94], borderRadius: ["0px", "24px"] }}>
                <Box
                    border="1px solid"
                    borderColor="border"
                    p={4}
                    rounded="l2"
                    w="full"
                >
                    <HStack
                        justify="space-between"
                        mb={2}
                    >
                        <Text fontWeight="semibold">Inbox</Text>
                        <Drawer.Trigger
                            render={
                                <Button
                                    size="sm"
                                    variant="primary"
                                />
                            }
                        >
                            Compose
                        </Drawer.Trigger>
                    </HStack>
                    <Text
                        color="fg.medium"
                        fontSize="sm"
                    >
                        The inbox behind the drawer scales and rounds with `--drawer-progress`.
                    </Text>
                </Box>
            </Drawer.Outlet>
            <Drawer.Overlay />
            <Drawer.Content>
                <Drawer.Grabber>
                    <Drawer.GrabberIndicator />
                </Drawer.Grabber>
                <Drawer.Header>New message</Drawer.Header>
                <Drawer.CloseButton />
                <Drawer.Body>
                    <Field.Root>
                        <Field.Label>To</Field.Label>
                        <Input defaultValue="Design team" />
                    </Field.Root>
                    <Field.Root>
                        <Field.Label>Message</Field.Label>
                        <Textarea placeholder="What's new?" />
                    </Field.Root>
                </Drawer.Body>
                <Drawer.Footer>
                    <Drawer.Close
                        render={<Button variant="primary" />}
                        value="send"
                    >
                        Send
                    </Drawer.Close>
                </Drawer.Footer>
            </Drawer.Content>
        </Drawer.Root>
    );
}

export function ActionSheetControllerDrawer() {
    type PhotoAction = "share" | "duplicate" | "delete" | "cancel";
    type SharedPhoto = { title: string };
    const [controller] = useState(() =>
        Drawer.createDrawerController<SharedPhoto, PhotoAction>()
    );
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <HStack gap={2}>
                <Drawer.Trigger
                    controller={controller}
                    payload={{ title: "Beach.jpg" }}
                    render={<Button variant="outline" />}
                >
                    Trigger Beach.jpg
                </Drawer.Trigger>
                <Button
                    onClick={async () => {
                        const { reason, returnValue = "cancel" } = await controller.open({
                            payload: { title: "Mountains.png" }
                        });
                        log(
                            returnValue === "cancel"
                                ? `Canceled (${reason})`
                                : `Chose ${returnValue}`
                        );
                    }}
                    variant="primary"
                >
                    Open via Controller
                </Button>
            </HStack>
            <Drawer.Root
                controller={controller}
                side="bottom"
                size="md"
            >
                <Drawer.Overlay />
                <Drawer.Content<SharedPhoto>>
                    {(state) => (
                        <>
                            <Drawer.Header>{state.payload?.title ?? "Photo Options"}</Drawer.Header>
                            <Drawer.CloseButton />
                            <Drawer.Body>
                                <VStack
                                    align="stretch"
                                    gap={2}
                                >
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
                                        action={async () => {
                                            await new Promise((r) => setTimeout(r, 500));
                                        }}
                                        render={<Button variant="outline" />}
                                        value="delete"
                                    >
                                        {(closeState) =>
                                            closeState.pending ? (
                                                <>
                                                    <Spinner size="sm" /> Deleting...
                                                </>
                                            ) : (
                                                "Delete (async)"
                                            )
                                        }
                                    </Drawer.Close>
                                    <Drawer.Close
                                        render={<Button variant="ghost" />}
                                        value="cancel"
                                    >
                                        Cancel
                                    </Drawer.Close>
                                </VStack>
                            </Drawer.Body>
                        </>
                    )}
                </Drawer.Content>
            </Drawer.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}
