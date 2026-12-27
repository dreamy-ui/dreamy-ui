"use client";

import {
    Box,
    Button,
    Drawer,
    Flex,
    HStack,
    Heading,
    IconButton,
    Modal,
    Tabs,
    Text,
    Tooltip
} from "@/ui";
import { useColorMode, useToast } from "@dreamy-ui/react";
import { usePostHog } from "@posthog/react";
import { useEffect, useState } from "react";
import {
    LuCode,
    LuLayoutTemplate,
    LuMoon,
    LuPalette,
    LuRotateCcw,
    LuShare2,
    LuShuffle,
    LuSlidersHorizontal,
    LuSun,
    LuType
} from "react-icons/lu";
import { useSearchParams } from "react-router";
import {
    decodeThemeFromUrlParam,
    encodeThemeToUrlParam,
    generateHarmoniousRandomTheme
} from "~/src/theme/presets";
import { useThemeCustomizer } from "~/src/ui/global/ThemeCustomizerContext";
import { ColorControls } from "./controls/ColorControls";
import { ColorTuningControls } from "./controls/ColorTuningControls";
import { TemplatesControls } from "./controls/TemplatesControls";
import { TypographyRadiusControls } from "./controls/TypographyRadiusControls";
import { CodeExportPanel } from "./previews/CodeExportPanel";
import { ShowcasePreview } from "./previews/ShowcasePreview";
import { TokensPreview } from "./previews/TokensPreview";

type ControlTab = "templates" | "colors" | "typography" | "tuning";
type PreviewTab = "showcase" | "tokens" | "code";

function ControlRailContent({
    activeTab,
    onTabChange,
    editingMode
}: {
    activeTab: ControlTab;
    onTabChange: (tab: ControlTab) => void;
    editingMode: "light" | "dark";
}) {
    return (
        <Flex
            col
            gap={5}
            w="full"
        >
            <Tabs.Root
                onValueChange={(val) => {
                    if (
                        val === "templates" ||
                        val === "colors" ||
                        val === "typography" ||
                        val === "tuning"
                    ) {
                        onTabChange(val);
                    }
                }}
                size="sm"
                value={activeTab}
                variant="filled"
                w="full"
            >
                <Tabs.List
                    gap={0.5}
                    w="full"
                >
                    <Tabs.Tab
                        flex={1}
                        gap={1}
                        px={1.5}
                        value="templates"
                    >
                        <LuLayoutTemplate size={12} />
                        <Text fontSize="xs">Templates</Text>
                    </Tabs.Tab>
                    <Tabs.Tab
                        flex={1}
                        gap={1}
                        px={1.5}
                        value="colors"
                    >
                        <LuPalette size={12} />
                        <Text fontSize="xs">Colors</Text>
                    </Tabs.Tab>
                    <Tabs.Tab
                        flex={1}
                        gap={1}
                        px={1.5}
                        value="typography"
                    >
                        <LuType size={12} />
                        <Text fontSize="xs">Type</Text>
                    </Tabs.Tab>
                    <Tabs.Tab
                        flex={1}
                        gap={1}
                        px={1.5}
                        value="tuning"
                    >
                        <LuSlidersHorizontal size={12} />
                        <Text fontSize="xs">Tuning</Text>
                    </Tabs.Tab>
                </Tabs.List>
            </Tabs.Root>

            {activeTab === "templates" && <TemplatesControls editingMode={editingMode} />}
            {activeTab === "colors" && <ColorControls editingMode={editingMode} />}
            {activeTab === "typography" && <TypographyRadiusControls />}
            {activeTab === "tuning" && <ColorTuningControls editingMode={editingMode} />}
        </Flex>
    );
}

export default function ThemeBuilderPage() {
    const { theme, isModified, setFullTheme, resetTheme } = useThemeCustomizer();
    const { colorMode, setColorMode } = useColorMode();
    const { toast } = useToast();
    const posthog = usePostHog();
    const [searchParams, setSearchParams] = useSearchParams();

    const [controlTab, setControlTab] = useState<ControlTab>("templates");
    const [previewTab, setPreviewTab] = useState<PreviewTab>("showcase");
    const [exportOpen, setExportOpen] = useState(false);
    const [mobileControlsOpen, setMobileControlsOpen] = useState(false);

    const editingMode: "light" | "dark" = colorMode === "dark" ? "dark" : "light";

    // Hydrate shared `?theme=` query parameter on initial visit
    useEffect(() => {
        const param = searchParams.get("theme");
        if (!param) return;
        const decoded = decodeThemeFromUrlParam(param);
        if (decoded) {
            setFullTheme(decoded);
            toast({
                title: "Shared theme loaded",
                description: "Applied theme configuration from the URL.",
                status: "info"
            });
            const next = new URLSearchParams(searchParams);
            next.delete("theme");
            setSearchParams(next, { replace: true });
        }
    }, [searchParams, setFullTheme, setSearchParams, toast]);

    const handleRandomize = () => {
        posthog?.capture("theme_randomized", { editing_mode: editingMode });
        setFullTheme(generateHarmoniousRandomTheme());
    };

    const handleShare = async () => {
        if (typeof window === "undefined") return;
        const encoded = encodeThemeToUrlParam(theme);
        const url = new URL(window.location.href);
        url.searchParams.set("theme", encoded);
        try {
            await navigator.clipboard.writeText(url.toString());
            posthog?.capture("theme_share_link_copied", { success: true });
            toast({
                title: "Share link copied",
                description: "Anyone opening this link will load your exact theme.",
                status: "success"
            });
        } catch {
            posthog?.capture("theme_share_link_copied", { success: false });
            toast({
                title: "Could not copy link",
                description: "Copy the URL manually from your browser.",
                status: "error"
            });
        }
    };

    return (
        <Flex
            align="stretch"
            full
            minH="calc(100dvh - 64px)"
            w="full"
        >
            {/* Full-Height Docked Left Editor Sidebar (Desktop) */}
            <Box
                render={<aside />}
                bg="bg"
                borderRight="default"
                display={{ base: "none", lg: "flex" }}
                flexDirection="column"
                flexShrink={0}
                h="calc(100dvh - 64px)"
                pos="sticky"
                top="64px"
                w={{ lg: "390px", xl: "420px" }}
            >
                <HStack
                    borderBottom="default"
                    contentBetween
                    flexShrink={0}
                    px={6}
                    py={4}
                    w="full"
                >
                    <Flex
                        col
                        gap={0.5}
                    >
                        <Heading
                            render={<h1 />}
                            color="fg.max"
                            size="md"
                        >
                            Theme Builder
                        </Heading>
                        <Text
                            color="fg.medium"
                            fontSize="xs"
                        >
                            @dreamy-ui/panda-preset
                        </Text>
                    </Flex>

                    <Tooltip content="Reset to defaults">
                        <IconButton
                            aria-label="Reset theme"
                            disabled={!isModified}
                            icon={<LuRotateCcw />}
                            onClick={resetTheme}
                            size="xs"
                            variant="ghost"
                        />
                    </Tooltip>
                </HStack>

                <Box
                    flex={1}
                    overflowY="auto"
                    px={5}
                    py={5}
                    w="full"
                >
                    <ControlRailContent
                        activeTab={controlTab}
                        editingMode={editingMode}
                        onTabChange={setControlTab}
                    />
                </Box>
            </Box>

            {/* Full-Width Airy Live Preview Canvas */}
            <Flex
                bg="bg.subtle/40"
                col
                flex={1}
                gap={8}
                minW={0}
                px={{ base: 4, md: 8, xl: 12 }}
                py={{ base: 6, md: 8 }}
            >
                {/* Minimal Canvas Toolbar */}
                <Flex
                    align={{ base: "flex-start", sm: "center" }}
                    direction={{ base: "column", sm: "row" }}
                    gap={4}
                    justify="space-between"
                    w="full"
                >
                    <HStack
                        flexWrap="wrap"
                        gap={3}
                    >
                        <Button
                            display={{ base: "inline-flex", lg: "none" }}
                            leftIcon={<LuSlidersHorizontal />}
                            onClick={() => setMobileControlsOpen(true)}
                            size="sm"
                            variant="outline"
                        >
                            Customize
                        </Button>

                        <Tabs.Root
                            onValueChange={(val) => {
                                if (val === "showcase" || val === "tokens" || val === "code") {
                                    setPreviewTab(val);
                                }
                            }}
                            size="sm"
                            value={previewTab}
                            variant="filled"
                        >
                            <Tabs.List>
                                <Tabs.Tab value="showcase">Showcase</Tabs.Tab>
                                <Tabs.Tab value="tokens">Tokens</Tabs.Tab>
                                <Tabs.Tab value="code">Code</Tabs.Tab>
                            </Tabs.List>
                        </Tabs.Root>
                    </HStack>

                    <HStack
                        flexWrap="wrap"
                        gap={2}
                    >
                        <HStack
                            bg="bg"
                            border="1px solid"
                            borderColor="border"
                            gap={0.5}
                            p="2px"
                            rounded="l2"
                        >
                            <Button
                                leftIcon={<LuSun />}
                                onClick={() => setColorMode("light")}
                                size="xs"
                                variant={editingMode === "light" ? "solid" : "ghost"}
                            >
                                Light
                            </Button>
                            <Button
                                leftIcon={<LuMoon />}
                                onClick={() => setColorMode("dark")}
                                size="xs"
                                variant={editingMode === "dark" ? "solid" : "ghost"}
                            >
                                Dark
                            </Button>
                        </HStack>

                        <Tooltip content="Generate a harmonious theme">
                            <IconButton
                                aria-label="Randomize theme"
                                icon={<LuShuffle />}
                                onClick={handleRandomize}
                                size="sm"
                                variant="outline"
                            />
                        </Tooltip>

                        <Tooltip content="Copy shareable link">
                            <IconButton
                                aria-label="Share theme link"
                                icon={<LuShare2 />}
                                onClick={handleShare}
                                size="sm"
                                variant="outline"
                            />
                        </Tooltip>

                        <Button
                            leftIcon={<LuCode />}
                            onClick={() => {
                                posthog?.capture("theme_export_opened", {
                                    editing_mode: editingMode
                                });
                                setExportOpen(true);
                            }}
                            size="sm"
                            variant="primary"
                        >
                            Export Config
                        </Button>
                    </HStack>
                </Flex>

                {/* Preview Content */}
                <Box w="full">
                    {previewTab === "showcase" && <ShowcasePreview />}
                    {previewTab === "tokens" && <TokensPreview />}
                    {previewTab === "code" && <CodeExportPanel />}
                </Box>
            </Flex>

            {/* Mobile Controls Drawer */}
            <Drawer.Root
                onOpenChange={setMobileControlsOpen}
                open={mobileControlsOpen}
                placement="left"
                scrollBehavior="inside"
                size="sm"
                variant="inset"
            >
                <Drawer.Content>
                    <Drawer.Header
                        pb={3}
                        pr={12}
                        pt={5}
                        px={5}
                    >
                        <Heading
                            render={<h2 />}
                            size="md"
                        >
                            Theme Builder
                        </Heading>
                    </Drawer.Header>
                    <Drawer.CloseButton
                        right={4}
                        top={4}
                    />
                    <Drawer.Body
                        px={5}
                        py={4}
                    >
                        <ControlRailContent
                            activeTab={controlTab}
                            editingMode={editingMode}
                            onTabChange={setControlTab}
                        />
                    </Drawer.Body>
                </Drawer.Content>
            </Drawer.Root>

            {/* Export Config Modal */}
            <Modal.Root
                onOpenChange={(open) => setExportOpen(Boolean(open))}
                open={exportOpen}
                size="3xl"
            >
                <Modal.Overlay />
                <Modal.Content>
                    <Modal.Header>Export Theme Configuration</Modal.Header>
                    <Modal.CloseButton />
                    <Modal.Body pb={6}>
                        <CodeExportPanel />
                    </Modal.Body>
                </Modal.Content>
            </Modal.Root>
        </Flex>
    );
}
