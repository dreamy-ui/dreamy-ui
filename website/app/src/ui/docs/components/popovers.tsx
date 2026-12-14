import {
    Box,
    Button,
    Checkbox,
    Field,
    Flex,
    HStack,
    Input,
    Popover,
    Select,
    Text,
    Textarea,
    VStack
} from "@/ui";
import { type Placement } from "@dreamy-ui/react";
import { useCallback, useRef, useState } from "react";
import { LuSlidersHorizontal } from "react-icons/lu";
import { DemoLog, useDemoLog } from "./demo-log";

export function ControlledPopover() {
    const [open, setOpen] = useState(false);

    const handleDelete = useCallback(() => {
        /**
         * Handle delete logic
         */
        setOpen(false);
    }, []);

    return (
        <Popover.Root
            hasArrow
            open={open}
            onOpenChange={(nextOpen) => setOpen(nextOpen)}
        >
            <Popover.Trigger>
                <Button
                    variant={"primary"}
                    w="fit-content"
                >
                    Open Popover
                </Button>
            </Popover.Trigger>

            <Popover.Content>
                <Popover.CloseButton />
                <Popover.Header>Delete Post</Popover.Header>
                <Popover.Body>
                    Are you sure you want to delete this post? This action cannot be undone.
                </Popover.Body>
                <Popover.Footer>
                    <Button
                        onClick={() => setOpen(false)}
                        variant={"solid"}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleDelete}
                        variant={"primary"}
                    >
                        Delete
                    </Button>
                </Popover.Footer>
            </Popover.Content>
        </Popover.Root>
    );
}

export function FocusPopover() {
    const [open, setOpen] = useState(false);
    const initialFocusRef = useRef<HTMLButtonElement>(null);

    return (
        <Popover.Root
            hasArrow
            open={open}
            onOpenChange={(nextOpen) => setOpen(nextOpen)}
        >
            <Popover.Trigger>
                <Button
                    variant={"primary"}
                    w="fit-content"
                >
                    Open Popover
                </Button>
            </Popover.Trigger>

            <Popover.Content initialFocus={() => initialFocusRef.current}>
                <Popover.CloseButton />
                <Popover.Header>Delete Post</Popover.Header>
                <Popover.Body>
                    Are you sure you want to delete this post? This action cannot be undone.
                </Popover.Body>
                <Popover.Footer>
                    <Button
                        onClick={() => setOpen(false)}
                        ref={initialFocusRef}
                        variant={"solid"}
                    >
                        Cancel
                    </Button>
                    <Button variant={"primary"}>Delete</Button>
                </Popover.Footer>
            </Popover.Content>
        </Popover.Root>
    );
}

export function PlacementPopovers() {
    return (
        <Flex
            gap={5}
            wrapped
        >
            {(
                [
                    "top",
                    "bottom",
                    "left",
                    "right",
                    "top-start",
                    "top-end",
                    "bottom-start",
                    "bottom-end",
                    "left-start",
                    "left-end",
                    "right-start",
                    "right-end"
                ] satisfies Placement[]
            ).map((placement) => (
                <PlacementPopover
                    key={placement}
                    placement={placement}
                />
            ))}
        </Flex>
    );
}

export function PlacementPopover({ placement }: { placement: Placement }) {
    return (
        <Popover.Root
            hasArrow
            positioning={{ placement }}
        >
            <Popover.Trigger>
                <Button
                    variant={"primary"}
                    w="fit-content"
                >
                    {placement}
                </Button>
            </Popover.Trigger>

            <Popover.Content>
                <Popover.CloseButton />
                <Popover.Header>Delete Post</Popover.Header>
                <Popover.Body>
                    Are you sure you want to delete this post? This action cannot be undone.
                </Popover.Body>
                <Popover.Footer>
                    <Button variant={"primary"}>Delete</Button>
                </Popover.Footer>
            </Popover.Content>
        </Popover.Root>
    );
}

export function SizePopover({ size }: { size: string }) {
    return (
        <Popover.Root
            hasArrow
            size={size as any}
        >
            <Popover.Trigger>
                <Button
                    variant={"primary"}
                    w="fit-content"
                >
                    {size}
                </Button>
            </Popover.Trigger>

            <Popover.Content>
                <Popover.CloseButton />
                <Popover.Header>Delete Post</Popover.Header>
                <Popover.Body>
                    Are you sure you want to delete this post? This action cannot be undone.
                </Popover.Body>
                <Popover.Footer>
                    <Button variant={"primary"}>Delete</Button>
                </Popover.Footer>
            </Popover.Content>
        </Popover.Root>
    );
}

export function SizePopovers() {
    return (
        <Flex
            gap={5}
            wrapped
        >
            {["sm", "md", "lg", "xl", "2xl", "3xl", "4xl", "5xl", "6xl", "7xl", "8xl"].map(
                (size) => (
                    <SizePopover
                        key={size}
                        size={size}
                    />
                )
            )}
        </Flex>
    );
}

export function PopoverFormDemo() {
    const { entries, log, clear } = useDemoLog();
    const [open, setOpen] = useState(false);

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <Popover.Root
                onOpenChange={setOpen}
                open={open}
            >
                <Popover.Trigger render={<Button variant="primary" />}>Edit Profile</Popover.Trigger>
                <Popover.Content initialFocus="#popover-profile-name">
                    <Popover.CloseButton />
                    <Popover.Header>Edit profile</Popover.Header>
                    <Popover.Body>
                        <Popover.Description>
                            Your name shows on your posts.
                        </Popover.Description>
                        <form
                            id="popover-profile-form"
                            onSubmit={(event) => {
                                event.preventDefault();
                                const name = String(new FormData(event.currentTarget).get("name"));
                                log(`Saved ${name}`);
                                setOpen(false);
                            }}
                        >
                            <Field.Root required>
                                <Field.Label>Name</Field.Label>
                                <Input
                                    defaultValue="Hollis Grant"
                                    id="popover-profile-name"
                                    name="name"
                                    required
                                />
                            </Field.Root>
                        </form>
                    </Popover.Body>
                    <Popover.Footer>
                        <Popover.Close render={<Button variant="ghost" />}>Cancel</Popover.Close>
                        <Button
                            form="popover-profile-form"
                            type="submit"
                            variant="primary"
                        >
                            Save
                        </Button>
                    </Popover.Footer>
                </Popover.Content>
            </Popover.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function DraftPopoverDemo() {
    const { entries, log, clear } = useDemoLog();
    const [open, setOpen] = useState(false);
    const [note, setNote] = useState("");
    const [asking, setAsking] = useState(false);
    const fieldRef = useRef<HTMLTextAreaElement>(null);

    const close = () => {
        setOpen(false);
        setNote("");
        setAsking(false);
    };

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <Popover.Root
                dismissible={note === ""}
                onDismissAttempt={(details) => {
                    log(`Kept open (${details.reason})`);
                    setAsking(true);
                }}
                onOpenChange={(next) => (next ? setOpen(true) : close())}
                open={open}
            >
                <Popover.Trigger render={<Button variant="outline" />}>Add Note</Popover.Trigger>
                <Popover.Content>
                    <Popover.Header>Add a note</Popover.Header>
                    <Popover.Body>
                        <Popover.Description>Only your team can see it.</Popover.Description>
                        <Field.Root>
                            <Field.Label>Note</Field.Label>
                            <Textarea
                                onChange={(e) => setNote(e.currentTarget.value)}
                                placeholder="Call the printer about the proofs."
                                ref={fieldRef}
                                value={note}
                            />
                        </Field.Root>
                    </Popover.Body>
                    <Popover.Footer>
                        {asking ? (
                            <HStack
                                gap={2}
                                role="alert"
                            >
                                <Text fontSize="xs">Discard note?</Text>
                                <Button
                                    onClick={() => {
                                        setAsking(false);
                                        fieldRef.current?.focus();
                                    }}
                                    size="xs"
                                    variant="outline"
                                >
                                    Keep Editing
                                </Button>
                                <Button
                                    onClick={() => {
                                        log("Discarded the note");
                                        close();
                                    }}
                                    size="xs"
                                    variant="primary"
                                >
                                    Discard
                                </Button>
                            </HStack>
                        ) : (
                            <>
                                <Popover.Close render={<Button size="sm" variant="ghost" />}>
                                    Cancel
                                </Popover.Close>
                                <Button
                                    onClick={() => {
                                        log(note ? "Saved the note" : "Nothing to save");
                                        close();
                                    }}
                                    size="sm"
                                    variant="primary"
                                >
                                    Save
                                </Button>
                            </>
                        )}
                    </Popover.Footer>
                </Popover.Content>
            </Popover.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function AnchorPopoverDemo() {
    const [anchor, setAnchor] = useState<HTMLInputElement | null>(null);

    return (
        <HStack gap={2}>
            <Input
                aria-label="Search files"
                placeholder="Search files..."
                ref={setAnchor}
                type="search"
                w="xs"
            />
            <Popover.Root>
                <Popover.Trigger
                    aria-label="Search filters"
                    render={
                        <Button
                            size="sm"
                            variant="outline"
                        />
                    }
                >
                    <LuSlidersHorizontal />
                </Popover.Trigger>
                <Popover.Content
                    align="start"
                    anchor={anchor}
                    sideOffset={8}
                >
                    <Popover.Header>Filters</Popover.Header>
                    <Popover.Body>
                        <Popover.Description>
                            Show only these kinds of files.
                        </Popover.Description>
                        <VStack
                            align="start"
                            gap={2}
                        >
                            <Checkbox defaultChecked>Documents</Checkbox>
                            <Checkbox>Images</Checkbox>
                            <Checkbox defaultChecked>Shared with me</Checkbox>
                        </VStack>
                    </Popover.Body>
                    <Popover.Footer>
                        <Popover.Close render={<Button size="sm" variant="ghost" />}>
                            Cancel
                        </Popover.Close>
                        <Popover.Close render={<Button size="sm" variant="primary" />}>
                            Apply
                        </Popover.Close>
                    </Popover.Footer>
                </Popover.Content>
            </Popover.Root>
        </HStack>
    );
}

const popoverModalModes = [
    { value: "false", label: "Non-modal" },
    { value: "trap-focus", label: "Trap focus" },
    { value: "true", label: "Modal" }
];

export function ModalModesPopover() {
    const [mode, setMode] = useState<"false" | "trap-focus" | "true">("false");
    const modalValue = mode === "true" ? true : mode === "false" ? false : "trap-focus";

    return (
        <VStack
            align="start"
            gap={3}
        >
            <Select.Root
                items={popoverModalModes}
                onValueChange={(next) => {
                    if (next) setMode(next as "false" | "trap-focus" | "true");
                }}
                value={mode}
                width="xs"
            >
                <Select.Trigger placeholder="Modal mode" />
                <Select.Content />
            </Select.Root>
            <Popover.Root modal={modalValue}>
                <Popover.Trigger render={<Button variant="primary" />}>Add Comment</Popover.Trigger>
                <Popover.Content>
                    <Popover.Header>Add a comment</Popover.Header>
                    <Popover.Body>
                        <Textarea defaultValue="Looks good to me." />
                    </Popover.Body>
                    <Popover.Footer>
                        <Popover.Close render={<Button size="sm" variant="ghost" />}>
                            Cancel
                        </Popover.Close>
                        <Popover.Close render={<Button size="sm" variant="primary" />}>
                            Comment
                        </Popover.Close>
                    </Popover.Footer>
                </Popover.Content>
            </Popover.Root>
        </VStack>
    );
}

export function HoverPopoverDemo() {
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <Popover.Root
                closeDelay={150}
                delay={200}
                hasArrow
                openOnHover
            >
                <Popover.Trigger render={<Button variant="outline" />}>@kofi</Popover.Trigger>
                <Popover.Content>
                    <Popover.Header>Kofi Mensah</Popover.Header>
                    <Popover.Body>
                        <Popover.Description>
                            Engineering manager, platform team.
                        </Popover.Description>
                    </Popover.Body>
                    <Popover.Footer>
                        <Button
                            onClick={() => log("Followed @kofi")}
                            size="xs"
                            variant="primary"
                        >
                            Follow
                        </Button>
                    </Popover.Footer>
                </Popover.Content>
            </Popover.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function ShortcutPopoverDemo() {
    return (
        <Popover.Root>
            <Popover.Trigger
                render={<Button variant="outline" />}
                shortcut="mod+i"
            >
                Invite
                <Popover.Shortcut />
            </Popover.Trigger>
            <Popover.Content>
                <Popover.Header>Invite people</Popover.Header>
                <Popover.Body>
                    <Popover.Description>
                        They will get an email with a link to join.
                    </Popover.Description>
                    <Field.Root>
                        <Field.Label>Email</Field.Label>
                        <Input
                            placeholder="wren@example.com"
                            type="email"
                        />
                    </Field.Root>
                </Popover.Body>
                <Popover.Footer>
                    <Popover.Close render={<Button size="sm" variant="ghost" />}>
                        Cancel
                    </Popover.Close>
                    <Popover.Close render={<Button size="sm" variant="primary" />}>
                        Send Invite
                    </Popover.Close>
                </Popover.Footer>
            </Popover.Content>
        </Popover.Root>
    );
}

export function ControllerPayloadPopover() {
    type Member = { name: string; role: string };
    const [members] = useState<Member[]>([
        { name: "Hollis Grant", role: "Owner" },
        { name: "Ines Moreau", role: "Editor" },
        { name: "Kofi Mensah", role: "Viewer" }
    ]);
    const [popover] = useState(() => Popover.createPopoverController<Member>());
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <Button
                onClick={async (event) => {
                    const result = await popover.open({
                        payload: members[2],
                        anchor: event.currentTarget
                    });
                    log(`Closed (${result.reason})`);
                }}
                size="sm"
                variant="outline"
            >
                Edit Newest Member
            </Button>
            <VStack
                align="stretch"
                gap={2}
                w="full"
            >
                {members.map((member) => (
                    <HStack
                        justify="space-between"
                        key={member.name}
                    >
                        <Text fontSize="sm">
                            {member.name} · {member.role}
                        </Text>
                        <Popover.Trigger
                            controller={popover}
                            disabled={member.role === "Owner"}
                            payload={member}
                            render={
                                <Button
                                    size="xs"
                                    variant="ghost"
                                />
                            }
                        >
                            Edit
                        </Popover.Trigger>
                    </HStack>
                ))}
            </VStack>
            <Popover.Root
                controller={popover}
                onPayloadChange={(payload) => {
                    const member = payload as Member | undefined;
                    if (member) log(`Editing ${member.name}`);
                }}
            >
                <Popover.Content<Member>
                    align="end"
                    sideOffset={8}
                >
                    {(state) => (
                        <>
                            <Popover.Title>{state.payload?.name}</Popover.Title>
                            <Popover.Description>
                                Current role: {state.payload?.role}
                            </Popover.Description>
                            <Popover.Footer>
                                <Popover.Close render={<Button size="sm" variant="primary" />}>
                                    Done
                                </Popover.Close>
                            </Popover.Footer>
                        </>
                    )}
                </Popover.Content>
            </Popover.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function SheetPopoverDemo() {
    return (
        <Popover.Root presentation="sheet">
            <Popover.Trigger render={<Button variant="primary" />}>Add Reminder</Popover.Trigger>
            <Popover.Content>
                <Popover.Header>New reminder</Popover.Header>
                <Popover.Body>
                    <Popover.Description>
                        We will notify you at the time you pick.
                    </Popover.Description>
                    <Field.Root>
                        <Field.Label>Remind me to</Field.Label>
                        <Input defaultValue="Send the Q3 roadmap" />
                    </Field.Root>
                </Popover.Body>
                <Popover.Footer>
                    <Popover.Close render={<Button variant="ghost" />}>Cancel</Popover.Close>
                    <Popover.Close render={<Button variant="primary" />}>Save</Popover.Close>
                </Popover.Footer>
            </Popover.Content>
        </Popover.Root>
    );
}

export function InlinePopoverDemo() {
    return (
        <Box
            border="1px dashed"
            borderColor="border"
            h="240px"
            p={4}
            position="relative"
            rounded="l2"
            w="full"
        >
            <Popover.Root>
                <Popover.Trigger render={<Button variant="outline" />}>Feedback</Popover.Trigger>
                <Popover.Content
                    inline
                    mt={2}
                >
                    <Popover.Header>Send feedback</Popover.Header>
                    <Popover.Body>
                        <Popover.Description>
                            The panel renders inline inside its parent container.
                        </Popover.Description>
                    </Popover.Body>
                    <Popover.Footer>
                        <Popover.Close render={<Button size="sm" />}>Close</Popover.Close>
                    </Popover.Footer>
                </Popover.Content>
            </Popover.Root>
        </Box>
    );
}
