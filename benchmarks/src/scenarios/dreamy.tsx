import {
    Avatar,
    Badge,
    Box,
    Button,
    Card,
    Divider,
    Flex,
    Grid,
    HStack,
    Heading,
    Input,
    Link,
    Stack,
    Text,
    VStack
} from "@/ui";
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
            <Box as="header" borderBottom="1px solid" borderColor="border" px="6" py="4">
                <Flex align="center" justify="between" maxW="1200px" mx="auto">
                    <HStack gap="3">
                        <Badge scheme="primary" variant="pillOutline">
                            UI
                        </Badge>
                        <Text fontWeight="bold" fontSize="lg">
                            Acme Design
                        </Text>
                    </HStack>
                    <HStack gap="6">
                        {NAV_LINKS.map((item) => (
                            <Link key={item.href} href={item.href} color="fg.medium" fontSize="sm">
                                {item.label}
                            </Link>
                        ))}
                    </HStack>
                    <HStack gap="3">
                        <Button size="sm" variant="ghost">
                            Sign in
                        </Button>
                        <Button size="sm" variant="primary">
                            Get started
                        </Button>
                    </HStack>
                </Flex>
            </Box>

            {/* Hero */}
            <Box as="section" px="6" py="20" maxW="1200px" mx="auto">
                <VStack align="center" gap="6" textAlign="center">
                    <Badge scheme="primary" variant="pill">
                        New v2.0 Benchmark Release
                    </Badge>
                    <Heading size="4xl" maxW="760px">
                        Build fast, accessible interfaces without runtime CSS overhead
                    </Heading>
                    <Text color="fg.medium" fontSize="lg" maxW="620px">
                        Compare server-side rendering throughput, HTML payload, and critical CSS size
                        across popular React component libraries using identical markup.
                    </Text>
                    <HStack gap="4">
                        <Button size="lg" variant="primary">
                            Start building
                        </Button>
                        <Button size="lg" variant="outline">
                            Read the docs
                        </Button>
                    </HStack>
                    <HStack gap="3" pt="4">
                        {SOCIAL_PROOF_NAMES.map((name) => (
                            <Avatar key={name} name={name} size="sm" />
                        ))}
                        <Text color="fg.medium" fontSize="sm">
                            Trusted by engineering teams worldwide
                        </Text>
                    </HStack>
                </VStack>
            </Box>

            {/* Stats */}
            <Box as="section" px="6" py="12" borderY="1px solid" borderColor="border" bg="bg.subtle">
                <Grid columns={4} gap="6" maxW="1200px" mx="auto">
                    {STATS.map((stat) => (
                        <Box key={stat.label} bg="bg.surface" border="1px solid" borderColor="border" p="5" rounded="l3">
                            <Text color="fg.medium" fontSize="xs" fontWeight="semibold">
                                {stat.label}
                            </Text>
                            <Heading size="2xl" mt="1">
                                {stat.value}
                            </Heading>
                            <Text color="fg.medium" fontSize="sm" mt="1">
                                {stat.detail}
                            </Text>
                        </Box>
                    ))}
                </Grid>
            </Box>

            {/* Features */}
            <Box as="section" id="features" px="6" py="16" maxW="1200px" mx="auto">
                <VStack align="start" gap="2" mb="8">
                    <Badge scheme="secondary" variant="subtle">
                        Features
                    </Badge>
                    <Heading size="2xl">Engineered for server-side performance</Heading>
                    <Text color="fg.medium">
                        Every primitive compiles to clean semantic markup and static styles.
                    </Text>
                </VStack>
                <Grid columns={3} gap="6">
                    {FEATURES.map((feature) => (
                        <Card.Root key={feature.title} variant="outline" size="md">
                            <Card.Header>
                                <Badge scheme="primary" variant="pillOutline">
                                    {feature.tag}
                                </Badge>
                                <Card.Title>{feature.title}</Card.Title>
                                <Card.Description>{feature.description}</Card.Description>
                            </Card.Header>
                            <Card.Body>
                                <Divider />
                            </Card.Body>
                            <Card.Footer>
                                <Button size="sm" variant="ghost">
                                    Learn more
                                </Button>
                            </Card.Footer>
                        </Card.Root>
                    ))}
                </Grid>
            </Box>

            {/* Pricing */}
            <Box as="section" id="pricing" px="6" py="16" maxW="1200px" mx="auto">
                <VStack align="center" gap="2" mb="10" textAlign="center">
                    <Badge scheme="primary" variant="subtle">
                        Pricing
                    </Badge>
                    <Heading size="2xl">Simple, transparent plans</Heading>
                    <Text color="fg.medium">Start free and scale when your team grows.</Text>
                </VStack>
                <Grid columns={3} gap="6">
                    {PRICING_TIERS.map((tier) => (
                        <Card.Root
                            key={tier.name}
                            variant={tier.featured ? "elevated" : "outline"}
                            size="lg"
                        >
                            <Card.Header>
                                <HStack justify="between">
                                    <Card.Title>{tier.name}</Card.Title>
                                    <Badge
                                        scheme={tier.featured ? "primary" : "none"}
                                        variant={tier.featured ? "pill" : "pillOutline"}
                                    >
                                        {tier.badge}
                                    </Badge>
                                </HStack>
                                <Heading size="3xl">{tier.price}</Heading>
                                <Card.Description>{tier.description}</Card.Description>
                            </Card.Header>
                            <Card.Body>
                                <Divider />
                                <Stack gap="2" pt="2">
                                    {tier.perks.map((perk) => (
                                        <Text key={perk} fontSize="sm" color="fg.medium">
                                            • {perk}
                                        </Text>
                                    ))}
                                </Stack>
                            </Card.Body>
                            <Card.Footer>
                                <Button
                                    size="md"
                                    variant={tier.featured ? "primary" : "outline"}
                                    w="full"
                                >
                                    {tier.cta}
                                </Button>
                            </Card.Footer>
                        </Card.Root>
                    ))}
                </Grid>
            </Box>

            {/* Waitlist CTA */}
            <Box as="section" px="6" py="16" maxW="1200px" mx="auto">
                <Box
                    bg="bg.surface"
                    border="1px solid"
                    borderColor="border"
                    p="10"
                    rounded="l3"
                    textAlign="center"
                >
                    <VStack gap="4" align="center">
                        <Heading size="2xl">Stay in the loop</Heading>
                        <Text color="fg.medium" maxW="500px">
                            Get updates when new components and benchmark reports land.
                        </Text>
                        <HStack gap="3" w="full" maxW="420px">
                            <Input placeholder="you@company.com" type="email" flex="1" />
                            <Button variant="primary">Subscribe</Button>
                        </HStack>
                    </VStack>
                </Box>
            </Box>

            {/* Footer */}
            <Box as="footer" px="6" py="8" maxW="1200px" mx="auto">
                <Divider />
                <Flex align="center" justify="between" pt="6">
                    <Text color="fg.medium" fontSize="sm">
                        © 2026 Acme Design. Internal SSR benchmark fixture.
                    </Text>
                    <HStack gap="4">
                        {NAV_LINKS.map((item) => (
                            <Link key={item.href} href={item.href} color="fg.medium" fontSize="sm">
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

export function Boxes1000() {
    return (
        <Grid columns={4} gap="3" p="4">
            {BOX_INDICES.map((i) => (
                <StyledBoxItem key={i} index={i} />
            ))}
        </Grid>
    );
}

function StyledButtonItem({ index }: { index: number }) {
    switch (index % 5) {
        case 0:
            return <Button variant="primary" size="sm">Action {index}</Button>;
        case 1:
            return <Button variant="secondary" size="md">Action {index}</Button>;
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
        <Grid columns={4} gap="4" p="4">
            {CARD_INDICES.map((i) => (
                <Card.Root key={i} variant={i % 2 === 0 ? "outline" : "elevated"} size="sm">
                    <Card.Header>
                        <Badge scheme={i % 3 === 0 ? "primary" : "secondary"} variant="pillOutline">
                            Tag {i % 5}
                        </Badge>
                        <Card.Title>Card {i}</Card.Title>
                        <Card.Description>Summary description for item {i}.</Card.Description>
                    </Card.Header>
                    <Card.Body>
                        <Text fontSize="sm" color="fg.medium">
                            Detailed body copy for benchmark card number {i}.
                        </Text>
                    </Card.Body>
                    <Card.Footer>
                        <Button size="sm" variant={i % 2 === 0 ? "primary" : "outline"}>
                            Open
                        </Button>
                    </Card.Footer>
                </Card.Root>
            ))}
        </Grid>
    );
}
