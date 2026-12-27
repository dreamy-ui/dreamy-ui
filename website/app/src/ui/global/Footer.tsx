import { Box, Flex, Grid, GridItem, HStack, Icon, Text, VStack } from "@/ui";
import { BsGithub } from "react-icons/bs";
import { FaDiscord } from "react-icons/fa";
import { FaBluesky } from "react-icons/fa6";
import { Link } from "./Link";
import { DreamLogoMark } from "./Logo";

interface FooterLinkItem {
    label: string;
    to: string;
    isExternal?: boolean;
}

interface FooterColumn {
    title: string;
    links: FooterLinkItem[];
}

const footerColumns: FooterColumn[] = [
    {
        title: "Docs",
        links: [
            { label: "Introduction", to: "/docs/guide/introduction" },
            { label: "Installation", to: "/docs/guide/installation" },
            { label: "Components", to: "/docs/components/accordion" },
            { label: "Styling", to: "/docs/guide/styling" },
            { label: "Hooks", to: "/docs/guide/hooks" }
        ]
    },
    {
        title: "Resources",
        links: [
            { label: "Blog", to: "/blog" },
            { label: "Theme Builder", to: "/theme-builder" },
            { label: "Theming", to: "/docs/theming/customization" },
            { label: "CLI", to: "/docs/guide/cli" },
            { label: "MCP Server", to: "/docs/ai-agents/mcp-server" },
            { label: "llms.txt", to: "/llms.txt", isExternal: true }
        ]
    },
    {
        title: "Community",
        links: [
            { label: "GitHub", to: "/github", isExternal: true },
            { label: "Discord", to: "/discord", isExternal: true },
            { label: "Bluesky", to: "/bluesky", isExternal: true },
            { label: "Sponsor", to: "/sponsor", isExternal: true }
        ]
    }
];

const socialLinks = [
    { label: "GitHub", to: "/github", icon: BsGithub },
    { label: "Discord", to: "/discord", icon: FaDiscord },
    { label: "Bluesky", to: "/bluesky", icon: FaBluesky }
];

export default function Footer() {
    return (
        <Box
            render={<footer />}
            maxW="8xl"
            mb={{ base: 4, md: 6 }}
            mt={{ base: 16, md: 28 }}
            mx="auto"
            px={{ base: 4, md: 6 }}
            w="full"
        >
            <Flex
                bg="bg.surface"
                border="1px solid"
                borderColor="border"
                col
                rounded="xl"
            >
                <Grid
                    columns={{ base: 1, md: 12 }}
                    gap={{ base: 10, md: 8 }}
                    p={{ base: 6, md: 10 }}
                >
                    <GridItem colSpan={{ base: 1, md: 5 }}>
                        <Flex
                            col
                            gap={4}
                            h="full"
                            justify="space-between"
                        >
                            <Flex
                                col
                                gap={3}
                            >
                                <Link
                                    alignItems="center"
                                    display="inline-flex"
                                    gap={2.5}
                                    prefetch="intent"
                                    to="/"
                                    unstyled
                                    w="fit-content"
                                >
                                    <DreamLogoMark boxSize="7" />
                                    <Text
                                        color="fg.max"
                                        fontWeight="semibold"
                                        size="lg"
                                    >
                                        Dreamy UI
                                    </Text>
                                </Link>

                                <Text
                                    color="fg.medium"
                                    lineHeight="relaxed"
                                    maxW="xs"
                                    size="sm"
                                >
                                    Accessible React components built on Panda CSS, UI SDK, and
                                    Motion.
                                </Text>
                            </Flex>

                            <HStack gap={4}>
                                {socialLinks.map((social) => (
                                    <Link
                                        _hover={{ color: "fg.max" }}
                                        aria-label={social.label}
                                        color="fg.medium"
                                        display="inline-flex"
                                        isExternal
                                        key={social.label}
                                        p={1}
                                        to={social.to}
                                        transition="colors"
                                        unstyled
                                    >
                                        <Icon
                                            render={<social.icon />}
                                            boxSize="4.5"
                                        />
                                    </Link>
                                ))}
                            </HStack>
                        </Flex>
                    </GridItem>

                    <GridItem colSpan={{ base: 1, md: 7 }}>
                        <Grid
                            columns={{ base: 2, sm: 3 }}
                            gap={8}
                        >
                            {footerColumns.map((column) => (
                                <Flex
                                    aria-label={column.title}
                                    render={<nav />}
                                    col
                                    gap={3}
                                    key={column.title}
                                >
                                    <Text
                                        color="fg.max"
                                        fontWeight="semibold"
                                        size="sm"
                                    >
                                        {column.title}
                                    </Text>
                                    <VStack
                                        align="flex-start"
                                        gap={2}
                                    >
                                        {column.links.map((item) => (
                                            <Link
                                                _hover={{
                                                    color: "fg.max",
                                                    textDecoration: "none"
                                                }}
                                                color="fg.medium"
                                                fontSize="sm"
                                                isExternal={item.isExternal}
                                                key={item.to}
                                                prefetch={item.isExternal ? "none" : "intent"}
                                                to={item.to}
                                                transition="colors"
                                                unstyled
                                            >
                                                {item.label}
                                            </Link>
                                        ))}
                                    </VStack>
                                </Flex>
                            ))}
                        </Grid>
                    </GridItem>
                </Grid>

                <Flex
                    align={{ base: "flex-start", sm: "center" }}
                    borderTop="default"
                    direction={{ base: "column", sm: "row" }}
                    gap={3}
                    justify="space-between"
                    px={{ base: 6, md: 10 }}
                    py={4}
                >
                    <Text
                        color="fg.medium"
                        size="xs"
                    >
                        © {new Date().getFullYear()} Dreamy UI
                    </Text>

                    <HStack gap={5}>
                        <Link
                            _hover={{ color: "fg.max" }}
                            color="fg.medium"
                            fontSize="xs"
                            isExternal
                            to="/github"
                            transition="colors"
                            unstyled
                        >
                            MIT License
                        </Link>
                        <Link
                            _hover={{ color: "fg.max" }}
                            color="fg.medium"
                            fontSize="xs"
                            isExternal
                            to="/sponsor"
                            transition="colors"
                            unstyled
                        >
                            Sponsor
                        </Link>
                    </HStack>
                </Flex>
            </Flex>
        </Box>
    );
}
