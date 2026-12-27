"use client";

import {
    Badge,
    Box,
    Button,
    EmptyState,
    Flex,
    Grid,
    HStack,
    Heading,
    Icon,
    Input,
    Text,
    VStack
} from "@/ui";
import { usePostHog } from "@posthog/react";
import { useMemo, useState } from "react";
import { LuArrowUpRight, LuSearch, LuX } from "react-icons/lu";
import { Link } from "~/src/ui/global/Link";
import {
    COMPONENT_GROUPS,
    COMPONENT_ITEMS,
    type ComponentGroupId,
    type ComponentItem,
    TOTAL_COMPONENTS
} from "./catalog";
import { ComponentPreview } from "./previews";

export default function ComponentsIndexPage() {
    const [query, setQuery] = useState("");
    const [activeGroup, setActiveGroup] = useState<ComponentGroupId | "all">("all");
    const posthog = usePostHog();

    const normalizedQuery = query.trim().toLowerCase();

    const filteredGroups = useMemo(() => {
        return COMPONENT_GROUPS.filter(
            (group) => activeGroup === "all" || group.id === activeGroup
        )
            .map((group) => {
                const items = COMPONENT_ITEMS.filter((item) => {
                    if (item.group !== group.id) return false;
                    if (!normalizedQuery) return true;
                    return (
                        item.title.toLowerCase().includes(normalizedQuery) ||
                        item.description.toLowerCase().includes(normalizedQuery) ||
                        item.slug.toLowerCase().includes(normalizedQuery) ||
                        group.label.toLowerCase().includes(normalizedQuery)
                    );
                });
                return { ...group, items };
            })
            .filter((group) => group.items.length > 0);
    }, [activeGroup, normalizedQuery]);

    const visibleCount = useMemo(
        () => filteredGroups.reduce((sum, group) => sum + group.items.length, 0),
        [filteredGroups]
    );

    const groupCounts = useMemo(() => {
        const counts = new Map<ComponentGroupId, number>();
        for (const item of COMPONENT_ITEMS) {
            counts.set(item.group, (counts.get(item.group) ?? 0) + 1);
        }
        return counts;
    }, []);

    function handleReset() {
        setQuery("");
        setActiveGroup("all");
    }

    return (
        <Flex
            render={<main />}
            col
            flex={1}
            gap={10}
            minW={0}
            pb={24}
            pt={{
                base: 28,
                md: 0
            }}
            w={"full"}
        >
            {/* Header */}
            <Flex
                borderBottomWidth={"1px"}
                borderColor={"border.muted"}
                col
                gap={5}
                pb={7}
                w={"full"}
            >
                <Flex
                    col
                    gap={3}
                >
                    <HStack
                        align={"center"}
                        gap={3}
                        wrap={"wrap"}
                    >
                        <Heading
                            render={<h1 />}
                            letterSpacing={"tight"}
                            size={"3xl"}
                        >
                            Components
                        </Heading>
                        <Badge
                            scheme={"primary"}
                            variant={"pill"}
                        >
                            {TOTAL_COMPONENTS} components
                        </Badge>
                    </HStack>

                    <Text
                        color={"fg.medium"}
                        lineHeight={"relaxed"}
                        maxW={"2xl"}
                        size={"md"}
                    >
                        Accessible, motion-ready React primitives styled with Panda CSS semantic
                        tokens. Browse every component by group or filter to jump straight to its
                        docs.
                    </Text>
                </Flex>

                <Flex
                    align={{ base: "stretch", sm: "center" }}
                    flexDir={{ base: "column", sm: "row" }}
                    gap={3}
                    justify={"space-between"}
                    w={"full"}
                >
                    <Input.Group
                        maxW={{ base: "full", sm: "sm" }}
                        size={"sm"}
                        w={"full"}
                    >
                        <Input.Prefix>
                            <Icon
                                render={<LuSearch />}
                                boxSize={"4"}
                                color={"fg.medium"}
                            />
                        </Input.Prefix>
                        <Input
                            aria-label="Filter components"
                            onValueChange={(value) => setQuery(value)}
                            placeholder="Filter components..."
                            value={query}
                        />
                        {query && (
                            <Input.Clear aria-label="Clear filter">
                                <Icon
                                    render={<LuX />}
                                    boxSize={"3.5"}
                                />
                            </Input.Clear>
                        )}
                    </Input.Group>

                    {(normalizedQuery || activeGroup !== "all") && (
                        <HStack gap={2}>
                            <Text
                                color={"fg.medium"}
                                size={"xs"}
                            >
                                Showing {visibleCount} of {TOTAL_COMPONENTS}
                            </Text>
                            <Button
                                onClick={handleReset}
                                size={"xs"}
                                variant={"ghost"}
                            >
                                Reset
                            </Button>
                        </HStack>
                    )}
                </Flex>

                {/* Category filter chips */}
                <HStack
                    gap={1.5}
                    wrap={"wrap"}
                >
                    <FilterChip
                        count={TOTAL_COMPONENTS}
                        isActive={activeGroup === "all"}
                        label="All"
                        onClick={() => {
                            posthog?.capture("component_group_filtered", { group: "all" });
                            setActiveGroup("all");
                        }}
                    />
                    {COMPONENT_GROUPS.map((group) => (
                        <FilterChip
                            count={groupCounts.get(group.id) ?? 0}
                            isActive={activeGroup === group.id}
                            key={group.id}
                            label={group.label}
                            onClick={() => {
                                const next = activeGroup === group.id ? "all" : group.id;
                                posthog?.capture("component_group_filtered", { group: next });
                                setActiveGroup(next);
                            }}
                        />
                    ))}
                </HStack>
            </Flex>

            {/* Grouped galleries */}
            {filteredGroups.length === 0 ? (
                <EmptyState.Root
                    bg={"bg.subtle"}
                    border={"1px dashed"}
                    borderColor={"border"}
                    py={16}
                    rounded={"xl"}
                    w={"full"}
                >
                    <EmptyState.Indicator>
                        <Icon
                            render={<LuSearch />}
                            boxSize={"6"}
                            color={"fg.medium"}
                        />
                    </EmptyState.Indicator>
                    <EmptyState.Content>
                        <EmptyState.Title>No matching components</EmptyState.Title>
                        <EmptyState.Description>
                            Try a different keyword or reset the group filter to browse all{" "}
                            {TOTAL_COMPONENTS} components.
                        </EmptyState.Description>
                    </EmptyState.Content>
                    <Button
                        mt={2}
                        onClick={handleReset}
                        size={"sm"}
                        variant={"outline"}
                    >
                        Show all components
                    </Button>
                </EmptyState.Root>
            ) : (
                <VStack
                    gap={12}
                    itemsStretch
                    w={"full"}
                >
                    {filteredGroups.map((group) => (
                        <Box
                            render={<section />}
                            id={group.id}
                            key={group.id}
                            scrollMarginTop={24}
                            w={"full"}
                        >
                            <Flex
                                col
                                gap={1.5}
                                mb={5}
                            >
                                <HStack
                                    align={"center"}
                                    gap={2.5}
                                >
                                    <Heading
                                        render={<h2 />}
                                        letterSpacing={"tight"}
                                        size={"xl"}
                                    >
                                        {group.label}
                                    </Heading>
                                    <Badge
                                        scheme={"none"}
                                        variant={"pillOutline"}
                                    >
                                        {group.items.length}
                                    </Badge>
                                </HStack>
                                <Text
                                    color={"fg.medium"}
                                    size={"sm"}
                                >
                                    {group.description}
                                </Text>
                            </Flex>

                            <Grid
                                columnGap={4}
                                columns={{
                                    base: 1,
                                    sm: 2,
                                    lg: 3
                                }}
                                rowGap={4}
                                w={"full"}
                            >
                                {group.items.map((item) => (
                                    <ComponentCard
                                        item={item}
                                        key={item.slug}
                                    />
                                ))}
                            </Grid>
                        </Box>
                    ))}
                </VStack>
            )}
        </Flex>
    );
}

interface FilterChipProps {
    label: string;
    count: number;
    isActive: boolean;
    onClick: () => void;
}

function FilterChip({ label, count, isActive, onClick }: FilterChipProps) {
    return (
        <Button
            aria-pressed={isActive}
            borderColor={isActive ? "transparent" : "border"}
            fontWeight={isActive ? "semibold" : "medium"}
            gap={1.5}
            h={7}
            onClick={onClick}
            px={2.5}
            rounded={"full"}
            size={"xs"}
            variant={isActive ? "primary" : "outline"}
        >
            <span>{label}</span>
            <Text
                render={<span />}
                color={isActive ? "primary.fg" : "fg.disabled"}
                fontFamily={"mono"}
                fontSize={"xs"}
                opacity={isActive ? 0.85 : 1}
            >
                {count}
            </Text>
        </Button>
    );
}

function ComponentCard({ item }: { item: ComponentItem }) {
    const posthog = usePostHog();

    return (
        <Link
            _hover={{
                textDecoration: "none"
            }}
            className="group"
            display={"block"}
            h={"full"}
            onClick={() =>
                posthog?.capture("component_card_clicked", {
                    slug: item.slug,
                    group: item.group
                })
            }
            prefetch="intent"
            textDecoration={"none"}
            to={`/docs/components/${item.slug}`}
            w={"full"}
        >
            <Flex
                _hover={{
                    borderColor: "border.hover",
                    transform: "translateY(-2px)"
                }}
                bg={"bg.surface"}
                border={"1px solid"}
                borderColor={"border"}
                col
                h={"full"}
                overflow={"hidden"}
                rounded={"xl"}
                transition={"border-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease"}
                w={"full"}
            >
                {/* SVG Preview Stage */}
                <Box
                    aspectRatio={"240 / 132"}
                    bg={"bg.subtle"}
                    borderBottomWidth={"1px"}
                    borderColor={"border.muted"}
                    overflow={"hidden"}
                    pos={"relative"}
                    style={{
                        backgroundImage:
                            "radial-gradient(var(--colors-border) 1px, transparent 1px)",
                        backgroundSize: "14px 14px"
                    }}
                    w={"full"}
                >
                    <Box
                        _groupHover={{
                            transform: "scale(1.03)"
                        }}
                        h={"full"}
                        p={2}
                        transition={"transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)"}
                        w={"full"}
                    >
                        <ComponentPreview slug={item.slug} />
                    </Box>
                </Box>

                {/* Card Meta */}
                <Flex
                    col
                    flex={1}
                    gap={1.5}
                    p={4}
                >
                    <HStack
                        align={"center"}
                        contentBetween
                        gap={2}
                        w={"full"}
                    >
                        <HStack
                            align={"center"}
                            gap={2}
                            minW={0}
                        >
                            <Text
                                color={"fg.max"}
                                fontWeight={"semibold"}
                                size={"md"}
                                truncate
                            >
                                {item.title}
                            </Text>
                            {item.badge && (
                                <Badge
                                    flexShrink={0}
                                    scheme={"primary"}
                                    variant={"pill"}
                                >
                                    {item.badge}
                                </Badge>
                            )}
                        </HStack>

                        <Icon
                            _groupHover={{
                                color: "fg",
                                opacity: 1,
                                transform: "translate(1px, -1px)"
                            }}
                            render={<LuArrowUpRight />}
                            boxSize={"4"}
                            color={"fg.disabled"}
                            flexShrink={0}
                            opacity={0}
                            transition={"opacity 0.2s ease, transform 0.2s ease, color 0.2s ease"}
                        />
                    </HStack>

                    <Text
                        color={"fg.medium"}
                        lineClamp={2}
                        lineHeight={"snug"}
                        size={"sm"}
                    >
                        {item.description}
                    </Text>
                </Flex>
            </Flex>
        </Link>
    );
}
