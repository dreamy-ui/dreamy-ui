import {
    Box,
    Button,
    Checkbox,
    Field,
    Flex,
    HStack,
    Input,
    Menu,
    Modal,
    Select,
    Spinner,
    Text,
    Textarea,
    VStack
} from "@/ui";
import { useCallback, useRef, useState } from "react";
import { LuEllipsis, LuPencil, LuPlus } from "react-icons/lu";
import { DemoLog, useDemoLog } from "./demo-log";

function LoremIpsum({ p = 1 }: { p?: number }) {
    const lorem =
        "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.";

    return <Text>{lorem.repeat(p)}</Text>;
}

export function BasicModal() {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button
                onClick={() => setOpen(true)}
                variant={"primary"}
                w="fit-content"
            >
                Open Modal
            </Button>

            <Modal.Root
                open={open}
                onOpenChange={(nextOpen) => setOpen(nextOpen)}
            >
                <Modal.Overlay />
                <Modal.Content>
                    <Modal.Header>Modal Header</Modal.Header>
                    <Modal.CloseButton />
                    <Modal.Body>Modal Body</Modal.Body>
                    <Modal.Footer>
                        <Button onClick={() => setOpen(false)}>Close</Button>
                    </Modal.Footer>
                </Modal.Content>
            </Modal.Root>
        </>
    );
}

export function SizeModals() {
    const sizes = [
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
        "8xl"
    ] as const;

    const ModalSize = useCallback(({ size }: { size: (typeof sizes)[number] }) => {
        const [open, setOpen] = useState(false);

        return (
            <>
                <Button
                    onClick={() => setOpen(true)}
                    variant={"primary"}
                    w="fit-content"
                >
                    Open {size} Modal
                </Button>

                <Modal.Root
                    open={open}
                    onOpenChange={(nextOpen) => setOpen(nextOpen)}
                    size={size}
                >
                    <Modal.Overlay />
                    <Modal.Content>
                        <Modal.Header>{size} Modal</Modal.Header>
                        <Modal.CloseButton />
                        <Modal.Body>This is a {size} modal!</Modal.Body>
                        <Modal.Footer>
                            <Button onClick={() => setOpen(false)}>Close</Button>
                        </Modal.Footer>
                    </Modal.Content>
                </Modal.Root>
            </>
        );
    }, []);

    return (
        <Flex
            gap={2}
            wrapped
        >
            {sizes.map((size) => (
                <ModalSize
                    key={"modal-size-" + size}
                    size={size}
                />
            ))}
        </Flex>
    );
}

export function ScrollableInsideModal() {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button
                onClick={() => setOpen(true)}
                variant={"primary"}
                w="fit-content"
            >
                Open Modal
            </Button>

            <Modal.Root
                open={open}
                onOpenChange={(nextOpen) => setOpen(nextOpen)}
                scrollBehavior="inside"
                size={"lg"}
            >
                <Modal.Overlay />
                <Modal.Content>
                    <Modal.Header>Modal Header</Modal.Header>
                    <Modal.CloseButton />
                    <Modal.Body>
                        {[...Array(10)].map((_, i) => (
                            <LoremIpsum
                                key={`ipsum-inside-${i}`}
                                p={1}
                            />
                        ))}
                    </Modal.Body>
                    <Modal.Footer>
                        <Button onClick={() => setOpen(false)}>Close</Button>
                    </Modal.Footer>
                </Modal.Content>
            </Modal.Root>
        </>
    );
}

export function ScrollableOutsideModal() {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button
                onClick={() => setOpen(true)}
                variant={"primary"}
                w="fit-content"
            >
                Open Modal
            </Button>

            <Modal.Root
                open={open}
                onOpenChange={(nextOpen) => setOpen(nextOpen)}
                placement="top"
                scrollBehavior="outside"
                size={"lg"}
            >
                <Modal.Overlay />
                <Modal.Content>
                    <Modal.Header>Modal Header</Modal.Header>
                    <Modal.CloseButton />
                    <Modal.Body>
                        {[...Array(10)].map((_, i) => (
                            <LoremIpsum
                                key={`ipsum-outside-${i}`}
                                p={1}
                            />
                        ))}
                    </Modal.Body>
                    <Modal.Footer>
                        <Button onClick={() => setOpen(false)}>Close</Button>
                    </Modal.Footer>
                </Modal.Content>
            </Modal.Root>
        </>
    );
}

export function PlacementModal() {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button
                onClick={() => setOpen(true)}
                variant={"primary"}
                w="fit-content"
            >
                Open Modal
            </Button>

            <Modal.Root
                open={open}
                onOpenChange={(nextOpen) => setOpen(nextOpen)}
                placement={"top"}
            >
                <Modal.Overlay />
                <Modal.Content>
                    <Modal.Header>Modal Header</Modal.Header>
                    <Modal.CloseButton />
                    <Modal.Body>Modal Body</Modal.Body>
                    <Modal.Footer>
                        <Button onClick={() => setOpen(false)}>Close</Button>
                    </Modal.Footer>
                </Modal.Content>
            </Modal.Root>
        </>
    );
}

export function DialogFormModal() {
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <Modal.Root
                onOpenChange={(open, details) => {
                    if (!open) {
                        log(
                            details.returnValue
                                ? `Saved as ${details.returnValue}`
                                : `Closed (${details.reason})`
                        );
                    }
                }}
            >
                <Modal.Trigger render={<Button variant="primary" />}>New Article</Modal.Trigger>
                <Modal.Overlay />
                <Modal.Content initialFocus="#dialog-article-title">
                    <Modal.Header>New article</Modal.Header>
                    <Modal.CloseButton />
                    <Modal.Body>
                        <Modal.Description>Save it as a draft or publish it now.</Modal.Description>
                        <form
                            id="dialog-article-form"
                            method="dialog"
                        >
                            <Field.Root required>
                                <Field.Label>Title</Field.Label>
                                <Input
                                    defaultValue="Shipping updates for spring"
                                    id="dialog-article-title"
                                    required
                                />
                            </Field.Root>
                        </form>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button
                            form="dialog-article-form"
                            type="submit"
                            value="draft"
                            variant="outline"
                        >
                            Save Draft
                        </Button>
                        <Button
                            form="dialog-article-form"
                            type="submit"
                            value="published"
                            variant="primary"
                        >
                            Publish
                        </Button>
                    </Modal.Footer>
                </Modal.Content>
            </Modal.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function ControlledEventsModal() {
    const { entries, log, clear } = useDemoLog();
    const [open, setOpen] = useState(false);

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <HStack gap={3}>
                <Checkbox
                    checked={open}
                    onCheckedChange={(next) => setOpen(next === true)}
                >
                    Open
                </Checkbox>
                <Modal.Root
                    onOpenChange={(next, details) => {
                        setOpen(next);
                        log(`${next ? "Opened" : "Closed"} (${details.reason})`);
                    }}
                    onOpenChangeComplete={(next) =>
                        log(next ? "Finished opening" : "Finished closing")
                    }
                    open={open}
                >
                    <Modal.Trigger render={<Button variant="outline" />}>
                        Notification Settings
                    </Modal.Trigger>
                    <Modal.Overlay />
                    <Modal.Content>
                        <Modal.Header>Notification settings</Modal.Header>
                        <Modal.CloseButton />
                        <Modal.Body>
                            <Modal.Description>
                                Choose what we email you about.
                            </Modal.Description>
                            <VStack
                                align="start"
                                gap={2}
                            >
                                <Checkbox defaultChecked>Product updates</Checkbox>
                                <Checkbox defaultChecked>Security alerts</Checkbox>
                                <Checkbox>Weekly digest</Checkbox>
                            </VStack>
                        </Modal.Body>
                        <Modal.Footer>
                            <Modal.Close render={<Button variant="primary" />}>Done</Modal.Close>
                        </Modal.Footer>
                    </Modal.Content>
                </Modal.Root>
            </HStack>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function ShortcutModal() {
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <Modal.Root
                onOpenChange={(open, details) => {
                    if (!open && details.returnValue) {
                        log(`Submitted (${details.returnValue})`);
                    } else {
                        log(`${open ? "Opened" : "Closed"} (${details.reason})`);
                    }
                }}
            >
                <Modal.Trigger
                    render={<Button variant="outline" />}
                    shortcut="mod+j"
                >
                    <LuPlus />
                    New Contact
                    <Modal.Shortcut />
                </Modal.Trigger>
                <Modal.Overlay />
                <Modal.Content>
                    <Modal.Header>New contact</Modal.Header>
                    <Modal.CloseButton />
                    <Modal.Body>
                        <Modal.Description>Add someone to your address book.</Modal.Description>
                        <form
                            id="shortcut-contact-form"
                            method="dialog"
                        >
                            <VStack
                                align="stretch"
                                gap={3}
                            >
                                <Field.Root required>
                                    <Field.Label>Name</Field.Label>
                                    <Input
                                        data-autofocus=""
                                        name="name"
                                        placeholder="Kofi Mensah"
                                        required
                                    />
                                </Field.Root>
                                <Field.Root required>
                                    <Field.Label>Email</Field.Label>
                                    <Input
                                        name="email"
                                        placeholder="kofi@example.com"
                                        required
                                        type="email"
                                    />
                                </Field.Root>
                            </VStack>
                        </form>
                    </Modal.Body>
                    <Modal.Footer>
                        <Modal.Close render={<Button variant="ghost" />}>Cancel</Modal.Close>
                        <Button
                            form="shortcut-contact-form"
                            type="submit"
                            value="save"
                            variant="primary"
                        >
                            Save Contact
                        </Button>
                    </Modal.Footer>
                </Modal.Content>
            </Modal.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

const modalModeItems = [
    { value: "true", label: "Modal" },
    { value: "trap-focus", label: "Trap focus" },
    { value: "false", label: "Non-modal" }
];

export function ModalModesModal() {
    const [mode, setMode] = useState<"true" | "trap-focus" | "false">("false");
    const [closeOnOutsidePress, setCloseOnOutsidePress] = useState(false);
    const modalValue = mode === "true" ? true : mode === "false" ? false : "trap-focus";

    const descriptions = {
        true: "The rest of the page is inert and doesn't scroll.",
        "trap-focus": "Tab stays inside, and the page still scrolls and receives clicks.",
        false: "The page stays usable. Tab leaves the dialog, and Escape closes it while focus is inside."
    };

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <HStack
                gap={4}
                wrapped
            >
                <Select.Root
                    items={modalModeItems}
                    onValueChange={(next) => {
                        if (next) setMode(next as "true" | "trap-focus" | "false");
                    }}
                    value={mode}
                    width="xs"
                >
                    <Select.Trigger placeholder="Mode" />
                    <Select.Content />
                </Select.Root>
                <Checkbox
                    checked={closeOnOutsidePress}
                    onCheckedChange={(next) => setCloseOnOutsidePress(next === true)}
                >
                    Close on outside press
                </Checkbox>
            </HStack>
            <Modal.Root
                closeOnOutsidePress={closeOnOutsidePress}
                modal={modalValue}
            >
                <Modal.Trigger render={<Button variant="primary" />}>Open Notes</Modal.Trigger>
                {modalValue === true ? <Modal.Overlay /> : null}
                <Modal.Content>
                    <Modal.Header>Notes</Modal.Header>
                    <Modal.CloseButton />
                    <Modal.Body>
                        <Modal.Description>{descriptions[mode]}</Modal.Description>
                        <Textarea defaultValue="Call the printer about the proofs." />
                    </Modal.Body>
                    <Modal.Footer>
                        <Modal.Close render={<Button variant="primary" />}>Done</Modal.Close>
                    </Modal.Footer>
                </Modal.Content>
            </Modal.Root>
        </VStack>
    );
}

export function InlineFrameModal() {
    return (
        <Box
            border="1px dashed"
            borderColor="border"
            h="280px"
            overflow="hidden"
            p={4}
            position="relative"
            rounded="l2"
            w="full"
        >
            <Modal.Root
                closeOnOutsidePress={false}
                modal="trap-focus"
            >
                <Modal.Trigger render={<Button variant="outline" />}>Delete Draft</Modal.Trigger>
                <Modal.Overlay position="absolute" />
                <Modal.Content
                    inline
                    position="absolute"
                >
                    <Modal.Header>Delete this draft?</Modal.Header>
                    <Modal.CloseButton />
                    <Modal.Body>
                        <Modal.Description>
                            The preview keeps its dialog inside the frame.
                        </Modal.Description>
                    </Modal.Body>
                    <Modal.Footer>
                        <Modal.Close render={<Button variant="ghost" />}>Cancel</Modal.Close>
                        <Modal.Close render={<Button variant="primary" />}>Delete</Modal.Close>
                    </Modal.Footer>
                </Modal.Content>
            </Modal.Root>
        </Box>
    );
}

export function DirtyFormModal() {
    const { entries, log, clear } = useDemoLog();
    const [open, setOpen] = useState(false);
    const [text, setText] = useState("");
    const [asking, setAsking] = useState(false);
    const fieldRef = useRef<HTMLTextAreaElement>(null);
    const dirty = text !== "";

    const close = () => {
        setOpen(false);
        setText("");
        setAsking(false);
    };

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <Modal.Root
                dismissible={!dirty}
                onDismissAttempt={(details) => {
                    log(`Dismiss refused (${details.reason})`);
                    setAsking(true);
                }}
                onOpenChange={(next) => (next ? setOpen(true) : close())}
                open={open}
            >
                <Modal.Trigger render={<Button variant="primary" />}>Write a Post</Modal.Trigger>
                <Modal.Overlay />
                <Modal.Content>
                    <Modal.Header>New post</Modal.Header>
                    <Modal.CloseButton />
                    <Modal.Body>
                        <Modal.Description>Share an update with your team.</Modal.Description>
                        <Field.Root>
                            <Field.Label>Post</Field.Label>
                            <Textarea
                                onChange={(e) => setText(e.currentTarget.value)}
                                placeholder="What's new?"
                                ref={fieldRef}
                                value={text}
                            />
                        </Field.Root>
                    </Modal.Body>
                    <Modal.Footer>
                        {asking ? (
                            <HStack
                                gap={2}
                                role="alert"
                            >
                                <Text fontSize="sm">Discard changes?</Text>
                                <Button
                                    onClick={() => {
                                        setAsking(false);
                                        fieldRef.current?.focus();
                                    }}
                                    size="sm"
                                    variant="outline"
                                >
                                    Keep Editing
                                </Button>
                                <Button
                                    onClick={() => {
                                        log("Discarded draft");
                                        close();
                                    }}
                                    size="sm"
                                    variant="primary"
                                >
                                    Discard
                                </Button>
                            </HStack>
                        ) : (
                            <Modal.Close
                                render={<Button variant="primary" />}
                                value="post"
                            >
                                Post
                            </Modal.Close>
                        )}
                    </Modal.Footer>
                </Modal.Content>
            </Modal.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function NestedModals() {
    return (
        <Modal.Root>
            <Modal.Trigger render={<Button variant="primary" />}>Account</Modal.Trigger>
            <Modal.Overlay />
            <Modal.Content>
                <Modal.Header>Account</Modal.Header>
                <Modal.CloseButton />
                <Modal.Body>
                    <Modal.Description>Manage how you sign in.</Modal.Description>
                    <Modal.Root>
                        <Modal.Trigger render={<Button variant="outline" />}>
                            Change Password
                        </Modal.Trigger>
                        <Modal.Overlay />
                        <Modal.Content>
                            <Modal.Header>Change password</Modal.Header>
                            <Modal.CloseButton />
                            <Modal.Body>
                                <Modal.Description>Use at least 12 characters.</Modal.Description>
                                <Field.Root>
                                    <Field.Label>New password</Field.Label>
                                    <Input type="password" />
                                </Field.Root>
                            </Modal.Body>
                            <Modal.Footer>
                                <Modal.Close render={<Button variant="ghost" />}>Cancel</Modal.Close>
                                <Modal.Close render={<Button variant="primary" />}>
                                    Update
                                </Modal.Close>
                            </Modal.Footer>
                        </Modal.Content>
                    </Modal.Root>
                </Modal.Body>
                <Modal.Footer>
                    <Modal.Close render={<Button variant="primary" />}>Done</Modal.Close>
                </Modal.Footer>
            </Modal.Content>
        </Modal.Root>
    );
}

export function MenuToModalDemo() {
    const [rename] = useState(() => Modal.createDialogController());

    return (
        <>
            <Menu.Root>
                <Menu.Trigger>
                    <Button
                        aria-label="File actions"
                        variant="outline"
                    >
                        <LuEllipsis />
                        File actions
                    </Button>
                </Menu.Trigger>
                <Menu.Content>
                    <Menu.Item
                        icon={<LuPencil />}
                        onSelect={() => rename.open()}
                    >
                        Rename...
                    </Menu.Item>
                </Menu.Content>
            </Menu.Root>
            <Modal.Root controller={rename}>
                <Modal.Overlay />
                <Modal.Content>
                    <Modal.Header>Rename file</Modal.Header>
                    <Modal.CloseButton />
                    <Modal.Body>
                        <Modal.Description>
                            Names must be unique in a folder.
                        </Modal.Description>
                        <Field.Root>
                            <Field.Label>Name</Field.Label>
                            <Input defaultValue="report.pdf" />
                        </Field.Root>
                    </Modal.Body>
                    <Modal.Footer>
                        <Modal.Close render={<Button variant="ghost" />}>Cancel</Modal.Close>
                        <Modal.Close
                            render={<Button variant="primary" />}
                            value="rename"
                        >
                            Rename
                        </Modal.Close>
                    </Modal.Footer>
                </Modal.Content>
            </Modal.Root>
        </>
    );
}

export function ControllerPayloadModal() {
    type Invoice = { id: string; customer: string; amount: string; status: "Paid" | "Due" };
    const invoices: Invoice[] = [
        { id: "INV-001", customer: "Acme", amount: "$250.00", status: "Paid" },
        { id: "INV-002", customer: "Globex", amount: "$150.00", status: "Due" },
        { id: "INV-003", customer: "Initech", amount: "$350.00", status: "Due" }
    ];
    const [reminder] = useState(() => Modal.createDialogController<Invoice, "send">());
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <Button
                onClick={async () => {
                    const { reason, returnValue } = await reminder.open({ payload: invoices[2] });
                    log(returnValue === "send" ? "Reminder sent from code" : `Closed (${reason})`);
                }}
                size="sm"
                variant="outline"
            >
                Open from Code
            </Button>
            <VStack
                align="stretch"
                gap={2}
                w="full"
            >
                {invoices.map((invoice) => (
                    <HStack
                        justify="space-between"
                        key={invoice.id}
                    >
                        <Text fontSize="sm">
                            {invoice.customer} — {invoice.amount} ({invoice.status})
                        </Text>
                        <Modal.Trigger
                            controller={reminder}
                            disabled={invoice.status === "Paid"}
                            payload={invoice}
                            render={
                                <Button
                                    size="xs"
                                    variant="outline"
                                />
                            }
                        >
                            Remind
                        </Modal.Trigger>
                    </HStack>
                ))}
            </VStack>
            <Modal.Root
                controller={reminder}
                onOpenChange={(open, details) => {
                    if (!open && details.returnValue === "send") {
                        log("Reminder sent");
                    }
                }}
            >
                <Modal.Overlay />
                <Modal.Content<Invoice>>
                    {(state) => (
                        <>
                            <Modal.Header>Remind {state.payload?.customer}</Modal.Header>
                            <Modal.CloseButton />
                            <Modal.Body>
                                <Modal.Description>
                                    {state.payload?.id} for {state.payload?.amount} is due.
                                </Modal.Description>
                            </Modal.Body>
                            <Modal.Footer>
                                <Modal.Close render={<Button variant="ghost" />}>Cancel</Modal.Close>
                                <Modal.Close
                                    render={<Button variant="primary" />}
                                    value="send"
                                >
                                    Send reminder
                                </Modal.Close>
                            </Modal.Footer>
                        </>
                    )}
                </Modal.Content>
            </Modal.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function SheetModal() {
    return (
        <Modal.Root presentation="sheet">
            <Modal.Trigger render={<Button variant="primary" />}>Edit Profile</Modal.Trigger>
            <Modal.Overlay />
            <Modal.Content>
                <Modal.Header>Edit profile</Modal.Header>
                <Modal.CloseButton />
                <Modal.Body>
                    <Modal.Description>
                        Make changes to your profile here. Save when you are done.
                    </Modal.Description>
                    <Field.Root>
                        <Field.Label>Name</Field.Label>
                        <Input defaultValue="Hollis Grant" />
                    </Field.Root>
                </Modal.Body>
                <Modal.Footer>
                    <Modal.Close render={<Button variant="ghost" />}>Cancel</Modal.Close>
                    <Modal.Close
                        render={<Button variant="primary" />}
                        value="save"
                    >
                        Save Changes
                    </Modal.Close>
                </Modal.Footer>
            </Modal.Content>
        </Modal.Root>
    );
}

export function AsyncCloseModal() {
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <Modal.Root
                onOpenChange={(open, details) => {
                    if (!open) {
                        log(`Closed (${details.reason})`);
                    }
                }}
            >
                <Modal.Trigger render={<Button variant="outline" />}>Async Save</Modal.Trigger>
                <Modal.Overlay />
                <Modal.Content>
                    <Modal.Header>Publish changes</Modal.Header>
                    <Modal.CloseButton />
                    <Modal.Body>
                        <Modal.Description>
                            The dialog stays open while the async action settles.
                        </Modal.Description>
                    </Modal.Body>
                    <Modal.Footer>
                        <Modal.Close render={<Button variant="ghost" />}>Cancel</Modal.Close>
                        <Modal.Close
                            action={async () => {
                                await new Promise((resolve) => setTimeout(resolve, 600));
                                log("Action resolved");
                            }}
                            render={<Button variant="primary" />}
                        >
                            {(state) =>
                                state.pending ? (
                                    <>
                                        <Spinner size="sm" /> Saving...
                                    </>
                                ) : (
                                    "Publish"
                                )
                            }
                        </Modal.Close>
                    </Modal.Footer>
                </Modal.Content>
            </Modal.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}
