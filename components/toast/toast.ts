import { defineSlotRecipe } from "@pandacss/dev";

export const toast = defineSlotRecipe({
    className: "toast",
    description:
        "A transient toast notification and fixed region stack with icon, title, description, action, cancel, and close button for brief feedback.",
    staticCss: ["*"],
    slots: [
        "region",
        "root",
        "container",
        "title",
        "description",
        "icon",
        "action",
        "cancel",
        "close"
    ],
    jsx: ["Toast", "ToastProvider", "ToastRegion"],
    base: {
        region: {
            position: "fixed",
            zIndex: "toast",
            pointerEvents: "none",
            padding: "4",
            width: "min(380px, calc(100vw - 2rem))",
            height: "var(--toast-front-height, auto)",
            "&[data-expanded]": {
                height: "calc(var(--toast-stack-height, 0px) + max(0, var(--toast-count, 1) - 1) * 12px)"
            },
            "&[data-side='top']": {
                top: 0
            },
            "&[data-side='bottom']": {
                bottom: 0
            },
            "&[data-align='start']": {
                left: 0
            },
            "&[data-align='end']": {
                right: 0
            },
            "&[data-align='center']": {
                left: "50%",
                translate: "-50% 0"
            },
            "& [data-slot='toast-list']": {
                position: "relative",
                width: "100%",
                height: "100%",
                listStyle: "none",
                margin: 0,
                padding: 0
            }
        },
        root: {
            "--y": "calc(var(--toast-index, 0) * -12px)",
            position: "absolute",
            insetInline: 0,
            bottom: 0,
            listStyle: "none",
            w: "fit-content",
            maxWidth: "100%",
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            paddingX: 4,
            paddingY: 3,
            borderRadius: "l2",
            gap: 2,
            boxShadow: "md",
            zIndex: "calc(var(--z-index-toast, 100) - var(--toast-index, 0))",
            overflow: "hidden",
            height: "var(--toast-height, auto)",
            pointerEvents: "auto",
            userSelect: "none",
            translate: "var(--toast-swipe-x, 0px) calc(var(--y, 0px) + var(--toast-swipe-y, 0px))",
            scale: "calc(1 - var(--toast-index, 0) * 0.05)",
            transitionProperty: "translate, scale, opacity, height",
            transitionDuration: "400ms",
            transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
            "[data-side='top'] &": {
                top: 0,
                bottom: "auto",
                "--y": "calc(var(--toast-index, 0) * 12px)"
            },
            "[data-align='end'] &": {
                marginInlineStart: "auto"
            },
            "[data-align='center'] &": {
                marginInline: "auto"
            },
            "&:not([data-front], [data-expanded])": {
                height: "var(--toast-front-height, auto)"
            },
            "&[data-expanded]": {
                "--y": "calc(-1 * (var(--toast-offset, 0px) + var(--toast-index, 0) * 12px))",
                scale: "1"
            },
            "[data-side='top'] &[data-expanded]": {
                "--y": "calc(var(--toast-offset, 0px) + var(--toast-index, 0) * 12px)"
            },
            "&[data-swiping]": {
                transition: "none"
            },
            "&[data-swipe-direction='right']": {
                translate:
                    "calc(var(--toast-swipe-x, 0px) + 100% + 2rem) calc(var(--y, 0px) + var(--toast-swipe-y, 0px))",
                transitionDuration: "300ms"
            },
            "&[data-swipe-direction='left']": {
                translate:
                    "calc(var(--toast-swipe-x, 0px) - 100% - 2rem) calc(var(--y, 0px) + var(--toast-swipe-y, 0px))",
                transitionDuration: "300ms"
            },
            "&[data-swipe-direction='up']": {
                translate:
                    "var(--toast-swipe-x, 0px) calc(var(--y, 0px) + var(--toast-swipe-y, 0px) - 100% - 2rem)",
                transitionDuration: "300ms"
            },
            "&[data-swipe-direction='down']": {
                translate:
                    "var(--toast-swipe-x, 0px) calc(var(--y, 0px) + var(--toast-swipe-y, 0px) + 100% + 2rem)",
                transitionDuration: "300ms"
            },
            "[data-variant='default']&": {
                bg: "bg.panel",
                backdropFilter: "blur({blurs.base})",
                borderWidth: "1px",
                borderStyle: "solid",
                borderColor: "border"
            },
            "@media (prefers-reduced-motion: reduce)": {
                transitionProperty: "opacity",
                "&[data-swipe-direction]": {
                    translate:
                        "var(--toast-swipe-x, 0px) calc(var(--y, 0px) + var(--toast-swipe-y, 0px))"
                }
            }
        },
        container: {
            display: "flex",
            flexDirection: "column",
            gap: 0.5
        },
        action: {
            flexShrink: 0
        },
        cancel: {
            flexShrink: 0
        },
        title: {
            fontWeight: "semibold",
            fontSize: "md",
            textWrap: "wrap",
            display: "flex",
            alignItems: "center",
            gap: 2,
            margin: 0,
            "[data-closable] &": {
                mr: 4
            }
        },
        description: {
            margin: 0,
            ml: 7
        },
        icon: {
            width: "5",
            height: "5",
            flexShrink: 0,
            "[data-status='success'] &, [data-type='success'] &": {
                color: "{colors.success}",
                fill: "{colors.success}",
                stroke: "{colors.success}"
            },
            "[data-status='warning'] &, [data-type='warning'] &": {
                color: "{colors.warning}",
                fill: "{colors.warning}"
            },
            "[data-status='error'] &, [data-type='error'] &": {
                color: "{colors.error}",
                fill: "{colors.error}"
            },
            "[data-status='info'] &, [data-type='info'] &": {
                color: "{colors.info}",
                fill: "{colors.info}",
                stroke: "{colors.info}"
            },
            "[data-status='loading'] &, [data-type='loading'] &": {
                color: "{colors.info}",
                fill: "{colors.info}",
                stroke: "{colors.info}"
            }
        },
        close: {
            position: "absolute",
            top: 1,
            right: 1
        }
    }
});
