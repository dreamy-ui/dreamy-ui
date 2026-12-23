"use client";

import {
    Accordion,
    ActionBar,
    Alert,
    Avatar,
    AvatarGroup,
    Badge,
    Box,
    Button,
    Card,
    Checkbox,
    Divider,
    Field,
    Flex,
    Grid,
    HStack,
    Heading,
    IconButton,
    Input,
    Kbd,
    Modal,
    PinInput,
    Popover,
    Progress,
    RadioCard,
    Select,
    Skeleton,
    Slider,
    Stat,
    Switch,
    Table,
    Tabs,
    Text
} from "@/ui";
import { useToast } from "@dreamy-ui/react";
import { Suspense, lazy, useEffect, useRef, useState } from "react";
import {
    LuArrowUpRight,
    LuBell,
    LuCheck,
    LuDownload,
    LuPlus,
    LuSearch,
    LuSend,
    LuShieldCheck,
    LuSlidersHorizontal,
    LuSparkles
} from "react-icons/lu";

const accountItems = [
    { value: "operating", label: "Operating Checking ··4821" },
    { value: "treasury", label: "Treasury Reserve ··9104" },
    { value: "payroll", label: "Global Payroll ··3310" }
];

const periodItems = [
    { value: "7d", label: "Last 7 days" },
    { value: "30d", label: "Last 30 days" },
    { value: "90d", label: "Last 90 days" },
    { value: "1y", label: "Past 12 months" }
];

const transactions = [
    {
        id: "INV-2048",
        customer: "Linear Labs",
        email: "finance@linearlabs.io",
        plan: "Enterprise",
        amount: "$12,400.00",
        status: "Settled",
        scheme: "success" as const,
        date: "Today, 14:22"
    },
    {
        id: "INV-2047",
        customer: "Raycast GmbH",
        email: "ap@raycast.dev",
        plan: "Scale",
        amount: "$4,850.00",
        status: "Settled",
        scheme: "success" as const,
        date: "Today, 11:05"
    },
    {
        id: "INV-2046",
        customer: "Resend Inc.",
        email: "billing@resend.co",
        plan: "Growth",
        amount: "$1,920.00",
        status: "Processing",
        scheme: "primary" as const,
        date: "Yesterday"
    },
    {
        id: "INV-2045",
        customer: "Chronicle Studio",
        email: "ops@chronicle.design",
        plan: "Scale",
        amount: "$3,600.00",
        status: "Pending",
        scheme: "warning" as const,
        date: "Dec 02"
    },
    {
        id: "INV-2044",
        customer: "Vesper Cloud",
        email: "billing@vesper.cloud",
        plan: "Enterprise",
        amount: "$9,200.00",
        status: "Settled",
        scheme: "success" as const,
        date: "Dec 01"
    }
];

const RevenueAreaChart = lazy(async () => {
    const {
        Area,
        AreaChart,
        CartesianGrid,
        ResponsiveContainer,
        Tooltip,
        XAxis,
        YAxis
    } = await import("recharts");

    const series = [
        { month: "May", revenue: 78, expenses: 42 },
        { month: "Jun", revenue: 91, expenses: 46 },
        { month: "Jul", revenue: 88, expenses: 45 },
        { month: "Aug", revenue: 108, expenses: 51 },
        { month: "Sep", revenue: 119, expenses: 54 },
        { month: "Oct", revenue: 127, expenses: 58 },
        { month: "Nov", revenue: 143, expenses: 61 }
    ];

    return {
        default: function MeridianRevenueChart() {
            return (
                <ResponsiveContainer
                    height={260}
                    width="100%"
                >
                    <AreaChart
                        data={series}
                        margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                    >
                        <defs>
                            <linearGradient
                                id="meridianPrimaryFill"
                                x1="0"
                                x2="0"
                                y1="0"
                                y2="1"
                            >
                                <stop
                                    offset="5%"
                                    stopColor="var(--colors-primary)"
                                    stopOpacity={0.28}
                                />
                                <stop
                                    offset="95%"
                                    stopColor="var(--colors-primary)"
                                    stopOpacity={0}
                                />
                            </linearGradient>
                            <linearGradient
                                id="meridianSecondaryFill"
                                x1="0"
                                x2="0"
                                y1="0"
                                y2="1"
                            >
                                <stop
                                    offset="5%"
                                    stopColor="var(--colors-secondary)"
                                    stopOpacity={0.22}
                                />
                                <stop
                                    offset="95%"
                                    stopColor="var(--colors-secondary)"
                                    stopOpacity={0}
                                />
                            </linearGradient>
                        </defs>
                        <CartesianGrid
                            stroke="var(--colors-border-muted)"
                            strokeDasharray="3 3"
                            vertical={false}
                        />
                        <XAxis
                            axisLine={false}
                            dataKey="month"
                            fontSize={12}
                            tick={{ fill: "var(--colors-fg-medium)" }}
                            tickLine={false}
                        />
                        <YAxis
                            axisLine={false}
                            fontSize={12}
                            tick={{ fill: "var(--colors-fg-medium)" }}
                            tickFormatter={(v) => `$${v}k`}
                            tickLine={false}
                        />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: "var(--colors-bg)",
                                border: "1px solid var(--colors-border)",
                                borderRadius: "var(--radii-l2)",
                                color: "var(--colors-fg)",
                                fontSize: "12px",
                                padding: "8px 12px"
                            }}
                            formatter={(val) => [`$${val}k`, ""]}
                        />
                        <Area
                            dataKey="revenue"
                            fill="url(#meridianPrimaryFill)"
                            name="Gross Revenue"
                            stroke="var(--colors-primary)"
                            strokeWidth={2}
                            type="monotone"
                        />
                        <Area
                            dataKey="expenses"
                            fill="url(#meridianSecondaryFill)"
                            name="Operating Costs"
                            stroke="var(--colors-secondary)"
                            strokeWidth={2}
                            type="monotone"
                        />
                    </AreaChart>
                </ResponsiveContainer>
            );
        }
    };
});

function useSimulatedButtonAction() {
    const [status, setStatus] = useState<"idle" | "loading" | "success">("idle");
    const timersRef = useRef<number[]>([]);

    useEffect(() => {
        return () => {
            for (const id of timersRef.current) window.clearTimeout(id);
        };
    }, []);

    const run = (
        onSuccess?: () => void,
        opts?: { loadMs?: number; successMs?: number; settleMs?: number; onSettled?: () => void }
    ) => {
        if (status !== "idle") return;
        const loadMs = opts?.loadMs ?? 550;
        const successMs = opts?.successMs ?? 2500;
        const settleMs = opts?.settleMs ?? successMs;

        setStatus("loading");
        const t1 = window.setTimeout(() => {
            setStatus("success");
            onSuccess?.();
            if (opts?.onSettled && settleMs !== successMs) {
                const tSettle = window.setTimeout(() => {
                    opts.onSettled?.();
                }, settleMs);
                timersRef.current.push(tSettle);
            }
            const t2 = window.setTimeout(() => {
                if (settleMs === successMs) {
                    opts?.onSettled?.();
                }
                setStatus("idle");
            }, successMs);
            timersRef.current.push(t2);
        }, loadMs);
        timersRef.current.push(t1);
    };

    return {
        isLoading: status === "loading",
        isSuccess: status === "success",
        run
    };
}

export function ShowcasePreview() {
    const { toast } = useToast();
    const [period, setPeriod] = useState("30d");
    const [recipient, setRecipient] = useState("Linear Labs");
    const [amount, setAmount] = useState("4,250.00");
    const [account, setAccount] = useState("operating");
    const [reserveRatio, setReserveRatio] = useState(28);
    const [instantPayouts, setInstantPayouts] = useState(true);
    const [autoReceipts, setAutoReceipts] = useState(true);
    const [settlementTier, setSettlementTier] = useState("instant");
    const [transferModalOpen, setTransferModalOpen] = useState(false);

    const exportAction = useSimulatedButtonAction();
    const forecastAction = useSimulatedButtonAction();
    const sendAction = useSimulatedButtonAction();
    const confirmModalAction = useSimulatedButtonAction();
    const bulkDownloadAction = useSimulatedButtonAction();
    const bulkReconcileAction = useSimulatedButtonAction();

    const [selectedInvoiceIds, setSelectedInvoiceIds] = useState<string[]>([]);
    const allInvoicesSelected = selectedInvoiceIds.length === transactions.length;
    const someInvoicesSelected = selectedInvoiceIds.length > 0;

    const toggleInvoice = (id: string) => {
        setSelectedInvoiceIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    };

    const toggleAllInvoices = () => {
        setSelectedInvoiceIds((prev) =>
            prev.length === transactions.length ? [] : transactions.map((tx) => tx.id)
        );
    };

    const clearSelectedInvoices = () => {
        setSelectedInvoiceIds([]);
    };

    return (
        <Flex
            bg="bg"
            border="1px solid"
            borderColor="border"
            col
            overflow="hidden"
            rounded="l3"
            w="full"
        >
            {/* Dashboard App Top Bar */}
            <Flex
                align={{ base: "flex-start", md: "center" }}
                borderBottom="1px solid"
                borderColor="border"
                direction={{ base: "column", md: "row" }}
                gap={4}
                justify="space-between"
                px={{ base: 5, md: 8 }}
                py={4}
                w="full"
            >
                <HStack gap={3}>
                    <Flex
                        align="center"
                        bg="primary"
                        boxSize="8"
                        color="primary.fg"
                        fontWeight="bold"
                        justify="center"
                        rounded="l2"
                    >
                        M
                    </Flex>
                    <Flex
                        col
                        gap={0}
                    >
                        <HStack gap={2}>
                            <Text
                                color="fg.max"
                                fontSize="sm"
                                fontWeight="semibold"
                            >
                                Meridian Treasury
                            </Text>
                            <Badge
                                rounded="full"
                                scheme="primary"
                                variant="subtle"
                            >
                                Live
                            </Badge>
                        </HStack>
                        <Text
                            color="fg.medium"
                            fontSize="xs"
                        >
                            Revenue & Cashflow Operations
                        </Text>
                    </Flex>
                </HStack>

                <HStack
                    flexWrap="wrap"
                    gap={2.5}
                >
                    <Input.Group
                        display={{ base: "none", xl: "flex" }}
                        w="240px"
                    >
                        <Input.StartAddon>
                            <LuSearch size={14} />
                        </Input.StartAddon>
                        <Input
                            placeholder="Search invoices..."
                            size="sm"
                        />
                        <Input.EndAddon>
                            <Kbd>⌘K</Kbd>
                        </Input.EndAddon>
                    </Input.Group>

                    <Box w="150px">
                        <Select.Root
                            full
                            items={periodItems}
                            onValueChange={(v) => {
                                if (v) setPeriod(v);
                            }}
                            size="sm"
                            triggerVariant="outline"
                            value={period}
                        >
                            <Select.Trigger placeholder="Range" />
                            <Select.Content />
                        </Select.Root>
                    </Box>

                    <Popover.Root>
                        <Popover.Trigger>
                            <IconButton
                                aria-label="Notifications"
                                icon={<LuBell />}
                                size="sm"
                                variant="outline"
                            />
                        </Popover.Trigger>
                        <Popover.Content maxW="xs">
                            <Popover.Header>
                                <Text fontWeight="semibold">Recent Activity</Text>
                            </Popover.Header>
                            <Popover.Body>
                                <Flex
                                    col
                                    gap={2.5}
                                >
                                    <Text
                                        color="fg"
                                        fontSize="xs"
                                    >
                                        Wire settlement of <strong>$12,400</strong> from Linear Labs
                                        cleared.
                                    </Text>
                                    <Text
                                        color="fg.medium"
                                        fontSize="xs"
                                    >
                                        Floating overlays preview your translucent bg.panel surface.
                                    </Text>
                                </Flex>
                            </Popover.Body>
                        </Popover.Content>
                    </Popover.Root>

                    <Button
                        leftIcon={<LuPlus />}
                        onClick={() => setTransferModalOpen(true)}
                        size="sm"
                        variant="primary"
                    >
                        New Payout
                    </Button>
                </HStack>
            </Flex>

            {/* Main Dashboard Body with Generous Whitespace */}
            <Flex
                col
                gap={8}
                p={{ base: 5, md: 8 }}
                w="full"
            >
                {/* Section Header */}
                <Flex
                    align={{ base: "flex-start", sm: "flex-end" }}
                    direction={{ base: "column", sm: "row" }}
                    gap={4}
                    justify="space-between"
                    w="full"
                >
                    <Flex
                        col
                        gap={1}
                    >
                        <Heading
                            color="fg.max"
                            letterSpacing="tight"
                            size="2xl"
                        >
                            Financial Overview
                        </Heading>
                        <Text
                            color="fg.medium"
                            fontSize="sm"
                        >
                            Real-time treasury balance, recurring revenue velocity, and settlement
                            controls.
                        </Text>
                    </Flex>

                    <HStack gap={2}>
                        <Button
                            isLoading={exportAction.isLoading}
                            isSuccess={exportAction.isSuccess}
                            leftIcon={<LuDownload />}
                            onClick={() =>
                                exportAction.run(() =>
                                    toast({
                                        title: "Statement exported",
                                        description: "Downloaded meridian-statement-dec.csv.",
                                        status: "success"
                                    })
                                )
                            }
                            size="sm"
                            variant="outline"
                        >
                            Export CSV
                        </Button>
                        <Button
                            isLoading={forecastAction.isLoading}
                            isSuccess={forecastAction.isSuccess}
                            leftIcon={<LuSparkles />}
                            onClick={() =>
                                forecastAction.run(() =>
                                    toast({
                                        title: "Forecast updated",
                                        description: "Q1 runway projected at 26.4 months.",
                                        status: "info"
                                    })
                                )
                            }
                            size="sm"
                            variant="secondary"
                        >
                            Run Forecast
                        </Button>
                    </HStack>
                </Flex>

                {/* Row 1: 4 Airy KPI Cards */}
                <Grid
                    columns={{ base: 1, sm: 2, xl: 4 }}
                    gap={5}
                    w="full"
                >
                    <Card.Root
                        bg="bg.surface"
                        border="1px solid"
                        borderColor="border"
                        p={5}
                        rounded="l3"
                    >
                        <Card.Body
                            col
                            gap={3}
                            p={0}
                        >
                            <Stat.Root size="sm">
                                <Stat.Label>Net Revenue</Stat.Label>
                                <HStack
                                    contentBetween
                                    w="full"
                                >
                                    <Stat.ValueText>$142,840</Stat.ValueText>
                                    <Badge
                                        gap={1}
                                        rounded="full"
                                        scheme="success"
                                        variant="subtle"
                                    >
                                        <Stat.UpIndicator />
                                        18.4%
                                    </Badge>
                                </HStack>
                            </Stat.Root>
                            <Text
                                color="fg.medium"
                                fontSize="xs"
                            >
                                +$22,190 vs previous 30 days
                            </Text>
                        </Card.Body>
                    </Card.Root>

                    <Card.Root
                        bg="bg.surface"
                        border="1px solid"
                        borderColor="border"
                        p={5}
                        rounded="l3"
                    >
                        <Card.Body
                            col
                            gap={3}
                            p={0}
                        >
                            <Stat.Root size="sm">
                                <Stat.Label>Treasury Balance</Stat.Label>
                                <HStack
                                    contentBetween
                                    w="full"
                                >
                                    <Stat.ValueText>$1.84M</Stat.ValueText>
                                    <Badge
                                        rounded="full"
                                        scheme="primary"
                                        variant="subtle"
                                    >
                                        4.9% APY
                                    </Badge>
                                </HStack>
                            </Stat.Root>
                            <Text
                                color="fg.medium"
                                fontSize="xs"
                            >
                                Across 3 active settlement accounts
                            </Text>
                        </Card.Body>
                    </Card.Root>

                    <Card.Root
                        bg="bg.surface"
                        border="1px solid"
                        borderColor="border"
                        p={5}
                        rounded="l3"
                    >
                        <Card.Body
                            col
                            gap={3}
                            p={0}
                        >
                            <Stat.Root size="sm">
                                <Stat.Label>Reserve Allocation</Stat.Label>
                                <HStack
                                    contentBetween
                                    w="full"
                                >
                                    <Stat.ValueText>{reserveRatio}%</Stat.ValueText>
                                    <Text
                                        color="fg.medium"
                                        fontFamily="mono"
                                        fontSize="xs"
                                    >
                                        Target 30%
                                    </Text>
                                </HStack>
                            </Stat.Root>
                            <Progress
                                size="sm"
                                value={reserveRatio}
                                w="full"
                            />
                        </Card.Body>
                    </Card.Root>

                    <Card.Root
                        bg="bg.surface"
                        border="1px solid"
                        borderColor="border"
                        p={5}
                        rounded="l3"
                    >
                        <Card.Body
                            col
                            gap={3}
                            p={0}
                        >
                            <Stat.Root size="sm">
                                <Stat.Label>Approvers Online</Stat.Label>
                                <HStack
                                    contentBetween
                                    w="full"
                                >
                                    <Stat.ValueText>6</Stat.ValueText>
                                    <AvatarGroup maxAvatars={3}>
                                        <Avatar
                                            name="Elena Vance"
                                            size="sm"
                                        />
                                        <Avatar
                                            name="Marcus Chen"
                                            size="sm"
                                        />
                                        <Avatar
                                            name="Sora Lindqvist"
                                            size="sm"
                                        />
                                        <Avatar
                                            name="Alex Rivera"
                                            size="sm"
                                        />
                                    </AvatarGroup>
                                </HStack>
                            </Stat.Root>
                            <Text
                                color="fg.medium"
                                fontSize="xs"
                            >
                                Dual-signature policy enabled
                            </Text>
                        </Card.Body>
                    </Card.Root>
                </Grid>

                {/* Row 2: Main Revenue Chart (8 cols) + Quick Transfer & Controls (4 cols) */}
                <Grid
                    columns={{ base: 1, xl: 12 }}
                    gap={6}
                    w="full"
                >
                    {/* Revenue Chart Card */}
                    <Card.Root
                        bg="bg"
                        border="1px solid"
                        borderColor="border"
                        gridColumn={{ base: "span 1", xl: "span 8" }}
                        p={6}
                        rounded="l3"
                    >
                        <Card.Body
                            col
                            gap={6}
                            p={0}
                        >
                            <Flex
                                align={{ base: "flex-start", sm: "center" }}
                                direction={{ base: "column", sm: "row" }}
                                gap={3}
                                justify="space-between"
                                w="full"
                            >
                                <Flex
                                    col
                                    gap={1}
                                >
                                    <Heading size="md">Revenue & Cashflow</Heading>
                                    <Text
                                        color="fg.medium"
                                        fontSize="xs"
                                    >
                                        Gross monthly recurring revenue compared against operating
                                        outflows.
                                    </Text>
                                </Flex>

                                <HStack gap={4}>
                                    <HStack gap={1.5}>
                                        <Box
                                            bg="primary"
                                            boxSize="2.5"
                                            rounded="full"
                                        />
                                        <Text
                                            color="fg.medium"
                                            fontSize="xs"
                                        >
                                            Revenue
                                        </Text>
                                    </HStack>
                                    <HStack gap={1.5}>
                                        <Box
                                            bg="secondary"
                                            boxSize="2.5"
                                            rounded="full"
                                        />
                                        <Text
                                            color="fg.medium"
                                            fontSize="xs"
                                        >
                                            Expenses
                                        </Text>
                                    </HStack>
                                </HStack>
                            </Flex>

                            <Suspense
                                fallback={<Skeleton style={{ height: 260, width: "100%" }} />}
                            >
                                <RevenueAreaChart />
                            </Suspense>

                            <Divider />

                            <Grid
                                columns={{ base: 1, sm: 3 }}
                                gap={4}
                                w="full"
                            >
                                <Flex
                                    col
                                    gap={0.5}
                                >
                                    <Text
                                        color="fg.medium"
                                        fontSize="xs"
                                    >
                                        Net Margin
                                    </Text>
                                    <Text
                                        color="fg.max"
                                        fontFamily="mono"
                                        fontSize="md"
                                        fontWeight="semibold"
                                    >
                                        57.3%
                                    </Text>
                                </Flex>
                                <Flex
                                    col
                                    gap={0.5}
                                >
                                    <Text
                                        color="fg.medium"
                                        fontSize="xs"
                                    >
                                        Avg. Settlement Time
                                    </Text>
                                    <Text
                                        color="fg.max"
                                        fontFamily="mono"
                                        fontSize="md"
                                        fontWeight="semibold"
                                    >
                                        1.4 hrs
                                    </Text>
                                </Flex>
                                <Flex
                                    col
                                    gap={0.5}
                                >
                                    <Text
                                        color="fg.medium"
                                        fontSize="xs"
                                    >
                                        Net Dollar Retention
                                    </Text>
                                    <Text
                                        color="fg.max"
                                        fontFamily="mono"
                                        fontSize="md"
                                        fontWeight="semibold"
                                    >
                                        114.2%
                                    </Text>
                                </Flex>
                            </Grid>
                        </Card.Body>
                    </Card.Root>

                    {/* Quick Payout & Automation Panel */}
                    <Card.Root
                        bg="bg.surface"
                        border="1px solid"
                        borderColor="border"
                        gridColumn={{ base: "span 1", xl: "span 4" }}
                        p={6}
                        rounded="l3"
                    >
                        <Card.Body
                            col
                            gap={5}
                            p={0}
                        >
                            <HStack
                                contentBetween
                                w="full"
                            >
                                <Heading size="md">Quick Payout</Heading>
                                <LuSlidersHorizontal
                                    color="var(--colors-fg-medium)"
                                    size={15}
                                />
                            </HStack>

                            <Tabs.Root
                                defaultValue="transfer"
                                size="sm"
                                variant="filled"
                                w="full"
                            >
                                <Tabs.List w="full">
                                    <Tabs.Tab
                                        flex={1}
                                        value="transfer"
                                    >
                                        Transfer
                                    </Tabs.Tab>
                                    <Tabs.Tab
                                        flex={1}
                                        value="rules"
                                    >
                                        Auto-Rules
                                    </Tabs.Tab>
                                </Tabs.List>

                                <Tabs.Panels mt={4}>
                                    <Tabs.Panel value="transfer">
                                        <Flex
                                            col
                                            gap={4}
                                            w="full"
                                        >
                                            <Field.Root w="full">
                                                <Field.Label>Recipient</Field.Label>
                                                <Input
                                                    onChange={(e) => setRecipient(e.target.value)}
                                                    size="sm"
                                                    value={recipient}
                                                />
                                            </Field.Root>

                                            <Field.Root w="full">
                                                <Field.Label>Amount (USD)</Field.Label>
                                                <Input.Group w="full">
                                                    <Input.StartAddon>$</Input.StartAddon>
                                                    <Input
                                                        fontFamily="mono"
                                                        onChange={(e) => setAmount(e.target.value)}
                                                        size="sm"
                                                        value={amount}
                                                    />
                                                </Input.Group>
                                            </Field.Root>

                                            <Field.Root w="full">
                                                <Field.Label>Source account</Field.Label>
                                                <Select.Root
                                                    full
                                                    items={accountItems}
                                                    onValueChange={(v) => {
                                                        if (v) setAccount(v);
                                                    }}
                                                    size="sm"
                                                    triggerVariant="outline"
                                                    value={account}
                                                >
                                                    <Select.Trigger placeholder="Select account" />
                                                    <Select.Content />
                                                </Select.Root>
                                            </Field.Root>

                                            <Checkbox defaultChecked>
                                                Send automated PDF receipt
                                            </Checkbox>

                                            <Button
                                                full
                                                isLoading={sendAction.isLoading}
                                                isSuccess={sendAction.isSuccess}
                                                leftIcon={<LuSend />}
                                                onClick={() =>
                                                    sendAction.run(() =>
                                                        toast({
                                                            title: "Payout scheduled",
                                                            description: `$${amount} queued to ${recipient}.`,
                                                            status: "success"
                                                        })
                                                    )
                                                }
                                                size="md"
                                                variant="primary"
                                            >
                                                Send ${amount}
                                            </Button>
                                        </Flex>
                                    </Tabs.Panel>

                                    <Tabs.Panel value="rules">
                                        <Flex
                                            col
                                            gap={4}
                                            w="full"
                                        >
                                            <Flex
                                                col
                                                gap={1.5}
                                                w="full"
                                            >
                                                <HStack
                                                    contentBetween
                                                    w="full"
                                                >
                                                    <Text
                                                        color="fg"
                                                        fontSize="xs"
                                                        fontWeight="medium"
                                                    >
                                                        Auto-sweep to Treasury
                                                    </Text>
                                                    <Text
                                                        color="primary"
                                                        fontFamily="mono"
                                                        fontSize="xs"
                                                    >
                                                        {reserveRatio}%
                                                    </Text>
                                                </HStack>
                                                <Slider.Root
                                                    aria-label="Auto-sweep percentage"
                                                    max={60}
                                                    min={5}
                                                    onValueChange={setReserveRatio}
                                                    size="sm"
                                                    value={reserveRatio}
                                                >
                                                    <Slider.Track>
                                                        <Slider.FilledTrack />
                                                        <Slider.Thumb />
                                                    </Slider.Track>
                                                </Slider.Root>
                                            </Flex>

                                            <Divider />

                                            <HStack
                                                contentBetween
                                                w="full"
                                            >
                                                <Flex
                                                    col
                                                    gap={0.5}
                                                >
                                                    <Text
                                                        color="fg.max"
                                                        fontSize="xs"
                                                        fontWeight="medium"
                                                    >
                                                        Instant FedNow payouts
                                                    </Text>
                                                    <Text
                                                        color="fg.medium"
                                                        fontSize="xs"
                                                    >
                                                        Settle verified invoices in seconds.
                                                    </Text>
                                                </Flex>
                                                <Switch
                                                    checked={instantPayouts}
                                                    onCheckedChange={(v) =>
                                                        setInstantPayouts(Boolean(v))
                                                    }
                                                />
                                            </HStack>

                                            <HStack
                                                contentBetween
                                                w="full"
                                            >
                                                <Flex
                                                    col
                                                    gap={0.5}
                                                >
                                                    <Text
                                                        color="fg.max"
                                                        fontSize="xs"
                                                        fontWeight="medium"
                                                    >
                                                        Reconciliation alerts
                                                    </Text>
                                                    <Text
                                                        color="fg.medium"
                                                        fontSize="xs"
                                                    >
                                                        Notify finance on variance over $500.
                                                    </Text>
                                                </Flex>
                                                <Switch
                                                    checked={autoReceipts}
                                                    onCheckedChange={(v) =>
                                                        setAutoReceipts(Boolean(v))
                                                    }
                                                />
                                            </HStack>
                                        </Flex>
                                    </Tabs.Panel>
                                </Tabs.Panels>
                            </Tabs.Root>
                        </Card.Body>
                    </Card.Root>
                </Grid>

                {/* Row 3: Recent Invoices Table (7 cols) + Settlement Tier & Policy (5 cols) */}
                <Grid
                    columns={{ base: 1, xl: 12 }}
                    gap={6}
                    w="full"
                >
                    {/* Transactions Table with Action Bar */}
                    <Card.Root
                        bg="bg"
                        border="1px solid"
                        borderColor="border"
                        gridColumn={{ base: "span 1", xl: "span 7" }}
                        p={6}
                        rounded="l3"
                    >
                        <Card.Body
                            col
                            gap={5}
                            p={0}
                        >
                            <HStack
                                contentBetween
                                w="full"
                            >
                                <Flex
                                    col
                                    gap={0.5}
                                >
                                    <Heading size="md">Recent Invoices</Heading>
                                    <Text
                                        color="fg.medium"
                                        fontSize="xs"
                                    >
                                        Select rows to trigger bulk actions in the floating action
                                        bar.
                                    </Text>
                                </Flex>
                                <Button
                                    rightIcon={<LuArrowUpRight />}
                                    size="xs"
                                    variant="ghost"
                                >
                                    View ledger
                                </Button>
                            </HStack>

                            <Table.Root
                                size="md"
                                variant="line"
                                w="full"
                                // withBackground
                            >
                                <Table.Table w="full">
                                    <Table.Header>
                                        <Table.Row>
                                            <Table.ColumnHeader w="48px">
                                                <Checkbox
                                                    aria-label="Select all invoices"
                                                    checked={
                                                        someInvoicesSelected && !allInvoicesSelected
                                                            ? "indeterminate"
                                                            : allInvoicesSelected
                                                    }
                                                    onCheckedChange={toggleAllInvoices}
                                                />
                                            </Table.ColumnHeader>
                                            <Table.ColumnHeader>Customer</Table.ColumnHeader>
                                            <Table.ColumnHeader>Invoice</Table.ColumnHeader>
                                            <Table.ColumnHeader>Status</Table.ColumnHeader>
                                            <Table.ColumnHeader textAlign="right">
                                                Amount
                                            </Table.ColumnHeader>
                                        </Table.Row>
                                    </Table.Header>
                                    <Table.Body>
                                        {transactions.map((tx) => {
                                            const isSelected = selectedInvoiceIds.includes(tx.id);
                                            return (
                                                <Table.Row
                                                    _first={{
                                                        "& > td:first-of-type": {
                                                            borderStartStartRadius: "l2"
                                                        },
                                                        "& > td:last-of-type": {
                                                            borderStartEndRadius: "l2"
                                                        }
                                                    }}
                                                    _hover={{
                                                        bg: "alpha.50"
                                                    }}
                                                    _last={{
                                                        "& > td:first-of-type": {
                                                            borderEndStartRadius: "l2"
                                                        },
                                                        "& > td:last-of-type": {
                                                            borderEndEndRadius: "l2"
                                                        }
                                                    }}
                                                    bg={isSelected ? "alpha.50" : "transparent"}
                                                    cursor="pointer"
                                                    key={tx.id}
                                                    onClick={() => toggleInvoice(tx.id)}
                                                >
                                                    <Table.Cell
                                                        onClick={(e) => e.stopPropagation()}
                                                        w="48px"
                                                    >
                                                        <Checkbox
                                                            aria-label={`Select ${tx.id}`}
                                                            checked={isSelected}
                                                            onCheckedChange={() =>
                                                                toggleInvoice(tx.id)
                                                            }
                                                        />
                                                    </Table.Cell>
                                                    <Table.Cell>
                                                        <HStack gap={3}>
                                                            <Avatar
                                                                name={tx.customer}
                                                                size="sm"
                                                            />
                                                            <Flex
                                                                col
                                                                gap={0}
                                                            >
                                                                <Text
                                                                    color="fg.max"
                                                                    fontSize="sm"
                                                                    fontWeight="medium"
                                                                >
                                                                    {tx.customer}
                                                                </Text>
                                                                <Text
                                                                    color="fg.medium"
                                                                    fontSize="xs"
                                                                >
                                                                    {tx.email}
                                                                </Text>
                                                            </Flex>
                                                        </HStack>
                                                    </Table.Cell>
                                                    <Table.Cell whiteSpace="nowrap">
                                                        <Flex
                                                            col
                                                            gap={0}
                                                        >
                                                            <Text
                                                                color="fg"
                                                                fontFamily="mono"
                                                                fontSize="xs"
                                                            >
                                                                {tx.id}
                                                            </Text>
                                                            <Text
                                                                color="fg.medium"
                                                                fontSize="xs"
                                                            >
                                                                {tx.date}
                                                            </Text>
                                                        </Flex>
                                                    </Table.Cell>
                                                    <Table.Cell>
                                                        <Badge
                                                            rounded="full"
                                                            scheme={tx.scheme}
                                                            variant="subtle"
                                                        >
                                                            {tx.status}
                                                        </Badge>
                                                    </Table.Cell>
                                                    <Table.Cell
                                                        textAlign="right"
                                                        whiteSpace="nowrap"
                                                    >
                                                        <Text
                                                            color="fg.max"
                                                            fontFamily="mono"
                                                            fontSize="sm"
                                                            fontWeight="medium"
                                                        >
                                                            {tx.amount}
                                                        </Text>
                                                    </Table.Cell>
                                                </Table.Row>
                                            );
                                        })}
                                    </Table.Body>
                                </Table.Table>
                            </Table.Root>
                        </Card.Body>
                    </Card.Root>

                    <ActionBar.Root
                        onOpenChange={(next) => {
                            if (!next) clearSelectedInvoices();
                        }}
                        open={someInvoicesSelected}
                    >
                        <ActionBar.Content>
                            <ActionBar.SelectionTrigger>
                                {selectedInvoiceIds.length} selected
                            </ActionBar.SelectionTrigger>
                            <ActionBar.Separator />
                            <Button
                                isLoading={bulkDownloadAction.isLoading}
                                isSuccess={bulkDownloadAction.isSuccess}
                                leftIcon={<LuDownload />}
                                onClick={() =>
                                    bulkDownloadAction.run(() => {
                                        const count = selectedInvoiceIds.length;
                                        toast({
                                            title: "Invoices downloaded",
                                            description: `Exported ${count} invoice PDF${count === 1 ? "" : "s"}.`,
                                            status: "success"
                                        });
                                    })
                                }
                                size="sm"
                                variant="outline"
                            >
                                Download
                            </Button>
                            <Button
                                isLoading={bulkReconcileAction.isLoading}
                                isSuccess={bulkReconcileAction.isSuccess}
                                leftIcon={<LuCheck />}
                                onClick={() => {
                                    const count = selectedInvoiceIds.length;
                                    bulkReconcileAction.run(
                                        () => {
                                            toast({
                                                title: "Invoices reconciled",
                                                description: `Marked ${count} invoice${count === 1 ? "" : "s"} as settled.`,
                                                status: "success"
                                            });
                                        },
                                        { settleMs: 900, onSettled: clearSelectedInvoices }
                                    );
                                }}
                                size="sm"
                                variant="primary"
                            >
                                Reconcile
                            </Button>
                            <ActionBar.CloseTrigger />
                        </ActionBar.Content>
                    </ActionBar.Root>

                    {/* Right Column: Settlement Speed + Compliance Notice + Policy */}
                    <Flex
                        col
                        gap={6}
                        gridColumn={{ base: "span 1", xl: "span 5" }}
                        w="full"
                    >
                        <Card.Root
                            bg="bg"
                            border="1px solid"
                            borderColor="border"
                            p={6}
                            rounded="l3"
                            w="full"
                        >
                            <Card.Body
                                col
                                gap={4}
                                p={0}
                            >
                                <Flex
                                    col
                                    gap={0.5}
                                >
                                    <Heading size="md">Settlement Rail</Heading>
                                    <Text
                                        color="fg.medium"
                                        fontSize="xs"
                                    >
                                        Choose default clearing speed for outgoing wires.
                                    </Text>
                                </Flex>

                                <Grid
                                    columns={{ base: 1, sm: 2 }}
                                    gap={3}
                                    w="full"
                                >
                                    <RadioCard.Root
                                        checked={settlementTier === "instant"}
                                        onClick={() => setSettlementTier("instant")}
                                        value="instant"
                                    >
                                        <RadioCard.Header>
                                            <RadioCard.Title>Instant RTP</RadioCard.Title>
                                            <RadioCard.Radio />
                                        </RadioCard.Header>
                                        <RadioCard.Description>
                                            Clears in under 15 seconds · $2 flat fee
                                        </RadioCard.Description>
                                    </RadioCard.Root>

                                    <RadioCard.Root
                                        checked={settlementTier === "ach"}
                                        onClick={() => setSettlementTier("ach")}
                                        value="ach"
                                    >
                                        <RadioCard.Header>
                                            <RadioCard.Title>Same-Day ACH</RadioCard.Title>
                                            <RadioCard.Radio />
                                        </RadioCard.Header>
                                        <RadioCard.Description>
                                            Clears by 5 PM ET · Free on Pro & Scale
                                        </RadioCard.Description>
                                    </RadioCard.Root>
                                </Grid>

                                <Alert
                                    description="All outgoing transfers above $10,000 require hardware-key or 4-digit PIN confirmation."
                                    status="info"
                                    title="Treasury Guard Active"
                                />

                                <Accordion.Root
                                    defaultValue={["policy"]}
                                    w="full"
                                >
                                    <Accordion.Item value="policy">
                                        <Accordion.Trigger>
                                            Dual-approval threshold
                                        </Accordion.Trigger>
                                        <Accordion.Content>
                                            Transfers exceeding $10,000 automatically notify two
                                            designated treasury approvers before funds leave the
                                            operating account.
                                        </Accordion.Content>
                                    </Accordion.Item>
                                    <Accordion.Item value="yield">
                                        <Accordion.Trigger>
                                            Automated treasury yield
                                        </Accordion.Trigger>
                                        <Accordion.Content>
                                            Idle balances above your operating floor are swept
                                            nightly into U.S. Treasury bills earning 4.9% APY.
                                        </Accordion.Content>
                                    </Accordion.Item>
                                </Accordion.Root>
                            </Card.Body>
                        </Card.Root>
                    </Flex>
                </Grid>
            </Flex>

            {/* Interactive Payout Verification Modal (tests bg.panel + PinInput + Button contrast) */}
            <Modal.Root
                onOpenChange={(open) => setTransferModalOpen(Boolean(open))}
                open={transferModalOpen}
            >
                <Modal.Overlay />
                <Modal.Content>
                    <Modal.Header>Authorize Wire Payout</Modal.Header>
                    <Modal.CloseButton />
                    <Modal.Body>
                        <Flex
                            col
                            gap={4}
                        >
                            <HStack
                                bg="bg.subtle"
                                border="1px solid"
                                borderColor="border"
                                contentBetween
                                p={3.5}
                                rounded="l2"
                                w="full"
                            >
                                <Flex
                                    col
                                    gap={0.5}
                                >
                                    <Text
                                        color="fg.medium"
                                        fontSize="xs"
                                    >
                                        Sending to {recipient}
                                    </Text>
                                    <Text
                                        color="fg.max"
                                        fontFamily="mono"
                                        fontSize="lg"
                                        fontWeight="semibold"
                                    >
                                        ${amount}
                                    </Text>
                                </Flex>
                                <Badge
                                    rounded="full"
                                    scheme="primary"
                                    variant="subtle"
                                >
                                    <LuShieldCheck size={12} />
                                    Verified
                                </Badge>
                            </HStack>

                            <Flex
                                col
                                gap={2}
                            >
                                <Text
                                    color="fg"
                                    fontSize="xs"
                                    fontWeight="medium"
                                >
                                    Enter 4-digit approval PIN
                                </Text>
                                <PinInput.Root
                                    defaultValue="4829"
                                    size="md"
                                >
                                    <PinInput.Field />
                                    <PinInput.Field />
                                    <PinInput.Field />
                                    <PinInput.Field />
                                </PinInput.Root>
                            </Flex>
                        </Flex>
                    </Modal.Body>
                    <Modal.Footer gap={2}>
                        <Button
                            onClick={() => setTransferModalOpen(false)}
                            size="sm"
                            variant="outline"
                        >
                            Cancel
                        </Button>
                        <Button
                            isLoading={confirmModalAction.isLoading}
                            isSuccess={confirmModalAction.isSuccess}
                            onClick={() =>
                                confirmModalAction.run(
                                    () => {
                                        toast({
                                            title: "Wire authorized",
                                            description: `Sent $${amount} to ${recipient}.`,
                                            status: "success"
                                        });
                                    },
                                    {
                                        loadMs: 600,
                                        successMs: 700,
                                        onSettled: () => setTransferModalOpen(false)
                                    }
                                )
                            }
                            size="sm"
                            variant="primary"
                        >
                            Confirm Payout
                        </Button>
                    </Modal.Footer>
                </Modal.Content>
            </Modal.Root>
        </Flex>
    );
}
