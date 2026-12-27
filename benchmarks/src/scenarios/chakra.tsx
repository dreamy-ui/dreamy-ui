import {
    Avatar,
    Badge,
    Box,
    Button,
    Card,
    Flex,
    HStack,
    Heading,
    Input,
    Link,
    Separator,
    SimpleGrid,
    Stack,
    Text,
    VStack
} from "@chakra-ui/react";
import {
    BOX_INDICES,
    BUTTON_INDICES,
    CARD_INDICES,
    FEATURES,
    NAV_LINKS,
    PRICING_TIERS,
    SOCIAL_PROOF_NAMES,
    STATS
} from "../data";

export function LandingPage() {
    return (
        <Box bg="bg" color="fg" minH="100vh">
            {/* Header */}
            <Box as="header" borderBottomWidth="1px" borderColor="border" px="6" py="4">
                <Flex align="center" justify="space-between" maxW="1200px" mx="auto">
                    <HStack gap="3">
                        <Badge colorPalette="blue" variant="outline">
                            UI
                        </Badge>
                        <Text fontWeight="bold" fontSize="lg">
                            Acme Design
                        </Text>
                    </HStack>
                    <HStack gap="6">
                        {NAV_LINKS.map((item) => (
                            <Link key={item.href} href={item.href} color="fg.muted" fontSize="sm">
                                {item.label}
                            </Link>
                        ))}
                    </HStack>
                    <HStack gap="3">
                        <Button size="sm" variant="ghost">
                            Sign in
                        </Button>
                        <Button size="sm" variant="solid" colorPalette="blue">
                            Get started
                        </Button>
                    </HStack>
                </Flex>
            </Box>

            {/* Hero */}
            <Box as="section" px="6" py="20" maxW="1200px" mx="auto">
                <VStack align="center" gap="6" textAlign="center">
                    <Badge colorPalette="blue" variant="subtle">
                        New v2.0 Benchmark Release
                    </Badge>
                    <Heading size="4xl" maxW="760px">
                        Build fast, accessible interfaces without runtime CSS overhead
                    </Heading>
                    <Text color="fg.muted" fontSize="lg" maxW="620px">
                        Compare server-side rendering throughput, HTML payload, and critical CSS size
                        across popular React component libraries using identical markup.
                    </Text>
                    <HStack gap="4">
                        <Button size="lg" variant="solid" colorPalette="blue">
                            Start building
                        </Button>
                        <Button size="lg" variant="outline">
                            Read the docs
                        </Button>
                    </HStack>
                    <HStack gap="3" pt="4">
                        {SOCIAL_PROOF_NAMES.map((name) => (
                            <Avatar.Root key={name} size="sm">
                                <Avatar.Fallback name={name} />
                            </Avatar.Root>
                        ))}
                        <Text color="fg.muted" fontSize="sm">
                            Trusted by engineering teams worldwide
                        </Text>
                    </HStack>
                </VStack>
            </Box>

            {/* Stats */}
            <Box as="section" px="6" py="12" borderYWidth="1px" borderColor="border" bg="bg.subtle">
                <SimpleGrid columns={4} gap="6" maxW="1200px" mx="auto">
                    {STATS.map((stat) => (
                        <Box key={stat.label} bg="bg.panel" borderWidth="1px" borderColor="border" p="5" rounded="lg">
                            <Text color="fg.muted" fontSize="xs" fontWeight="semibold">
                                {stat.label}
                            </Text>
                            <Heading size="2xl" mt="1">
                                {stat.value}
                            </Heading>
                            <Text color="fg.muted" fontSize="sm" mt="1">
                                {stat.detail}
                            </Text>
                        </Box>
                    ))}
                </SimpleGrid>
            </Box>

            {/* Features */}
            <Box as="section" id="features" px="6" py="16" maxW="1200px" mx="auto">
                <VStack align="start" gap="2" mb="8">
                    <Badge colorPalette="purple" variant="subtle">
                        Features
                    </Badge>
                    <Heading size="2xl">Engineered for server-side performance</Heading>
                    <Text color="fg.muted">
                        Every primitive compiles to clean semantic markup and static styles.
                    </Text>
                </VStack>
                <SimpleGrid columns={3} gap="6">
                    {FEATURES.map((feature) => (
                        <Card.Root key={feature.title} variant="outline" size="md">
                            <Card.Header>
                                <Badge colorPalette="blue" variant="outline" w="fit-content">
                                    {feature.tag}
                                </Badge>
                                <Card.Title>{feature.title}</Card.Title>
                                <Card.Description>{feature.description}</Card.Description>
                            </Card.Header>
                            <Card.Body>
                                <Separator />
                            </Card.Body>
                            <Card.Footer>
                                <Button size="sm" variant="ghost">
                                    Learn more
                                </Button>
                            </Card.Footer>
                        </Card.Root>
                    ))}
                </SimpleGrid>
            </Box>

            {/* Pricing */}
            <Box as="section" id="pricing" px="6" py="16" maxW="1200px" mx="auto">
                <VStack align="center" gap="2" mb="10" textAlign="center">
                    <Badge colorPalette="blue" variant="subtle">
                        Pricing
                    </Badge>
                    <Heading size="2xl">Simple, transparent plans</Heading>
                    <Text color="fg.muted">Start free and scale when your team grows.</Text>
                </VStack>
                <SimpleGrid columns={3} gap="6">
                    {PRICING_TIERS.map((tier) => (
                        <Card.Root
                            key={tier.name}
                            variant={tier.featured ? "elevated" : "outline"}
                            size="lg"
                        >
                            <Card.Header>
                                <HStack justify="space-between">
                                    <Card.Title>{tier.name}</Card.Title>
                                    <Badge
                                        colorPalette={tier.featured ? "blue" : "gray"}
                                        variant={tier.featured ? "solid" : "outline"}
                                    >
                                        {tier.badge}
                                    </Badge>
                                </HStack>
                                <Heading size="3xl">{tier.price}</Heading>
                                <Card.Description>{tier.description}</Card.Description>
                            </Card.Header>
                            <Card.Body>
                                <Separator />
                                <Stack gap="2" pt="2">
                                    {tier.perks.map((perk) => (
                                        <Text key={perk} fontSize="sm" color="fg.muted">
                                            • {perk}
                                        </Text>
                                    ))}
                                </Stack>
                            </Card.Body>
                            <Card.Footer>
                                <Button
                                    size="md"
                                    variant={tier.featured ? "solid" : "outline"}
                                    colorPalette={tier.featured ? "blue" : "gray"}
                                    w="full"
                                >
                                    {tier.cta}
                                </Button>
                            </Card.Footer>
                        </Card.Root>
                    ))}
                </SimpleGrid>
            </Box>

            {/* Waitlist CTA */}
            <Box as="section" px="6" py="16" maxW="1200px" mx="auto">
                <Box
                    bg="bg.panel"
                    borderWidth="1px"
                    borderColor="border"
                    p="10"
                    rounded="lg"
                    textAlign="center"
                >
                    <VStack gap="4" align="center">
                        <Heading size="2xl">Stay in the loop</Heading>
                        <Text color="fg.muted" maxW="500px">
                            Get updates when new components and benchmark reports land.
                        </Text>
                        <HStack gap="3" w="full" maxW="420px">
                            <Input placeholder="you@company.com" type="email" flex="1" />
                            <Button variant="solid" colorPalette="blue">
                                Subscribe
                            </Button>
                        </HStack>
                    </VStack>
                </Box>
            </Box>

            {/* Footer */}
            <Box as="footer" px="6" py="8" maxW="1200px" mx="auto">
                <Separator />
                <Flex align="center" justify="space-between" pt="6">
                    <Text color="fg.muted" fontSize="sm">
                        © 2026 Acme Design. Internal SSR benchmark fixture.
                    </Text>
                    <HStack gap="4">
                        {NAV_LINKS.map((item) => (
                            <Link key={item.href} href={item.href} color="fg.muted" fontSize="sm">
                                {item.label}
                            </Link>
                        ))}
                    </HStack>
                </Flex>
            </Box>
        </Box>
    );
}

function StyledBoxItem({ index }: { index: number }) {
    switch (index % 10) {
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

export function Boxes1000() {
    return (
        <SimpleGrid columns={4} gap="3" p="4">
            {BOX_INDICES.map((i) => (
                <StyledBoxItem key={i} index={i} />
            ))}
        </SimpleGrid>
    );
}

function StyledButtonItem({ index }: { index: number }) {
    switch (index % 5) {
        case 0:
            return <Button variant="solid" colorPalette="blue" size="sm">Action {index}</Button>;
        case 1:
            return <Button variant="subtle" colorPalette="purple" size="md">Action {index}</Button>;
        case 2:
            return <Button variant="outline" size="sm">Action {index}</Button>;
        case 3:
            return <Button variant="ghost" size="md">Action {index}</Button>;
        default:
            return <Button variant="solid" size="lg">Action {index}</Button>;
    }
}

export function Buttons1000() {
    return (
        <Flex wrap="wrap" gap="2" p="4">
            {BUTTON_INDICES.map((i) => (
                <StyledButtonItem key={i} index={i} />
            ))}
        </Flex>
    );
}

export function Cards200() {
    return (
        <SimpleGrid columns={4} gap="4" p="4">
            {CARD_INDICES.map((i) => (
                <Card.Root key={i} variant={i % 2 === 0 ? "outline" : "elevated"} size="sm">
                    <Card.Header>
                        <Badge colorPalette={i % 3 === 0 ? "blue" : "purple"} variant="outline" w="fit-content">
                            Tag {i % 5}
                        </Badge>
                        <Card.Title>Card {i}</Card.Title>
                        <Card.Description>Summary description for item {i}.</Card.Description>
                    </Card.Header>
                    <Card.Body>
                        <Text fontSize="sm" color="fg.muted">
                            Detailed body copy for benchmark card number {i}.
                        </Text>
                    </Card.Body>
                    <Card.Footer>
                        <Button size="sm" variant={i % 2 === 0 ? "solid" : "outline"} colorPalette={i % 2 === 0 ? "blue" : "gray"}>
                            Open
                        </Button>
                    </Card.Footer>
                </Card.Root>
            ))}
        </SimpleGrid>
    );
}
