import { mapJsx } from "@dreamy-ui/panda-preset";
import { defineSlotRecipe } from "@pandacss/dev";

export const imageCropper = defineSlotRecipe({
    className: "image-cropper",
    description:
        "An interactive image cropper supporting box selection and frame (avatar pan/zoom) modes, rectangle and circle masks, rule-of-thirds grid overlay, corner and edge resize handles, Dreamy Slider zoom control, and Dreamy Button rotate/flip/reset actions.",
    slots: [
        "root",
        "viewport",
        "image",
        "selection",
        "grid",
        "handle",
        "controls",
        "actions",
        "zoom",
        "zoomValue",
        "zoomGroup",
        "rotate",
        "flip",
        "reset",
        "status"
    ],
    jsx: mapJsx("ImageCropper", [
        "Root",
        "Viewport",
        "Image",
        "Selection",
        "Grid",
        "Handle",
        "Handles",
        "Controls",
        "Actions",
        "Zoom",
        "ZoomGroup",
        "Rotate",
        "Flip",
        "Reset",
        "Status"
    ]),
    staticCss: ["*"],
    base: {
        root: {
            display: "flex",
            flexDirection: "column",
            gap: "var(--image-cropper-gap)",
            width: "full",
            maxW: "var(--image-cropper-max-width)",
            userSelect: "none",
            "&[data-disabled]": {
                opacity: 0.6
            }
        },
        viewport: {
            position: "relative",
            width: "full",
            height: "var(--image-cropper-height)",
            padding: "var(--image-cropper-padding)",
            borderRadius: "var(--image-cropper-radius)",
            borderWidth: "1px",
            borderStyle: "solid",
            borderColor: "border",
            bg: {
                _light: "bg.muted",
                _dark: "#0c0e13"
            },
            backgroundImage: {
                _light: "radial-gradient(rgba(15, 23, 42, 0.08) 1px, transparent 1px)",
                _dark: "radial-gradient(rgba(255, 255, 255, 0.07) 1px, transparent 1px)"
            },
            backgroundSize: "14px 14px",
            overflow: "hidden",
            boxSizing: "border-box",
            "&[data-mode='frame']": {
                maxW: "var(--image-cropper-frame-size)",
                height: "var(--image-cropper-frame-size)"
            },
            "&[data-disabled]": {
                cursor: "not-allowed"
            }
        },
        image: {
            display: "block",
            pointerEvents: "none",
            userSelect: "none",
            willChange: "transform"
        },
        selection: {
            position: "absolute",
            borderWidth: "1.5px",
            borderStyle: "solid",
            borderColor: "rgba(255, 255, 255, 0.94)",
            boxShadow:
                "0 0 0 9999px rgba(0, 0, 0, 0.58), inset 0 0 0 1px rgba(0, 0, 0, 0.28)",
            boxSizing: "border-box",
            outline: "none",
            "&[data-shape='circle']": {
                borderRadius: "full"
            },
            "&[data-dragging]": {
                borderColor: "#ffffff"
            },
            _focusVisible: {
                outline: "2px solid {colors.primary}",
                outlineOffset: "2px"
            },
            "&[data-disabled]": {
                cursor: "not-allowed"
            }
        },
        grid: {
            position: "absolute",
            inset: "0",
            pointerEvents: "none",
            opacity: 0,
            transition: "opacity {durations.fast} {easings.easeInOut}",
            backgroundImage:
                "linear-gradient(to right, transparent calc(33.333% - 0.5px), rgba(255, 255, 255, 0.5) calc(33.333% - 0.5px), rgba(255, 255, 255, 0.5) calc(33.333% + 0.5px), transparent calc(33.333% + 0.5px), transparent calc(66.666% - 0.5px), rgba(255, 255, 255, 0.5) calc(66.666% - 0.5px), rgba(255, 255, 255, 0.5) calc(66.666% + 0.5px), transparent calc(66.666% + 0.5px)), linear-gradient(to bottom, transparent calc(33.333% - 0.5px), rgba(255, 255, 255, 0.5) calc(33.333% - 0.5px), rgba(255, 255, 255, 0.5) calc(33.333% + 0.5px), transparent calc(33.333% + 0.5px), transparent calc(66.666% - 0.5px), rgba(255, 255, 255, 0.5) calc(66.666% - 0.5px), rgba(255, 255, 255, 0.5) calc(66.666% + 0.5px), transparent calc(66.666% + 0.5px))",
            "&[data-dragging]": {
                opacity: 1
            },
            "&[data-always-visible]": {
                opacity: 0.72
            },
            "&[data-always-visible][data-dragging]": {
                opacity: 1
            }
        },
        handle: {
            position: "absolute",
            width: "var(--image-cropper-handle-size)",
            height: "var(--image-cropper-handle-size)",
            borderRadius: "xs",
            bg: "#ffffff",
            borderWidth: "1px",
            borderStyle: "solid",
            borderColor: "rgba(15, 23, 42, 0.45)",
            boxShadow: "0 1px 4px rgba(0, 0, 0, 0.45)",
            transform: "translate(-50%, -50%)",
            boxSizing: "border-box",
            outline: "none",
            transition:
                "transform {durations.fast} {easings.easeInOut}, border-color {durations.fast} {easings.easeInOut}",
            "&[data-position='n'], &[data-position='s']": {
                width: "calc(var(--image-cropper-handle-size) * 1.9)",
                height: "4px",
                borderRadius: "full"
            },
            "&[data-position='e'], &[data-position='w']": {
                width: "4px",
                height: "calc(var(--image-cropper-handle-size) * 1.9)",
                borderRadius: "full"
            },
            _hover: {
                transform: "translate(-50%, -50%) scale(1.16)",
                borderColor: "primary"
            },
            "&[data-dragging]": {
                transform: "translate(-50%, -50%) scale(1.2)",
                borderColor: "primary"
            },
            _focusVisible: {
                outline: "2px solid {colors.primary}",
                outlineOffset: "2px"
            },
            "&[data-disabled]": {
                cursor: "not-allowed",
                transform: "translate(-50%, -50%)"
            }
        },
        controls: {
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "3",
            width: "full",
            px: "3",
            py: "2.5",
            borderRadius: "l3",
            borderWidth: "1px",
            borderStyle: "solid",
            borderColor: "border",
            bg: "bg.surface"
        },
        actions: {
            display: "inline-flex",
            alignItems: "center",
            gap: "1.5",
            flexWrap: "wrap"
        },
        zoomGroup: {
            display: "flex",
            alignItems: "center",
            gap: "2.5",
            flex: "1",
            minW: "11rem",
            color: "fg.medium",
            fontSize: "xs",
            fontWeight: "medium"
        },
        zoom: {
            display: "flex",
            alignItems: "center",
            gap: "2.5",
            flex: "1",
            minW: "0"
        },
        zoomValue: {
            fontFamily: "mono",
            fontSize: "xs",
            fontVariantNumeric: "tabular-nums",
            color: "fg.medium",
            minW: "2.5rem",
            textAlign: "end",
            flexShrink: 0
        },
        rotate: {},
        flip: {},
        reset: {},
        status: {
            position: "absolute",
            inset: "0",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "4",
            fontSize: "sm",
            color: "fg.medium",
            textAlign: "center",
            pointerEvents: "none"
        }
    },
    variants: {
        size: {
            sm: {
                root: {
                    "--image-cropper-max-width": "24rem",
                    "--image-cropper-height": "14rem",
                    "--image-cropper-frame-size": "14rem",
                    "--image-cropper-padding": "{spacing.3}",
                    "--image-cropper-gap": "{spacing.2}",
                    "--image-cropper-radius": "{radii.l2}",
                    "--image-cropper-handle-size": "0.625rem"
                }
            },
            md: {
                root: {
                    "--image-cropper-max-width": "34rem",
                    "--image-cropper-height": "20rem",
                    "--image-cropper-frame-size": "18rem",
                    "--image-cropper-padding": "{spacing.4}",
                    "--image-cropper-gap": "{spacing.2.5}",
                    "--image-cropper-radius": "{radii.l3}",
                    "--image-cropper-handle-size": "0.75rem"
                }
            },
            lg: {
                root: {
                    "--image-cropper-max-width": "44rem",
                    "--image-cropper-height": "26rem",
                    "--image-cropper-frame-size": "22rem",
                    "--image-cropper-padding": "{spacing.5}",
                    "--image-cropper-gap": "{spacing.3}",
                    "--image-cropper-radius": "{radii.l3}",
                    "--image-cropper-handle-size": "0.875rem"
                }
            }
        }
    },
    defaultVariants: {
        size: "md"
    }
});
