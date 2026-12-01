import { Avatar, AvatarFallback, AvatarImage, Button, HStack, Text, VStack } from "@/ui";
import { useState } from "react";
import { DemoLog, useDemoLog } from "./demo-log";

export function FallbackDelayAvatar() {
    const [mountKey, setMountKey] = useState(0);

    return (
        <VStack
            align="start"
            gap={3}
        >
            <HStack gap={4}>
                <Avatar key={mountKey}>
                    <AvatarImage
                        alt="Alexandra"
                        src="/olcia.webp"
                    />
                    <AvatarFallback delay={600}>AL</AvatarFallback>
                </Avatar>
                <Avatar
                    fallbackDelay={600}
                    name="Missing Image"
                    src="/does-not-exist.png"
                />
            </HStack>
            <Button
                onClick={() => setMountKey((prev) => prev + 1)}
                size="sm"
                variant="outline"
            >
                Remount Avatar
            </Button>
        </VStack>
    );
}

export function LoadingStatusAvatar() {
    const [src, setSrc] = useState<string | undefined>("/olcia.webp");
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <HStack gap={3}>
                <Avatar
                    name="Alexandra"
                    onLoadingStatusChange={(status, details) =>
                        log(`status: ${status} (${details.reason})`)
                    }
                    src={src}
                />
                <HStack
                    gap={2}
                    wrap="wrap"
                >
                    <Button
                        onClick={() => setSrc("/olcia.webp")}
                        size="xs"
                        variant="outline"
                    >
                        Valid image
                    </Button>
                    <Button
                        onClick={() => setSrc("/broken-avatar.png")}
                        size="xs"
                        variant="outline"
                    >
                        Broken image
                    </Button>
                    <Button
                        onClick={() => setSrc(undefined)}
                        size="xs"
                        variant="ghost"
                    >
                        Clear src
                    </Button>
                </HStack>
            </HStack>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function CustomFallbackAvatar() {
    return (
        <HStack gap={4}>
            <Avatar>
                <AvatarImage
                    alt="Alexandra"
                    src="/olcia.webp"
                />
                <AvatarFallback>
                    {(state) => (state.loadingStatus === "error" ? "?" : "AL")}
                </AvatarFallback>
            </Avatar>
            <Avatar>
                <AvatarImage
                    alt="Broken"
                    src="/broken-avatar.png"
                />
                <AvatarFallback>
                    {(state) => (state.loadingStatus === "error" ? "?" : "BK")}
                </AvatarFallback>
            </Avatar>
        </HStack>
    );
}

export function InteractiveAvatar() {
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <HStack gap={3}>
                <Avatar
                    onClick={() => log("Opened Alexandra's profile")}
                    render={
                        <button
                            aria-label="Open Alexandra's profile"
                            type="button"
                        />
                    }
                >
                    <AvatarImage
                        alt=""
                        src="/olcia.webp"
                    />
                    <AvatarFallback aria-hidden>AL</AvatarFallback>
                </Avatar>
                <Text fontSize="sm">Click the avatar button to open profile</Text>
            </HStack>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}
