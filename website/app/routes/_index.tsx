import { readFile } from "node:fs/promises";
import { Box, Flex, Grid } from "@/ui";
import { data } from "react-router";
import { CACHE_DURATION, CacheHeaders, cachified } from "~/src/.server/cache";
import { getLandingPageCodes } from "~/src/.server/codes";
import { hourToMs } from "~/src/.server/docs";
import { env } from "~/src/.server/env";
import { getGithubStars } from "~/src/.server/github";
import { buildSeoMeta, getOriginFromMatches } from "~/src/functions/seo";
import AiFirst from "~/src/ui/pages/landing/AiFirst";
import BuiltFor from "~/src/ui/pages/landing/BuiltFor";
import Communities from "~/src/ui/pages/landing/Community";
import EverythingYouNeed from "~/src/ui/pages/landing/EverythingYouNeed";
import Features from "~/src/ui/pages/landing/Features";
import FloatingComponents from "~/src/ui/pages/landing/FloatingComponents";
import Main from "~/src/ui/pages/landing/Main";
import type { Route } from "./+types/_index";

export const meta: Route.MetaFunction = ({ matches }) => {
    return buildSeoMeta({
        title: "Dreamy UI - AI-First React Component Library",
        description:
            "Build performant, accessible React interfaces for humans and AI agents. Powered by Panda CSS, UI SDK, and Motion with native MCP, Skills, and llms.txt support.",
        twitterDescription:
            "Build performant, accessible React interfaces for humans and AI agents. Powered by Panda CSS, UI SDK, and Motion.",
        ogImagePath: "/og-image",
        ogImageAlt: "Dreamy UI - AI-First React Component Library",
        pathname: "/",
        origin: getOriginFromMatches(matches)
    });
};

export async function loader() {
    const [codes, githubStars] = await Promise.all([
        cachified({
            key: "landing-page-codes",
            getFreshValue: getLandingPageCodes,
            ttl: process.env.NODE_ENV === "production" ? CACHE_DURATION.ONE_MONTH : 0,
            staleWhileRevalidate: env.NODE_ENV === "production" ? CACHE_DURATION.ONE_MONTH : 0
        }),
        cachified({
            key: "github-stars",
            getFreshValue: getGithubStars,
            ttl: env.NODE_ENV === "production" ? hourToMs(3) : 0,
            swr: env.NODE_ENV === "production" ? CACHE_DURATION.ONE_MONTH : 0
        })
    ]);

    const packageJson = await readFile("package.json", "utf-8");
    const version = JSON.parse(packageJson as string).version || "2";

    return data(
        {
            ...codes,
            githubStars,
            version
        },
        {
            headers: CacheHeaders.cache(CACHE_DURATION.DEFAULT, undefined, true)
        }
    );
}

export function headers() {
    return CacheHeaders.cache(CACHE_DURATION.DEFAULT);
}

function SectionDivider() {
    return (
        <Flex
            align={"center"}
            aria-hidden="true"
            justify={"center"}
            pos={"relative"}
            w={"full"}
        >
            <Box
                h={"1px"}
                maxW={"3xl"}
                style={{
                    background:
                        "linear-gradient(90deg, transparent 0%, var(--colors-border) 50%, transparent 100%)"
                }}
                w={"full"}
            />
            <Box
                bg={"primary/50"}
                boxSize={"1.5"}
                pos={"absolute"}
                rounded={"xs"}
                style={{ transform: "rotate(45deg)" }}
            />
        </Flex>
    );
}

export default function Index() {
    return (
        <Flex
            col
            full
            gap={{
                base: 20,
                md: 28,
                xl: 32
            }}
            mb={20}
        >
            {/* Hero: two-column layout centered in the viewport below the header and optional banner */}
            <Grid
                _motionReduce={{ transition: "none" }}
                alignItems={"center"}
                columns={{ base: 1, lg: 2 }}
                full
                gap={{ base: 12, lg: 14 }}
                minH={{
                    base: "auto",
                    lg: "calc(100dvh - 4rem - var(--banner-height, 0px))"
                }}
                py={{ base: 6, lg: 4 }}
                transition={{
                    lg: "min-height 0.28s cubic-bezier(0.4, 0, 0.2, 1)"
                }}
            >
                <Main />
                <FloatingComponents />
            </Grid>

            <BuiltFor />
            <SectionDivider />
            <AiFirst />
            <EverythingYouNeed />
            <Features />
            <SectionDivider />
            <Communities />
        </Flex>
    );
}
