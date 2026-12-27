import { Button, Flex, HStack, ImageCropper, Text, VStack } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { useState } from "react";

export default {
    title: "ImageCropper"
} satisfies Meta;

const DEMO_PHOTO = `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="520" viewBox="0 0 800 520"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1e293b"/><stop offset="55%" stop-color="#4f46e5"/><stop offset="100%" stop-color="#f97316"/></linearGradient></defs><rect width="800" height="520" fill="url(#sky)"/><circle cx="585" cy="175" r="58" fill="#fef08a" opacity="0.92"/><path d="M0 360 155 215l130 120 145-155 155 145 120-85 95 65v215H0z" fill="#312e81"/><path d="M0 415l195-95 160 85 170-100 275 110v105H0z" fill="#1e1b4b"/><path d="M0 465q200-40 400-10t400-5v70H0z" fill="#0f172a"/></svg>`
)}`;

export function Base() {
    return (
        <ImageCropper.Root
            aria-label="Crop photo"
            src={DEMO_PHOTO}
        >
            <ImageCropper.Viewport>
                <ImageCropper.Image alt="Mountains at sunset" />
                <ImageCropper.Selection>
                    <ImageCropper.Grid />
                </ImageCropper.Selection>
                <ImageCropper.Handles />
            </ImageCropper.Viewport>
            <ImageCropper.Controls>
                <ImageCropper.ZoomGroup>
                    <Text fontSize="xs">Zoom</Text>
                    <ImageCropper.Zoom aria-label="Zoom" />
                </ImageCropper.ZoomGroup>
                <ImageCropper.Actions>
                    <ImageCropper.Rotate />
                    <ImageCropper.Flip direction="horizontal" />
                    <ImageCropper.Flip direction="vertical" />
                </ImageCropper.Actions>
            </ImageCropper.Controls>
        </ImageCropper.Root>
    );
}

export function Aspects() {
    const [ratio, setRatio] = useState<number | undefined>(undefined);
    const options = [
        { label: "Free", value: undefined },
        { label: "1:1", value: 1 },
        { label: "16:9", value: 16 / 9 },
        { label: "4:3", value: 4 / 3 }
    ];

    return (
        <VStack
            align="flex-start"
            gap="3"
        >
            <HStack gap="2">
                {options.map((option) => (
                    <Button
                        key={option.label}
                        onClick={() => setRatio(option.value)}
                        size="sm"
                        variant={ratio === option.value ? "primary" : "outline"}
                    >
                        {option.label}
                    </Button>
                ))}
            </HStack>
            <ImageCropper.Root
                aria-label="Aspect ratio cropper"
                aspectRatio={ratio}
                src={DEMO_PHOTO}
            >
                <ImageCropper.Viewport>
                    <ImageCropper.Image alt="Mountains at sunset" />
                    <ImageCropper.Selection>
                        <ImageCropper.Grid alwaysVisible />
                    </ImageCropper.Selection>
                    <ImageCropper.Handles />
                </ImageCropper.Viewport>
            </ImageCropper.Root>
        </VStack>
    );
}

export function CircleShape() {
    return (
        <ImageCropper.Root
            aria-label="Profile avatar cropper"
            aspectRatio={1}
            maxZoom={4}
            mode="frame"
            shape="circle"
            src={DEMO_PHOTO}
        >
            <ImageCropper.Viewport>
                <ImageCropper.Image alt="Avatar preview" />
                <ImageCropper.Selection />
            </ImageCropper.Viewport>
            <ImageCropper.Controls>
                <ImageCropper.ZoomGroup>
                    <Text fontSize="xs">Zoom</Text>
                    <ImageCropper.Zoom aria-label="Zoom avatar" />
                </ImageCropper.ZoomGroup>
                <ImageCropper.Actions>
                    <ImageCropper.Rotate />
                    <ImageCropper.Flip />
                </ImageCropper.Actions>
            </ImageCropper.Controls>
        </ImageCropper.Root>
    );
}

export function ZoomAndControls() {
    const [summary, setSummary] = useState("Drag or adjust controls");

    return (
        <VStack
            align="flex-start"
            gap="3"
        >
            <ImageCropper.Root
                aria-label="Controlled image cropper"
                maxZoom={4}
                onCropCommit={(crop) =>
                    setSummary(`${crop.width}×${crop.height} at (${crop.x}, ${crop.y}) · ${crop.rotation}°`)
                }
                src={DEMO_PHOTO}
            >
                <ImageCropper.Viewport>
                    <ImageCropper.Image alt="Mountains at sunset" />
                    <ImageCropper.Selection>
                        <ImageCropper.Grid alwaysVisible />
                    </ImageCropper.Selection>
                    <ImageCropper.Handles cornersOnly />
                </ImageCropper.Viewport>
                <ImageCropper.Controls>
                    <ImageCropper.ZoomGroup>
                        <Text fontSize="xs">Zoom</Text>
                        <ImageCropper.Zoom aria-label="Zoom" />
                    </ImageCropper.ZoomGroup>
                    <ImageCropper.Actions>
                        <ImageCropper.Rotate />
                        <ImageCropper.Flip direction="horizontal" />
                    </ImageCropper.Actions>
                </ImageCropper.Controls>
            </ImageCropper.Root>
            <Text
                color="fg.medium"
                fontFamily="mono"
                fontSize="xs"
            >
                {summary}
            </Text>
        </VStack>
    );
}

export function Disabled() {
    return (
        <Flex>
            <ImageCropper.Root
                aria-label="Disabled cropper"
                disabled
                src={DEMO_PHOTO}
            >
                <ImageCropper.Viewport>
                    <ImageCropper.Image alt="Disabled preview" />
                    <ImageCropper.Selection />
                    <ImageCropper.Handles cornersOnly />
                </ImageCropper.Viewport>
                <ImageCropper.Controls>
                    <ImageCropper.ZoomGroup>
                        <Text fontSize="xs">Zoom</Text>
                        <ImageCropper.Zoom aria-label="Zoom" />
                    </ImageCropper.ZoomGroup>
                    <ImageCropper.Actions>
                        <ImageCropper.Rotate />
                        <ImageCropper.Flip />
                    </ImageCropper.Actions>
                </ImageCropper.Controls>
            </ImageCropper.Root>
        </Flex>
    );
}

export function Sizes() {
    return (
        <VStack
            align="flex-start"
            gap="6"
        >
            {(["sm", "md", "lg"] as const).map((size) => (
                <VStack
                    align="flex-start"
                    gap="2"
                    key={size}
                >
                    <Text
                        color="fg.medium"
                        fontSize="xs"
                        fontWeight="semibold"
                        textTransform="uppercase"
                    >
                        {size}
                    </Text>
                    <ImageCropper.Root
                        aria-label={`${size} image cropper`}
                        size={size}
                        src={DEMO_PHOTO}
                    >
                        <ImageCropper.Viewport>
                            <ImageCropper.Image alt={`${size} preview`} />
                            <ImageCropper.Selection>
                                <ImageCropper.Grid />
                            </ImageCropper.Selection>
                            <ImageCropper.Handles />
                        </ImageCropper.Viewport>
                        <ImageCropper.Controls>
                            <ImageCropper.ZoomGroup>
                                <Text fontSize="xs">Zoom</Text>
                                <ImageCropper.Zoom aria-label={`Zoom ${size}`} />
                            </ImageCropper.ZoomGroup>
                            <ImageCropper.Actions>
                                <ImageCropper.Rotate />
                                <ImageCropper.Reset />
                            </ImageCropper.Actions>
                        </ImageCropper.Controls>
                    </ImageCropper.Root>
                </VStack>
            ))}
        </VStack>
    );
}

export function ResetAndController() {
    const [controller] = useState(() => ImageCropper.createImageCropperController());

    return (
        <VStack
            align="flex-start"
            gap="3"
        >
            <HStack gap="2">
                <Button
                    onClick={() => controller.setZoom(2)}
                    size="xs"
                    variant="outline"
                >
                    Zoom 2×
                </Button>
                <Button
                    onClick={() => controller.rotate(1)}
                    size="xs"
                    variant="outline"
                >
                    Rotate 90°
                </Button>
                <Button
                    onClick={() => controller.flip("horizontal")}
                    size="xs"
                    variant="outline"
                >
                    Flip H
                </Button>
            </HStack>
            <ImageCropper.Root
                aria-label="Controller image cropper"
                controller={controller}
                maxZoom={4}
                src={DEMO_PHOTO}
            >
                <ImageCropper.Viewport>
                    <ImageCropper.Image alt="Mountains at sunset" />
                    <ImageCropper.Selection>
                        <ImageCropper.Grid />
                    </ImageCropper.Selection>
                    <ImageCropper.Handles />
                </ImageCropper.Viewport>
                <ImageCropper.Controls>
                    <ImageCropper.ZoomGroup>
                        <Text fontSize="xs">Zoom</Text>
                        <ImageCropper.Zoom aria-label="Zoom" />
                    </ImageCropper.ZoomGroup>
                    <ImageCropper.Actions>
                        <ImageCropper.Rotate />
                        <ImageCropper.Flip direction="horizontal" />
                        <ImageCropper.Reset />
                    </ImageCropper.Actions>
                </ImageCropper.Controls>
            </ImageCropper.Root>
        </VStack>
    );
}
