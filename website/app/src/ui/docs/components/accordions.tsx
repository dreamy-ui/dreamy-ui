import {
    Accordion,
    Box,
    Button,
    Field,
    HStack,
    Input,
    Text,
    Textarea,
    VStack
} from "@/ui";
import { useState } from "react";
import { LuChevronDown } from "react-icons/lu";
import { DemoLog, useDemoLog } from "./demo-log";

const items = ["item-1", "item-2", "item-3"];

export function ControlledAccordion() {
    const [value, setValue] = useState<string[]>(["item-1"]);

    return (
        <Accordion.Root
            onValueChange={(next) => setValue(next)}
            value={value}
        >
            {items.map((itemValue, index) => (
                <Accordion.Item
                    key={itemValue}
                    value={itemValue}
                >
                    <Accordion.Trigger>Item {index + 1}</Accordion.Trigger>
                    <Accordion.Content>Hi!</Accordion.Content>
                </Accordion.Item>
            ))}
        </Accordion.Root>
    );
}

export function DisabledAccordion() {
    const [allDisabled, setAllDisabled] = useState(false);

    return (
        <VStack
            align="stretch"
            gap={3}
            w="full"
        >
            <HStack gap={2}>
                <Button
                    onClick={() => setAllDisabled((prev) => !prev)}
                    size="sm"
                    variant="outline"
                >
                    {allDisabled ? "Enable accordion" : "Disable entire accordion"}
                </Button>
            </HStack>
            <Accordion.Root disabled={allDisabled}>
                <Accordion.Item value="access">
                    <Accordion.Trigger>Can I access my account history?</Accordion.Trigger>
                    <Accordion.Content>
                        Yes. Every order and payment from the last five years is in your account.
                    </Accordion.Content>
                </Accordion.Item>
                <Accordion.Item
                    disabled
                    value="premium"
                >
                    <Accordion.Trigger>Premium feature information</Accordion.Trigger>
                    <Accordion.Content>
                        Premium includes priority support and early access to new features.
                    </Accordion.Content>
                </Accordion.Item>
                <Accordion.Item value="email">
                    <Accordion.Trigger>How do I update my email address?</Accordion.Trigger>
                    <Accordion.Content>
                        Open Settings, then Account, and change it there.
                    </Accordion.Content>
                </Accordion.Item>
            </Accordion.Root>
        </VStack>
    );
}

export function CollapsibleAccordion() {
    return (
        <Accordion.Root
            collapsible={false}
            defaultValue={["overview"]}
        >
            <Accordion.Item value="overview">
                <Accordion.Trigger>Overview</Accordion.Trigger>
                <Accordion.Content>
                    A summary of the project, its goals and its owners.
                </Accordion.Content>
            </Accordion.Item>
            <Accordion.Item value="timeline">
                <Accordion.Trigger>Timeline</Accordion.Trigger>
                <Accordion.Content>
                    Kickoff in March, beta in June and launch in September.
                </Accordion.Content>
            </Accordion.Item>
            <Accordion.Item value="budget">
                <Accordion.Trigger>Budget</Accordion.Trigger>
                <Accordion.Content>
                    Approved for two engineers and one designer for six months.
                </Accordion.Content>
            </Accordion.Item>
        </Accordion.Root>
    );
}

export function KeepMountedAccordion() {
    return (
        <Accordion.Root defaultValue={["reply"]}>
            <Accordion.Item value="reply">
                <Accordion.Trigger>Reply to this thread</Accordion.Trigger>
                <Accordion.Content keepMounted>
                    <Field.Root>
                        <Field.Label>Message</Field.Label>
                        <Textarea
                            placeholder="Write a reply…"
                            rows={3}
                        />
                    </Field.Root>
                </Accordion.Content>
            </Accordion.Item>
            <Accordion.Item value="formatting">
                <Accordion.Trigger>Formatting</Accordion.Trigger>
                <Accordion.Content>
                    Use **bold**, _italics_ and `code`. Links paste as previews.
                </Accordion.Content>
            </Accordion.Item>
        </Accordion.Root>
    );
}

export function FindInPageAccordion() {
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="stretch"
            gap={3}
            w="full"
        >
            <HStack
                gap={3}
                wrap="wrap"
            >
                <a href="#refund-timeline-demo">Jump to refund timeline</a>
                <a href="#return-label-demo">Jump to return label</a>
            </HStack>
            <Accordion.Root
                hiddenUntilFound
                onValueChange={(next, details) => {
                    log(`open: [${next.join(", ")}] (${details.reason})`);
                }}
            >
                <Accordion.Item value="returns">
                    <Accordion.Trigger>Returns</Accordion.Trigger>
                    <Accordion.Content>
                        <VStack
                            align="start"
                            gap={2}
                        >
                            <Text>
                                Return any unused item in its original packaging within 30 days.
                            </Text>
                            <Text id="return-label-demo">
                                To print a return label, open the order and choose Return.
                            </Text>
                        </VStack>
                    </Accordion.Content>
                </Accordion.Item>
                <Accordion.Item value="refunds">
                    <Accordion.Trigger>Refunds</Accordion.Trigger>
                    <Accordion.Content>
                        <VStack
                            align="start"
                            gap={2}
                        >
                            <Text>Refunds go back to the card you paid with.</Text>
                            <Text id="refund-timeline-demo">
                                Timeline: 2 days for inspection, 5 to 7 business days for your bank.
                            </Text>
                        </VStack>
                    </Accordion.Content>
                </Accordion.Item>
            </Accordion.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function ControllerAccordion() {
    const [controller] = useState(() => Accordion.createAccordionController());
    const [lockSecurity, setLockSecurity] = useState(false);
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="stretch"
            gap={3}
            w="full"
        >
            <HStack
                gap={2}
                wrap="wrap"
            >
                <Button
                    onClick={() => controller.open("security")}
                    size="sm"
                    variant="outline"
                >
                    Open Security
                </Button>
                <Button
                    onClick={() => controller.openAll()}
                    size="sm"
                    variant="outline"
                >
                    Expand all
                </Button>
                <Button
                    onClick={() => controller.closeAll()}
                    size="sm"
                    variant="outline"
                >
                    Collapse all
                </Button>
                <Button
                    onClick={() => setLockSecurity((prev) => !prev)}
                    size="sm"
                    variant={lockSecurity ? "primary" : "ghost"}
                >
                    {lockSecurity ? "Security locked open" : "Lock Security open"}
                </Button>
            </HStack>
            <Accordion.Root
                controller={controller}
                defaultValue={["account"]}
                multiple
                onValueChange={(next, details) => {
                    log(`value: [${next.join(", ")}] (${details.reason})`);
                }}
            >
                <Accordion.Item value="account">
                    <Accordion.Trigger>Account</Accordion.Trigger>
                    <Accordion.Content>
                        Your name, email address and profile photo.
                    </Accordion.Content>
                </Accordion.Item>
                <Accordion.Item
                    onOpenChange={(open, details) => {
                        if (!open && lockSecurity) {
                            details.cancel();
                            log("Canceled closing Security");
                        }
                    }}
                    value="security"
                >
                    <Accordion.Trigger>Security</Accordion.Trigger>
                    <Accordion.Content>
                        Your password, passkeys and two-factor authentication.
                    </Accordion.Content>
                </Accordion.Item>
                <Accordion.Item value="sessions">
                    <Accordion.Trigger>Sessions</Accordion.Trigger>
                    <Accordion.Content>
                        Devices signed in to your account in the last 30 days.
                    </Accordion.Content>
                </Accordion.Item>
            </Accordion.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function NestedAccordion() {
    return (
        <Accordion.Root defaultValue={["notifications"]}>
            <Accordion.Item value="profile">
                <Accordion.Trigger>Profile</Accordion.Trigger>
                <Accordion.Content>
                    Your name, photo and the email address people see.
                </Accordion.Content>
            </Accordion.Item>
            <Accordion.Item value="notifications">
                <Accordion.Trigger>Notifications</Accordion.Trigger>
                <Accordion.Content>
                    <Accordion.Root
                        multiple
                        variant="subtle"
                    >
                        <Accordion.Item value="email">
                            <Accordion.Header render={<h4 />}>
                                <Accordion.Trigger>Email</Accordion.Trigger>
                            </Accordion.Header>
                            <Accordion.Content>
                                A weekly digest, and mentions as they happen.
                            </Accordion.Content>
                        </Accordion.Item>
                        <Accordion.Item value="push">
                            <Accordion.Header render={<h4 />}>
                                <Accordion.Trigger>Push</Accordion.Trigger>
                            </Accordion.Header>
                            <Accordion.Content>
                                Direct messages and replies to your comments.
                            </Accordion.Content>
                        </Accordion.Item>
                    </Accordion.Root>
                </Accordion.Content>
            </Accordion.Item>
        </Accordion.Root>
    );
}

const faqItems = [
    {
        value: "returns",
        question: "What is your return policy?",
        answer: "Return any unused item within 30 days for a full refund."
    },
    {
        value: "refunds",
        question: "How long do refunds take?",
        answer: "Refunds reach your card within 5 to 7 business days."
    },
    {
        value: "shipping",
        question: "Do you ship internationally?",
        answer: "We ship to 40 countries with duties included at checkout."
    }
];

export function SearchAccordion() {
    const [query, setQuery] = useState("");
    const [value, setValue] = useState<string[]>([]);
    const search = query.trim().toLowerCase();
    const results = faqItems.filter(
        (item) =>
            !search ||
            item.question.toLowerCase().includes(search) ||
            item.answer.toLowerCase().includes(search)
    );

    return (
        <VStack
            align="stretch"
            gap={3}
            w="full"
        >
            <Input
                aria-label="Search questions"
                onChange={(event) => {
                    const next = event.target.value;
                    setQuery(next);
                    const term = next.trim().toLowerCase();
                    setValue(
                        term
                            ? faqItems
                                  .filter(
                                      (item) =>
                                          item.question.toLowerCase().includes(term) ||
                                          item.answer.toLowerCase().includes(term)
                                  )
                                  .map((item) => item.value)
                            : []
                    );
                }}
                placeholder="Search questions (e.g. refund)…"
                type="search"
                value={query}
            />
            <Accordion.Root
                multiple
                onValueChange={setValue}
                value={value}
            >
                {results.map((item) => (
                    <Accordion.Item
                        key={item.value}
                        value={item.value}
                    >
                        <Accordion.Trigger>{item.question}</Accordion.Trigger>
                        <Accordion.Content>{item.answer}</Accordion.Content>
                    </Accordion.Item>
                ))}
            </Accordion.Root>
            {results.length === 0 ? (
                <Text
                    color="fg.medium"
                    fontSize="sm"
                    role="status"
                >
                    No questions match “{query}”.
                </Text>
            ) : null}
        </VStack>
    );
}

export function CustomRenderAccordion() {
    const steps = [
        {
            value: "install",
            label: "Install the package",
            content: "Add it with bunx @dreamy-ui/cli add accordion."
        },
        {
            value: "import",
            label: "Import the parts",
            content: "Import Accordion from your components directory."
        },
        {
            value: "style",
            label: "Style it",
            content: "Every part exposes data attributes for state styling."
        }
    ];

    return (
        <Accordion.Root
            defaultValue={["install"]}
            multiple
        >
            {steps.map((step) => (
                <Accordion.Item
                    key={step.value}
                    value={step.value}
                >
                    <Accordion.Header render={<h4 />}>
                        <Accordion.Trigger
                            icon={null}
                            render={(props, state) => (
                                <button {...props}>
                                    <HStack gap={2}>
                                        {state.index >= 0 ? (
                                            <Box
                                                render={<span />}
                                                color="fg.medium"
                                                fontFamily="mono"
                                                fontSize="xs"
                                            >
                                                {String(state.index + 1).padStart(2, "0")}
                                            </Box>
                                        ) : null}
                                        <span>{step.label}</span>
                                    </HStack>
                                    <HStack
                                        color="fg.medium"
                                        fontSize="xs"
                                        gap={1}
                                    >
                                        <span>{state.open ? "Hide" : "Show"}</span>
                                        <LuChevronDown />
                                    </HStack>
                                </button>
                            )}
                        />
                    </Accordion.Header>
                    <Accordion.Content>{step.content}</Accordion.Content>
                </Accordion.Item>
            ))}
        </Accordion.Root>
    );
}
