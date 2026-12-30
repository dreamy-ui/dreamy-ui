import { Badge, Box, Button, Flex, HStack, Heading, Text } from "@/ui";
import { usePostHog } from "@posthog/react";
import { IoArrowForward } from "react-icons/io5";
import { LuArrowRight, LuPalette, LuSparkles } from "react-icons/lu";
import { Link as RouterLink, useLoaderData } from "react-router";
import type { Route } from "rr/app/routes/+types/_index";
import { Link } from "~/src/ui/global/Link";
import { useThemeCustomizer } from "~/src/ui/global/ThemeCustomizerContext";
import { TOTAL_COMPONENTS } from "~/src/ui/pages/components/catalog";
import { LandingSnippet } from "./LandingSnippet";

const capabilities = ["Panda CSS", "UI SDK", "Motion", "MCP + Skills"];

export default function Main() {
    const { version } = useLoaderData<Route.ComponentProps["loaderData"]>();
    const { openCustomizer } = useThemeCustomizer();
    const posthog = usePostHog();

    return (
        <Flex
            col
            gap={10}
            maxW={{ base: "full", lg: "2xl" }}
        >
            <Flex
                col
                gap={6}
            >
                <Box
                    _motionReduce={{ animation: "none", opacity: 1, transform: "none" }}
                    animation={"hero-enter 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0s both"}
                >
                    <Link
                        alignSelf={"flex-start"}
                        display={"inline-flex"}
                        onClick={() =>
                            posthog?.capture("cta_clicked", {
                                cta: "ai_agents_badge",
                                location: "hero"
                            })
                        }
                        prefetch="intent"
                        rounded={"full"}
                        to="/docs/ai-agents/mcp-server"
                    >
                        <Badge
                            _hover={{
                                bg: "primary/15",
                                borderColor: "primary/40"
                            }}
                            border={"1px solid"}
                            borderColor={"primary/20"}
                            gap={2}
                            px={3}
                            py={1.5}
                            rounded={"full"}
                            scheme={"primary"}
                            textTransform={"none"}
                            transition={"background-color 0.2s, border-color 0.2s"}
                            variant={"subtle"}
                        >
                            <Box
                                as={LuSparkles}
                                boxSize={"3.5"}
                            />
                            v{version} - Built for humans and AI agents
                            <Box
                                as={LuArrowRight}
                                boxSize={"3.5"}
                            />
                        </Badge>
                    </Link>
                </Box>

                <Box
                    _motionReduce={{ animation: "none", opacity: 1, transform: "none" }}
                    animation={"hero-enter 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.06s both"}
                >
                    <Flex
                        col
                        gap={4}
                    >
                        <Heading
                            color={"fg.max"}
                            fontWeight={"bold"}
                            letterSpacing={"tight"}
                            lineHeight={"1.08"}
                            size={{
                                base: "4xl",
                                sm: "5xl",
                                md: "6xl"
                            }}
                        >
                            Craft interfaces
                            <br />
                            for humans{" "}
                            <Box
                                as="span"
                                bgClip={"text"}
                                color={"transparent"}
                                style={{
                                    backgroundImage:
                                        "repeating-linear-gradient(to bottom, var(--colors-primary) 0 1px, transparent 1px 3px)",
                                    WebkitTextFillColor: "transparent"
                                }}
                            >
                                and AI agents
                            </Box>
                        </Heading>

                        <Text
                            color="fg.medium"
                            lineHeight={"relaxed"}
                            maxW={"xl"}
                            size="lg"
                        >
                            {TOTAL_COMPONENTS} accessible React components powered by Panda CSS, UI SDK, and
                            Motion. Zero runtime overhead, full semantic token control, and native
                            MCP, Skills, and llms.txt support out of the box.
                        </Text>
                    </Flex>
                </Box>

                <Box
                    _motionReduce={{ animation: "none", opacity: 1, transform: "none" }}
                    animation={"hero-enter 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.12s both"}
                >
                    <HStack
                        gap={3}
                        wrapped
                    >
                        <Button
                            onClick={() =>
                                posthog?.capture("cta_clicked", {
                                    cta: "get_started",
                                    location: "hero"
                                })
                            }
                            px={6}
                            render={
                                <RouterLink
                                    prefetch="intent"
                                    to="/docs/guide/introduction"
                                />
                            }
                            rightIcon={<IoArrowForward />}
                            size={"xl"}
                            variant={"primary"}
                        >
                            Get Started
                        </Button>
                        <Button
                            leftIcon={<LuPalette />}
                            onClick={() => {
                                posthog?.capture("cta_clicked", {
                                    cta: "make_it_yours",
                                    location: "hero"
                                });
                                openCustomizer();
                            }}
                            px={6}
                            size={"xl"}
                            variant={"outline"}
                        >
                            Make it yours
                        </Button>
                    </HStack>
                </Box>
            </Flex>

            <Box
                _motionReduce={{ animation: "none", opacity: 1, transform: "none" }}
                animation={"hero-enter 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.18s both"}
            >
                <Flex
                    col
                    gap={4}
                >
                    <LandingSnippet />

                    <HStack
                        flexWrap={"wrap"}
                        gap={4}
                    >
                        {capabilities.map((label) => (
                            <HStack
                                gap={2}
                                key={label}
                            >
                                <Box
                                    bg={"primary"}
                                    boxSize={"1.5"}
                                    rounded={"full"}
                                />
                                <Text
                                    color={"fg.medium"}
                                    fontFamily={"mono"}
                                    size={"xs"}
                                >
                                    {label}
                                </Text>
                            </HStack>
                        ))}
                    </HStack>
                </Flex>
            </Box>
        </Flex>
    );
}
