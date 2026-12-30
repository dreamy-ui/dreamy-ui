import { fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { render } from "../test/render";

vi.mock("styled-system/recipes", async (importOriginal) => {
    const actual = await importOriginal<typeof import("styled-system/recipes")>();
    const { imageCropper } = await import("./image-cropper");
    return {
        ...actual,
        imageCropper
    };
});

import * as ImageCropper from "./index";

const TEST_IMAGE = `data:image/svg+xml,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect width="600" height="400" fill="#334155"/></svg>'
)}`;

function mockImageAndViewportMetrics(img: HTMLImageElement, viewport: HTMLElement) {
    Object.defineProperty(img, "naturalWidth", { configurable: true, value: 600 });
    Object.defineProperty(img, "naturalHeight", { configurable: true, value: 400 });
    Object.defineProperty(viewport, "clientWidth", { configurable: true, value: 300 });
    Object.defineProperty(viewport, "clientHeight", { configurable: true, value: 200 });
    vi.spyOn(viewport, "getBoundingClientRect").mockReturnValue({
        x: 0,
        y: 0,
        left: 0,
        top: 0,
        right: 300,
        bottom: 200,
        width: 300,
        height: 200,
        toJSON: () => ({})
    });
}

describe("ImageCropper", () => {
    it("renders root, viewport, image, selection, grid, and handles with ARIA semantics", () => {
        const { container } = render(
            <ImageCropper.Root
                aria-label="Profile cropper"
                src={TEST_IMAGE}
            >
                <ImageCropper.Viewport>
                    <ImageCropper.Image alt="Sample photo" />
                    <ImageCropper.Selection>
                        <ImageCropper.Grid alwaysVisible />
                    </ImageCropper.Selection>
                    <ImageCropper.Handles />
                </ImageCropper.Viewport>
                <ImageCropper.Controls>
                    <ImageCropper.ZoomGroup>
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

        expect(screen.getByRole("group", { name: "Profile cropper" })).toBeInTheDocument();
        expect(screen.getByAltText("Sample photo")).toHaveAttribute("src", TEST_IMAGE);
        expect(container.querySelector('[data-slot="image-cropper-grid"]')).toHaveAttribute(
            "data-always-visible"
        );
        const handles = container.querySelectorAll('[data-slot="image-cropper-handle"]');
        expect(handles).toHaveLength(8);
        expect(handles[0]).toHaveAttribute("data-position", "nw");
        const zoomInput = screen.getByRole("slider", { name: "Zoom" });
        expect(zoomInput).toBeInTheDocument();
        const zoomTrack = container.querySelector('[data-slot="slider-track"]');
        const zoomThumb = container.querySelector('[data-slot="slider-thumb"]');
        expect(zoomTrack).toBeTruthy();
        expect(zoomThumb).toBeTruthy();
        expect(zoomTrack?.contains(zoomThumb)).toBe(true);
        expect(screen.getByRole("button", { name: "Rotate" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Flip H" })).toHaveAttribute(
            "data-direction",
            "horizontal"
        );
        expect(screen.getByRole("button", { name: "Flip V" })).toHaveAttribute(
            "data-direction",
            "vertical"
        );
    });

    it("initializes crop on image load and responds to rotate, flip, and zoom controls", async () => {
        const user = userEvent.setup();
        const onCropChange = vi.fn();

        const { container } = render(
            <ImageCropper.Root
                aria-label="Cover cropper"
                aspectRatio={1}
                maxZoom={3}
                onCropChange={onCropChange}
                src={TEST_IMAGE}
            >
                <ImageCropper.Viewport>
                    <ImageCropper.Image alt="Cover" />
                    <ImageCropper.Selection>
                        <ImageCropper.Grid />
                    </ImageCropper.Selection>
                    <ImageCropper.Handles cornersOnly />
                </ImageCropper.Viewport>
                <ImageCropper.Controls>
                    <ImageCropper.Zoom aria-label="Zoom" />
                    <ImageCropper.Rotate />
                    <ImageCropper.Flip direction="horizontal" />
                </ImageCropper.Controls>
            </ImageCropper.Root>
        );

        const img = screen.getByAltText("Cover") as HTMLImageElement;
        const viewport = container.querySelector(
            '[data-slot="image-cropper-viewport"]'
        ) as HTMLElement;
        mockImageAndViewportMetrics(img, viewport);
        fireEvent.load(img);

        await waitFor(() => {
            expect(onCropChange).toHaveBeenCalled();
        });

        expect(container.querySelectorAll('[data-slot="image-cropper-handle"]')).toHaveLength(4);
        const selection = screen.getByRole("slider", { name: "Crop" });
        expect(selection).toBeVisible();

        await user.click(screen.getByRole("button", { name: "Rotate" }));
        await waitFor(() => {
            expect(
                onCropChange.mock.calls.some(([, details]) => details.reason === "rotate-press")
            ).toBe(true);
        });

        await user.click(screen.getByRole("button", { name: "Flip H" }));
        await waitFor(() => {
            expect(
                onCropChange.mock.calls.some(([, details]) => details.reason === "flip-press")
            ).toBe(true);
        });

        const zoom = screen.getByRole("slider", { name: "Zoom" });
        zoom.focus();
        await user.keyboard("{ArrowRight}");
        await waitFor(() => {
            expect(
                onCropChange.mock.calls.some(([, details]) => details.reason === "imperative")
            ).toBe(true);
        });
    });

    it("supports keyboard movement and frame/circle mode attributes", async () => {
        const user = userEvent.setup();
        const onCropChange = vi.fn();

        const { container } = render(
            <ImageCropper.Root
                aria-label="Avatar cropper"
                aspectRatio={1}
                mode="frame"
                onCropChange={onCropChange}
                shape="circle"
                src={TEST_IMAGE}
            >
                <ImageCropper.Viewport>
                    <ImageCropper.Image alt="Avatar" />
                    <ImageCropper.Selection />
                </ImageCropper.Viewport>
            </ImageCropper.Root>
        );

        const root = screen.getByRole("group", { name: "Avatar cropper" });
        expect(root).toHaveAttribute("data-mode", "frame");
        expect(root).toHaveAttribute("data-shape", "circle");

        const img = screen.getByAltText("Avatar") as HTMLImageElement;
        const viewport = container.querySelector(
            '[data-slot="image-cropper-viewport"]'
        ) as HTMLElement;
        mockImageAndViewportMetrics(img, viewport);
        fireEvent.load(img);

        const selection = await screen.findByRole("slider", { name: "Crop" });
        selection.focus();
        await user.keyboard("{ArrowRight}");

        await waitFor(() => {
            expect(
                onCropChange.mock.calls.some(([, details]) => details.reason === "step-key")
            ).toBe(true);
        });
    });

    it("disables selection, zoom, rotate, and flip when disabled", () => {
        render(
            <ImageCropper.Root
                aria-label="Disabled cropper"
                disabled
                src={TEST_IMAGE}
            >
                <ImageCropper.Viewport>
                    <ImageCropper.Image alt="Photo" />
                    <ImageCropper.Selection />
                    <ImageCropper.Handles cornersOnly />
                </ImageCropper.Viewport>
                <ImageCropper.Controls>
                    <ImageCropper.Zoom aria-label="Zoom" />
                    <ImageCropper.Rotate />
                    <ImageCropper.Flip />
                </ImageCropper.Controls>
            </ImageCropper.Root>
        );

        expect(screen.getByRole("group", { name: "Disabled cropper" })).toHaveAttribute(
            "data-disabled"
        );
        expect(screen.getByRole("slider", { name: "Zoom" })).toHaveAttribute("data-disabled");
        expect(screen.getByRole("button", { name: "Rotate" })).toBeDisabled();
        expect(screen.getByRole("button", { name: "Flip H" })).toBeDisabled();
    });

    it("disables Zoom and Reset controls while image is still loading (FRM-24)", () => {
        render(
            <ImageCropper.Root
                aria-label="Loading cropper"
                src={TEST_IMAGE}
            >
                <ImageCropper.Viewport>
                    <ImageCropper.Image alt="Photo" />
                    <ImageCropper.Selection />
                </ImageCropper.Viewport>
                <ImageCropper.Controls>
                    <ImageCropper.Zoom aria-label="Zoom" />
                    <ImageCropper.Reset />
                </ImageCropper.Controls>
            </ImageCropper.Root>
        );

        expect(screen.getByRole("slider", { name: "Zoom" })).toHaveAttribute("data-disabled");
        expect(screen.getByRole("button", { name: "Reset" })).toBeDisabled();
    });
});
