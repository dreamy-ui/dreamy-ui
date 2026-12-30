import { Badge, Box, Button, Collapse, Flex, Icon, MotionBox } from "@/ui";
import {
    TRANSITION_EASINGS,
    useDefaultTransition,
    useReducedMotion,
    useSafeLayoutEffect
} from "@dreamy-ui/react";
import { AnimatePresence, LayoutGroup } from "motion/react";
import { memo, useMemo, useRef, useState } from "react";
import { BiChevronRight } from "react-icons/bi";
import { useLocation } from "react-router";
import { dreamy } from "styled-system/jsx";
import type { ISection } from "~/src/.server/docs";
import { formatDocsLabel } from "~/src/functions/string";
import { useSections } from "~/src/hooks/useSections";
import { ReactRouterLink } from "~/src/ui/global/Link";
import { getComponentStatusBadge } from "~/src/ui/pages/components/catalog";

const SidebarLink = dreamy(ReactRouterLink);

const OVERVIEW_FILE: ISection["sections"][number] = {
    name: "Overview",
    slug: "/docs/components",
    index: -1
};

export default function SectionsNav() {
    const { sections } = useSections();
    const { pathname } = useLocation();

    const ref = useRef<HTMLDivElement>(null);
    useSafeLayoutEffect(() => {
        const currentDoc = document.getElementById("current-doc");
        if (!currentDoc) return;

        const top = currentDoc.offsetTop;
        ref.current?.scrollTo({
            top: top - 80,
            behavior: (window as any)?.hydrated ? "instant" : "smooth"
        });
    }, []);

    return (
        <Flex
            _hover={{
                overflowY: "auto"
            }}
            as="aside"
            col
            display={{
                base: "none",
                md: "flex"
            }}
            flexShrink={0}
            gap={0}
            h={"fit-content"}
            maxH={"87.5vh"}
            minW={200}
            overflow={"auto"}
            overflowY={"hidden"}
            pos={"sticky"}
            pr={3}
            ref={ref}
            scrollbarColor={{
                base: "rgba(0, 0, 0, 0.1) transparent",
                _dark: "rgba(255, 255, 255, 0.1) transparent"
            }}
            scrollbarGutter={"stable"}
            scrollbarWidth="thin"
            top={20}
            w={{
                base: "100%",
                md: "225px"
            }}
        >
            <LayoutGroup id="desktop-sections-nav">
                {sections.map((section) => {
                    const isCurrentSection = pathname.startsWith("/docs/" + section.slugified);
                    return (
                        <Section
                            activePath={isCurrentSection ? pathname : null}
                            isCurrent={isCurrentSection}
                            key={"section-" + section.title}
                            section={section}
                        />
                    );
                })}
            </LayoutGroup>
        </Flex>
    );
}

interface SectionProps {
    section: ISection;
    isCurrent: boolean;
    activePath: string | null;
}

export const Section = memo(function Section({ section, isCurrent, activePath }: SectionProps) {
    const [isOpen, setIsOpen] = useState(true);

    return (
        <Flex
            col
            key={section.title}
        >
            <Button
                justifyContent={"flex-start"}
                mb={2}
                onClick={() => setIsOpen((prev) => !prev)}
                size={"sm"}
                variant="ghost"
            >
                <Flex
                    justifyContent={"space-between"}
                    w={"100%"}
                >
                    {formatDocsLabel(section.title)}
                    <Icon
                        render={<BiChevronRight />}
                        boxSize={"5"}
                        rotate={isOpen ? "90deg" : "0deg"}
                        transition={"rotate 0.2s ease-in-out"}
                    />
                </Flex>
            </Button>

            <AnimatePresence initial={false}>
                <Collapse
                    animateOpacity={false}
                    open={isOpen}
                >
                    <Flex
                        mb={2}
                        ml={2}
                        row
                    >
                        <Flex
                            flex={1}
                            relative
                            translate={"auto"}
                        >
                            <Flex
                                bg={"alpha.300"}
                                w={"1px"}
                            />
                            <Flex
                                bg={"alpha.300"}
                                opacity={isCurrent ? 1 : 0}
                                transition={"all 0.3s {easings.easeInOut}"}
                                w={"1px"}
                            />
                        </Flex>

                        <Flex
                            col
                            full
                        >
                            {section.slugified === "components" && (
                                <SectionButton
                                    file={OVERVIEW_FILE}
                                    isCurrent={activePath === OVERVIEW_FILE.slug}
                                />
                            )}
                            {section.sections.map((file) => (
                                <SectionButton
                                    file={file}
                                    isCurrent={activePath === file.slug}
                                    key={"doc-" + file.name}
                                />
                            ))}
                        </Flex>
                    </Flex>
                </Collapse>
            </AnimatePresence>
        </Flex>
    );
});

function SectionActiveIndicator() {
    const reduceMotion = useReducedMotion();
    const transition = useDefaultTransition();

    const indicatorTransition = useMemo(
        () =>
            reduceMotion
                ? { duration: 0 }
                : {
                      ...transition,
                      layout:
                          transition && "type" in transition && transition.type === "spring"
                              ? transition
                              : {
                                    duration:
                                        ((transition as { duration?: number } | undefined)
                                            ?.duration ?? 0.2) * 1.5,
                                    ease: TRANSITION_EASINGS.easeInOut
                                }
                  },
        [reduceMotion, transition]
    );

    return (
        <MotionBox
            aria-hidden="true"
            bg="primary"
            h="100%"
            initial={false}
            layout={!reduceMotion}
            layoutId="sections-nav-indicator"
            left="-2px"
            pointerEvents="none"
            pos="absolute"
            top={0}
            transition={indicatorTransition}
            w="2px"
        />
    );
}

const SectionButton = memo(function SectionButton({
    file,
    isCurrent
}: {
    file: ISection["sections"][number];
    isCurrent: boolean;
}) {
    const statusBadge =
        file.slug === "/docs/components" ? undefined : getComponentStatusBadge(file.name);

    return (
        <Box
            id={isCurrent ? "current-doc" : undefined}
            pos="relative"
            w="full"
        >
            {isCurrent && <SectionActiveIndicator />}
            <SidebarLink
                _hover={{
                    bg: isCurrent ? "currentColor/10" : "currentColor/08"
                }}
                alignItems={"center"}
                bg={isCurrent ? "currentColor/06" : "transparent"}
                borderLeftRadius={"none"}
                borderRightRadius={"l2"}
                color={isCurrent ? "primary" : "fg"}
                cursor={"pointer"}
                display={"inline-flex"}
                fontSize={"sm"}
                gap={1.5}
                h={8}
                justifyContent={"space-between"}
                prefetch="intent"
                px={3}
                to={file.slug}
                transitionDuration={"normal"}
                transitionProperty={"background-color, color"}
                transitionTimingFunction={"easeInOut"}
                truncate
                w={"full"}
            >
                {formatDocsLabel(file.name)}
                {statusBadge && (
                    <Badge
                        css={{
                            "--badge-color": isCurrent ? "{colors.bg.light}" : undefined
                        }}
                        scheme={isCurrent ? "none" : "primary"}
                    >
                        {statusBadge}
                    </Badge>
                )}
            </SidebarLink>
        </Box>
    );
});
