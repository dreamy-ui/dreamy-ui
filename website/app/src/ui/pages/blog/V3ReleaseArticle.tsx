"use client";

import {
    Badge,
    Box,
    Button,
    Card,
    Divider,
    Flex,
    Grid,
    HStack,
    Heading,
    Icon,
    SegmentedControl,
    Switch,
    Text,
    VStack
} from "@/ui";
import { useState } from "react";
import {
    LuArrowRight,
    LuBlocks,
    LuBookOpen,
    LuBot,
    LuCheck,
    LuCpu,
    LuLayers,
    LuPalette,
    LuShieldCheck,
    LuSparkles,
    LuTerminal,
    LuX,
    LuZap
} from "react-icons/lu";
import type { BlogCodeMap } from "~/src/.server/blog-codes";
import { Link, ReactRouterLink } from "~/src/ui/global/Link";
import { TOTAL_COMPONENTS } from "~/src/ui/pages/components/catalog";
import BlogCodeBlock from "./BlogCodeBlock";

interface V3ReleaseArticleProps {
    codes: BlogCodeMap;
}

const highlights = [
    { value: String(TOTAL_COMPONENTS), label: "Components in the registry" },
    { value: "0 KB", label: "Runtime CSS engine" },
    { value: "6", label: "MCP tools" },
    { value: "4", label: "Agent skills" }
];

const mcpTools = [
    {
        name: "list_components",
        desc: "Search the registry and see which ones are already installed in your repo."
    },
    {
        name: "get_component",
        desc: "Props, variants, sizes, and compound parts. Reads your local files first."
    },
    {
        name: "get_component_examples",
        desc: "Returns the usage snippets from the docs."
    },
    {
        name: "get_component_source",
        desc: "Raw TSX and recipe code, local copy first with server fallback."
    },
    {
        name: "list_docs",
        desc: "Find setup, theming, or hook docs by keyword."
    },
    {
        name: "get_doc",
        desc: "Pulls a docs page as plain markdown."
    }
];

const skills = [
    {
        name: "dreamy-ui",
        desc: "General setup rules and when to call the Dreamy UI + Panda CSS MCPs."
    },
    {
        name: "dreamy-ui-frontend",
        desc: "How to write Dreamy markup: @/ui imports, JSX style props, tokens, and cva."
    },
    {
        name: "dreamy-ui-theming",
        desc: "Editing panda.config.ts, createDreamyPresets(), fonts, and motion settings."
    },
    {
        name: "tailwind-to-dreamy",
        desc: "Rewriting pasted Tailwind or shadcn snippets into Dreamy components."
    }
];

const tokenSwatches = [
    { token: "bg", role: "Page canvas", swatchBg: "bg" },
    { token: "bg.surface", role: "Cards", swatchBg: "bg.surface" },
    { token: "bg.subtle", role: "Inset boxes", swatchBg: "bg.subtle" },
    { token: "bg.muted", role: "Tracks, hover", swatchBg: "bg.muted" },
    { token: "primary", role: "Brand", swatchBg: "primary" },
    { token: "secondary", role: "Secondary", swatchBg: "secondary" },
    { token: "border", role: "Borders", swatchBg: "border" },
    { token: "fg.max", role: "Headings", swatchBg: "fg.max" }
] as const;

const componentGroups = [
    {
        title: "Layout and type",
        items: "Box, Flex, Stack, Grid, Wrap, Group, Heading, Text, Span, Divider"
    },
    {
        title: "Inputs and pickers",
        items: "Input, PasswordInput, PinInput, NumberInput, Select, Autocomplete, DatePicker, DateRangePicker, TimeInput, ColorPicker, FileUpload, Slider, RangeSlider"
    },
    {
        title: "Overlays and nav",
        items: "Modal, Drawer, AlertDialog, Popover, HoverCard, Menu, Command, Tabs, Breadcrumb, Pagination, Stepper"
    },
    {
        title: "Data and feedback",
        items: "Card, Table, Tree, Timeline, Stat, JsonTreeView, Alert, Toast, Progress, ProgressCircular, Skeleton, EmptyState, ActionBar"
    }
];

const architecturePillars = [
    {
        icon: LuZap,
        title: "Static CSS from Panda v2",
        desc: "Styles compile to atomic CSS at build time. The catch: dynamic token strings like bg={`${color}.500`} won't get extracted, so stick to literal conditionals."
    },
    {
        icon: LuLayers,
        title: "RSC where it makes sense",
        desc: "Layout and text primitives don't add \"use client\", so they stay Server Components. SSR color mode helpers prevent the white flash on reload."
    },
    {
        icon: LuShieldCheck,
        title: "UI SDK handles the hard parts",
        desc: "Focus traps, roving tabindex, keyboard navigation, and ARIA attributes come from @ui-sdk/react and @ui-sdk/core instead of half-baked custom handlers."
    },
    {
        icon: LuSparkles,
        title: "Motion with reduced-motion built in",
        desc: "Popovers, drawers, modals, and switches animate through Motion using lazy-loaded domMax features. Respects prefers-reduced-motion out of the box."
    }
];

const guideLinks = [
    { title: "Next.js App Router", desc: "SSR color mode and RSC", to: "/docs/frameworks/next.js" },
    { title: "React Router v7", desc: "Loaders and routes", to: "/docs/frameworks/react-router" },
    { title: "TanStack Start", desc: "Full-stack setup", to: "/docs/frameworks/tanstack" },
    { title: "Vite", desc: "SPA config", to: "/docs/frameworks/vite" },
    { title: "Theming and tokens", desc: "OKLCH presets and dark mode", to: "/docs/theming/tokens" },
    { title: "Styling", desc: "JSX props, recipes, patterns", to: "/docs/guide/styling" },
    { title: "Forms", desc: "Field wrappers and validation", to: "/docs/guide/forms" },
    { title: "CLI", desc: "init, add, add-mcp, add-skill", to: "/docs/guide/cli" }
];

function SectionHeading({
    id,
    title
}: {
    id: string;
    title: string;
}) {
    return (
        <Box
            id={id}
            pt={6}
            scrollMarginTop="96px"
        >
            <Heading
                render={<h2 />}
                color="fg.max"
                letterSpacing="tight"
                lineHeight="1.2"
                size={{ base: "2xl", md: "3xl" }}
            >
                {title}
            </Heading>
        </Box>
    );
}

function InteractiveV3Demo() {
    const [mode, setMode] = useState("agents");
    const [strictTokens, setStrictTokens] = useState(true);
    const [zeroRuntime, setZeroRuntime] = useState(true);

    return (
        <Box
            bg="bg.surface"
            border="default"
            overflow="hidden"
            rounded="xl"
            w="full"
        >
            <Flex
                align="center"
                bg="bg.subtle"
                borderBottom="muted"
                flexWrap="wrap"
                gap={3}
                justify="space-between"
                px={5}
                py={3}
            >
                <HStack gap={2}>
                    <Badge
                        dot
                        scheme="success"
                        variant="subtle"
                    >
                        Live widget
                    </Badge>
                    <Text
                        color="fg.medium"
                        fontFamily="mono"
                        size="xs"
                    >
                        SegmentedControl + Switch + Badge
                    </Text>
                </HStack>

                <SegmentedControl.Root
                    onValueChange={(value) => {
                        if (typeof value === "string") setMode(value);
                    }}
                    size="sm"
                    value={mode}
                >
                    <SegmentedControl.Indicator />
                    <SegmentedControl.Item value="agents">Agent view</SegmentedControl.Item>
                    <SegmentedControl.Item value="humans">Human view</SegmentedControl.Item>
                </SegmentedControl.Root>
            </Flex>

            <Grid
                columns={{ base: 1, sm: 2 }}
                gap={6}
                p={{ base: 5, md: 6 }}
            >
                <Flex
                    col
                    gap={4}
                    justify="space-between"
                >
                    <Flex
                        col
                        gap={1.5}
                    >
                        <Heading
                            color="fg.max"
                            size="lg"
                        >
                            {mode === "agents" ? "Smaller surface to guess" : "Easy to edit directly"}
                        </Heading>
                        <Text
                            color="fg.medium"
                            lineHeight="relaxed"
                            size="sm"
                        >
                            {mode === "agents"
                                ? "MCP gives the model real prop names. TypeScript catches the mistakes it still makes."
                                : "Every component lives in your own codebase. Open the recipe file and change it."}
                        </Text>
                    </Flex>

                    <HStack
                        flexWrap="wrap"
                        gap={2}
                    >
                        <Badge
                            scheme={strictTokens ? "primary" : "none"}
                            variant="subtle"
                        >
                            {strictTokens ? "Tokens on" : "Tokens off"}
                        </Badge>
                        <Badge
                            scheme={zeroRuntime ? "success" : "none"}
                            variant="subtle"
                        >
                            {zeroRuntime ? "Static CSS" : "Runtime CSS"}
                        </Badge>
                    </HStack>
                </Flex>

                <Flex
                    bg="bg.subtle"
                    border="muted"
                    col
                    gap={4}
                    justify="center"
                    p={4}
                    rounded="lg"
                >
                    <Flex
                        align="center"
                        justify="space-between"
                    >
                        <Text
                            color="fg"
                            fontWeight="medium"
                            size="sm"
                        >
                            Strict semantic tokens
                        </Text>
                        <Switch
                            checked={strictTokens}
                            onCheckedChange={(checked) => setStrictTokens(Boolean(checked))}
                            size="sm"
                        />
                    </Flex>
                    <Divider />
                    <Flex
                        align="center"
                        justify="space-between"
                    >
                        <Text
                            color="fg"
                            fontWeight="medium"
                            size="sm"
                        >
                            Static CSS extraction
                        </Text>
                        <Switch
                            checked={zeroRuntime}
                            onCheckedChange={(checked) => setZeroRuntime(Boolean(checked))}
                            size="sm"
                        />
                    </Flex>
                </Flex>
            </Grid>
        </Box>
    );
}

export default function V3ReleaseArticle({ codes }: V3ReleaseArticleProps) {
    return (
        <Flex
            render={<article />}
            col
            gap={7}
            minW={0}
            w="full"
        >
            {/* Lead */}
            <Flex
                col
                gap={4}
            >
                <Text
                    color="fg"
                    fontSize={{ base: "md", md: "lg" }}
                    lineHeight="1.75"
                >
                    Dreamy UI v3 is out. The short version: Panda CSS v2 handles the styles at
                    build time, the CLI drops {TOTAL_COMPONENTS} editable components into your repo,
                    and there's an MCP server plus four agent skills so your editor stops inventing
                    props.
                </Text>

                <Text
                    color="fg.medium"
                    fontSize={{ base: "md", md: "lg" }}
                    lineHeight="1.75"
                >
                    I kept running into the same annoying bug while using AI coding tools on UI
                    work. The model would write a class name that looked right, pass the build, and
                    silently render nothing. Or it would sneak in a hardcoded <code>#ffffff</code>{" "}
                    that looked fine until someone toggled dark mode. Most of v3 exists to stop
                    that.
                </Text>
            </Flex>

            {/* Numbers strip */}
            <Grid
                columns={{ base: 2, sm: 4 }}
                gap={3}
                my={2}
            >
                {highlights.map((item) => (
                    <Flex
                        bg="bg.surface"
                        border="default"
                        col
                        gap={1}
                        key={item.label}
                        p={4}
                        rounded="xl"
                    >
                        <Text
                            color="fg.max"
                            fontSize={{ base: "2xl", md: "3xl" }}
                            fontWeight="bold"
                            letterSpacing="tight"
                            lineHeight="1.1"
                        >
                            {item.value}
                        </Text>
                        <Text
                            color="fg.medium"
                            size="sm"
                        >
                            {item.label}
                        </Text>
                    </Flex>
                ))}
            </Grid>

            {/* Why this exists */}
            <SectionHeading
                id="why-v3"
                title="Why this exists"
            />

            <Flex
                col
                gap={4}
            >
                <Text
                    color="fg"
                    fontSize={{ base: "md", md: "lg" }}
                    lineHeight="1.75"
                >
                    On React projects you usually end up picking between two headaches. Runtime
                    CSS-in-JS slows down SSR and fights Server Components. String-based utility
                    classes skip runtime overhead, sure, but there's no real type check on what you
                    put inside quotes.
                </Text>
                <Text
                    color="fg.medium"
                    fontSize={{ base: "md", md: "lg" }}
                    lineHeight="1.75"
                >
                    Dreamy UI sits in the middle. Styles are JSX props compiled by Panda CSS v2,
                    interactive state lives in UI SDK, and animations run through Motion. Nothing
                    exotic. Just a tighter loop between you, the compiler, and whatever agent is
                    writing half your boilerplate.
                </Text>
            </Flex>

            {/* Typed CSS */}
            <SectionHeading
                id="typesafe-css"
                title="Typed CSS catches mistakes before the browser does"
            />

            <Text
                color="fg"
                fontSize={{ base: "md", md: "lg" }}
                lineHeight="1.75"
            >
                Type <code>bg-surafce</code> inside a class string and your build stays green. It
                just doesn't apply. That's fine when you're staring at one component, less fun when
                an agent edits six files in a row. With Panda CSS JSX props, your tokens become
                TypeScript unions. Mistype a color or spacing key and <code>tsc</code> yells right
                away.
            </Text>

            <Grid
                columns={{ base: 1, md: 2 }}
                gap={4}
            >
                <Flex
                    bg="bg.surface"
                    borderColor="error/30"
                    borderStyle="solid"
                    borderWidth="1px"
                    col
                    gap={3}
                    p={5}
                    rounded="xl"
                >
                    <HStack gap={2}>
                        <Flex
                            bg="error/12"
                            boxSize={6}
                            center
                            rounded="full"
                        >
                            <Icon
                                render={<LuX />}
                                boxSize="3.5"
                                color="error"
                            />
                        </Flex>
                        <Text
                            color="fg.max"
                            fontWeight="semibold"
                            size="sm"
                        >
                            Plain class strings
                        </Text>
                    </HStack>
                    <Box
                        bg="bg.subtle"
                        border="muted"
                        fontFamily="mono"
                        fontSize="sm"
                        lineHeight="1.75"
                        overflowX="auto"
                        p={3.5}
                        rounded="lg"
                    >
                        <Text color="fg.medium">{'<div className="'}</Text>
                        <Text color="error">{"  bg-surafce text-[#666]"}</Text>
                        <Text color="error">{"  rounded-xl-lg p-18px"}</Text>
                        <Text color="fg.medium">{'"/>'}</Text>
                    </Box>
                    <Text
                        color="fg.medium"
                        lineHeight="relaxed"
                        size="sm"
                    >
                        Builds without complaining. Hardcoded gray breaks dark mode the moment
                        someone switches themes.
                    </Text>
                </Flex>

                <Flex
                    bg="bg.surface"
                    borderColor="success/35"
                    borderStyle="solid"
                    borderWidth="1px"
                    col
                    gap={3}
                    p={5}
                    rounded="xl"
                >
                    <HStack gap={2}>
                        <Flex
                            bg="success/12"
                            boxSize={6}
                            center
                            rounded="full"
                        >
                            <Icon
                                render={<LuCheck />}
                                boxSize="3.5"
                                color="success"
                            />
                        </Flex>
                        <Text
                            color="fg.max"
                            fontWeight="semibold"
                            size="sm"
                        >
                            Typed JSX props
                        </Text>
                    </HStack>
                    <Box
                        bg="bg.subtle"
                        border="muted"
                        fontFamily="mono"
                        fontSize="sm"
                        lineHeight="1.75"
                        overflowX="auto"
                        p={3.5}
                        rounded="lg"
                    >
                        <Text color="fg.medium">{"<Box"}</Text>
                        <Text color="success">{'  bg="bg.surface"'}</Text>
                        <Text color="success">{'  color="fg.medium"'}</Text>
                        <Text color="success">{'  rounded="xl" p={5}'}</Text>
                        <Text color="fg.medium">{"/>"}</Text>
                    </Box>
                    <Text
                        color="fg.medium"
                        lineHeight="relaxed"
                        size="sm"
                    >
                        Bad token names fail typecheck immediately. Dark mode comes along for free.
                    </Text>
                </Flex>
            </Grid>

            <BlogCodeBlock snippet={codes.typesafe} />

            {/* Components */}
            <SectionHeading
                id="modular-components"
                title={`${TOTAL_COMPONENTS} components you own`}
            />

            <Text
                color="fg"
                fontSize={{ base: "md", md: "lg" }}
                lineHeight="1.75"
            >
                Running <code>bunx @dreamy-ui/cli add</code> copies the TSX files and Panda recipes
                straight into your project under <code>@/ui</code>. The bigger widgets reuse the
                small ones underneath. For example, <code>Autocomplete</code> uses{" "}
                <code>Input</code> and <code>Popover</code> instead of reimplementing floating
                positioning from scratch, so editing one recipe propagates cleanly.
            </Text>

            <InteractiveV3Demo />

            <Grid
                columns={{ base: 1, sm: 2 }}
                gap={3}
            >
                {componentGroups.map((group) => (
                    <Flex
                        bg="bg.surface"
                        border="default"
                        col
                        gap={1.5}
                        key={group.title}
                        p={5}
                        rounded="xl"
                    >
                        <HStack gap={2}>
                            <Icon
                                render={<LuBlocks />}
                                boxSize="4"
                                color="primary"
                            />
                            <Text
                                color="fg.max"
                                fontWeight="semibold"
                                size="sm"
                            >
                                {group.title}
                            </Text>
                        </HStack>
                        <Text
                            color="fg.medium"
                            lineHeight="relaxed"
                            size="sm"
                        >
                            {group.items}
                        </Text>
                    </Flex>
                ))}
            </Grid>

            <Text
                color="fg.medium"
                fontSize={{ base: "sm", md: "md" }}
                lineHeight="1.7"
            >
                The trade-off with copying code in: you also own updates. If I fix a bug in{" "}
                <code>Select</code>, you won't get it just by running <code>bun update</code>. You
                re-add the component or diff the file. Still beats overriding a locked library with{" "}
                <code>!important</code>.
            </Text>

            <Box>
                <Button
                    render={
                        <Link
                            prefetch="intent"
                            to="/docs/components"
                        />
                    }
                    rightIcon={<Icon render={<LuArrowRight />} />}
                    size="sm"
                    variant="outline"
                >
                    Browse all {TOTAL_COMPONENTS} components
                </Button>
            </Box>

            {/* Design system */}
            <SectionHeading
                id="compact-design-system"
                title="A smaller token set"
            />

            <Text
                color="fg"
                fontSize={{ base: "md", md: "lg" }}
                lineHeight="1.75"
            >
                You shouldn't need to remember whether cards are <code>zinc-900</code> or{" "}
                <code>neutral-950</code> on a Tuesday afternoon. <code>createDreamyPresets()</code>{" "}
                generates a short list of semantic tokens in OKLCH from your brand color and
                background pair. Change the preset once and the surfaces follow.
            </Text>

            <Grid
                columns={{ base: 2, sm: 4 }}
                gap={3}
            >
                {tokenSwatches.map((item) => (
                    <Flex
                        bg="bg.surface"
                        border="default"
                        col
                        gap={2.5}
                        key={item.token}
                        p={3}
                        rounded="xl"
                    >
                        <Box
                            bg={item.swatchBg}
                            border="muted"
                            h={12}
                            rounded="lg"
                            w="full"
                        />
                        <Flex
                            col
                            gap={0.5}
                        >
                            <Text
                                color="fg.max"
                                fontFamily="mono"
                                fontWeight="semibold"
                                size="xs"
                            >
                                {item.token}
                            </Text>
                            <Text
                                color="fg.medium"
                                size="sm"
                            >
                                {item.role}
                            </Text>
                        </Flex>
                    </Flex>
                ))}
            </Grid>

            <BlogCodeBlock snippet={codes.preset} />

            <Flex
                align={{ base: "flex-start", sm: "center" }}
                bg="bg.subtle"
                border="muted"
                direction={{ base: "column", sm: "row" }}
                gap={4}
                justify="space-between"
                p={5}
                rounded="xl"
            >
                <HStack gap={3}>
                    <Flex
                        bg="primary/12"
                        boxSize="10"
                        center
                        flexShrink={0}
                        rounded="lg"
                    >
                        <Icon
                            render={<LuPalette />}
                            boxSize="5"
                            color="primary"
                        />
                    </Flex>
                    <Flex
                        col
                        gap={0.5}
                    >
                        <Text
                            color="fg.max"
                            fontWeight="semibold"
                            size="sm"
                        >
                            Theme Builder
                        </Text>
                        <Text
                            color="fg.medium"
                            lineHeight="relaxed"
                            size="sm"
                        >
                            Tweak colors, fonts, and border radius visually, then copy out the{" "}
                            <code>panda.config.ts</code>.
                        </Text>
                    </Flex>
                </HStack>

                <Button
                    render={
                        <Link
                            prefetch="intent"
                            to="/theme-builder"
                        />
                    }
                    flexShrink={0}
                    rightIcon={<Icon render={<LuArrowRight />} />}
                    size="sm"
                    variant="primary"
                >
                    Open Theme Builder
                </Button>
            </Flex>

            {/* AI tooling */}
            <SectionHeading
                id="ai-native-tooling"
                title="MCP, skills, and llms.txt"
            />

            <Text
                color="fg"
                fontSize={{ base: "md", md: "lg" }}
                lineHeight="1.75"
            >
                Models memorize old versions of libraries. They guess props from v1 or mix in Radix
                syntax that isn't here. That's why <code>@dreamy-ui/mcp</code> checks your actual
                local <code>components/ui</code> files first and only falls back to the remote docs
                when a component isn't installed yet.
            </Text>

            <Text
                color="fg.medium"
                fontSize={{ base: "md", md: "lg" }}
                lineHeight="1.75"
            >
                It won't make an LLM magically have good taste in layout, obviously. What it does
                fix is the boring part: prop names, compound sub-components, and which tokens exist
                in your theme.
            </Text>

            <BlogCodeBlock snippet={codes.mcp} />

            <Flex
                col
                gap={3}
            >
                <HStack gap={2}>
                    <Icon
                        render={<LuCpu />}
                        boxSize="4"
                        color="primary"
                    />
                    <Text
                        color="fg.max"
                        fontWeight="semibold"
                        size="md"
                    >
                        MCP tools (6)
                    </Text>
                </HStack>
                <Grid
                    columns={{ base: 1, sm: 2 }}
                    gap={3}
                >
                    {mcpTools.map((tool) => (
                        <Flex
                            bg="bg.surface"
                            border="default"
                            col
                            gap={1}
                            key={tool.name}
                            p={4}
                            rounded="xl"
                        >
                            <Text
                                color="primary"
                                fontFamily="mono"
                                fontWeight="semibold"
                                size="sm"
                            >
                                {tool.name}
                            </Text>
                            <Text
                                color="fg.medium"
                                lineHeight="relaxed"
                                size="sm"
                            >
                                {tool.desc}
                            </Text>
                        </Flex>
                    ))}
                </Grid>
            </Flex>

            <Flex
                col
                gap={3}
            >
                <HStack gap={2}>
                    <Icon
                        render={<LuBot />}
                        boxSize="4"
                        color="primary"
                    />
                    <Text
                        color="fg.max"
                        fontWeight="semibold"
                        size="md"
                    >
                        Agent skills (4)
                    </Text>
                </HStack>
                <Grid
                    columns={{ base: 1, sm: 2 }}
                    gap={3}
                >
                    {skills.map((skill) => (
                        <Flex
                            bg="bg.surface"
                            border="default"
                            col
                            gap={1}
                            key={skill.name}
                            p={4}
                            rounded="xl"
                        >
                            <Text
                                color="fg.max"
                                fontFamily="mono"
                                fontWeight="semibold"
                                size="sm"
                            >
                                {skill.name}
                            </Text>
                            <Text
                                color="fg.medium"
                                lineHeight="relaxed"
                                size="sm"
                            >
                                {skill.desc}
                            </Text>
                        </Flex>
                    ))}
                </Grid>
            </Flex>

            <BlogCodeBlock snippet={codes.mcpJson} />

            {/* Performance & honest catches */}
            <SectionHeading
                id="trade-offs"
                title="Performance and honest catches"
            />

            <Text
                color="fg"
                fontSize={{ base: "md", md: "lg" }}
                lineHeight="1.75"
            >
                No library is free. Panda adds a codegen step (<code>panda codegen</code>). Dreamy UI
                only targets React 19, so no Vue or Svelte. And interactive overlays still
                pull UI SDK and Motion JS on the client. Here's how the pieces fit together anyway:
            </Text>

            <Grid
                columns={{ base: 1, sm: 2 }}
                gap={4}
            >
                {architecturePillars.map((pillar) => (
                    <Flex
                        bg="bg.surface"
                        border="default"
                        col
                        gap={3}
                        key={pillar.title}
                        p={5}
                        rounded="xl"
                    >
                        <Flex
                            bg="primary/10"
                            boxSize="9"
                            center
                            rounded="lg"
                        >
                            <Icon
                                render={<pillar.icon />}
                                boxSize="4.5"
                                color="primary"
                            />
                        </Flex>
                        <Flex
                            col
                            gap={1}
                        >
                            <Text
                                color="fg.max"
                                fontWeight="semibold"
                                size="md"
                            >
                                {pillar.title}
                            </Text>
                            <Text
                                color="fg.medium"
                                lineHeight="relaxed"
                                size="sm"
                            >
                                {pillar.desc}
                            </Text>
                        </Flex>
                    </Flex>
                ))}
            </Grid>

            {/* Guides */}
            <SectionHeading
                id="guides"
                title="Stack guides"
            />

            <Text
                color="fg"
                fontSize={{ base: "md", md: "lg" }}
                lineHeight="1.75"
            >
                Setup steps differ a lot between frameworks, especially SSR color mode cookies.
                There are separate guides for each one, plus docs on tokens, forms, and the CLI.
            </Text>

            <Grid
                columns={{ base: 1, sm: 2 }}
                gap={3}
            >
                {guideLinks.map((guide) => (
                    <Link
                        _hover={{
                            textDecoration: "none",
                            "& > div": {
                                borderColor: "primary/45",
                                bg: "bg.muted/60"
                            }
                        }}
                        key={guide.to}
                        prefetch="intent"
                        to={guide.to}
                        unstyled
                    >
                        <Flex
                            align="center"
                            bg="bg.surface"
                            border="default"
                            gap={3}
                            h="full"
                            justify="space-between"
                            p={4}
                            rounded="xl"
                            transition="background-color 0.18s, border-color 0.18s"
                        >
                            <HStack gap={3}>
                                <Icon
                                    render={<LuBookOpen />}
                                    boxSize="4"
                                    color="primary"
                                    flexShrink={0}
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
                                        {guide.title}
                                    </Text>
                                    <Text
                                        color="fg.medium"
                                        size="sm"
                                    >
                                        {guide.desc}
                                    </Text>
                                </Flex>
                            </HStack>
                            <Icon
                                render={<LuArrowRight />}
                                boxSize="4"
                                color="fg.medium"
                                flexShrink={0}
                            />
                        </Flex>
                    </Link>
                ))}
            </Grid>

            {/* Get started */}
            <SectionHeading
                id="get-started"
                title="Install it"
            />

            <Text
                color="fg"
                fontSize={{ base: "md", md: "lg" }}
                lineHeight="1.75"
            >
                Three commands to initialize the preset, add components, and point your editor at
                the MCP server.
            </Text>

            <BlogCodeBlock snippet={codes.quickstart} />

            <Card.Root
                size="lg"
                w="full"
            >
                <Card.Body gap={5}>
                    <Flex
                        align={{ base: "flex-start", sm: "center" }}
                        direction={{ base: "column", sm: "row" }}
                        gap={4}
                        justify="space-between"
                        w="full"
                    >
                        <VStack
                            align="flex-start"
                            gap={1.5}
                        >
                            <HStack gap={2}>
                                <Icon
                                    render={<LuTerminal />}
                                    boxSize="4"
                                    color="primary"
                                />
                                <Heading
                                    color="fg.max"
                                    size="xl"
                                >
                                    Try it and tell me what breaks
                                </Heading>
                            </HStack>
                            <Text
                                color="fg.medium"
                                maxW="lg"
                                size="sm"
                            >
                                Docs have the full setup. If you hit a rough edge, drop it in
                                Discord.
                            </Text>
                        </VStack>

                        <HStack
                            flexWrap="wrap"
                            gap={2.5}
                        >
                            <Button
                                render={
                                    <ReactRouterLink
                                        prefetch="intent"
                                        to="/docs/guide/installation"
                                    />
                                }
                                rightIcon={<Icon render={<LuArrowRight />} />}
                                variant="primary"
                            >
                                Docs
                            </Button>
                            <Button
                                render={
                                    <Link
                                        isExternal
                                        to="/discord"
                                    />
                                }
                                variant="outline"
                            >
                                Discord
                            </Button>
                        </HStack>
                    </Flex>
                </Card.Body>
            </Card.Root>
        </Flex>
    );
}
