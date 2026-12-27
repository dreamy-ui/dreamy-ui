import {
    Avatar,
    Badge,
    Box,
    Button,
    Flex,
    Grid,
    HStack,
    Heading,
    Icon,
    Text,
    VStack
} from "@/ui";
import { useReducedMotion } from "@dreamy-ui/react";
import { m } from "motion/react";
import { useMemo, useState } from "react";
import { BsGithub } from "react-icons/bs";
import { FaDiscord } from "react-icons/fa";
import { LuArrowRight, LuCalendar, LuClock, LuSparkles } from "react-icons/lu";
import {
    type BlogCategory,
    formatBlogDate,
    getAllBlogPosts
} from "~/src/data/blog";
import { buildSeoMeta, getOriginFromMatches } from "~/src/functions/seo";
import { Link } from "~/src/ui/global/Link";
import BlogCoverArt from "~/src/ui/pages/blog/BlogCoverArt";
import type { Route } from "./+types/blog._index";

export const meta: Route.MetaFunction = ({ matches }) => {
    return buildSeoMeta({
        title: "Blog - Dreamy UI",
        description:
            "Release notes and occasional write-ups about what changed in Dreamy UI and why.",
        ogImagePath: "/og-image",
        ogImageAlt: "Dreamy UI Blog",
        pathname: "/blog",
        origin: getOriginFromMatches(matches)
    });
};

export default function BlogIndexRoute() {
    const reduceMotion = useReducedMotion();
    const allPosts = useMemo(() => getAllBlogPosts(), []);
    const [selectedCategory, setSelectedCategory] = useState<BlogCategory | "All">("All");

    const categories = useMemo(() => {
        const unique = Array.from(new Set(allPosts.map((post) => post.category)));
        return ["All", ...unique] as Array<BlogCategory | "All">;
    }, [allPosts]);

    const filteredPosts = useMemo(() => {
        if (selectedCategory === "All") return allPosts;
        return allPosts.filter((post) => post.category === selectedCategory);
    }, [allPosts, selectedCategory]);

    const featuredPost = filteredPosts.find((post) => post.featured) ?? filteredPosts[0] ?? null;
    const secondaryPosts = featuredPost
        ? filteredPosts.filter((post) => post.slug !== featuredPost.slug)
        : [];

    return (
        <Flex
            render={<main />}
            col
            flex={1}
            gap={{ base: 10, md: 14 }}
            minW={0}
            pb={16}
            w="full"
        >
            {/* Editorial Header */}
            <Flex
                borderBottom="muted"
                col
                gap={5}
                pb={{ base: 8, md: 10 }}
                pos="relative"
                w="full"
            >
                <m.div
                    animate={{ opacity: 1, y: 0 }}
                    initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                    transition={{ duration: 0.35 }}
                >
                    <Flex
                        col
                        gap={3}
                        maxW="3xl"
                    >
                        <Text
                            color="primary"
                            fontFamily="mono"
                            fontSize="xs"
                            fontWeight="semibold"
                            letterSpacing="widest"
                            textTransform="uppercase"
                        >
                            Blog
                        </Text>

                        <HStack
                            align="center"
                            flexWrap="wrap"
                            gap={3}
                        >
                            <Heading
                                render={<h1 />}
                                color="fg.max"
                                letterSpacing="tight"
                                lineHeight="1.1"
                                size={{ base: "4xl", md: "5xl" }}
                            >
                                Updates and release notes
                            </Heading>
                            <Badge
                                rounded="full"
                                scheme="primary"
                                variant="subtle"
                            >
                                {allPosts.length} {allPosts.length === 1 ? "post" : "posts"}
                            </Badge>
                        </HStack>

                        <Text
                            color="fg.medium"
                            fontSize={{ base: "md", md: "lg" }}
                            lineHeight="relaxed"
                            maxW="2xl"
                        >
                            Short write-ups on what shipped, what broke, and why the library is
                            shaped the way it is.
                        </Text>
                    </Flex>
                </m.div>

                {categories.length > 2 && (
                    <HStack
                        flexWrap="wrap"
                        gap={2}
                        pt={1}
                    >
                        {categories.map((category) => {
                            const isActive = selectedCategory === category;
                            return (
                                <Button
                                    key={category}
                                    onClick={() => setSelectedCategory(category)}
                                    rounded="full"
                                    size="xs"
                                    variant={isActive ? "primary" : "outline"}
                                >
                                    {category}
                                </Button>
                            );
                        })}
                    </HStack>
                )}
            </Flex>

            {/* Featured Post Hero Card */}
            {featuredPost && (
                <m.div
                    animate={{ opacity: 1, y: 0 }}
                    initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                    transition={{ duration: 0.4, delay: 0.06 }}
                >
                    <Link
                        _hover={{
                            textDecoration: "none",
                            "& .featured-card": {
                                borderColor: "primary/45"
                            },
                            "& .read-arrow": {
                                transform: "translateX(3px)"
                            }
                        }}
                        display="block"
                        prefetch="intent"
                        to={`/blog/${featuredPost.slug}`}
                        unstyled
                        w="full"
                    >
                        <Grid
                            bg="bg.surface"
                            border="default"
                            className="featured-card"
                            columns={{ base: 1, lg: 12 }}
                            gap={0}
                            overflow="hidden"
                            rounded="2xl"
                            transition="border-color 0.2s ease-out, box-shadow 0.2s ease-out"
                            w="full"
                        >
                            <Box
                                borderBottom={{ base: "muted", lg: "none" }}
                                borderRight={{ base: "none", lg: "muted" }}
                                gridColumn={{ base: "span 1", lg: "span 6" }}
                                minH={{ base: "240px", lg: "380px" }}
                            >
                                <BlogCoverArt
                                    compact
                                    variant={featuredPost.coverVariant}
                                />
                            </Box>

                            <Flex
                                col
                                gap={6}
                                gridColumn={{ base: "span 1", lg: "span 6" }}
                                justify="space-between"
                                p={{ base: 6, md: 9 }}
                            >
                                <Flex
                                    col
                                    gap={4}
                                >
                                    <HStack
                                        flexWrap="wrap"
                                        gap={2}
                                    >
                                        <Badge
                                            gap={1}
                                            rounded="full"
                                            scheme="primary"
                                            variant="subtle"
                                        >
                                            <Icon
                                                render={<LuSparkles />}
                                                boxSize="3"
                                            />
                                            Featured
                                        </Badge>
                                    </HStack>

                                    <Heading
                                        render={<h2 />}
                                        color="fg.max"
                                        letterSpacing="tight"
                                        lineHeight="1.15"
                                        size={{ base: "2xl", md: "4xl" }}
                                    >
                                        {featuredPost.title}
                                    </Heading>

                                    <Text
                                        color="fg.medium"
                                        fontSize={{ base: "sm", md: "md" }}
                                        lineHeight="relaxed"
                                    >
                                        {featuredPost.excerpt}
                                    </Text>

                                    <HStack
                                        color="fg.medium"
                                        flexWrap="wrap"
                                        gap={4}
                                        pt={1}
                                    >
                                        <HStack gap={1.5}>
                                            <Icon
                                                render={<LuCalendar />}
                                                boxSize="3.5"
                                            />
                                            <Text size="xs">
                                                {formatBlogDate(featuredPost.publishedAt)}
                                            </Text>
                                        </HStack>
                                        <HStack gap={1.5}>
                                            <Icon
                                                render={<LuClock />}
                                                boxSize="3.5"
                                            />
                                            <Text size="xs">{featuredPost.readingTime}</Text>
                                        </HStack>
                                    </HStack>
                                </Flex>

                                <Flex
                                    align={{ base: "flex-start", sm: "center" }}
                                    borderTop="muted"
                                    direction={{ base: "column", sm: "row" }}
                                    gap={4}
                                    justify="space-between"
                                    pt={5}
                                >
                                    <HStack gap={3}>
                                        <Avatar
                                            name={featuredPost.author.name}
                                            size="sm"
                                            src={featuredPost.author.avatar}
                                        />
                                        <Flex
                                            col
                                            gap={0}
                                        >
                                            <Text
                                                color="fg.max"
                                                fontWeight="semibold"
                                                size="sm"
                                            >
                                                {featuredPost.author.name}
                                            </Text>
                                            <Text
                                                color="fg.medium"
                                                size="xs"
                                            >
                                                {featuredPost.author.role}
                                            </Text>
                                        </Flex>
                                    </HStack>

                                    <HStack
                                        color="primary"
                                        gap={1.5}
                                    >
                                        <Text
                                            color="primary"
                                            fontWeight="semibold"
                                            size="sm"
                                        >
                                            Read article
                                        </Text>
                                        <Icon
                                            render={<LuArrowRight />}
                                            boxSize="4"
                                            className="read-arrow"
                                            transition="transform 0.18s ease-out"
                                        />
                                    </HStack>
                                </Flex>
                            </Flex>
                        </Grid>
                    </Link>
                </m.div>
            )}

            {/* Additional posts grid (renders automatically as more posts are added) */}
            {secondaryPosts.length > 0 && (
                <Flex
                    col
                    gap={5}
                >
                    <Heading
                        render={<h2 />}
                        color="fg.max"
                        size="xl"
                    >
                        All posts
                    </Heading>
                    <Grid
                        columns={{ base: 1, md: 2, lg: 3 }}
                        gap={5}
                    >
                        {secondaryPosts.map((post) => (
                            <Link
                                _hover={{
                                    textDecoration: "none",
                                    "& > div": {
                                        borderColor: "primary/40"
                                    }
                                }}
                                key={post.slug}
                                prefetch="intent"
                                to={`/blog/${post.slug}`}
                                unstyled
                            >
                                <Flex
                                    bg="bg.surface"
                                    border="default"
                                    col
                                    gap={4}
                                    h="full"
                                    justify="space-between"
                                    p={6}
                                    rounded="2xl"
                                    transition="border-color 0.2s ease-out"
                                >
                                    <VStack
                                        align="flex-start"
                                        gap={3}
                                    >
                                        <HStack gap={2}>
                                            <Badge
                                                rounded="full"
                                                scheme="primary"
                                                variant="subtle"
                                            >
                                                {post.category}
                                            </Badge>
                                            <Text
                                                color="fg.medium"
                                                size="xs"
                                            >
                                                {formatBlogDate(post.publishedAt)}
                                            </Text>
                                        </HStack>

                                        <Heading
                                            render={<h3 />}
                                            color="fg.max"
                                            size="lg"
                                        >
                                            {post.title}
                                        </Heading>

                                        <Text
                                            color="fg.medium"
                                            lineHeight="relaxed"
                                            size="sm"
                                        >
                                            {post.excerpt}
                                        </Text>
                                    </VStack>

                                    <HStack
                                        borderTop="muted"
                                        justify="space-between"
                                        pt={4}
                                        w="full"
                                    >
                                        <HStack gap={2}>
                                            <Avatar
                                                boxSize="7"
                                                name={post.author.name}
                                                size="sm"
                                                src={post.author.avatar}
                                            />
                                            <Text
                                                color="fg"
                                                fontWeight="medium"
                                                size="xs"
                                            >
                                                {post.author.name}
                                            </Text>
                                        </HStack>
                                        <Text
                                            color="fg.medium"
                                            size="xs"
                                        >
                                            {post.readingTime}
                                        </Text>
                                    </HStack>
                                </Flex>
                            </Link>
                        ))}
                    </Grid>
                </Flex>
            )}

            {/* Stay in the loop banner */}
            <Flex
                align={{ base: "flex-start", md: "center" }}
                bg="bg.subtle"
                border="muted"
                direction={{ base: "column", md: "row" }}
                gap={5}
                justify="space-between"
                p={{ base: 6, md: 8 }}
                rounded="2xl"
                w="full"
            >
                <Flex
                    col
                    gap={1.5}
                    maxW="xl"
                >
                    <Heading
                        render={<h3 />}
                        color="fg.max"
                        size="lg"
                    >
                        Nothing else here yet
                    </Heading>
                    <Text
                        color="fg.medium"
                        lineHeight="relaxed"
                        size="sm"
                    >
                        I only post when there's actually something worth reading. Release changes
                        land on GitHub first, and most day-to-day discussion happens on Discord.
                    </Text>
                </Flex>

                <HStack
                    flexWrap="wrap"
                    gap={3}
                >
                    <Button
                        render={
                            <Link
                                isExternal
                                to="/discord"
                            />
                        }
                        leftIcon={<Icon render={<FaDiscord />} />}
                        size="sm"
                        variant="primary"
                    >
                        Join Discord
                    </Button>
                    <Button
                        render={
                            <Link
                                isExternal
                                to="/github"
                            />
                        }
                        leftIcon={<Icon render={<BsGithub />} />}
                        size="sm"
                        variant="outline"
                    >
                        Follow on GitHub
                    </Button>
                </HStack>
            </Flex>
        </Flex>
    );
}
