import {
    Badge,
    Box,
    Button,
    Card,
    HStack,
    Heading,
    Input,
    SimpleGrid,
    Switch,
    Tabs,
    Text,
    VStack,
    Flex
} from "@chakra-ui/react";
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
            return <Box p="4" bg="bg.panel" color="fg" borderWidth="1px" borderColor="border" rounded="md" fontSize="sm" fontWeight="medium">Item {index}</Box>;
        case 1:
            return <Box p="3" bg="bg.subtle" color="fg.muted" borderWidth="1px" borderColor="border" rounded="sm" fontSize="xs" fontWeight="normal">Item {index}</Box>;
        case 2:
            return <Box p="5" bg="blue.subtle" color="blue.fg" borderWidth="1px" borderColor="blue.muted" rounded="lg" fontSize="md" fontWeight="semibold">Item {index}</Box>;
        case 3:
            return <Box p="4" bg="purple.subtle" color="purple.fg" borderWidth="1px" borderColor="purple.muted" rounded="md" fontSize="sm" fontWeight="bold">Item {index}</Box>;
        case 4:
            return <Box p="2" bg="bg.muted" color="fg" borderWidth="1px" borderColor="border" rounded="md" fontSize="xs" fontWeight="medium">Item {index}</Box>;
        case 5:
            return <Box px="4" py="3" bg="green.subtle" color="green.fg" borderWidth="1px" borderColor="green.muted" rounded="md" fontSize="sm" fontWeight="semibold">Item {index}</Box>;
        case 6:
            return <Box px="5" py="2" bg="yellow.subtle" color="yellow.fg" borderWidth="1px" borderColor="yellow.muted" rounded="full" fontSize="xs" fontWeight="bold">Item {index}</Box>;
        case 7:
            return <Box p="4" bg="red.subtle" color="red.fg" borderWidth="1px" borderColor="red.muted" rounded="md" fontSize="sm" fontWeight="medium">Item {index}</Box>;
        case 8:
            return <Box px="3" py="4" bg="cyan.subtle" color="cyan.fg" borderWidth="1px" borderColor="cyan.muted" rounded="sm" fontSize="md" fontWeight="normal">Item {index}</Box>;
        default:
            return <Box p="3" m="1" bg="bg.panel" color="fg.muted" borderWidth="1px" borderColor="border" rounded="lg" fontSize="sm" fontWeight="semibold">Item {index}</Box>;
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
                <HStack justify="space-between" align="center">
                    <Heading size="xl">Client Benchmark — Chakra UI v3</Heading>
                    <Badge colorPalette="blue" variant="outline">
                        Clicks: {clickCount} | Cards: {visibleCards.length}
                    </Badge>
                </HStack>

                <Tabs.Root value={tab} onValueChange={(e) => setTab(e.value)}>
                    <Tabs.List>
                        <Tabs.Trigger value="overview" data-testid="tab-overview">Overview</Tabs.Trigger>
                        <Tabs.Trigger value="boxes" data-testid="tab-boxes">1000x Boxes</Tabs.Trigger>
                        <Tabs.Trigger value="buttons" data-testid="tab-buttons">500x Buttons</Tabs.Trigger>
                        <Tabs.Trigger value="controls" data-testid="tab-controls">100x Switches</Tabs.Trigger>
                    </Tabs.List>

                    <Tabs.Content value="overview">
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
                                    variant={accentFlipped ? "solid" : "outline"}
                                    colorPalette="blue"
                                    onClick={() => setAccentFlipped((v) => !v)}
                                >
                                    Toggle Accent
                                </Button>
                            </HStack>
                            <SimpleGrid columns={4} gap="4">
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
                                                    colorPalette={accentFlipped ? "purple" : "blue"}
                                                    variant={accentFlipped ? "subtle" : "outline"}
                                                    w="fit-content"
                                                >
                                                    {c.tag}
                                                </Badge>
                                                <Card.Title>{c.title}</Card.Title>
                                                <Card.Description>{c.summary}</Card.Description>
                                            </Card.Header>
                                            <Card.Body>
                                                <Text fontSize="sm" color="fg.muted">{c.body}</Text>
                                            </Card.Body>
                                            <Card.Footer>
                                                <Button
                                                    size="sm"
                                                    variant={elevated ? "solid" : "outline"}
                                                    colorPalette={elevated ? "blue" : "gray"}
                                                    onClick={() => setClickCount((n) => n + 1)}
                                                >
                                                    Open
                                                </Button>
                                            </Card.Footer>
                                        </Card.Root>
                                    );
                                })}
                            </SimpleGrid>
                        </VStack>
                    </Tabs.Content>

                    <Tabs.Content value="boxes">
                        <VStack align="stretch" gap="4" pt="4">
                            <HStack gap="3">
                                <Button
                                    data-testid="flip-boxes"
                                    variant="solid"
                                    colorPalette="blue"
                                    onClick={() => setBoxShift((s) => s + 1)}
                                >
                                    Shift Styles ({boxShift})
                                </Button>
                            </HStack>
                            <SimpleGrid columns={4} gap="3">
                                {CLIENT_BOX_INDICES.map((i) => (
                                    <BoxItem key={i} index={i} shift={boxShift} />
                                ))}
                            </SimpleGrid>
                        </VStack>
                    </Tabs.Content>

                    <Tabs.Content value="buttons">
                        <Flex wrap="wrap" gap="2" pt="4">
                            {CLIENT_BUTTON_INDICES.map((i) => (
                                <Button
                                    key={i}
                                    data-testid={`bench-btn-${i}`}
                                    size={i % 3 === 0 ? "sm" : "md"}
                                    variant={
                                        i % 5 === 0
                                            ? "solid"
                                            : i % 5 === 1
                                              ? "subtle"
                                              : i % 5 === 2
                                                ? "outline"
                                                : i % 5 === 3
                                                  ? "ghost"
                                                  : "solid"
                                    }
                                    colorPalette={i % 5 === 0 ? "blue" : i % 5 === 1 ? "purple" : "gray"}
                                    onClick={() => setClickCount((n) => n + 1)}
                                >
                                    Action {i}
                                </Button>
                            ))}
                        </Flex>
                    </Tabs.Content>

                    <Tabs.Content value="controls">
                        <VStack align="stretch" gap="4" pt="4">
                            <HStack gap="3">
                                <Button
                                    data-testid="toggle-all-switches"
                                    variant="solid"
                                    colorPalette="blue"
                                    onClick={() =>
                                        setSwitches((prev) => prev.map((v) => !v))
                                    }
                                >
                                    Toggle All Switches
                                </Button>
                            </HStack>
                            <SimpleGrid columns={5} gap="3">
                                {CLIENT_SWITCH_INDICES.map((i) => (
                                    <Switch.Root
                                        key={i}
                                        checked={switches[i]}
                                        onCheckedChange={(e) =>
                                            setSwitches((prev) => {
                                                const next = prev.slice();
                                                next[i] = e.checked;
                                                return next;
                                            })
                                        }
                                    >
                                        <Switch.HiddenInput />
                                        <Switch.Control>
                                            <Switch.Thumb />
                                        </Switch.Control>
                                        <Switch.Label>Option {i}</Switch.Label>
                                    </Switch.Root>
                                ))}
                            </SimpleGrid>
                        </VStack>
                    </Tabs.Content>
                </Tabs.Root>
            </VStack>
        </Box>
    );
}
