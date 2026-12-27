import {
    Badge,
    Box,
    Button,
    Card,
    Flex,
    Grid,
    HStack,
    Heading,
    Input,
    Switch,
    Tabs,
    Text,
    VStack
} from "@/ui";
import { useMemo, useState } from "react";
import {
    CLIENT_BOX_INDICES,
    CLIENT_BUTTON_INDICES,
    CLIENT_CARD_DATA,
    CLIENT_SWITCH_INDICES
} from "./data";

function BoxItem({ index, shift }: { index: number; shift: number }) {
    switch ((index + shift) % 10) {
        case 0:
            return <Box p="4" bg="bg.surface" color="fg" border="1px solid" borderColor="border" rounded="l2" fontSize="sm" fontWeight="medium">Item {index}</Box>;
        case 1:
            return <Box p="3" bg="bg.subtle" color="fg.medium" border="1px solid" borderColor="border" rounded="l1" fontSize="xs" fontWeight="normal">Item {index}</Box>;
        case 2:
            return <Box p="5" bg="primary/10" color="primary" border="1px solid" borderColor="primary/30" rounded="l3" fontSize="md" fontWeight="semibold">Item {index}</Box>;
        case 3:
            return <Box p="4" bg="secondary/10" color="secondary" border="1px solid" borderColor="secondary/30" rounded="l2" fontSize="sm" fontWeight="bold">Item {index}</Box>;
        case 4:
            return <Box p="2" bg="bg.muted" color="fg" border="1px solid" borderColor="border" rounded="md" fontSize="xs" fontWeight="medium">Item {index}</Box>;
        case 5:
            return <Box px="4" py="3" bg="success/10" color="success" border="1px solid" borderColor="success/30" rounded="l2" fontSize="sm" fontWeight="semibold">Item {index}</Box>;
        case 6:
            return <Box px="5" py="2" bg="warning/10" color="warning" border="1px solid" borderColor="warning/30" rounded="full" fontSize="xs" fontWeight="bold">Item {index}</Box>;
        case 7:
            return <Box p="4" bg="error/10" color="error" border="1px solid" borderColor="error/30" rounded="l2" fontSize="sm" fontWeight="medium">Item {index}</Box>;
        case 8:
            return <Box px="3" py="4" bg="info/10" color="info" border="1px solid" borderColor="info/30" rounded="l1" fontSize="md" fontWeight="normal">Item {index}</Box>;
        default:
            return <Box p="3" m="1" bg="bg.surface" color="fg.medium" border="1px solid" borderColor="border" rounded="lg" fontSize="sm" fontWeight="semibold">Item {index}</Box>;
    }
}

export function App() {
    const [tab, setTab] = useState("overview");
    const [query, setQuery] = useState("");
    const [accentFlipped, setAccentFlipped] = useState(false);
    const [boxShift, setBoxShift] = useState(0);
    const [clickCount, setClickCount] = useState(0);
    const [switches, setSwitches] = useState<boolean[]>(() =>
        CLIENT_SWITCH_INDICES.map((i) => i % 2 === 0)
    );

    const visibleCards = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return CLIENT_CARD_DATA;
        return CLIENT_CARD_DATA.filter(
            (c) => c.title.toLowerCase().includes(q) || c.tag.toLowerCase().includes(q)
        );
    }, [query]);

    return (
        <Box bg="bg" color="fg" minH="100vh" p="6">
            <VStack align="stretch" gap="5" maxW="1280px" mx="auto">
                <HStack justify="between" align="center">
                    <Heading size="xl">Client Benchmark — Dreamy UI</Heading>
                    <Badge scheme="primary" variant="pillOutline">
                        Clicks: {clickCount} | Cards: {visibleCards.length}
                    </Badge>
                </HStack>

                <Tabs.Root value={tab} onValueChange={(v) => setTab(v)}>
                    <Tabs.List>
                        <Tabs.Tab value="overview" data-testid="tab-overview">Overview</Tabs.Tab>
                        <Tabs.Tab value="boxes" data-testid="tab-boxes">1000x Boxes</Tabs.Tab>
                        <Tabs.Tab value="buttons" data-testid="tab-buttons">500x Buttons</Tabs.Tab>
                        <Tabs.Tab value="controls" data-testid="tab-controls">100x Switches</Tabs.Tab>
                    </Tabs.List>

                    <Tabs.Panels>
                        <Tabs.Panel value="overview">
                            <VStack align="stretch" gap="4" pt="4">
                                <HStack gap="3">
                                    <Input
                                        data-testid="search-input"
                                        placeholder="Filter cards..."
                                        value={query}
                                        onChange={(e) => setQuery(e.target.value)}
                                        maxW="320px"
                                    />
                                    <Button
                                        data-testid="bulk-toggle"
                                        variant={accentFlipped ? "primary" : "outline"}
                                        onClick={() => setAccentFlipped((v) => !v)}
                                    >
                                        Toggle Accent
                                    </Button>
                                </HStack>
                                <Grid columns={4} gap="4">
                                    {visibleCards.map((c) => {
                                        const elevated = accentFlipped ? c.id % 2 === 0 : c.id % 2 === 1;
                                        return (
                                            <Card.Root
                                                key={c.id}
                                                variant={elevated ? "elevated" : "outline"}
                                                size="sm"
                                            >
                                                <Card.Header>
                                                    <Badge
                                                        scheme={accentFlipped ? "secondary" : "primary"}
                                                        variant={accentFlipped ? "subtle" : "pillOutline"}
                                                    >
                                                        {c.tag}
                                                    </Badge>
                                                    <Card.Title>{c.title}</Card.Title>
                                                    <Card.Description>{c.summary}</Card.Description>
                                                </Card.Header>
                                                <Card.Body>
                                                    <Text fontSize="sm" color="fg.medium">{c.body}</Text>
                                                </Card.Body>
                                                <Card.Footer>
                                                    <Button
                                                        size="sm"
                                                        variant={elevated ? "primary" : "outline"}
                                                        onClick={() => setClickCount((n) => n + 1)}
                                                    >
                                                        Open
                                                    </Button>
                                                </Card.Footer>
                                            </Card.Root>
                                        );
                                    })}
                                </Grid>
                            </VStack>
                        </Tabs.Panel>

                        <Tabs.Panel value="boxes">
                            <VStack align="stretch" gap="4" pt="4">
                                <HStack gap="3">
                                    <Button
                                        data-testid="flip-boxes"
                                        variant="primary"
                                        onClick={() => setBoxShift((s) => s + 1)}
                                    >
                                        Shift Styles ({boxShift})
                                    </Button>
                                </HStack>
                                <Grid columns={4} gap="3">
                                    {CLIENT_BOX_INDICES.map((i) => (
                                        <BoxItem key={i} index={i} shift={boxShift} />
                                    ))}
                                </Grid>
                            </VStack>
                        </Tabs.Panel>

                        <Tabs.Panel value="buttons">
                            <Flex wrap="wrap" gap="2" pt="4">
                                {CLIENT_BUTTON_INDICES.map((i) => (
                                    <Button
                                        key={i}
                                        data-testid={`bench-btn-${i}`}
                                        size={i % 3 === 0 ? "sm" : "md"}
                                        variant={
                                            i % 5 === 0
                                                ? "primary"
                                                : i % 5 === 1
                                                  ? "secondary"
                                                  : i % 5 === 2
                                                    ? "outline"
                                                    : i % 5 === 3
                                                      ? "ghost"
                                                      : "solid"
                                        }
                                        onClick={() => setClickCount((n) => n + 1)}
                                    >
                                        Action {i}
                                    </Button>
                                ))}
                            </Flex>
                        </Tabs.Panel>

                        <Tabs.Panel value="controls">
                            <VStack align="stretch" gap="4" pt="4">
                                <HStack gap="3">
                                    <Button
                                        data-testid="toggle-all-switches"
                                        variant="primary"
                                        onClick={() =>
                                            setSwitches((prev) => prev.map((v) => !v))
                                        }
                                    >
                                        Toggle All Switches
                                    </Button>
                                </HStack>
                                <Grid columns={5} gap="3">
                                    {CLIENT_SWITCH_INDICES.map((i) => (
                                        <Switch
                                            key={i}
                                            checked={switches[i]}
                                            onCheckedChange={(checked) =>
                                                setSwitches((prev) => {
                                                    const next = prev.slice();
                                                    next[i] = Boolean(checked);
                                                    return next;
                                                })
                                            }
                                        >
                                            Option {i}
                                        </Switch>
                                    ))}
                                </Grid>
                            </VStack>
                        </Tabs.Panel>
                    </Tabs.Panels>
                </Tabs.Root>
            </VStack>
        </Box>
    );
}
