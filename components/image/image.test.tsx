import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { render } from "../test/render";
import { Image } from "./index";

describe("Image", () => {
    it("exposes meaningful alt text for informative images", () => {
        render(
            <Image
                alt="Coffee and cookies"
                src="/coffee-n-cookies.webp"
            />
        );

        const image = screen.getByRole("img", { name: "Coffee and cookies" });
        expect(image.tagName).toBe("IMG");
        expect(image).toHaveAttribute("alt", "Coffee and cookies");
        expect(image).toHaveAttribute("src", "/coffee-n-cookies.webp");
    });

    it("skips decorative images with empty alt", () => {
        render(
            <Image
                alt=""
                data-testid="decorative"
                src="/decor.webp"
            />
        );

        expect(screen.queryByRole("img")).not.toBeInTheDocument();
        expect(screen.getByTestId("decorative")).toHaveAttribute("alt", "");
    });

    it("hides the blur shadow clone from AT", () => {
        const { container } = render(
            <Image
                alt="Outdoor cat"
                blurShadow
                src="/outdoor-cat.webp"
            />
        );

        const images = container.querySelectorAll("img");
        expect(images.length).toBe(2);
        expect(images[0]).toHaveAttribute("alt", "Outdoor cat");
        expect(images[1]).toHaveAttribute("aria-hidden", "true");
    });

    it("forwards remaining props to the image element", () => {
        render(
            <Image
                alt="Product"
                className="custom-image"
                data-testid="image"
                loading="lazy"
                src="/product.webp"
            />
        );

        const image = screen.getByTestId("image");
        expect(image).toHaveClass("custom-image");
        expect(image).toHaveAttribute("loading", "lazy");
    });

    it("falls back to fallbackSrc when the primary image errors", () => {
        render(
            <Image
                alt="Broken"
                fallbackSrc="/fallback.webp"
                src="/broken.webp"
            />
        );

        const image = screen.getByRole("img", { name: "Broken" });
        fireEvent.error(image);

        expect(image).toHaveAttribute("src", "/fallback.webp");
    });

    it("wires data-zoomed and zoomOptions CSS variables only when zoomOnHover is enabled", () => {
        const { rerender, container } = render(
            <Image
                alt="Hero"
                data-testid="hero-img"
                src="/hero.webp"
                zoomOnHover={false}
            />
        );

        expect(screen.getByTestId("hero-img")).not.toHaveAttribute("data-zoomed");

        rerender(
            <Image
                alt="Hero"
                data-testid="hero-img"
                id="hero-id"
                src="/hero.webp"
                zoomOnHover
                zoomOptions={{ scale: 1.25, duration: "0.4s" }}
            />
        );

        const img = screen.getByTestId("hero-img");
        expect(img).toHaveAttribute("data-zoomed");
        expect(container.querySelectorAll("#hero-id")).toHaveLength(1);

        const wrapper = container.querySelector('[data-part="wrapper"]');
        expect(wrapper).toHaveStyle({
            "--hover-zoom-scale": "1.25",
            "--hover-zoom-duration": "0.4s"
        });
    });

    it("does not duplicate id or data-testid on the blur shadow clone", () => {
        const { container } = render(
            <Image
                alt="Cat"
                blurShadow
                data-testid="cat-img"
                id="cat-id"
                src="/cat.webp"
            />
        );

        expect(screen.getAllByTestId("cat-img")).toHaveLength(1);
        expect(container.querySelectorAll("#cat-id")).toHaveLength(1);
    });

    it("forwards onLoad only to the main image and not the blur shadow clone", () => {
        const onLoad = vi.fn();
        const { container } = render(
            <Image
                alt="Loaded"
                blurShadow
                onLoad={onLoad}
                src="/loaded.webp"
            />
        );

        const images = container.querySelectorAll("img");
        expect(images).toHaveLength(2);

        fireEvent.load(images[1]);
        expect(onLoad).not.toHaveBeenCalled();

        fireEvent.load(images[0]);
        expect(onLoad).toHaveBeenCalledTimes(1);
    });

    it("resets fallback error tracking when src changes", () => {
        const { rerender } = render(
            <Image
                alt="Gallery"
                fallbackSrc="/fallback.webp"
                src="/broken-1.webp"
            />
        );

        const image = screen.getByRole("img", { name: "Gallery" });
        fireEvent.error(image);
        expect(image).toHaveAttribute("src", "/fallback.webp");

        // Second error for same src must not loop
        fireEvent.error(image);
        expect(image).toHaveAttribute("src", "/fallback.webp");

        // Switching to a new broken src must fall back again
        rerender(
            <Image
                alt="Gallery"
                fallbackSrc="/fallback.webp"
                src="/broken-2.webp"
            />
        );
        expect(image).toHaveAttribute("src", "/broken-2.webp");

        fireEvent.error(image);
        expect(image).toHaveAttribute("src", "/fallback.webp");
    });

    it("isolates blurShadow clone errors from the main image and consumer onError", () => {
        const onError = vi.fn();
        const { container } = render(
            <Image
                alt="Shadow"
                blurShadow
                fallbackSrc="/fallback.webp"
                onError={onError}
                src="/broken.webp"
            />
        );

        const [mainImg, blurredImg] = container.querySelectorAll("img");
        fireEvent.error(blurredImg);
        expect(blurredImg).toHaveAttribute("src", "/fallback.webp");
        expect(mainImg).toHaveAttribute("src", "/broken.webp");
        expect(onError).not.toHaveBeenCalled();

        fireEvent.error(mainImg);
        expect(mainImg).toHaveAttribute("src", "/fallback.webp");
        expect(onError).toHaveBeenCalledTimes(1);
    });

    it("does not duplicate interactive or className props onto wrapper-zoomed", () => {
        const onClick = vi.fn();
        const { container } = render(
            <Image
                alt="Zoom"
                className="custom-zoom"
                data-testid="zoom-img"
                id="zoom-id"
                m="4"
                onClick={onClick}
                rounded="lg"
                src="/zoom.webp"
                w="250px"
                zoomOnHover
            />
        );

        const zoomedWrapper = container.querySelector('[data-part="wrapper-zoomed"]');
        const wrapper = container.querySelector('[data-part="wrapper"]');
        const img = screen.getByTestId("zoom-img");

        expect(wrapper).not.toBeNull();
        expect(wrapper).toHaveClass("m_4", "bdr_lg", "w_250px");
        expect(wrapper).not.toHaveClass("custom-zoom");
        expect(wrapper).not.toHaveAttribute("id");
        expect(wrapper).not.toHaveAttribute("data-testid");

        expect(zoomedWrapper).not.toBeNull();
        expect(zoomedWrapper).not.toHaveClass("custom-zoom");
        expect(zoomedWrapper).not.toHaveAttribute("id");
        expect(zoomedWrapper).not.toHaveAttribute("data-testid");

        expect(img).toHaveClass("custom-zoom");
        expect(img).not.toHaveClass("m_4", "bdr_lg", "w_250px");
        expect(img).toHaveAttribute("id", "zoom-id");

        fireEvent.click(img);
        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it("routes style props to wrapper instead of duplicating onto blurred clone", () => {
        const { container } = render(
            <Image
                alt="Shadow"
                blurShadow
                className="custom-shadow"
                m="4"
                rounded="lg"
                src="/shadow.webp"
                w="250px"
            />
        );

        const wrapper = container.querySelector('[data-part="wrapper"]');
        const [mainImg, blurredImg] = container.querySelectorAll("img");

        expect(wrapper).toHaveClass("m_4", "bdr_lg", "w_250px");
        expect(mainImg).not.toHaveClass("m_4", "bdr_lg", "w_250px");
        expect(blurredImg).not.toHaveClass("m_4", "bdr_lg", "w_250px");
        expect(mainImg).toHaveClass("custom-shadow");
        expect(blurredImg).toHaveClass("custom-shadow");
    });

    it("filters only exact dreamy-image class tokens on blurShadow clones", () => {
        const { container } = render(
            <Image
                alt="Token"
                blurShadow
                className="dreamy-image my-dreamy-image-custom"
                src="/token.webp"
            />
        );

        const blurred = container.querySelector('[data-part="blurred"]');
        expect(blurred).toHaveClass("my-dreamy-image-custom");
        expect(blurred).not.toHaveClass("dreamy-image");
    });
});
