import { Flex, Grid, Icon, Text } from "@/ui";
import type { ElementType } from "react";
import { useState } from "react";
import { BiSolidComponent } from "react-icons/bi";
import { HiColorSwatch } from "react-icons/hi";
import { LuBot, LuChevronRight, LuLayers, LuSparkles, LuTerminal } from "react-icons/lu";
import { Link } from "~/src/ui/global/Link";

interface GuideCardItem {
    title: string;
    description: string;
    href: string;
    icon: ElementType;
    scheme: string;
}

const cards: GuideCardItem[] = [
    {
        title: "Installation",
        description: "Set up Dreamy UI in under two minutes with the CLI or follow a framework guide.",
        href: "/docs/guide/installation",
        icon: LuTerminal,
        scheme: "success"
    },
    {
        title: "Styling & Utilities",
        description: "Learn boolean style props, polymorphic rendering (as / asChild), and layout shortcuts.",
        href: "/docs/guide/styling",
        icon: LuSparkles,
        scheme: "secondary"
    },
    {
        title: "Theming & Tokens",
        description: "Customize semantic tokens, OKLCH color generation, fonts, and component recipes.",
        href: "/docs/theming/customization",
        icon: HiColorSwatch,
        scheme: "info"
    },
    {
        title: "Frameworks",
        description: "SSR-ready setup guides for Next.js, React Router v7, TanStack Start, and Vite.",
        href: "/docs/frameworks/next.js",
        icon: LuLayers,
        scheme: "primary"
    },
    {
        title: "AI Agents & MCP",
        description: "Connect MCP servers, Agent Skills, and /llms.txt so coding agents write accurate UI.",
        href: "/docs/ai-agents/mcp-server",
        icon: LuBot,
        scheme: "primary"
    },
    {
        title: "Components",
        description: "Browse 60+ accessible, motion-ready components with interactive examples.",
        href: "/docs/components/accordion",
        icon: BiSolidComponent,
        scheme: "warning"
    }
];

export function IntroductionCards() {
    return (
        <Grid
            columnGap={4}
            columns={{ base: 1, md: 2 }}
            full
            my={6}
            rowGap={4}
        >
            {cards.map((card) => (
                <GuideCard
                    key={card.href}
                    {...card}
                />
            ))}
        </Grid>
    );
}

interface GuideCardProps extends GuideCardItem {}

function GuideCard({ title, description, href, icon, scheme }: GuideCardProps) {
    const [hovered, setHovered] = useState(false);
    const colorVar = `var(--colors-${scheme})`;

    return (
        <Link
            _hover={{ textDecoration: "none" }}
            display={"block"}
            h={"full"}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            textDecoration={"none"}
            to={href}
        >
            <Flex
                backdropBlur={"md"}
                backdropFilter={"auto"}
                border={"1px solid"}
                col
                gap={4}
                h={"full"}
                px={6}
                py={5}
                rounded={"xl"}
                style={{
                    background: hovered
                        ? `color-mix(in srgb, ${colorVar} 6%, var(--colors-bg))`
                        : "color-mix(in srgb, var(--colors-bg) 50%, transparent)",
                    borderColor: hovered
                        ? `color-mix(in srgb, ${colorVar} 40%, transparent)`
                        : "var(--colors-border)",
                    transition: "background 0.2s, border-color 0.2s"
                }}
            >
                <Flex
                    align={"center"}
                    justify={"space-between"}
                >
                    <Flex
                        align={"center"}
                        boxSize={"10"}
                        center
                        rounded={"lg"}
                        style={{
                            background: `color-mix(in srgb, ${colorVar} 12%, transparent)`
                        }}
                    >
                        <Icon
                            as={icon}
                            boxSize={"5"}
                            color={scheme as "primary"}
                        />
                    </Flex>
                    <Icon
                        as={LuChevronRight}
                        boxSize={"4"}
                        color={"fg.disabled"}
                        style={{
                            opacity: hovered ? 1 : 0,
                            transform: hovered ? "translateX(0)" : "translateX(-4px)",
                            transition: "opacity 0.2s, transform 0.2s"
                        }}
                    />
                </Flex>
                <Flex
                    col
                    gap={1.5}
                >
                    <Text
                        color={"fg"}
                        fontWeight={"semibold"}
                        size={"md"}
                    >
                        {title}
                    </Text>
                    <Text
                        color={"fg.medium"}
                        lineHeight={"tall"}
                        size={"sm"}
                    >
                        {description}
                    </Text>
                </Flex>
            </Flex>
        </Link>
    );
}
