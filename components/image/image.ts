import { defineParts } from "@dreamy-ui/panda-preset";
import { defineRecipe } from "@pandacss/dev";

const parts = defineParts({
    zoomedWrapper: { selector: '[data-part="wrapper-zoomed"]:has(&)' },
    wrapper: { selector: '[data-part="wrapper"]:has(&)' },
    image: { selector: "&" },
    wrappedImage: { selector: '[data-part="wrapper"] &' },
    blurredImg: {
        selector: '[data-part="wrapper"]:has(&) [data-part="blurred"]'
    }
});

export { parts as imageParts };

export const image = defineRecipe({
    className: "image",
    description:
        "A responsive image with optional zoom-on-hover and blurred placeholder layer. The blurred underlay uses heavy blur and low opacity behind the main image — no variant options.",
    jsx: ["Image"],
    staticCss: ["*"],
    base: parts({
        image: {
            "&[data-zoomed]": {
                transition:
                    "transform var(--hover-zoom-duration, {durations.normal}) {easings.easeInOut}",
                _hover: {
                    transform: "scale(var(--hover-zoom-scale, 1.1))"
                }
            }
        },
        wrappedImage: {
            width: "100%",
            height: "100%",
            rounded: "inherit",
            objectFit: "inherit",
            objectPosition: "inherit"
        },
        wrapper: {
            position: "relative",
            width: "fit-content",
            maxWidth: "100%",
            rounded: "inherit",
            isolation: "isolate"
        },
        zoomedWrapper: {
            overflow: "hidden",
            position: "relative",
            width: "100%",
            height: "100%",
            rounded: "inherit"
        },
        blurredImg: {
            filter: "auto",
            blur: "var(--blur-radius, {blurs.lg})",
            position: "absolute",
            inset: "0",
            width: "100%",
            height: "100%",
            rounded: "inherit",
            objectFit: "inherit",
            objectPosition: "inherit",
            zIndex: -1,
            translate: "auto",
            scale: "var(--blurred-zoom-scale, 1.05)",
            saturate: "150%",
            opacity: "var(--blurred-opacity, 0.4)",
            y: "1"
        }
    })
});
