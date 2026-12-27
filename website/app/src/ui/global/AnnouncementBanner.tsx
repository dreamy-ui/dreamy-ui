import { Flex, HStack, Icon, IconButton, Span, Text } from "@/ui";
import { dreamy } from "styled-system/jsx";
import { TRANSITION_EASINGS, useReducedMotion } from "@dreamy-ui/react";
import { usePostHog } from "@posthog/react";
import { AnimatePresence, m } from "motion/react";
import { useState } from "react";
import { LuArrowRight, LuX } from "react-icons/lu";
import { useLocation, useRouteLoaderData } from "react-router";
import type { Route } from "rr/app/+types/root";
import { getFeaturedBlogPost } from "~/src/data/blog";
import { Link } from "./Link";

export const BANNER_DISMISSED_COOKIE = "dismissed_blog_banner";
export const BANNER_HEIGHT = "2.5rem";

export function useAnnouncementBanner() {
    const rootData = useRouteLoaderData<Route.ComponentProps["loaderData"]>("root");
    const { pathname } = useLocation();
    const featuredPost = getFeaturedBlogPost();
    const posthog = usePostHog();

    const [dismissedSlug, setDismissedSlug] = useState<string | null>(
        rootData?.dismissedBannerSlug ?? null
    );

    const isHiddenOnRoute =
        !featuredPost ||
        pathname === "/theme-builder" ||
        pathname === `/blog/${featuredPost.slug}`;
    const isOpen = !isHiddenOnRoute && dismissedSlug !== featuredPost.slug;

    function dismiss() {
        if (!featuredPost) return;
        posthog?.capture("announcement_banner_dismissed", { slug: featuredPost.slug });
        setDismissedSlug(featuredPost.slug);
        document.cookie = `${BANNER_DISMISSED_COOKIE}=${encodeURIComponent(featuredPost.slug)}; path=/; max-age=2592000; SameSite=Lax`;
    }

    return {
        featuredPost,
        isHiddenOnRoute,
        isOpen,
        dismiss
    };
}

interface AnnouncementBannerProps {
    featuredPost: ReturnType<typeof getFeaturedBlogPost>;
    isHiddenOnRoute: boolean;
    isOpen: boolean;
    onDismiss: () => void;
}

export default function AnnouncementBanner({
    featuredPost,
    isHiddenOnRoute,
    isOpen,
    onDismiss
}: AnnouncementBannerProps) {
    const reduceMotion = useReducedMotion();
    const posthog = usePostHog();

    if (isHiddenOnRoute || !featuredPost) return null;

    return (
        <AnimatePresence initial={false}>
            {isOpen && (
                <m.div
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    initial={false}
                    key={featuredPost.slug}
                    style={{ overflow: "hidden", width: "100%" }}
                    transition={
                        reduceMotion
                            ? { duration: 0 }
                            : { duration: 0.28, ease: TRANSITION_EASINGS.easeInOut }
                    }
                >
                    <dreamy.aside
                        aria-label="Latest announcement"
                        bg="primary"
                        color="primary.fg"
                        pos="relative"
                        style={{
                            backgroundImage:
                                "linear-gradient(90deg, var(--colors-primary) 0%, var(--colors-secondary) 100%)"
                        }}
                        w="full"
                        zIndex="sticky"
                    >
                        <Flex
                            align="center"
                            justify="center"
                            minH={BANNER_HEIGHT}
                            pl={4}
                            pos="relative"
                            pr={12}
                            py={1.5}
                            w="full"
                        >
                            <Link
                                _hover={{
                                    opacity: 0.92,
                                    textDecoration: "none",
                                    "& .banner-arrow": {
                                        transform: "translateX(2px)"
                                    }
                                }}
                                alignItems="center"
                                color="primary.fg"
                                display="inline-flex"
                                fontSize="sm"
                                gap={2.5}
                                justifyContent="center"
                                maxW="full"
                                minW={0}
                                onClick={() =>
                                    posthog?.capture("announcement_banner_clicked", {
                                        slug: featuredPost.slug
                                    })
                                }
                                prefetch="intent"
                                to={`/blog/${featuredPost.slug}`}
                                transition="opacity 0.15s ease-out"
                                unstyled
                            >
                                <Text
                                    color="primary.fg"
                                    fontWeight="medium"
                                    overflow="hidden"
                                    size="sm"
                                    textOverflow="ellipsis"
                                    whiteSpace="nowrap"
                                >
                                    <Span
                                        display={{ base: "inline", md: "none" }}
                                    >
                                        {featuredPost.shortTitle}
                                    </Span>
                                    <Span
                                        display={{ base: "none", md: "inline" }}
                                    >
                                        {featuredPost.bannerText}
                                    </Span>
                                </Text>

                                <HStack
                                    color="primary.fg"
                                    flexShrink={0}
                                    gap={1}
                                >
                                    <Text
                                        color="primary.fg"
                                        display={{ base: "none", sm: "inline" }}
                                        fontWeight="semibold"
                                        size="sm"
                                        textDecoration="underline"
                                        textUnderlineOffset="3px"
                                        whiteSpace="nowrap"
                                    >
                                        {featuredPost.bannerCta}
                                    </Text>
                                    <Icon
                                        render={<LuArrowRight />}
                                        boxSize="3.5"
                                        className="banner-arrow"
                                        transition="transform 0.18s ease-out"
                                    />
                                </HStack>
                            </Link>

                            <IconButton
                                _hover={{ bg: "blackAlpha.200", color: "primary.fg" }}
                                aria-label="Dismiss announcement"
                                color="primary.fg"
                                icon={
                                    <Icon
                                        render={<LuX />}
                                        boxSize="4"
                                    />
                                }
                                onClick={onDismiss}
                                pos="absolute"
                                right={2}
                                size="xs"
                                top="50%"
                                transform="translateY(-50%)"
                                variant="ghost"
                            />
                        </Flex>
                    </dreamy.aside>
                </m.div>
            )}
        </AnimatePresence>
    );
}
