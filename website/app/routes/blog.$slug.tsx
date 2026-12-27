import {
    Avatar,
    Box,
    Button,
    Divider,
    Flex,
    Grid,
    HStack,
    Heading,
    Icon,
    Text,
    VStack
} from "@/ui";
import { useEventListener, useReducedMotion } from "@dreamy-ui/react";
import { m } from "motion/react";
import { useEffect, useState } from "react";
import {
    LuArrowLeft,
    LuArrowRight,
    LuCalendar,
    LuClock,
    LuHeart
} from "react-icons/lu";
import { data, useLoaderData } from "react-router";
import { getBlogCodesBySlug } from "~/src/.server/blog-codes";
import { CACHE_DURATION, CacheHeaders, cachified } from "~/src/.server/cache";
import { env } from "~/src/.server/env";
import {
    formatBlogDate,
    getAdjacentBlogPosts,
    getBlogPostBySlug
} from "~/src/data/blog";
import { buildSeoMeta, getOriginFromMatches } from "~/src/functions/seo";
import { Link, ReactRouterLink } from "~/src/ui/global/Link";
import BlogCoverArt from "~/src/ui/pages/blog/BlogCoverArt";
import V3ReleaseArticle from "~/src/ui/pages/blog/V3ReleaseArticle";
import { ErrorBoundary } from "./$";
import type { Route } from "./+types/blog.$slug";

export function meta({ loaderData, params, matches }: Route.MetaArgs) {
    const post = loaderData?.post;
    const title = post ? `${post.title} - Dreamy UI Blog` : "Post not found - Dreamy UI";
    const description = post?.description;

    const descriptors = buildSeoMeta({
        title,
        description,
        ogImagePath: "/og-image",
        ogImageAlt: post?.title ?? "Dreamy UI Blog",
        pathname: `/blog/${params.slug}`,
        origin: getOriginFromMatches(matches)
    });

    if (post) {
        descriptors.push({ property: "article:published_time", content: post.publishedAt });
        descriptors.push({ property: "article:author", content: post.author.name });
    }

    return descriptors;
}

export function headers() {
    return CacheHeaders.cache(CACHE_DURATION.DEFAULT);
}

export async function loader({ params }: Route.LoaderArgs) {
    const slug = params.slug ?? "";
    const post = getBlogPostBySlug(slug);

    if (!post) {
        throw data(null, {
            status: 404,
            statusText: "Blog post not found"
        });
    }

    const codes = await cachified({
        key: `blog-codes:${slug}`,
        getFreshValue: () => getBlogCodesBySlug(slug),
        ttl: env.NODE_ENV === "production" ? CACHE_DURATION.ONE_MONTH : 0,
        swr: env.NODE_ENV === "production" ? CACHE_DURATION.ONE_MONTH : 0
    });

    if (!codes) {
        throw data(null, {
            status: 404,
            statusText: "Blog post not found"
        });
    }

    return data(
        {
            post,
            codes,
            adjacent: getAdjacentBlogPosts(slug)
        },
        {
            headers: CacheHeaders.cache(CACHE_DURATION.DEFAULT, undefined, true)
        }
    );
}

function ReadingProgressBar() {
    const [progress, setProgress] = useState(0);

    useEventListener(
        "scroll",
        () => {
            const scrollTop = window.scrollY;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            if (docHeight <= 0) {
                setProgress(0);
                return;
            }
            const next = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
            setProgress(next);
        },
        null,
        { fireOnMount: true }
    );

    return (
        <Box
            aria-hidden="true"
            bg="transparent"
            h="2px"
            left={0}
            pointerEvents="none"
            pos="fixed"
            right={0}
            top={16}
            zIndex="sticky"
        >
            <Box
                bg="primary"
                h="full"
                style={{
                    width: `${progress}%`,
                    backgroundImage:
                        "linear-gradient(90deg, var(--colors-primary), var(--colors-secondary))"
                }}
                transition="width 0.08s linear"
            />
        </Box>
    );
}

export default function BlogPostRoute() {
    const { post, codes, adjacent } = useLoaderData<Route.ComponentProps["loaderData"]>();
    const reduceMotion = useReducedMotion();
    const [activeId, setActiveId] = useState<string>(post.toc[0]?.id ?? "");

    useEffect(() => {
        const ids = post.toc.map((item) => item.id);
        const elements = ids
            .map((id) => document.getElementById(id))
            .filter((el): el is HTMLElement => Boolean(el));

        if (!elements.length) return;

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((entry) => entry.isIntersecting)
                    .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
                if (visible[0]?.target?.id) {
                    setActiveId(visible[0].target.id);
                }
            },
            {
                rootMargin: "-90px 0px -65% 0px",
                threshold: [0, 1]
            }
        );

        for (const el of elements) {
            observer.observe(el);
        }

        return () => observer.disconnect();
    }, [post.toc]);

    return (
        <>
            <ReadingProgressBar />

            <Flex
                render={<main />}
                col
                flex={1}
                gap={{ base: 10, md: 12 }}
                maxW="6xl"
                minW={0}
                mx="auto"
                pb={16}
                w="full"
            >
                {/* Back navigation + Hero header */}
                <Flex
                    col
                    gap={6}
                    w="full"
                >
                    <m.div
                        animate={{ opacity: 1, y: 0 }}
                        initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                        transition={{ duration: 0.3 }}
                    >
                        <Link
                            _hover={{
                                color: "fg.max",
                                textDecoration: "none",
                                "& .back-arrow": {
                                    transform: "translateX(-2px)"
                                }
                            }}
                            alignItems="center"
                            color="fg.medium"
                            display="inline-flex"
                            fontSize="sm"
                            fontWeight={500}
                            gap={1.5}
                            prefetch="intent"
                            to="/blog"
                            transition="colors"
                            unstyled
                        >
                            <Icon
                                render={<LuArrowLeft />}
                                boxSize="4"
                                className="back-arrow"
                                transition="transform 0.16s ease-out"
                            />
                            Back to blog
                        </Link>
                    </m.div>

                    <m.div
                        animate={{ opacity: 1, y: 0 }}
                        initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                        transition={{ duration: 0.35, delay: 0.04 }}
                    >
                        <Flex
                            col
                            gap={4}
                            maxW="4xl"
                        >
                            <HStack
                                color="fg.medium"
                                flexWrap="wrap"
                                gap={4}
                            >
                                <HStack gap={1.5}>
                                    <Icon
                                        render={<LuCalendar />}
                                        boxSize="3.5"
                                    />
                                    <Text size="xs">{formatBlogDate(post.publishedAt)}</Text>
                                </HStack>
                                <HStack gap={1.5}>
                                    <Icon
                                        render={<LuClock />}
                                        boxSize="3.5"
                                    />
                                    <Text size="xs">{post.readingTime}</Text>
                                </HStack>
                            </HStack>

                            <Heading
                                render={<h1 />}
                                color="fg.max"
                                letterSpacing="-0.03em"
                                lineHeight="1.08"
                                size={{ base: "4xl", sm: "5xl", md: "6xl" }}
                            >
                                {post.title}
                            </Heading>

                            <Text
                                color="fg.medium"
                                fontSize={{ base: "md", md: "xl" }}
                                lineHeight="relaxed"
                                maxW="3xl"
                            >
                                {post.excerpt}
                            </Text>
                        </Flex>
                    </m.div>

                    {/* Author strip */}
                    <Flex
                        align="center"
                        borderTop="muted"
                        gap={3}
                        pt={5}
                        w="full"
                    >
                        <HStack gap={3}>
                            <Avatar
                                name={post.author.name}
                                size="md"
                                src={post.author.avatar}
                            />
                            <Flex
                                col
                                gap={0.5}
                            >
                                <Text
                                    color="fg.max"
                                    fontWeight="semibold"
                                    size="sm"
                                >
                                    {post.author.name}
                                </Text>
                                <Text
                                    color="fg.medium"
                                    size="xs"
                                >
                                    {post.author.role} · {post.author.handle}
                                </Text>
                            </Flex>
                        </HStack>
                    </Flex>

                    {/* Cover visual */}
                    <m.div
                        animate={{ opacity: 1, y: 0 }}
                        initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                        transition={{ duration: 0.45, delay: 0.1 }}
                    >
                        <Box
                            border="default"
                            overflow="hidden"
                            rounded="2xl"
                            w="full"
                        >
                            <BlogCoverArt variant={post.coverVariant} />
                        </Box>
                    </m.div>
                </Flex>

                {/* Two-column editorial body + sticky TOC */}
                <Grid
                    alignItems="start"
                    columns={{ base: 1, lg: 12 }}
                    gap={{ base: 10, lg: 12 }}
                    w="full"
                >
                    <Box
                        gridColumn={{ base: "span 1", lg: "span 8" }}
                        minW={0}
                    >
                        <V3ReleaseArticle codes={codes} />
                    </Box>

                    {/* Sticky Sidebar */}
                    <Flex
                        render={<aside />}
                        col
                        display={{ base: "none", lg: "flex" }}
                        gap={6}
                        gridColumn="span 4"
                        pos="sticky"
                        top={24}
                        w="full"
                    >
                        {/* On this page */}
                        <Flex
                            bg="bg.surface"
                            border="default"
                            col
                            gap={3}
                            p={5}
                            rounded="2xl"
                        >
                            <Text
                                color="fg.max"
                                fontFamily="mono"
                                fontSize="xs"
                                fontWeight="semibold"
                                letterSpacing="wider"
                                textTransform="uppercase"
                            >
                                On this page
                            </Text>
                            <VStack
                                align="stretch"
                                borderLeft="muted"
                                gap={1}
                                pl={3}
                            >
                                {post.toc.map((item) => {
                                    const isActive = activeId === item.id;
                                    return (
                                        <Link
                                            _hover={{
                                                color: "fg.max",
                                                textDecoration: "none"
                                            }}
                                            color={isActive ? "primary" : "fg.medium"}
                                            fontSize="sm"
                                            fontWeight={isActive ? 600 : 400}
                                            key={item.id}
                                            onClick={() => setActiveId(item.id)}
                                            py={1}
                                            to={`#${item.id}`}
                                            transition="colors"
                                            unstyled
                                        >
                                            {item.label}
                                        </Link>
                                    );
                                })}
                            </VStack>
                        </Flex>
                    </Flex>
                </Grid>

                <Divider />

                {/* Full Author Card */}
                <Flex
                    align={{ base: "flex-start", sm: "center" }}
                    bg="bg.surface"
                    border="default"
                    direction={{ base: "column", sm: "row" }}
                    gap={5}
                    justify="space-between"
                    p={{ base: 6, md: 8 }}
                    rounded="2xl"
                    w="full"
                >
                    <HStack
                        align={{ base: "flex-start", sm: "center" }}
                        gap={4}
                    >
                        <Avatar
                            boxSize="14"
                            flexShrink={0}
                            name={post.author.name}
                            size="lg"
                            src={post.author.avatar}
                        />
                        <Flex
                            col
                            gap={1}
                            maxW="lg"
                        >
                            <Text
                                color="primary"
                                fontFamily="mono"
                                fontSize="2xs"
                                fontWeight="semibold"
                                letterSpacing="widest"
                                textTransform="uppercase"
                            >
                                Written by
                            </Text>
                            <Heading
                                render={<h3 />}
                                color="fg.max"
                                size="lg"
                            >
                                {post.author.name}
                            </Heading>
                            <Text
                                color="fg.medium"
                                lineHeight="relaxed"
                                size="sm"
                            >
                                {post.author.bio}
                            </Text>
                        </Flex>
                    </HStack>

                    <Button
                        render={
                            <Link
                                isExternal
                                to={post.author.sponsorUrl}
                            />
                        }
                        flexShrink={0}
                        leftIcon={<Icon render={<LuHeart />} color="error" />}
                        size="sm"
                        variant="outline"
                    >
                        Sponsor
                    </Button>
                </Flex>

                {/* Post navigation */}
                <Flex
                    align="stretch"
                    direction={{ base: "column", sm: "row" }}
                    gap={4}
                    justify="space-between"
                    w="full"
                >
                    {adjacent.previous ? (
                        <Link
                            _hover={{
                                textDecoration: "none",
                                "& > div": { borderColor: "primary/40" }
                            }}
                            flex={1}
                            prefetch="intent"
                            to={`/blog/${adjacent.previous.slug}`}
                            unstyled
                        >
                            <Flex
                                bg="bg.surface"
                                border="default"
                                col
                                gap={1}
                                p={5}
                                rounded="xl"
                                transition="border-color 0.2s"
                            >
                                <Text
                                    color="fg.medium"
                                    size="xs"
                                >
                                    ← Previous post
                                </Text>
                                <Text
                                    color="fg.max"
                                    fontWeight="semibold"
                                    size="sm"
                                >
                                    {adjacent.previous.title}
                                </Text>
                            </Flex>
                        </Link>
                    ) : (
                        <Button
                            render={
                                <Link
                                    prefetch="intent"
                                    to="/blog"
                                />
                            }
                            leftIcon={<Icon render={<LuArrowLeft />} />}
                            variant="outline"
                            w={{ base: "full", sm: "fit-content" }}
                        >
                            All blog posts
                        </Button>
                    )}

                    {adjacent.next ? (
                        <Link
                            _hover={{
                                textDecoration: "none",
                                "& > div": { borderColor: "primary/40" }
                            }}
                            flex={1}
                            prefetch="intent"
                            to={`/blog/${adjacent.next.slug}`}
                            unstyled
                        >
                            <Flex
                                align="flex-end"
                                bg="bg.surface"
                                border="default"
                                col
                                gap={1}
                                p={5}
                                rounded="xl"
                                textAlign="right"
                                transition="border-color 0.2s"
                            >
                                <Text
                                    color="fg.medium"
                                    size="xs"
                                >
                                    Next post →
                                </Text>
                                <Text
                                    color="fg.max"
                                    fontWeight="semibold"
                                    size="sm"
                                >
                                    {adjacent.next.title}
                                </Text>
                            </Flex>
                        </Link>
                    ) : (
                        <Button
                            render={
                                <ReactRouterLink
                                    prefetch="intent"
                                    to="/docs/components"
                                />
                            }
                            rightIcon={<Icon render={<LuArrowRight />} />}
                            variant="primary"
                            w={{ base: "full", sm: "fit-content" }}
                        >
                            Explore components
                        </Button>
                    )}
                </Flex>
            </Flex>
        </>
    );
}

export { ErrorBoundary };
