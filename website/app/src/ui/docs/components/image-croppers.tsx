import { Button, HStack, ImageCropper, Text, VStack } from "@/ui";
import { cropImage } from "@ui-sdk/react/image";
import { useEffect, useState } from "react";

const DEMO_PHOTO = `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="520" viewBox="0 0 800 520"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0f172a"/><stop offset="52%" stop-color="#3730a3"/><stop offset="100%" stop-color="#f97316"/></linearGradient></defs><rect width="800" height="520" fill="url(#sky)"/><circle cx="585" cy="175" r="56" fill="#fef08a" opacity="0.94"/><path d="M0 360 155 215l130 120 145-155 155 145 120-85 95 65v215H0z" fill="#312e81"/><path d="M0 415l195-95 160 85 170-100 275 110v105H0z" fill="#1e1b4b"/><path d="M0 465q200-40 400-10t400-5v70H0z" fill="#0f172a"/></svg>`
)}`;

export function BasicImageCropperDemo() {
    const [result, setResult] = useState("Drag the crop box or handles to adjust bounds");

    return (
        <VStack
            align="flex-start"
            gap="3"
            w="full"
        >
            <ImageCropper.Root
                aria-label="Crop photo"
                onCropCommit={(crop) =>
                    setResult(
                        `${crop.width}×${crop.height}px at (${crop.x}, ${crop.y}) · rotation ${crop.rotation}°`
                    )
                }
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
                        <ImageCropper.Reset />
                    </ImageCropper.Actions>
                </ImageCropper.Controls>
            </ImageCropper.Root>
            <Text
                color="fg.medium"
                fontFamily="mono"
                fontSize="xs"
            >
                {result}
            </Text>
        </VStack>
    );
}

export function AspectRatioImageCropperDemo() {
    const [ratio, setRatio] = useState<number | undefined>(1);
    const ratios = [
        { label: "Free", value: undefined },
        { label: "1:1", value: 1 },
        { label: "16:9", value: 16 / 9 }
    ];

    return (
        <VStack
            align="flex-start"
            gap="3"
            w="full"
        >
            <HStack gap="2">
                {ratios.map((item) => (
                    <Button
                        key={item.label}
                        onClick={() => setRatio(item.value)}
                        size="xs"
                        variant={ratio === item.value ? "primary" : "outline"}
                    >
                        {item.label}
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

export function AvatarFrameCropperDemo() {
    const [crop, setCrop] = useState<ImageCropper.ImageCrop | undefined>();
    const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

    useEffect(() => {
        return () => {
            if (avatarUrl) {
                URL.revokeObjectURL(avatarUrl);
            }
        };
    }, [avatarUrl]);

    async function handleSave() {
        if (!crop) {
            return;
        }
        const file = await cropImage(DEMO_PHOTO, crop, { width: 128, shape: "circle" });
        setAvatarUrl((prev) => {
            if (prev) {
                URL.revokeObjectURL(prev);
            }
            return URL.createObjectURL(file);
        });
    }

    return (
        <VStack
            align="flex-start"
            gap="3"
            w="full"
        >
            <ImageCropper.Root
                aria-label="Profile avatar cropper"
                aspectRatio={1}
                crop={crop}
                maxZoom={4}
                mode="frame"
                onCropChange={(next) => setCrop(next)}
                shape="circle"
                size="sm"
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
            <HStack gap="3">
                <Button
                    disabled={!crop}
                    onClick={handleSave}
                    size="sm"
                    variant="primary"
                >
                    Save Avatar
                </Button>
                {avatarUrl ? (
                    <img
                        alt="Cropped avatar preview"
                        height={48}
                        src={avatarUrl}
                        style={{ borderRadius: "9999px" }}
                        width={48}
                    />
                ) : null}
            </HStack>
        </VStack>
    );
}
