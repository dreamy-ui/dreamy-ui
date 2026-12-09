"use client";

import {
    Badge,
    Box,
    Button,
    HStack,
    Text,
    Tooltip,
    TooltipContent,
    TooltipRoot,
    TooltipShortcut,
    TooltipTrigger,
    VStack,
    createTooltipController
} from "@/ui";
import { useRef, useState } from "react";
import { LuBold, LuCheck, LuCopy, LuInfo, LuItalic, LuSave, LuUnderline } from "react-icons/lu";
import { DemoLog, useDemoLog } from "./demo-log";

export function CompoundShortcutTooltip() {
    return (
        <HStack gap={2} wrap="wrap">
            <TooltipRoot shortcut="mod+s">
                <TooltipTrigger
                    render={
                        <Button size="sm" variant="outline">
                            <LuSave /> Save
                        </Button>
                    }
                />
                <TooltipContent>
                    <HStack gap={2}>
                        <span>Save document</span>
                        <TooltipShortcut />
                    </HStack>
                </TooltipContent>
            </TooltipRoot>

            <TooltipRoot shortcut="mod+b">
                <TooltipTrigger
                    render={
                        <Button aria-label="Bold" size="sm" variant="outline">
                            <LuBold />
                        </Button>
                    }
                />
                <TooltipContent>
                    <HStack gap={2}>
                        <span>Bold</span>
                        <TooltipShortcut />
                    </HStack>
                </TooltipContent>
            </TooltipRoot>

            <TooltipRoot shortcut="mod+i">
                <TooltipTrigger
                    render={
                        <Button aria-label="Italic" size="sm" variant="outline">
                            <LuItalic />
                        </Button>
                    }
                />
                <TooltipContent>
                    <HStack gap={2}>
                        <span>Italic</span>
                        <TooltipShortcut />
                    </HStack>
                </TooltipContent>
            </TooltipRoot>

            <TooltipRoot shortcut="mod+u">
                <TooltipTrigger
                    render={
                        <Button aria-label="Underline" size="sm" variant="outline">
                            <LuUnderline />
                        </Button>
                    }
                />
                <TooltipContent>
                    <HStack gap={2}>
                        <span>Underline</span>
                        <TooltipShortcut />
                    </HStack>
                </TooltipContent>
            </TooltipRoot>
        </HStack>
    );
}

interface ActionTooltipPayload {
    label: string;
    shortcut?: string;
}

const TOOLBAR_ITEMS: { id: string; text: string; payload: ActionTooltipPayload }[] = [
    { id: "bold", text: "B", payload: { label: "Bold", shortcut: "mod+b" } },
    { id: "italic", text: "I", payload: { label: "Italic", shortcut: "mod+i" } },
    { id: "underline", text: "U", payload: { label: "Underline", shortcut: "mod+u" } },
    { id: "save", text: "Save", payload: { label: "Save changes", shortcut: "mod+s" } }
];

export function SharedControllerTooltip() {
    const [controller] = useState(() => createTooltipController<ActionTooltipPayload>());
    const { entries, log, clear } = useDemoLog();
    const firstBtnRef = useRef<HTMLButtonElement>(null);

    return (
        <VStack align="flex-start" gap={3} w="full">
            <HStack gap={2} wrap="wrap">
                {TOOLBAR_ITEMS.map((item, idx) => (
                    <TooltipTrigger
                        controller={controller}
                        key={item.id}
                        payload={item.payload}
                        render={
                            <Button
                                ref={idx === 0 ? firstBtnRef : undefined}
                                size="sm"
                                variant="outline"
                            >
                                {item.text}
                            </Button>
                        }
                    />
                ))}
                <Button
                    onClick={() => {
                        if (firstBtnRef.current) {
                            controller.open({
                                anchor: firstBtnRef.current,
                                payload: { label: "Opened via controller", shortcut: "mod+k" }
                            });
                        }
                    }}
                    size="sm"
                    variant="solid"
                >
                    Open via controller
                </Button>
                <Button onClick={() => controller.close()} size="sm" variant="ghost">
                    Close
                </Button>
            </HStack>

            <TooltipRoot
                controller={controller}
                onPayloadChange={(payload, details) =>
                    log(`payload: ${(payload as ActionTooltipPayload)?.label} (${details.reason})`)
                }
            >
                <TooltipContent<ActionTooltipPayload>>
                    {(state) => (
                        <HStack gap={2}>
                            <span>{state.payload?.label ?? "Action"}</span>
                            {state.payload?.shortcut ? (
                                <TooltipShortcut shortcut={state.payload.shortcut} />
                            ) : null}
                        </HStack>
                    )}
                </TooltipContent>
            </TooltipRoot>

            <DemoLog entries={entries} onClear={clear} title="Payload changes" />
        </VStack>
    );
}

export function AnchorTooltip() {
    const [badgeEl, setBadgeEl] = useState<HTMLDivElement | null>(null);

    return (
        <HStack align="center" gap={4} wrap="wrap">
            <Tooltip
                anchor={badgeEl}
                content="Anchored to the status badge instead of this button"
                side="bottom"
            >
                <Button size="sm" variant="outline">
                    Hover or focus me
                </Button>
            </Tooltip>
            <Box ref={setBadgeEl} w="fit-content">
                <Badge scheme="success" variant="subtle">
                    Status Target
                </Badge>
            </Box>
        </HStack>
    );
}

export function DisabledButtonTooltip() {
    return (
        <Tooltip
            content="Upgrade your plan to export PDFs"
            shouldWrapChildren
        >
            <Button disabled size="sm" variant="outline">
                Export PDF (Disabled)
            </Button>
        </Tooltip>
    );
}

export function KeepOpenCopyTooltip() {
    const [copied, setCopied] = useState(false);

    return (
        <Tooltip
            closeOnPress={false}
            content={copied ? "Copied to clipboard!" : "Copy share link"}
            onOpenChange={(open) => {
                if (!open) setCopied(false);
            }}
        >
            <Button
                onClick={() => setCopied(true)}
                size="sm"
                variant="outline"
            >
                {copied ? <LuCheck /> : <LuCopy />}
                {copied ? "Copied" : "Copy link"}
            </Button>
        </Tooltip>
    );
}

export function TruncatedTextTooltip() {
    const textRef = useRef<HTMLParagraphElement>(null);

    return (
        <VStack align="flex-start" gap={2} maxW="240px">
            <Tooltip
                content="This very long project identifier exceeds the container width and only opens the tooltip when truncated."
                onOpenChange={(open, details) => {
                    if (open && textRef.current) {
                        const isTruncated =
                            textRef.current.scrollWidth > textRef.current.clientWidth;
                        if (!isTruncated) {
                            details.cancel();
                        }
                    }
                }}
            >
                <Text
                    overflow="hidden"
                    ref={textRef}
                    tabIndex={0}
                    textOverflow="ellipsis"
                    w="220px"
                    whiteSpace="nowrap"
                >
                    This very long project identifier exceeds the container width and only opens the tooltip when truncated.
                </Text>
            </Tooltip>
        </VStack>
    );
}

export function ControlledTooltipDemo() {
    const [open, setOpen] = useState(false);
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack align="flex-start" gap={3} w="full">
            <HStack gap={2}>
                <Button onClick={() => setOpen((prev) => !prev)} size="sm" variant="outline">
                    {open ? "Hide" : "Show"} controlled tooltip
                </Button>
                <Tooltip
                    content="Controlled tooltip content"
                    onOpenChange={(next, details) => {
                        setOpen(next);
                        log(`open=${next} (${details.reason})`);
                    }}
                    onOpenChangeComplete={(next) => log(`complete: open=${next}`)}
                    open={open}
                >
                    <Button aria-label="More info" size="sm" variant="ghost">
                        <LuInfo />
                    </Button>
                </Tooltip>
            </HStack>

            <DemoLog entries={entries} onClear={clear} title="Tooltip events" />
        </VStack>
    );
}

export function CustomRenderTooltipDemo() {
    return (
        <TooltipRoot delay={150}>
            <TooltipTrigger
                render={(props, state) => (
                    <Button
                        {...props}
                        size="sm"
                        variant={state.open ? "primary" : "outline"}
                    >
                        {state.open ? "Tooltip open" : "Hover custom trigger"}
                    </Button>
                )}
            />
            <TooltipContent>
                {(state) => (
                    <Text fontSize="xs">
                        {state.instant ? "Instant group open" : "Standard delayed open"}
                    </Text>
                )}
            </TooltipContent>
        </TooltipRoot>
    );
}
