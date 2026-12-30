import { Box, Button, Flex, Icon, MotionFlex } from "@/ui";
import { TRANSITION_EASINGS, useReducedMotion, useSafeLayoutEffect } from "@dreamy-ui/react";
import { LayoutGroup } from "motion/react";
import { memo, type ReactNode, useEffect, useRef, useState } from "react";
import { BiChevronDown } from "react-icons/bi";
import { useLocation } from "react-router";
import { useMobileHeaderHidden } from "~/src/hooks/useMobileHeaderHidden";
import { useSections } from "~/src/hooks/useSections";
import { OnThisPageHeadings } from "~/src/ui/docs/OnThisPage";
import { Section } from "~/src/ui/docs/SectionsNav";

type OpenPanel = "docs" | "toc" | null;

export default function MobileDocsNav() {
    const isHeaderHidden = useMobileHeaderHidden();
    const [openPanel, setOpenPanel] = useState<OpenPanel>(null);
    const [panelMaxHeight, setPanelMaxHeight] = useState("calc(100dvh - 10rem)");
    const rootRef = useRef<HTMLDivElement>(null);
    const location = useLocation();
    const reduceMotion = useReducedMotion();

    useSafeLayoutEffect(() => {
        setOpenPanel(null);
    }, [location.pathname]);

    useSafeLayoutEffect(() => {
        if (!location.hash) return;

        const timer = window.setTimeout(() => {
            setOpenPanel((current) => (current === "toc" ? null : current));
        }, 700);

        return () => window.clearTimeout(timer);
    }, [location.hash]);

    useEffect(() => {
        if (!openPanel) return;

        const updateMaxHeight = () => {
            const bottom = rootRef.current?.getBoundingClientRect().bottom;
            if (bottom == null) return;
            const viewportHeight = window.visualViewport?.height ?? window.innerHeight;
            setPanelMaxHeight(`${Math.max(160, Math.floor(viewportHeight - Math.max(0, bottom)))}px`);
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setOpenPanel(null);
            }
        };

        updateMaxHeight();
        window.addEventListener("scroll", updateMaxHeight, { passive: true });
        window.addEventListener("resize", updateMaxHeight, { passive: true });
        window.addEventListener("keydown", handleKeyDown);
        window.visualViewport?.addEventListener("resize", updateMaxHeight);

        return () => {
            window.removeEventListener("scroll", updateMaxHeight);
            window.removeEventListener("resize", updateMaxHeight);
            window.removeEventListener("keydown", handleKeyDown);
            window.visualViewport?.removeEventListener("resize", updateMaxHeight);
        };
    }, [openPanel, isHeaderHidden]);

    function togglePanel(panel: Exclude<OpenPanel, null>) {
        setOpenPanel((prev) => (prev === panel ? null : panel));
    }

    return (
        <Flex
            _motionReduce={{
                transition: "none"
            }}
            col
            md={{
                display: "none"
            }}
            mx={-4}
            pos="sticky"
            ref={rootRef}
            top="64px"
            transform={isHeaderHidden ? "translate3d(0, -64px, 0)" : "translate3d(0, 0, 0)"}
            transition="transform 0.38s cubic-bezier(0.22, 1, 0.36, 1)"
            w="calc(100% + 2rem)"
            willChange="transform"
            zIndex={10}
        >
            <Flex
                backdropBlur="sm"
                backdropFilter="auto"
                backgroundColor="color-mix(in srgb, {colors.bg} 70%, {colors.alpha.100} 10%)"
                col
                w="full"
            >
                <NavToggleButton
                    aria-controls="mobile-docs-nav-panel"
                    isOpen={openPanel === "docs"}
                    label="Docs"
                    onClick={() => togglePanel("docs")}
                />
                <NavToggleButton
                    aria-controls="mobile-toc-nav-panel"
                    isOpen={openPanel === "toc"}
                    label="On this page"
                    onClick={() => togglePanel("toc")}
                />
            </Flex>

            <NavPanel
                id="mobile-docs-nav-panel"
                isOpen={openPanel === "docs"}
                maxHeight={panelMaxHeight}
                reduceMotion={reduceMotion}
            >
                {openPanel === "docs" ? <DocsPanelContent /> : null}
            </NavPanel>

            <NavPanel
                id="mobile-toc-nav-panel"
                isOpen={openPanel === "toc"}
                maxHeight={panelMaxHeight}
                reduceMotion={reduceMotion}
            >
                {openPanel === "toc" ? (
                    <OnThisPageHeadings
                        gap={1}
                        p={4}
                    />
                ) : null}
            </NavPanel>
        </Flex>
    );
}

interface NavPanelProps {
    id: string;
    isOpen: boolean;
    maxHeight: string;
    reduceMotion: boolean;
    children: ReactNode;
}

function NavPanel({ id, isOpen, maxHeight, reduceMotion, children }: NavPanelProps) {
    return (
        <MotionFlex
            animate={
                isOpen
                    ? {
                          height: "auto",
                          opacity: 1,
                          visibility: "visible",
                          transition: {
                              duration: reduceMotion ? 0 : 0.2,
                              ease: TRANSITION_EASINGS.easeInOut
                          }
                      }
                    : {
                          height: 0,
                          opacity: 0,
                          transition: {
                              duration: reduceMotion ? 0 : 0.15,
                              ease: TRANSITION_EASINGS.easeInOut
                          },
                          transitionEnd: {
                              visibility: "hidden"
                          }
                      }
            }
            aria-hidden={!isOpen}
            backdropBlur="md"
            backdropFilter="auto"
            backgroundColor="color-mix(in srgb, {colors.bg} 96%, {colors.alpha.100} 2%)"
            borderBottomWidth="1px"
            borderColor="border"
            col
            id={id}
            inert={!isOpen ? true : undefined}
            initial={false}
            left={0}
            overflowY="auto"
            overscrollBehavior="contain"
            pointerEvents={isOpen ? "auto" : "none"}
            pos="absolute"
            right={0}
            style={{
                maxHeight,
                visibility: isOpen ? undefined : "hidden"
            }}
            top="100%"
            zIndex={isOpen ? 2 : 1}
        >
            {children}
        </MotionFlex>
    );
}

interface NavToggleButtonProps {
    label: string;
    isOpen: boolean;
    onClick: () => void;
    "aria-controls": string;
}

function NavToggleButton({
    label,
    isOpen,
    onClick,
    "aria-controls": ariaControls
}: NavToggleButtonProps) {
    return (
        <Flex
            borderBottomWidth="1px"
            borderColor="border"
            col
        >
            <Button
                _hover={{
                    bg: "transparent"
                }}
                aria-controls={ariaControls}
                aria-expanded={isOpen}
                justifyContent="flex-start"
                leftIcon={
                    <Icon
                        render={<BiChevronDown />}
                        boxSize="5"
                        rotate={isOpen ? "180deg" : "0deg"}
                        transformOrigin="center"
                        transition="rotate 0.2s"
                        transitionTimingFunction="ease-in-out"
                    />
                }
                onClick={onClick}
                rounded="none"
                variant="ghost"
            >
                {label}
            </Button>
        </Flex>
    );
}

const DocsPanelContent = memo(function DocsPanelContent() {
    const { sections } = useSections();
    const { pathname } = useLocation();

    return (
        <Box p={4}>
            <LayoutGroup id="mobile-sections-nav">
                {sections.map((section) => {
                    const isCurrentSection = pathname.startsWith("/docs/" + section.slugified);
                    return (
                        <Section
                            activePath={isCurrentSection ? pathname : null}
                            isCurrent={isCurrentSection}
                            key={section.title}
                            section={section}
                        />
                    );
                })}
            </LayoutGroup>
        </Box>
    );
});
